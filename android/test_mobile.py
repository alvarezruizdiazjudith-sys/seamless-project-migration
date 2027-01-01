import os
import shutil
from playwright.sync_api import sync_playwright
import zipfile

z = zipfile.ZipFile(os.environ.get("ATHENE_APK", "android/ATHENE.apk"))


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
            "png": "image/png",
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
        "profile": {"name": "Judith", "completedAt": "2026-01-01", "goals": ["vph", "endometriosis"]},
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
            locale="es-AR",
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
            """window.Athene={lockEnabled(){return false},toggleLock(){},tap(){},motionEnabled(){return true},theme(dark){(window.themeLog ??= []).push(dark)},calendar(d){(window.calendars??=[]).push(d)},reminders(config,ask){if(ask)window.requested=true;else window.notices=config},permitted(){return true},backup(s){window.saved=s},saveFile(name,mime,data){window.exported={name,mime,data}},seal(s){return btoa(unescape(encodeURIComponent(s)))},open(s){return decodeURIComponent(escape(atob(s)))}}"""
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

    def open_agenda():
        nav("Hoy")
        nav("Ver agenda")

    def btn(t):
        p.get_by_role("button", name=t, exact=True).click()

    def snap(n):
        p.wait_for_timeout(380)
        if "ATHENE_SCREENSHOTS" in os.environ:
            folder = Path(os.environ["ATHENE_SCREENSHOTS"])
            folder.mkdir(exist_ok=True, parents=True)
            p.screenshot(path=folder / (n + ".png"))

    def swipe_handle(distance, cancel=False):
        sheet = p.locator("dialog.sheet[open]")
        grip = sheet.get_by_role("button", name="Cerrar panel", exact=True)
        grip.wait_for()
        p.wait_for_timeout(270)
        box = grip.bounding_box()
        assert box["height"] >= 44
        x, y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
        session = p.context.new_cdp_session(p)
        for step in range(6):
            session.send("Input.dispatchTouchEvent", {
                "type": "touchMove" if step else "touchStart",
                "touchPoints": [{"x": x, "y": y + distance * step / 5}],
            })
        session.send("Input.dispatchTouchEvent", {
            "type": "touchCancel" if cancel else "touchEnd", "touchPoints": []
        })
        session.detach()
        if distance >= 56 and not cancel:
            sheet.wait_for(state="hidden")
        else:
            p.wait_for_timeout(250)
            assert sheet.is_visible()
            assert abs(grip.bounding_box()["y"] - box["y"]) < 2

    for goals, expected in [
        ([], ["Hoy", "Calendario", "Diario"]),
        (["vph"], ["Hoy", "Calendario", "Diario", "VPH"]),
        (["endometriosis"], ["Hoy", "Calendario", "Diario", "Endometriosis"]),
        (["vph", "endometriosis"], ["Hoy", "Calendario", "Diario", "VPH", "Endometriosis"]),
    ]:
        p = new()
        put(json.dumps({
            **old,
            "profile": {**old["profile"], "goals": goals, "hpv": "antecedente", "endometriosis": "sospecha"},
            "controls": [{"id": "keep", "type": "PAP", "date": "2026-12-14", "note": ""}],
        }))
        p.locator(".home-agenda").wait_for()
        assert p.locator(".dock a").evaluate_all("links => links.map(a => a.getAttribute('aria-label'))") == expected
        before = state()
        nav("Perfil")
        p.get_by_role("switch", name="VPH", exact=True).click()
        after = state()
        assert all(before[k] == after[k] for k in before if k != "profile")
        assert all(before["profile"][k] == after["profile"][k] for k in before["profile"] if k != "goals")
        p.get_by_role("switch", name="VPH", exact=True).click()
        assert sorted(before["profile"]["goals"]) == sorted(state()["profile"]["goals"])
        btn("Cerrar perfil")
        p.reload()
        p.locator(".home-agenda").wait_for()
        assert p.locator(".dock a").evaluate_all("links => links.map(a => a.getAttribute('aria-label'))") == expected
        btn("Agregar consulta")
        assert p.locator("dialog[open]").is_visible()
        btn("Cerrar panel")
        assert sorted(before["profile"]["goals"]) == sorted(state()["profile"]["goals"])
        assert before["controls"] == state()["controls"]
        p.close()

    # Narrative examples are opt-in. The agenda sees only an explicitly saved question.
    p = new(320, 568)
    put(json.dumps(old))
    p.locator(".cala-ask").wait_for()
    before_story = state()
    first_line = p.locator(".cala-story .cala-line").inner_text()
    btn("Otra escena")
    assert first_line != p.locator(".cala-story .cala-line").inner_text()
    p.locator(".cala-ask").click()
    assert p.locator(".cala-draft button[type=submit]").is_disabled()
    p.locator(".cala-example").click()
    assert p.locator(".cala-draft textarea").input_value()
    p.locator(".cala-draft textarea").fill("Borrador de prueba")
    btn("Cancelar")
    assert state() == before_story
    p.locator(".cala-ask").click()
    draft = p.locator(".cala-draft textarea")
    assert not draft.input_value()
    draft.fill("¿Cómo seguimos con este estudio?")
    btn("Guardar pregunta")
    p.locator(".cala-story [role=status]").wait_for()
    p.reload()
    p.locator(".cala-ask").wait_for()
    assert len(state()["controls"]) == 1
    question = state()["controls"][0]
    assert (question["type"], question["status"], question["note"]) == ("Pregunta", "Anotado", "¿Cómo seguimos con este estudio?")
    assert not p.locator(".home-visit").count()
    btn("Registrar mi día")
    note = p.locator("dialog[open] textarea").first
    note.fill("Una nota de prueba")
    p.locator(".cala-starters summary").click()
    p.locator(".cala-starters button").first.click()
    assert note.input_value().startswith("Una nota de prueba\n")
    assert note.evaluate("n => document.activeElement === n")
    btn("Cancelar")
    assert not state()["entries"]
    p.close()
    print("Consultation scene, consent, persistence and diary prompts OK")

    # Rehearse the visit without mutating the encrypted controls or saving a selection.
    p = new(320, 568)
    put(json.dumps({
        **old,
        "controls": [
            {"id":"visit290","type":"PAP","date":"2026-12-24","note":"privada 290","status":"Agendado"},
            {"id":"q290","type":"Pregunta","date":"2026-12-15","note":"Pregunta de prueba 290","status":"Realizado"},
        ],
    }))
    p.locator(".home-agenda").wait_for()
    before_prep = state()["controls"]
    p.locator(".beta-prepare").click()
    sheet = p.get_by_role("dialog", name="Organizar mi turno", exact=True)
    sheet.get_by_role("checkbox").first.check()
    sheet.get_by_role("button", name="Ver selección (1)", exact=True).click()
    sheet.get_by_role("button", name="Cambiar selección").wait_for()
    assert "privada 290" not in sheet.inner_text()
    assert "Pregunta de prueba 290" in sheet.inner_text()
    sheet.get_by_role("button", name="Cerrar preparación").click()
    sheet.wait_for(state="hidden")
    p.locator(".beta-prepare").click()
    assert not sheet.get_by_role("checkbox").first.is_checked()
    sheet.get_by_role("button", name="Cerrar preparación").click()
    assert state()["controls"] == before_prep
    p.close()

    # Medical directory, contextual tabs, filters, local favorites and agenda.
    p = new(390, 844)
    put(json.dumps(old))
    btn("Buscar especialistas")
    directory = p.get_by_role("dialog", name="Directorio de especialistas")
    directory.wait_for()
    # Beta: search by practice without assuming that every listing offers PAP.
    directory.get_by_role("button", name="VPH", exact=True).click()
    directory.locator(".quick-practice").get_by_role("button", name="PAP", exact=True).click()
    directory.locator(".medical-result-card").first.wait_for()
    directory.get_by_role("searchbox").fill("Papanicolaou")
    assert directory.locator(".medical-result-card").count() > 0
    directory.get_by_role("searchbox").fill("SINCOINCIDENCIAS999")
    directory.get_by_text("0 resultados", exact=True).first.wait_for()
    directory.get_by_role("searchbox").fill("")
    directory.get_by_role("button", name="Endometriosis", exact=True).click()
    directory.get_by_label("Provincia de atención").select_option("Santa Fe")
    directory.get_by_role("button", name="Filtros", exact=True).click()
    filters = p.get_by_role("dialog", name="Filtros de búsqueda")
    filters.get_by_label("Localidad de atención").select_option("Rosario")
    filters.get_by_role("button", name="Cerrar filtros").click()
    card = directory.locator(".medical-card").filter(has_text="Martín Larraza")
    card.wait_for()
    card.get_by_role("button", name="Favorito médico · Martín Larraza").click()
    assert card.get_by_role("button", name="Favorito médico · Martín Larraza").get_attribute("aria-pressed") == "true"
    assert all(x.startswith("med:") for x in state()["settings"]["favorites"])
    snap("medical-directory")
    btn("Cerrar directorio de especialistas")
    nav("Endometriosis")
    btn("Buscar especialistas")
    assert directory.get_by_role("button", name="Endometriosis", exact=True).get_attribute("aria-pressed") == "true"
    directory.get_by_role("button", name="Favoritos", exact=True).click()
    card.get_by_role("button", name="Ver ficha completa").click()
    directory.get_by_role("article", name="Ficha completa").wait_for()
    directory.get_by_role("button", name="Volver a resultados").click()
    card.get_by_role("button", name="Ver ficha completa").click()
    directory.get_by_role("button", name="Anotar turno").click()
    p.locator("dialog.sheet[open]").wait_for()
    assert "Martín Larraza" in p.get_by_label("Nota (opcional)").input_value()
    p.locator("dialog.sheet[open] input[type=date]").fill("2026-12-25")
    btn("Guardar control")
    assert any("Martín Larraza" in c["note"] and c["topic"] == "endometriosis" for c in state()["controls"])
    assert state()["profile"]["goals"] == old["profile"]["goals"]
    p.close()

    p = new(320, 568)
    put(json.dumps(old))
    p.locator("#hello").wait_for()
    before_swipe = state()
    btn("Registrar mi día")
    swipe_handle(95)
    nav("VPH")
    btn("Vacunas")
    btn("Agregar vacuna")
    panel = p.locator("dialog.sheet[open]")
    panel.get_by_label("Vacuna contra el VPH").select_option(label="Gardasil")
    panel.evaluate("d=>d.scrollTop=250")
    assert panel.evaluate("d=>d.scrollTop>0")
    swipe_handle(26)
    swipe_handle(85, cancel=True)
    assert panel.locator("select").first.input_value() == "Gardasil"
    swipe_handle(96)
    assert state() == before_swipe
    btn("Agregar vacuna")
    panel.get_by_role("button", name="Cerrar panel", exact=True).tap()
    panel.wait_for(state="hidden")
    btn("Consultas")
    btn("Agregar consulta")
    panel.get_by_role("button", name="Cerrar panel", exact=True).press("Enter")
    panel.wait_for(state="hidden")
    assert state() == before_swipe
    print("Sheet handles: drag, cancel, snap back, tap, keyboard, no writes OK")
    p.close()

    # Simulated bridge validates UI wiring, not Android authentication or Keystore.
    p = new()
    snap("intro")
    btn("Comenzar encuesta")
    btn("Cancelar")
    btn("Comenzar encuesta")
    p.locator("input[maxlength='40']").fill("Judith")
    btn("Continuar")
    btn("Atrás")
    assert p.locator("input[maxlength='40']").input_value() == "Judith"
    btn("Continuar")
    for step in range(2, 14):
        assert f"{step} de 13" in p.locator("[data-onboarding-page] header").inner_text()
        if step == 13:
            p.get_by_text("Registro diario", exact=True).click()
            p.get_by_text("Prefiero no recibir avisos", exact=True).click()
            btn("Continuar")
        else:
            btn("Omitir")
    btn("Entrar a ATHENE")
    assert state()["profile"]["notifications"] == ["ninguno"]
    assert state()["profile"]["name"] == "Judith"
    p.reload()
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
    assert not p.get_by_role("button", name="Grilla").count()
    btn("Lista")
    p.get_by_role("button", name="13 de diciembre Inicio", exact=True).click()
    p.locator("dialog[open] input[type=date]").fill("2026-12-17")
    btn("Guardar día")
    assert state()["ends"] == {"2026-12-13": "2026-12-17"}
    snap("lista")
    nav("Diario")
    snap("diario")
    open_agenda()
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
    p.get_by_role("button", name="Directorio de psicólogos").click()
    cards = p.locator(".directory-card")
    assert cards.count() == 25
    btn("Presencial")
    p.get_by_label("Provincia o zona").select_option(label="Santa Fe")
    assert cards.count() > 0 and all("Santa Fe" in c for c in cards.all_inner_texts())
    btn("Online")
    assert not p.get_by_label("Provincia o zona").count()
    assert cards.count() == 11
    cards.first.get_by_role("button").click()
    assert cards.first.get_by_role("button").get_attribute("aria-pressed") == "true"
    btn("Favoritos")
    assert cards.count() == 1
    saved = cards.first.locator("a").get_attribute("href")
    assert saved.startswith("https://www.mundopsicologos.com.ar/procard/")
    btn("Cerrar directorio")
    p.reload()
    p.get_by_role("button", name="Directorio de psicólogos").click()
    btn("Favoritos")
    assert (
        cards.count() == 1 and cards.first.locator("a").get_attribute("href") == saved
    )
    cards.first.get_by_role("button").click()
    assert cards.count() == 0
    btn("Limpiar filtros")
    search = p.get_by_role("searchbox")
    search.fill("formosa, AILEN")
    assert cards.count() == 1 and "Werning" in cards.inner_text()
    btn("Borrar búsqueda")
    assert cards.count() == 25 and search.input_value() == ""
    search.fill("ailen")
    assert cards.count() == 1 and "Werning" in cards.inner_text()
    p.locator(".directory-info summary").click()
    assert p.get_by_role("link", name="Consultar el buscador oficial").is_visible()
    btn("Cerrar directorio")
    p.close()
    print("Recovery, midnight, failed write, retry, undo, profile, directory OK")

    p = new()
    fixture = {
        **old,
        "version": 2,
        "profile": {**old["profile"], "endometriosis": "sospecha"},
        "controls": [
            {"type": "PAP", "date": "2026-12-11", "id": "1", "note": "mi nota"},
            {"type": "Vacunación", "date": "2026-12-02", "id": "2", "note": "ajena"},
        ],
        "entries": {
            "2026-12-13": {
                "symptoms": ["Acné"],
                "note": "nota diaria",
                "flow": "Leve",
                "mood": 4,
            }
        },
        "ends": {"2026-12-13": "2026-12-16"},
    }
    put(json.dumps(fixture))
    p.locator(".home-agenda").wait_for()
    assert not p.locator(".care-paths").count()
    assert p.locator(".dock a").count() == 5
    snap("hoy21")

    def check_support(phrase):
        previous = state()
        p.get_by_role("button", name="Directorio de psicólogos").click()
        guide = p.locator(".contact-guide")
        assert not guide.locator("blockquote").is_visible()
        guide.locator("summary").click()
        assert phrase in guide.locator("blockquote").inner_text()
        assert p.get_by_role("searchbox").input_value() == ""
        btn("Cerrar directorio")
        assert previous == state()

    check_support("espacio para hablar")
    nav("VPH")
    assert "no significa que tengas cáncer" in p.locator("main").inner_text()
    check_support("personas con VPH")
    p.get_by_role("button", name="Agregar estudio").wait_for()
    assert p.locator(".care-timeline").inner_text().find("PAP") >= 0
    assert "ajena" not in p.locator("main").inner_text()
    assert p.locator("#hello").inner_text() == "VPH"
    assert p.locator(".dock [aria-current]").all_text_contents() == ["VPH"]
    btn("Vacunas")
    assert "ajena" not in p.locator("main").inner_text()
    btn("Agregar vacuna")
    form = p.locator("dialog[open]")
    assert not form.locator("textarea").count()
    form.get_by_label("Vacuna contra el VPH").select_option(label="Gardasil 9")
    form.get_by_role("combobox", name="Dosis", exact=True).select_option(label="2.ª dosis")
    form.get_by_label("Estado").select_option(label="Aplicada")
    p.locator("dialog[open] input[type=date]").fill("2026-12-14")
    btn("Guardar control")
    assert any(
        c.get("topic") == "vph" and c["type"] == "Vacunación" and c["hpvDose"] == "2.ª dosis" and c["hpvVaccine"] == "Gardasil 9" for c in state()["controls"]
    )
    btn("Consultas")
    btn("Agregar consulta")
    assert not form.locator("textarea").count()
    form.get_by_label("Motivo de la consulta").select_option(label="Revisión del test de VPH o PAP")
    form.locator("input[type=date]").fill("2026-12-14")
    btn("Guardar control")
    assert any(c.get("hpvReason") == "Revisión del test de HPV o PAP" for c in state()["controls"])
    btn("Agregar consulta")
    p.evaluate("window.dispatchEvent(new Event('athene-back',{cancelable:true}))")
    p.locator("dialog[open]").wait_for(state="hidden")
    btn("Estudios")
    assert "Vacunación" not in p.locator(".care-timeline").inner_text()
    put(json.dumps(fixture))
    p.get_by_role("button", name="Agregar estudio").wait_for()
    snap("vph21")
    btn("Agregar estudio")
    assert form.locator("select").first.locator("option").all_text_contents() == ["Test de VPH","PAP","Colposcopía","Biopsia cervical"]
    p.locator("main form input[type=date]").fill("2026-12-15")
    p.get_by_role("combobox", name="Estado").select_option(label="Realizado")
    p.get_by_label("Resultado del informe").fill("informe de prueba")
    p.get_by_label("Próximo paso indicado").fill("revisar en consulta")
    btn("Guardar control")
    assert len(state()["controls"]) == 3
    p.reload()
    p.get_by_text("Resultado · informe de prueba", exact=True).wait_for()
    p.get_by_text("Preparar mis preguntas", exact=True).click()
    btn("Controles")
    btn("Mostrar resumen")
    report = p.locator("dialog[open]").inner_text()
    assert (
        "PAP" in report
        and "Test de VPH" in report
        and "mi nota" not in report
        and "informe de prueba" not in report
        and "Vacunación" not in report
    )
    swipe_handle(94)
    btn("Resultados y próximos pasos")
    btn("Mostrar resumen")
    assert "informe de prueba" in p.locator("dialog[open]").inner_text()
    btn("Cerrar resumen")
    nav("Hoy")
    nav("Endometriosis")
    check_support("dolor persistente")
    p.get_by_label("Fecha del registro").wait_for()
    snap("endo21")
    p.get_by_label("Fecha del registro").fill("2026-12-13")
    btn("Registrar dolor y síntomas")
    snap("pain21")
    p.locator("dialog[open]").get_by_role("button", name="6", exact=True).click()
    btn("Dolor al evacuar")
    btn("Tuve que parar")
    p.locator("dialog[open] textarea").fill("descansé")
    btn("Guardar día")
    assert state()["ends"] == fixture["ends"] and state()["periods"] == old["periods"]
    day = state()["entries"]["2026-12-13"]
    assert (
        day["pain"] == "6"
        and day["note"] == "nota diaria"
        and day["flow"] == "Leve"
        and day["mood"] == 4
        and day["symptoms"] == ["Acné", "Dolor al evacuar"]
    )
    p.reload()
    p.get_by_label("Fecha del registro").wait_for()
    btn("Registrar dolor y síntomas")
    btn("0")
    btn("Guardar día")
    assert p.locator(".pain-summary strong").first.inner_text() == "1 de 2"
    snap("endo-data21")
    p.get_by_text("Preparar mis preguntas", exact=True).click()
    btn("Dolor e impacto")
    btn("Síntomas")
    btn("Mostrar resumen")
    report = p.locator("dialog[open]").inner_text()
    assert (
        "Dolor 0/10" in report
        and "Dolor 6/10" in report
        and "Dolor al evacuar" in report
        and "nota diaria" not in report
        and "descansé" not in report
        and "Acné" not in report
    )
    btn("Cerrar resumen")
    nav("Hoy")
    nav("Perfil")
    p.get_by_role("switch", name="Portada discreta").click()
    nav("Hoy")
    assert p.locator(".care-paths").count() == 0
    assert not p.locator(".support-short").count()
    assert not p.locator(".cala-story").count()
    expected_discreet = ["Hoy", "Calendario", "Diario", "Salud"]
    def check_discreet_dock():
        assert p.locator(".dock a").evaluate_all("links => links.map(a => a.getAttribute('aria-label'))") == expected_discreet

    check_discreet_dock()
    nav("Calendario")
    check_discreet_dock()
    nav("Diario")
    check_discreet_dock()
    nav("Salud")
    check_discreet_dock()
    nav("VPH")
    p.get_by_text("Resultado · informe de prueba", exact=True).wait_for()
    check_discreet_dock()
    assert p.locator(".dock [aria-current]").all_text_contents() == ["Salud"]
    assert p.title() == "Salud · ATHENE"
    nav("Salud")
    nav("Endometriosis")
    check_discreet_dock()
    assert p.locator(".dock [aria-current]").all_text_contents() == ["Salud"]
    nav("Perfil")
    p.get_by_role("switch", name="Portada discreta").click()
    btn("Cerrar perfil")
    assert p.locator(".dock a").evaluate_all("links => links.map(a => a.getAttribute('aria-label'))") == ["Hoy", "Calendario", "Diario", "VPH", "Endometriosis"]
    p.close()
    print(
        "VPH + endometriosis: old data, filtering, reload, private summaries, discreet cover OK"
    )

    p = new(412, 815)
    demo = {
        **old,
        "profile": {"name": None, "completedAt": "2026-12-01"},
        "periods": ["2026-11-27"],
        "entries": {
            "2026-12-18": {
                "mood": 1,
                "energy": None,
                "symptoms": [],
                "note": "Prueba de café",
            }
        },
    }
    put(json.dumps(demo))
    p.locator("#hello").wait_for()
    nav("Diario")
    p.locator(".diary-check").wait_for()
    assert "Empezar pausa" not in p.locator("main").inner_text()
    assert "Prueba de café" not in p.locator("main").inner_text()
    snap("Diario-claro")
    btn("Tema oscuro")
    snap("Diario-oscuro")
    p.get_by_role("radio", name="Bien", exact=True).locator("..").click()
    p.get_by_role("radio", name="Media", exact=True).locator("..").click()
    p.locator("#save-slot .save-check").wait_for()
    assert p.locator(".mast").evaluate("el => el.scrollWidth <= el.clientWidth")
    assert state()["entries"]["2026-12-19"]["energy"] == 3
    assert state()["entries"]["2026-12-19"]["mood"] == 4
    p.get_by_role("button", name="Escribir una nota").click()
    p.locator("dialog[open] textarea").fill("Texto del sábado")
    snap("Escribir")
    btn("Guardar nota")
    p.get_by_role("button", name="Síntomas y ciclo").click()
    assert p.locator("dialog[open] textarea").count() == 0
    btn("Cólicos")
    btn("Guardar día")
    p.reload()
    p.locator(".diary-check").wait_for()
    assert "Texto del sábado" not in p.locator("main").inner_text()
    assert (
        state()["entries"]["2026-12-19"]["note"] == "Texto del sábado"
        and state()["entries"]["2026-12-19"]["mood"] == 4
    )
    p.evaluate("window.scrollTo(0,0)")
    snap("Diario-con-registros")
    btn("Quitar selección de energía")
    assert state()["entries"]["2026-12-19"]["energy"] is None
    scale = p.locator('[data-scale="energy"] .diary-scale').bounding_box()
    p.mouse.move(scale["x"] + 5, scale["y"] + 20)
    p.mouse.down()
    p.mouse.move(scale["x"] + scale["width"] / 2, scale["y"] + 20, steps=5)
    p.mouse.up()
    assert state()["entries"]["2026-12-19"]["energy"] == 3
    assert not p.locator("#date-options").is_visible()
    btn("Elegir fecha")
    assert p.get_by_role("button", name="Día siguiente").is_disabled()
    p.get_by_label("Fecha del diario").fill("2026-12-15")
    assert "15 de diciembre" in p.locator(".diary-nav").inner_text()
    p.get_by_label("Fecha del diario").fill("2026-12-21")
    assert "15 de diciembre" in p.locator(".diary-nav").inner_text()
    btn("Hoy")
    btn("Día anterior")
    p.get_by_role("radio", name="Baja", exact=True).locator("..").click()
    assert (
        state()["entries"]["2026-12-18"]["energy"] == 2
        and state()["entries"]["2026-12-19"]["energy"] == 3
    )
    btn("Hoy")
    p.get_by_text("Historial y notas", exact=True).click()
    p.get_by_label("Buscar en el diario").fill("cafe")
    assert p.locator(".diary-tools .setting").count() == 1
    p.get_by_text("Historial y notas", exact=True).click()
    p.get_by_text("Resumen de 7 días", exact=True).click()
    assert "2,5 de 5" in p.locator(".diary-tools").inner_text()
    btn("30 días")
    p.get_by_text("Resumen de 30 días", exact=True).scroll_into_view_if_needed()
    p.evaluate("window.scrollTo(0,document.body.scrollHeight)")
    snap("Resumen")
    assert not p.get_by_role("button", name="Directorio de psicólogos").count()
    btn("Día anterior")
    p.get_by_role("button", name="Directorio de psicólogos").click()
    btn("Cerrar directorio")
    print(
        "Diary: mood, energy, private note, symptoms, previous date, history, search, summary, directory OK"
    )
    p.close()

    for w, h, theme in [(390, 844, "claro"), (390, 844, "oscuro"), (320, 568, "chico")]:
        p = new(w, h)
        put(json.dumps({**old, "profile": {"completedAt": "2026-01-01"}}))
        p.locator("#hello").wait_for()
        if theme == "oscuro":
            btn("Tema oscuro")
        open_agenda()
        btn("Agregar")
        p.locator("main form input[type=date]").fill("2027-01-05")
        p.get_by_label("Hora local").fill("14:30")
        p.get_by_label("Recordatorio en ATHENE").select_option("1h")
        p.get_by_label("Agregar a Google Calendar").check()
        p.locator(".visit-options").evaluate("e=>e.scrollIntoView({block:'center'})")
        snap("Agendar-" + theme)
        p.get_by_placeholder("Llevar resultados").fill("Nota confidencial")
        btn("Guardar control")
        draft = p.locator("dialog[open]")
        draft.wait_for()
        assert (
            "Nota confidencial" not in draft.inner_text()
            and "ginecológica" not in draft.inner_text()
        )
        assert not p.evaluate("window.calendars")
        assert p.evaluate("JSON.parse(window.notices).alerts") == ["2027-01-05T13:30"]
        assert p.evaluate("document.documentElement.scrollWidth") == w
        assert draft.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        snap("Revisar-" + theme)
        btn("Abrir Google Calendar")
        assert p.evaluate("window.calendars") == ["20270105T173000Z/20270105T180000Z"]
        p.reload()
        p.locator(".visit-calendar").wait_for()
        assert (
            state()["controls"][0]["time"] == "14:30"
            and state()["controls"][0]["reminder"] == "1h"
        )
        assert "13:30" in p.locator(".care-timeline").inner_text()
        btn("Agregar a Google Calendar")
        swipe_handle(98)
        assert not p.evaluate("window.calendars")
        p.locator(".agenda-options summary").first.click()
        btn("Editar")
        p.get_by_label("Hora local").fill("11:45")
        p.get_by_label("Recordatorio en ATHENE").select_option("30m")
        p.evaluate("window.Athene.permitted=()=>false")
        btn("Guardar control")
        assert (
            p.evaluate("window.requested")
            and "Aviso bloqueado" in p.locator(".care-timeline").inner_text()
        )
        assert p.evaluate("JSON.parse(window.notices).alerts") == ["2027-01-05T11:15"]
        p.evaluate(
            "window.Athene.permitted=()=>true;window.dispatchEvent(new Event('athene-settings'))"
        )
        p.get_by_text("Aviso · 5 de enero a las 11:15").wait_for()
        p.locator(".agenda-options summary").first.click()
        btn("Editar")
        p.get_by_role("combobox", name="Estado").select_option("Suspendido")
        btn("Guardar control")
        assert (
            not p.locator(".visit-calendar").count()
            and p.evaluate("window.notices") == ""
        )
        p.locator(".agenda-options summary").first.click()
        p.get_by_role("button", name="Borrar Consulta ginecológica").click()
        btn("Cancelar")
        assert len(state()["controls"]) == 1
        p.get_by_role("button", name="Borrar Consulta ginecológica").click()
        btn("Sí, borrar")
        assert not state()["controls"]
        print(
            "Agenda, consent, private draft, alert, reschedule, blocked permission and cancel OK",
            theme,
        )
        p.close()

    # Legacy profile preferences must neither style the app nor infer a current health condition.
    p = new(390, 844)
    legacy = {
        **old,
        "profile": {"completedAt": "2026-01-01"},
        "settings": {"look": "herbario", "stage": "Embarazo", "paused": True},
    }
    put(json.dumps(legacy))
    p.locator("#hello").wait_for()
    before = state()
    nav("Perfil")
    assert not p.locator("html[data-look]").count()
    assert not p.get_by_text("Mi experiencia", exact=True).count()
    assert not p.get_by_label("Etapa personal", exact=False).count()
    assert not p.get_by_role("combobox", name="Estilo").count()
    cycle_switch = p.get_by_role("switch", name="Seguimiento del ciclo")
    assert cycle_switch.get_attribute("aria-checked") == "false"
    cycle_switch.evaluate("el=>el.scrollIntoView({block:'center'})")
    snap("Perfil-claro")
    btn("Noir, tema oscuro")
    snap("Perfil-oscuro")
    assert before == state()
    cycle_switch.click()
    p.reload()
    cycle_switch.wait_for()
    assert cycle_switch.get_attribute("aria-checked") == "true"
    assert state()["settings"] == {**legacy["settings"], "paused": False}
    nav("Hoy")
    btn("Registrar mi día")
    assert not p.get_by_role("button", name="Náuseas").count()
    p.get_by_text("Más síntomas", exact=True).click()
    btn("Náuseas")
    btn("Sequedad vaginal")
    btn("Sin síntomas")
    btn("Dolor de espalda")
    btn("Guardar día")
    assert state()["entries"]["2026-12-19"]["symptoms"] == ["Dolor de espalda"]
    p.reload()
    btn("Editar mi día")
    assert (
        p.get_by_role("button", name="Dolor de espalda", exact=True).get_attribute(
            "aria-pressed"
        )
        == "true"
    )
    btn("Cancelar")
    p.close()
    print("Retired profile settings, theme, cycle switch and symptoms OK")

    def check_palette(dark):
        # Check resolved colors on the actual home screen, not just CSS tokens.
        colors = p.evaluate("""() => {
          const style = selector => getComputedStyle(document.querySelector(selector));
          return [
            style("body").backgroundColor,
            style(".home-log").backgroundColor,
            style(".home-section-link").color,
            style('.dock a[aria-current="page"]').backgroundColor,
            style(".garden").backgroundImage.split("radial-gradient(").length - 1,
          ];
        }""")
        expected = (
            ["rgb(25, 22, 35)", "rgb(210, 188, 246)", "rgb(211, 185, 247)", "rgb(67, 55, 87)", 2]
            if dark else
            ["rgb(251, 248, 243)", "rgb(82, 51, 109)", "rgb(112, 72, 141)", "rgb(233, 222, 245)", 2]
        )
        assert colors == expected, colors
        # Resolve the offline PNG selected by the app's own theme, not the system.
        art = p.locator(".garden").evaluate("""async root => {
            const css = getComputedStyle(root, "::before");
            const src = css.backgroundImage;
            if (!src.startsWith('url(')) return null;
            const img = new Image();
            img.src = src.slice(4,-1).replaceAll('"', '');
            await img.decode();
            return [img.naturalWidth, img.naturalHeight, css.filter, css.mixBlendMode, src];
        }""")
        assert art and art[:4] == [1170, 1545, "none", "normal"], art
        assert ("luz-de-luna" if dark else "primera-luz") in art[4], art
        assert "linear-gradient" in p.locator(".home-log").evaluate("el => getComputedStyle(el).backgroundImage")

    # A stored dark preference must be applied before the WebView bootstrap.
    p = new()
    put(json.dumps(old))
    p.locator("#hello").wait_for()
    before_theme = state()
    btn("Tema oscuro")
    p.locator("html.dark .home-agenda").wait_for()
    p.reload()
    p.locator("html.dark .home-agenda").wait_for()
    assert p.evaluate("window.themeLog[0]") is True
    check_palette(True)
    assert (
        p.evaluate("getComputedStyle(document.documentElement).colorScheme") == "dark"
    )
    # The cala is painted separately; the support illustration keeps its original paper outline.
    assert p.locator("main dialog.directory:not([open]) img.botanical").count() == 1
    assert p.locator("main img.botanical:visible").evaluate_all(
        """imgs => imgs.length === 1 && imgs.every(img => {
          const css = getComputedStyle(img);
          return css.backgroundImage.includes('image/svg+xml') && !css.filter.includes('invert');
        })"""
    )
    btn("Tema claro")
    p.reload()
    p.locator("html.light .home-agenda").wait_for()
    assert p.evaluate("window.themeLog[0]") is False
    check_palette(False)
    assert (
        p.locator("main img.botanical").first.evaluate(
            "el => getComputedStyle(el).backgroundImage"
        )
        == "none"
    )
    assert state() == before_theme
    p.close()
    print("Dark first frame, light reset and records OK (simulated bridge)")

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

        for t in ["Hoy", "Calendario", "Diario", "Mi agenda", "Perfil"]:
            open_agenda() if t == "Mi agenda" else nav(t)
            check(t)
            if t not in ("Perfil", "Mi agenda"):
                assert p.locator(".dock [aria-current]").all_text_contents() == [t]
                assert p.locator(".dock a").count() == 5
            if t == "Perfil":
                assert not p.locator(".dock").count()
                btn("Cerrar perfil")
                p.locator("#control-list").wait_for()
                nav("Perfil")
            if t == "Hoy":
                assert not p.locator(".care-paths").count()
                assert p.get_by_role("link", name="Ver agenda").is_visible()
                assert p.locator(".home-agenda").bounding_box()["y"] < p.locator(".home-log").bounding_box()["y"]
                assert p.locator(".dock a").evaluate_all("links => links.every(el => el.getBoundingClientRect().height >= 48 && el.getBoundingClientRect().width >= 44)")
                support = p.locator(".home-support")
                assert support.evaluate("""card => {
                    const rows = [...card.querySelectorAll(':scope > div > button.directory-link')];
                    if (rows.length !== 2) return false;
                    const css = getComputedStyle(card);
                    const [first, second] = rows;
                    const a = first.querySelector(':scope > span').getBoundingClientRect();
                    const b = second.querySelector(':scope > span').getBoundingClientRect();
                    const arrowA = first.lastElementChild.getBoundingClientRect();
                    const arrowB = second.lastElementChild.getBoundingClientRect();
                    return css.backgroundImage.includes('linear-gradient') &&
                        rows.every(row => getComputedStyle(row).backgroundColor === 'rgba(0, 0, 0, 0)' &&
                            row.getBoundingClientRect().height >= 76 &&
                            row.scrollWidth <= row.clientWidth + 1) &&
                        Math.abs(a.x - b.x) < 1 &&
                        Math.abs(arrowA.x - arrowB.x) < 1 &&
                        parseFloat(getComputedStyle(first).borderTopWidth) === 0 &&
                        parseFloat(getComputedStyle(second).borderTopWidth) > 0 &&
                        card.getBoundingClientRect().top - document.querySelector('.home-week-section').getBoundingClientRect().bottom >= 12;
                }"""), (w, h, "aligned directory rows")
                week = p.locator(".home-week-section")
                assert week.get_by_role("link", name="Ver diario").is_visible()
                dates = week.locator(".home-week button")
                assert dates.count() == 7
                assert len(set(week.locator(".home-week-day").all_text_contents())) == 7
                assert week.locator('button[aria-current="date"]').count() == 1
                assert dates.evaluate_all("items => Math.max(...items.map(el=>el.getBoundingClientRect().top)) - Math.min(...items.map(el=>el.getBoundingClientRect().top)) < 2")
                assert week.locator('button[data-saved="true"] .home-week-dot').evaluate_all("dots=>dots.every(el=>getComputedStyle(el).visibility==='visible')")
                assert week.locator('button[data-saved="false"] .home-week-dot').evaluate_all("dots=>dots.every(el=>getComputedStyle(el).visibility==='hidden')")
                p.get_by_role("button", name="Directorio de psicólogos").click()
                p.locator(".directory-card").first.wait_for()
                p.evaluate("document.fonts.ready")
                p.locator("dialog.directory[open]").evaluate(
                    """el => Promise.all(el.getAnimations({subtree:true})
                        .filter(a=>a.effect.getTiming().iterations !== Infinity)
                        .map(a=>a.finished.catch(()=>{})))"""
                )
                check("Directorio")
                assert p.locator(".directory-card").evaluate_all(
                    """items => items.length > 0 && items.every(el => {
                        const card = el.getBoundingClientRect()
                        const title = el.querySelector('h3').getBoundingClientRect()
                        const favorite = el.querySelector('button').getBoundingClientRect()
                        const link = el.querySelector('a').getBoundingClientRect()
                        return el.scrollWidth <= el.clientWidth + 1 &&
                          title.left - card.left >= 15 && title.right <= favorite.left &&
                          favorite.right <= card.right && card.right - link.right >= 15 &&
                          favorite.height >= 48 && link.height >= 48
                    })"""
                )
                btn("Cerrar directorio")
                for module in ["VPH", "Endometriosis"]:
                    p.locator(".dock").get_by_role("link", name=module, exact=True).click()
                    check(module)
                    header = p.locator(".care-head.care-head-compact")
                    assert header.bounding_box()["height"] <= 145, (w, module, header.bounding_box())
                    detail_info = header.get_by_role("button", name="Información del seguimiento")
                    assert detail_info.bounding_box()["height"] >= 44
                    assert not p.locator("#care-info").is_visible()
                    detail_info.click()
                    assert p.locator("#care-info").is_visible()
                    detail_info.click()
                    assert not p.locator("#care-info").is_visible()
                    assert p.locator(".dock [aria-current]").all_text_contents() == [module]
                    if w == 320 or (w == 390 and h == 844):
                        snap("test-" + str(w) + module)
                    nav("Hoy")
            if t == "Calendario":
                assert p.locator("figure .seg button").all_text_contents() == ["Circular", "Lista"]
                btn("Lista")
                check("Lista")
                btn("Circular")
                p.locator('[data-date="2026-12-13"] path').click()
                check("Modal")
                btn("Cancelar")
        if w == 360 and h == 640:
            p.add_style_tag(content="html{font-size:200%!important}")
            for t in ["Hoy", "Calendario", "Diario", "Mi agenda", "Perfil"]:
                open_agenda() if t == "Mi agenda" else nav(t)
                check("200% " + t)
                snap("large-" + t)
                if t == "Hoy":
                    for module in ["VPH", "Endometriosis"]:
                        nav(module)
                        check("200% " + module)
                        nav("Hoy")
        print(w, h, "ok", flush=True)
        p.close()
    if os.getenv("ATHENE_PREVIOUS_APK"):
        new_apk = z
        with zipfile.ZipFile(os.environ["ATHENE_PREVIOUS_APK"]) as z:
            p = new(360, 800)
            p.locator("main").first.wait_for()
            if p.get_by_role("button", name="Comenzar encuesta").count():
                btn("Comenzar encuesta")
                p.locator("input[maxlength='40']").fill("Prueba")
                btn("Continuar")
                for _ in range(12):
                    btn("Omitir")
                btn("Entrar a ATHENE")
            else:
                p.locator("input[maxlength='40']").fill("Prueba")
                btn("Comenzar")
            btn("Registrar mi día")
            btn("Cólicos")
            p.locator("dialog[open] textarea").fill("dato anterior")
            btn("Guardar día")
            nav("Salud")
            btn("Agregar")
            p.locator("main form select").first.select_option(label="Colposcopía")
            p.locator("main form input[type=date]").fill("2026-12-14")
            btn("Guardar control")
            prior = state()
            prior["settings"] = {
                **prior.get("settings", {}),
                "look": "cuaderno",
                "stage": "Posparto",
            }
            put(json.dumps(prior))
            p.locator("#control-list").wait_for()
            before = state()
        z = new_apk
        p.goto(url)
        p.locator(".home-agenda").wait_for()
        assert before == state()
        nav("Perfil")
        p.get_by_role("button", name="Encuesta inicial").click()
        assert p.locator("dialog[open] input").input_value() == "Prueba"
        btn("Continuar")
        p.get_by_text("25 a 34 años", exact=True).click()
        btn("Continuar")
        for _ in range(11):
            btn("Conservar")
        btn("Guardar cambios")
        updated = state()
        assert updated["profile"]["ageRange"] == "25-34"
        for k in ("controls", "periods", "entries", "settings"):
            assert before[k] == updated[k]
        for label in ("VPH", "Endometriosis"):
            switch = p.get_by_role("switch", name=label, exact=True)
            if switch.get_attribute("aria-checked") != "true":
                switch.click()
        btn("Cerrar perfil")
        assert not p.locator("html[data-look]").count()
        nav("VPH")
        p.locator(".agenda-options summary").first.click()
        btn("Editar")
        p.get_by_role("combobox", name="Estado").select_option(
            label="Resultado pendiente"
        )
        btn("Guardar control")
        btn("Ver solo resultados pendientes (1)")
        p.locator(".agenda-options summary").first.click()
        btn("Editar")
        p.get_by_role("combobox", name="Estado").select_option(label="Revisado")
        p.get_by_label("Resultado del informe").fill("informe ficticio")
        btn("Guardar control")
        assert state()["controls"][0]["id"] == before["controls"][0]["id"]
        assert len(state()["controls"]) == 1
        nav("Hoy")
        nav("Hoy")
        nav("Endometriosis")
        btn("Registrar dolor y síntomas")
        btn("8")
        p.locator("dialog[open] textarea").fill("descanso")
        btn("Guardar día")
        after = state()
        assert after["entries"]["2026-12-19"]["note"] == "dato anterior"
        assert after["entries"]["2026-12-19"]["symptoms"] == ["Cólicos"]
        assert after["entries"]["2026-12-19"]["relief"] == "descanso"
        nav("Hoy")
        nav("Perfil")
        p.get_by_text("Crear copia cifrada", exact=True).click()
        p.locator("input[type=password]:visible").first.fill("pruebas-locales-2026")
        p.locator("input[type=password]:visible").last.fill("pruebas-locales-2026")
        btn("Cifrar y descargar")
        p.get_by_text("Confirmá dónde guardar", exact=False).wait_for()
        backup = p.evaluate("window.saved")
        p.close()
        p = new()
        p.get_by_text("Restaurar una copia", exact=True).click()
        p.locator("input[type=file]").set_input_files(
            {
                "name": "test.athene",
                "mimeType": "application/json",
                "buffer": backup.encode(),
            }
        )
        p.locator("input[type=password]:visible").fill("pruebas-locales-2026")
        btn("Verificar copia")
        btn("Confirmar restauración")
        p.locator(".home-agenda").wait_for()
        restored = state()
        assert (
            restored["settings"]["look"] == "cuaderno"
            and restored["settings"]["stage"] == "Posparto"
        )
        assert not p.locator("html[data-look]").count()
        for k in ("controls", "periods", "entries", "profile"):
            assert restored[k] == after[k], k
        print(
            "Previous APK resources → current resources → backup → restore OK (simulated Android bridge)"
        )
        p.close()

    p = new()
    put(json.dumps(old))
    assert p.locator(".home-health").bounding_box()["y"] < p.locator(".home-week-section").bounding_box()["y"]
    p.get_by_role("button", name="Mi equipo", exact=True).click()
    btn("Agregar contacto")
    p.get_by_label("Nombre", exact=True).fill("Profesional de prueba")
    p.get_by_label("Especialidad", exact=True).fill("Ginecología")
    btn("Guardar contacto")
    p.get_by_text("Profesional de prueba", exact=True).wait_for()
    health_modal = p.get_by_role("dialog", name="Mi salud", exact=True)
    def change_health(name):
        health_modal.locator(".health-current").click()
        health_modal.locator(".health-choices").get_by_role("button", name=name, exact=True).click()
        assert health_modal.locator(".health-current").get_attribute("aria-expanded") == "false"
    change_health("Estudios")
    btn("Agregar estudio")
    p.get_by_label("Nombre", exact=True).fill("Informe de prueba")
    p.locator("dialog.personal-health input[type=file]").set_input_files({
        "name":"PAP_dic.pdf", "mimeType":"application/pdf", "buffer":b"%PDF-1.4\n%%EOF\n"
    })
    category = health_modal.get_by_role("combobox",name="Categoría",exact=True)
    health_modal.get_by_text("PAP_dic.pdf",exact=False).first.wait_for()
    assert category.input_value() == "PAP"
    category.select_option(label="Otro")
    btn("Guardar estudio")
    p.get_by_text("Informe de prueba", exact=True).wait_for()
    assert state()["documents"][0]["file"]["mime"] == "application/pdf"
    assert state()["careTeam"][0]["name"] == "Profesional de prueba"
    assert state()["documents"][0]["category"] == "Otro"
    health_modal.get_by_role("combobox", name="Filtrar por categoría").select_option(label="Otro")
    change_health("Historia")
    p.get_by_text("Informe de prueba", exact=True).wait_for()
    health_modal = p.get_by_role("dialog", name="Mi salud", exact=True)
    change_health("Estadísticas")
    health_modal.get_by_text("Dolor medio", exact=True).wait_for()
    btn("Cerrar mi salud")
    health_modal.wait_for(state="hidden")
    p.locator(".home-health").get_by_role("button", name="Estadísticas", exact=True).click()
    health_modal.get_by_text("Dolor medio", exact=True).wait_for()
    btn("Cerrar mi salud")
    health_modal.wait_for(state="hidden")
    p.reload()
    assert state()["documents"][0]["title"] == "Informe de prueba"
    p.locator(".home-health").get_by_role("button", name="Tratamientos", exact=True).click()
    def health_btn(name):
        health_modal.get_by_role("button", name=name, exact=True).click()
    health_btn("Agregar tratamiento")
    health_modal.get_by_label("Nombre del tratamiento", exact=True).fill("EjemploA28")
    health_modal.get_by_label("Fecha de inicio", exact=True).fill("2026-12-16")
    health_btn("Guardar tratamiento")
    health_btn("Realizado")
    assert state()["treatments"][0]["logs"] == {"2026-12-19":"Realizado"}
    health_modal.get_by_label("Fecha del registro", exact=True).fill("2026-12-17")
    health_btn("Omitido")
    assert len(state()["treatments"][0]["logs"]) == 2
    health_btn("Desmarcar este día")
    health_btn("Editar tratamiento")
    health_modal.get_by_label("Fecha de fin (opcional)",exact=True).fill("2026-12-18")
    health_btn("Guardar tratamiento")
    health_modal.get_by_role("alert").first.wait_for()
    health_btn("Cancelar")
    change_health("Ficha médica")
    assert health_modal.locator(".health-choices").is_hidden()
    for width, scale, dark in [(320, "extra", True), (390, "normal", True), (430,"large",False)]:
        p.set_viewport_size({"width":width,"height":844})
        p.evaluate("([s,d])=>{document.documentElement.dataset.textScale=s;document.documentElement.classList.toggle('dark',d)}",[scale,dark])
        assert health_modal.evaluate("(el)=>el.scrollWidth <= el.clientWidth+1")
        assert health_modal.locator(".health-switch").bounding_box()["height"] < 100
        assert "Ficha médica" in health_modal.locator(".health-current").inner_text()
    p.set_viewport_size({"width":390,"height":844})
    p.evaluate("()=>{document.documentElement.dataset.textScale='normal';document.documentElement.classList.add('dark')}")
    health_modal.locator(".health-current").click()
    assert health_modal.locator(".health-choices button").count() == 6
    assert health_modal.locator(".health-choices").evaluate("(el)=>el.scrollWidth <= el.clientWidth+1")
    health_modal.locator(".health-current").press("Escape")
    health_modal.locator(".health-choices").wait_for(state="hidden")
    print("Compact navigation: 320/390/430, themes and enlarged type OK",flush=True)
    health_btn("Completar ficha")
    health_modal.get_by_label("Alergias y reacciones", exact=True).fill("Dato de ejemplo")
    health_btn("Guardar ficha")
    health_modal.get_by_text("Dato de ejemplo",exact=True).wait_for()
    change_health("Estadísticas")
    health_btn("7 días")
    health_modal.get_by_text("Comparar períodos",exact=True).wait_for()
    assert health_modal.locator("table").count() == 1
    assert health_modal.evaluate("(el)=>el.scrollWidth <= el.clientWidth+1")
    btn("Cerrar mi salud")
    health_modal.wait_for(state="hidden")
    p.reload()
    p.locator(".home-health").wait_for()
    restored_health = state()
    assert restored_health["treatments"][0]["logs"] == {"2026-12-19":"Realizado"}
    assert restored_health["documents"][0]["category"] == "Otro"
    assert restored_health["medicalCard"]["allergies"] == "Dato de ejemplo"
    assert restored_health["careTeam"][0]["name"] == "Profesional de prueba"
    assert restored_health["documents"][0]["title"] == "Informe de prueba"
    print("Treatment log, medical card, range comparison and reload OK",flush=True)
    btn("Buscar en ATHENE")
    p.get_by_role("searchbox", name="Buscar registros, secciones y especialistas").fill("informe de prueba")
    p.get_by_role("button", name="Informe de prueba", exact=False).click()
    p.locator(".personal-page").wait_for()
    assert p.locator("[data-search-target=true]").get_by_text("Informe de prueba").count()==1
    btn("Buscar en ATHENE")
    p.get_by_role("searchbox", name="Buscar registros, secciones y especialistas").fill("Profesional de prueba")
    p.get_by_role("button", name="Profesional de prueba", exact=False).click()
    p.locator("[data-search-target=true]").get_by_text("Profesional de prueba", exact=True).wait_for()
    nav("Hoy")
    btn("Perfil") if p.get_by_role("button", name="Perfil", exact=True).count() else nav("Perfil")
    p.get_by_label("Tamaño del texto", exact=True).select_option("large")
    p.locator('html[data-text-scale="large"]').wait_for()
    p.get_by_role("switch",name="Mayor contraste",exact=False).click()
    p.locator("html[data-extra-contrast]").wait_for()
    p.get_by_label("Tamaño del texto", exact=True).select_option("normal")
    p.close()
    print("Personal health: contacts, encrypted study, history and analytics OK", flush=True)
    b.close()
