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
        p.set_default_timeout(2500)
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
        for name in ["Inicio", "Ciclo", "Diario", "Salud", "Perfil"]:
            p.get_by_role("link", name=name, exact=True).last.click()
            p.wait_for_timeout(120)
            check(name)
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
