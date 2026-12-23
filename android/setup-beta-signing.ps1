# Run locally in PowerShell with JDK keytool and the official GitHub CLI installed.
# No signing secret or keystore is written into the repository.
[CmdletBinding()]
param (
    [string]$Repo = "alvarezruizdiazjudith-sys/seamless-project-migration",
    [string]$PrivateDirectory = (Join-Path $env:LOCALAPPDATA "ATHENE-Beta-Signing")
)
$ErrorActionPreference = "Stop"
if ($Repo -notmatch "^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$") { throw "Repositorio inválido." }
foreach ($command in @("gh", "keytool")) {
    if (-not (Get-Command $command -ErrorAction SilentlyContinue)) {
        throw "Falta instalar $command. Consultá android/BETA.md."
    }
}
gh auth status
if ($LASTEXITCODE -ne 0) { throw "Iniciá sesión primero con gh auth login." }
$namesJson = gh secret list --repo $Repo --json name
if ($LASTEXITCODE -ne 0) { throw "No se pudo verificar el acceso a los secretos de GitHub." }
$names = @((ConvertFrom-Json ($namesJson -join "`n")) | ForEach-Object { $_.name })
if ($names -contains "ATHENE_BETA_KEYSTORE_B64" -or $names -contains "ATHENE_BETA_KEYSTORE_PASSWORD") {
    throw "Ya existe un secreto de firma Beta. No se va a reemplazar: recuperá o reutilizá la clave existente."
}
$work = [IO.Path]::GetFullPath($PrivateDirectory)
New-Item -ItemType Directory -Force -Path $work | Out-Null
$keystore = Join-Path $work "athene-beta.p12"
if (Test-Path $keystore) {
    throw "Ya hay una clave local. No se va a reemplazar: reutilizala y conservá su contraseña."
}
Write-Host "Se va a crear una clave EXCLUSIVA para ATHENE Beta, en $work"
Write-Host "Elegí una contraseña larga y guardala en tu gestor de contraseñas; no la compartas."
$securePassword = Read-Host "Contraseña de la nueva clave Beta" -AsSecureString
$plainPassword = [System.Net.NetworkCredential]::new("", $securePassword).Password
if ($plainPassword -notmatch "^[!-~]{16,}$") {
    throw "Usá al menos 16 caracteres ASCII imprimibles, sin espacios (un gestor de contraseñas puede generarla)."
}
function Set-AtheneSecret([string]$Name, [string]$Value) {
    $start = New-Object System.Diagnostics.ProcessStartInfo
    $start.FileName = (Get-Command gh).Source
    $start.Arguments = "secret set $Name --repo $Repo"
    $start.UseShellExecute = $false
    $start.RedirectStandardInput = $true
    $process = [System.Diagnostics.Process]::Start($start)
    try {
        $process.StandardInput.Write($Value)
        $process.StandardInput.Close()
        $process.WaitForExit()
        if ($process.ExitCode -ne 0) {
            throw "No se pudo configurar $Name. Conservá la clave local; no generes otra."
        }
    } finally {
        $process.Dispose()
    }
}
try {
    $env:ATHENE_BETA_SETUP_PASSWORD = $plainPassword
    keytool -genkeypair -keystore $keystore -storetype PKCS12 -alias athene-beta -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=ATHENE Beta" -storepass:env ATHENE_BETA_SETUP_PASSWORD
    if ($LASTEXITCODE -ne 0) { throw "No se pudo generar la clave Beta." }
    # gh encrypts repository secrets before uploading them. Input goes through stdin;
    # neither the password nor base64 key is printed or passed as a command argument.
    Remove-Item Env:ATHENE_BETA_SETUP_PASSWORD -ErrorAction SilentlyContinue
    Set-AtheneSecret "ATHENE_BETA_KEYSTORE_B64" ([Convert]::ToBase64String([IO.File]::ReadAllBytes($keystore)))
    Set-AtheneSecret "ATHENE_BETA_KEYSTORE_PASSWORD" $plainPassword
    Write-Host "Clave Beta configurada. Guardá una copia privada de $keystore y su contraseña por separado."
} finally {
    Remove-Item Env:ATHENE_BETA_SETUP_PASSWORD -ErrorAction SilentlyContinue
    $plainPassword = $null
    $securePassword.Dispose()
}
