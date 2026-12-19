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
    for w, h in [
        (430, 825),
        (390, 750),
        (320, 568),
        (360, 640),
        (412, 915),
        (740, 350),
        (800, 800),
    ]:
        p = b.new_page(
            viewport={"width": w, "height": h},
            is_mobile=True,
            has_touch=True,
            color_scheme="dark" if w in (390, 740, 800) else "light",
        )
        p.set_default_timeout(5500)
        p.route("**/*", handle)
        p.goto("https://appassets.androidplatform.net/")

        def click(label):
            p.get_by_role("button", name=label, exact=True).click()

        def check(step):
            dims = p.evaluate(
                """()=>[document.documentElement.scrollWidth, ...Array.from(document.querySelectorAll('fieldset,form,main')).filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.scrollWidth)]"""
            )
            assert dims == [w], (w, step, dims)

        check("intro")
        click("Comenzar")
        for i in range(13):
            check(i)
            if w < 768 and h > 500:
                art = p.locator(".question-art").bounding_box()
                assert art["height"] >= (h * 0.25 if i == 0 else w * 0.30), (w, i, art)
                assert p.locator("#question-title").evaluate(
                    "el=>el.scrollWidth<=el.clientWidth+1"
                ), (w, i)
            assert p.locator("fieldset").evaluate("el=>el.scrollTop") == 0, (w, i)
            btn = p.locator("button[type=submit]")
            r = btn.bounding_box()
            assert (
                r["y"] + r["height"] <= h + 1
                and p.locator("header").bounding_box()["y"] >= 0
            ), (w, i, r)
            if i == 0:
                p.locator("input").fill("Test")
            else:
                p.locator("fieldset li label").first.click()
            p.locator("fieldset").evaluate("el=>el.scrollTop=el.scrollHeight")
            click("Continuar")
        check("summary")
        click("Entrar a ATHENE")
        p.locator("#hello").wait_for()
        assert p.evaluate("window.scrollY") == 0
        for name in ["Inicio", "Ciclo", "Diario", "Salud", "Perfil"]:
            p.get_by_role("link", name=name, exact=True).last.click()
            p.wait_for_timeout(120)
            check(name)
        p.get_by_role("button", name="Editar respuesta a").first.click()
        p.locator("dialog[open] input").fill("Luz")
        click("Guardar")
        p.get_by_role("heading", name="Luz").wait_for()
        p.get_by_role("button", name="Editar respuesta a").first.click()
        click("Limpiar")
        assert not p.evaluate(
            "window.dispatchEvent(new Event('athene-back',{cancelable:true}))"
        )
        p.get_by_role("heading", name="Luz").wait_for()
        click("Editar")
        check("edit")
        p.set_viewport_size({"width": w, "height": min(350, h)})
        p.locator("input").focus()
        assert p.locator("button[type=submit]").bounding_box()["y"] < 310
        click("Omitir")
        click("Atrás")
        click("Cancelar")
        print(w, "ok", flush=True)
        p.close()
    p = b.new_page(
        viewport={"width": 390, "height": 810}, is_mobile=True, has_touch=True
    )
    p.set_default_timeout(8000)
    p.route("**/*", handle)
    p.add_init_script("""window.taps=0;window.Athene={tap(){window.taps++},motionEnabled(){return true}};
    if(!localStorage.getItem('athene-app-v1')) localStorage.setItem('athene-app-v1', JSON.stringify({version:1,profile:{name:'Ana',completedAt:'2026-01-01'},entries:{},periods:['2026-12-19'],controls:[]}));""")
    p.clock.set_fixed_time("2026-12-19T15:00:00Z")
    p.goto("https://appassets.androidplatform.net/")

    def animation(selector):
        return p.locator(selector).first.evaluate(
            "el=>getComputedStyle(el).animationName"
        )

    def tab(label):
        p.get_by_role("link", name=label, exact=True).last.click()

    assert animation(".month-segment") == "trace-day"
    assert animation(".today-mark") == "today-glow"
    p.get_by_role("button", name="Mes siguiente").click()
    assert (
        p.locator(".month-wheel").evaluate("el=>el.style.getPropertyValue('--turn')")
        == "9deg"
    )
    assert p.evaluate("window.taps") == 1
    tab("Diario")
    p.locator(".symptom-chip").first.click()
    p.get_by_text("Guardado", exact=True).wait_for()
    assert animation(".symptom-chip") == "settle"
    p.evaluate(
        "()=>{Storage.prototype.setItem=()=>{throw new Error('Quota exceeded')}}"
    )
    p.locator(".symptom-chip").first.click()
    p.get_by_role("alert").wait_for()
    assert not p.locator(".save-check").count()
    p.reload()
    tab("Perfil")
    p.get_by_role("switch", name="Vibración al tocar").click()
    p.get_by_role("switch", name="Animaciones").click()
    before = p.evaluate("window.taps")
    tab("Inicio")
    assert p.evaluate("window.taps") == before
    assert animation(".today-mark") == "none"
    p.reload()
    assert animation(".month-segment") == "none"
    tab("Perfil")
    p.get_by_role("switch", name="Animaciones").click()
    p.emulate_media(reduced_motion="reduce")
    tab("Inicio")
    assert animation(".month-segment") == "none"
    assert animation(".botanical") == "none"
    print("Motion, haptic bridge, preferences and persistence feedback OK")

    # Tap the rendered number and colored track, including a previous month.
    import math

    p = b.new_page(
        viewport={"width": 390, "height": 820}, is_mobile=True, has_touch=True
    )
    p.set_default_timeout(7000)
    p.clock.set_fixed_time("2026-12-19T15:00:00Z")
    p.route("**/*", handle)
    p.goto("https://appassets.androidplatform.net/")
    p.evaluate(
        """localStorage.setItem('athene-app-v1',JSON.stringify({version:1,profile:{completedAt:'2026-12-01'},periods:[],entries:{},controls:[]}))"""
    )
    p.reload()

    def periods():
        return p.evaluate("JSON.parse(localStorage.getItem('athene-app-v1')).periods")

    def tap_day(number, radius):
        wheel = p.locator(".month-wheel")
        wheel.scroll_into_view_if_needed()
        wheel.evaluate("async el=>Promise.all(el.getAnimations().map(a=>a.finished))")
        box = wheel.bounding_box()
        angle = 2 * math.pi * (number - 1) / wheel.locator("g[data-date]").count()
        scale = box["width"] / 340
        p.touchscreen.tap(
            box["x"] + (170 + radius * math.sin(angle)) * scale,
            box["y"] + (170 - radius * math.cos(angle)) * scale,
        )

    def confirm_button(label):
        p.get_by_role("button", name=label, exact=True).click()

    p.get_by_role("link", name="Ciclo", exact=True).last.click()
    # A disabled SVG path with tabIndex=-1 still receives focus on an Android tap.
    tap_day(28, 151)
    assert not p.locator('[data-date="2026-12-28"] [role="button"]').count()
    assert not p.locator(".month-wheel :focus").count()
    confirm_button("Mes siguiente")
    confirm_button("Mes anterior")
    p.get_by_role("button", name="Mes siguiente").focus()
    p.keyboard.press("Tab")
    first = p.locator('[data-date="2026-12-01"] path')
    assert first.evaluate("""el=>el.matches(':focus-visible') &&
        getComputedStyle(el).outlineStyle==='none' && getComputedStyle(el).stroke!=='none'""")
    p.keyboard.press("Enter")
    confirm_button("Cancelar")
    tap_day(20, 151)
    assert not p.locator("dialog[open]").count()
    confirm_button("Mes anterior")
    tap_day(16, 151)
    p.get_by_text("¿Empezó tu período el lunes, 16 de noviembre de 2026?").wait_for()
    confirm_button("Cancelar")
    assert periods() == []
    tap_day(16, 122)
    confirm_button("Registrar inicio")
    assert periods() == ["2026-11-16"]
    tap_day(16, 151)
    assert not p.locator("dialog[open]").count()
    assert not p.locator('[data-date="2026-11-16"] [role="button"]').count()
    assert not p.locator(".month-wheel :focus").count()
    p.get_by_role("link", name="Inicio", exact=True).last.click()
    tap_day(19, 151)
    confirm_button("Registrar inicio")
    p.reload()
    p.locator(".month-wheel").wait_for()
    assert periods() == ["2026-11-16", "2026-12-19"]
    print("Calendar taps OK")
