# Run locally in PowerShell with JDK keytool and the official GitHub CLI installed.
# No signing secret or keystore is written into the repository.
[CmdletBinding()]
param (
    [string]$Repo = "alvarezruizdiazjudith-sys/seamless-project-migration",
    [string]$PrivateDirectory = (Join-Path $env:LOCALAPPDATA "ATHENE-Beta-Signing")
)
$ErrorActionPreference = "Stop"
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
if ($plainPassword.Length -lt 16 -or $plainPassword.Contains("`n") -or $plainPassword.Contains("`r")) {
    throw "Usá al menos 16 caracteres y sin saltos de línea."
}
try {
    $env:ATHENE_BETA_SETUP_PASSWORD = $plainPassword
    keytool -genkeypair -keystore $keystore -storetype PKCS12 -alias athene-beta -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=ATHENE Beta" -storepass:env ATHENE_BETA_SETUP_PASSWORD
    if ($LASTEXITCODE -ne 0) { throw "No se pudo generar la clave Beta." }
    # gh encrypts repository secrets before uploading them. Input goes through stdin;
    # neither the password nor base64 key is printed or passed as a command argument.
    [Convert]::ToBase64String([IO.File]::ReadAllBytes($keystore)) | gh secret set ATHENE_BETA_KEYSTORE_B64 --repo $Repo
    if ($LASTEXITCODE -ne 0) { throw "No se pudo guardar el secreto de la clave; conservá el archivo local." }
    $plainPassword | gh secret set ATHENE_BETA_KEYSTORE_PASSWORD --repo $Repo
    if ($LASTEXITCODE -ne 0) { throw "No se pudo guardar la contraseña. Agregala en la configuración privada de GitHub; no crees otra clave." }
    Write-Host "Clave Beta configurada. Guardá una copia privada de $keystore y su contraseña por separado."
} finally {
    Remove-Item Env:ATHENE_BETA_SETUP_PASSWORD -ErrorAction SilentlyContinue
    $plainPassword = $null
    $securePassword.Dispose()
}
