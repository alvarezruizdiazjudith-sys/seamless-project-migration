import os
import shutil
from playwright.sync_api import sync_playwright
import zipfile

z = zipfile.ZipFile("android/ATHENE.apk")


def handle(r):
    p = r.request.url.split(".net/")[-1]
    if "." not in p:
        p = "index.html"
    r.fulfill(
        body=z.read("assets/" + p),
        content_type={
            "js": "application/javascript",
            "css": "text/css",
            "html": "text/html",
            "woff": "font/woff",
            "woff2": "font/woff2",
            "webp": "image/webp",
        }[p.split(".")[-1]],
    )


with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--no-sandbox"]
    )
    import json
    from pathlib import Path

    key = "athene-app-v1"
    url = "https://appassets.androidplatform.net/"
    old = {
        "version": 1,
        "profile": {"name": "Judith", "completedAt": "2026-01-01"},
        "periods": ["2026-11-15", "2026-12-13"],
        "entries": {},
        "controls": [],
    }

    def new(w=390, h=844):
        p = b.new_page(
            viewport={"width": w, "height": h},
            is_mobile=True,
            has_touch=True,
            timezone_id="America/Argentina/Buenos_Aires",
        )
        p.set_default_timeout(20000)
        p.route("**/*", handle)
        p.on("pageerror", lambda e: print("ERROR", e))
        p.on(
            "console",
            lambda m: print("console", m.text[:125]) if m.type == "error" else None,
        )
        p.clock.set_fixed_time("2026-12-19T15:00:00Z")
        p.add_init_script(
            """window.Athene={lockEnabled(){return false},toggleLock(){},tap(){},motionEnabled(){return true},theme(){},reminders(){},permitted(){return true},backup(s){window.saved=s},seal(s){return btoa(unescape(encodeURIComponent(s)))},open(s){return decodeURIComponent(escape(atob(s)))}}"""
        )
        p.goto(url)
        return p

    def put(raw):
        p.evaluate("(s)=>localStorage.setItem('athene-app-v1',s)", raw)
        p.reload()

    def state():
        return p.evaluate(
            "JSON.parse(Athene.open(localStorage.getItem('athene-app-v1').split(':')[1]))"
        )

    def nav(t):
        p.get_by_role("link", name=t, exact=True).last.click()

    def btn(t):
        p.get_by_role("button", name=t, exact=True).click()

    def snap(n):
        p.wait_for_timeout(380)
        if "ATHENE_SCREENSHOTS" in os.environ:
            folder = Path(os.environ["ATHENE_SCREENSHOTS"])
            folder.mkdir(exist_ok=True, parents=True)
            p.screenshot(path=folder / (n + ".png"))

    # Simulated bridge validates UI wiring, not Android authentication or Keystore.
    p = new()
    snap("intro")
    p.locator("input[maxlength='40']").fill("Judith")
    btn("Comenzar")
    p.locator("#hello").wait_for()
    print("alta", state()["profile"]["name"])
    put(json.dumps(old))
    p.locator("#hello").wait_for()
    assert state()["version"] == 2
    snap("hoy")
    nav("Calendario")
    snap("mes")
    p.locator('[data-date="2026-12-09"] path').click()
    snap("dia")
    btn("Moderado")
    p.locator("textarea").fill("Texto muy privado")
    btn("Guardar día")
    print(state()["entries"])
    btn("Grilla")
    p.get_by_role("button", name="domingo, 13").first.click()
    p.locator("dialog[open] input[type=date]").fill("2026-12-17")
    btn("Guardar día")
    assert state()["ends"] == {"2026-12-13": "2026-12-17"}
    snap("grilla")
    nav("Diario")
    snap("diario")
    nav("Salud")
    snap("salud")
    btn("Agregar")
    p.locator("main form select").first.select_option(label="PAP")
    p.locator("main form input[type=date]").fill("2026-12-23")
    btn("Guardar control")
    assert state()["controls"][0]["type"] == "PAP"
    p.get_by_text("Preparar mi consulta", exact=True).click()
    btn("Sangrado")
    btn("Mostrar resumen")
    assert "privado" not in p.locator("dialog[open]").inner_text()
    assert "moderado" in p.locator("dialog[open]").inner_text()
    snap("resumen")
    btn("Cerrar resumen")
    nav("Perfil")
    snap("perfil")
    p.get_by_text("Crear copia cifrada", exact=True).click()
    p.locator("input[type=password]:visible").first.fill("pruebas-locales-2026")
    p.locator("input[type=password]:visible").last.fill("pruebas-locales-2026")
    btn("Cifrar y descargar")
    p.get_by_text("Confirmá dónde guardar", exact=False).wait_for()
    backup = p.evaluate("window.saved")
    assert "privado" not in backup
    p.evaluate("localStorage.clear()")
    p.reload()
    p.get_by_text("Restaurar una copia", exact=True).click()
    p.locator("input[type=file]").set_input_files(
        {
            "name": "demo.athene",
            "mimeType": "application/json",
            "buffer": backup.encode(),
        }
    )
    p.locator("input[type=password]:visible").fill("incorrecta")
    btn("Verificar copia")
    p.get_by_text("No se pudo verificar", exact=False).wait_for()
    p.locator("input[type=password]:visible").fill("pruebas-locales-2026")
    btn("Verificar copia")
    btn("Confirmar restauración")
    assert state()["entries"]["2026-12-09"]["note"] == "Texto muy privado"
    print("restauración ok")
    put('{"version":34}')
    p.get_by_text("Reintentar", exact=True).wait_for()
    assert p.evaluate("localStorage.getItem('athene-app-v1')") == '{"version":34}'
    snap("recovery")
    assert not p.get_by_text("Borrar todos mis datos").count()
    p.get_by_text("Restaurar una copia", exact=True).click()
    p.locator("input[type=file]").set_input_files(
        {
            "name": "demo.athene",
            "mimeType": "application/json",
            "buffer": backup.encode(),
        }
    )
    p.locator("input[type=password]:visible").fill("pruebas-locales-2026")
    btn("Verificar copia")
    btn("Confirmar restauración")
    assert state()["entries"]["2026-12-09"]["note"] == "Texto muy privado"
    assert p.evaluate("localStorage.getItem('athene-app-v1-recovery')") is not None
    nav("Hoy")
    p.clock.set_fixed_time("2026-12-20T03:01:00Z")
    btn("Registrar mi día")
    assert "20 de diciembre" in p.locator("dialog[open] h2").inner_text()
    btn("Cólicos")
    p.evaluate(
        "window.storeFn=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('Quota')};void 0"
    )
    btn("Guardar día")
    assert p.locator("dialog[open]").count()
    assert "2026-12-20" not in state()["entries"]
    p.evaluate("Storage.prototype.setItem=window.storeFn;void 0")
    btn("Guardar día")
    assert "2026-12-20" in state()["entries"]
    btn("Deshacer")
    assert "2026-12-20" not in state()["entries"]
    nav("Perfil")
    p.get_by_text("Mis respuestas personales", exact=True).click()
    p.get_by_role("button", name="Editar respuesta a").first.click()
    p.locator("dialog[open] input").fill("Luz")
    btn("Guardar")
    assert state()["profile"]["name"] == "Luz"
    p.get_by_role("switch", name="Seguimiento del ciclo").click()
    nav("Hoy")
    assert not p.get_by_text("Tu ciclo", exact=True).count()
    nav("Salud")
    p.get_by_role("button", name="Directorio de psicólogos").click()
    btn("Online")
    assert p.locator("dialog[open] li").count() == 11
    p.get_by_text("☆ Guardar en favoritos").first.click()
    p.get_by_label("Solo favoritos").check()
    assert p.locator("dialog[open] li").count() == 1
    btn("Cerrar directorio")
    p.close()
    print("Recovery, midnight, failed write, retry, undo, profile, directory OK")

    for w, h in [
        (320, 568),
        (360, 640),
        (360, 800),
        (375, 812),
        (390, 844),
        (393, 873),
        (412, 915),
        (430, 932),
        (768, 1024),
        (1024, 768),
        (740, 350),
    ]:
        p = new(w, h)
        p.set_default_timeout(15000)
        put(json.dumps({**old, "profile": {**old["profile"], "name": "M" * 40}}))
        p.locator("#hello").wait_for()
        if w in [390, 740, 768]:
            btn("Tema oscuro")

        def check(t):
            p.wait_for_timeout(100)
            result = p.evaluate(
                """()=>[document.documentElement.scrollWidth,...[...document.querySelectorAll('main,dialog[open],nav,figure')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>[x.tagName,x.clientWidth,x.scrollWidth])]"""
            )
            if result != [w]:
                raise AssertionError((w, t, result))

        for t in ["Hoy", "Calendario", "Diario", "Salud", "Perfil"]:
            nav(t)
            check(t)
            if t == "Calendario":
                btn("Grilla")
                check("Grid")
                btn("Circular")
                p.locator('[data-date="2026-12-13"] path').click()
                check("Modal")
                btn("Cancelar")
        if w == 360 and h == 640:
            p.add_style_tag(content="html{font-size:200%!important}")
            for t in ["Hoy", "Calendario", "Diario", "Salud", "Perfil"]:
                nav(t)
                check("200% " + t)
                snap("large-" + t)
        print(w, h, "ok", flush=True)
        p.close()
    b.close()
