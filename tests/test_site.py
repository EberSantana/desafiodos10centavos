"""Rodar: python3 tests/test_site.py"""
import functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"

def page(b, width=1200, scheme="light"):
    ctx = b.new_context(viewport={"width": width, "height": 850}, color_scheme=scheme)
    ctx.route("**/fonts.g*/**", lambda r: r.abort())
    p = ctx.new_page(); p.errors = []; p.on("pageerror", lambda e: p.errors.append(str(e)))
    p.set_default_timeout(5000); p.goto(URL); return p
txt = lambda p, s: p.inner_text(s).replace("\u00a0", " ")

def test_metas_e_soma(b):
    p = page(b)
    for step, total in ((5, "3.159,45"), (10, "6.283,50"), (20, "12.531,60"), (40, "25.027,80")):
        p.click(f'[data-s="{step}"]'); assert txt(p, "#goal") == "R$ " + total
        full = {"step": step, "done": {str(step): {str(i): "2027-01-01" for i in range(354)}}, "amt": ""}
        p.fill("#code", json.dumps(full)); p.click("#restore"); assert txt(p, "#saved") == "R$ " + total
    assert not p.errors, p.errors

def test_sugestao_desfazer_e_recarga(b):
    p = page(b); p.fill("#amt", "50,00"); p.click("#ask button.main"); p.click("#paint")
    assert txt(p, "#saved") == "R$ 49,80"
    p.reload(); assert txt(p, "#saved") == "R$ 49,80"
    p.click('[data-i="0"]'); assert txt(p, "#saved") == "R$ 49,70"
    p.click("#undo"); assert txt(p, "#saved") == "R$ 49,80"

def test_backup_invalido_nao_apaga(b):
    p = page(b); p.click('[data-i="0"]'); p.fill("#code", '{"x":1}'); p.click("#restore")
    assert "não é um backup válido" in txt(p, "#msg") and txt(p, "#saved") == "R$ 0,10"

def test_abre_sem_internet(b):
    p = page(b); p.click('[data-i="0"]'); p.evaluate("navigator.serviceWorker.ready.then(()=>1)"); p.wait_for_timeout(500)
    p.context.set_offline(True); p.reload(); assert txt(p, "#saved") == "R$ 0,10"

def test_sw_preserva_cache_dos_outros_apps(b):
    p = page(b); p.evaluate("caches.open('cofrinho-v3').then(()=>navigator.serviceWorker.getRegistration()).then(r=>r&&r.unregister())")
    p.reload(); p.evaluate("navigator.serviceWorker.ready.then(()=>1)"); p.wait_for_timeout(500)
    assert "cofrinho-v3" in p.evaluate("caches.keys()")

def test_sem_rolagem_lateral(b):
    for w, s in ((360, "dark"), (390, "light"), (768, "dark"), (1200, "light")):
        p = page(b, w, s); p.click('[data-k="5"]')
        assert p.evaluate("document.documentElement.scrollWidth") <= w

def test_arquivos_do_app_existem(b):
    m = json.loads((ROOT / "manifest.webmanifest").read_text())
    assert all((ROOT / i["src"]).exists() for i in m["icons"])

if __name__ == "__main__":
    bad = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for n, f in [(k, v) for k, v in globals().items() if k.startswith("test_")]:
            try: f(b); print("ok   ", n)
            except Exception as e: bad += 1; print("FALHA", n, repr(e)[:300])
    sys.exit(bad > 0)
