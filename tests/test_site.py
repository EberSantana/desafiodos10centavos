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

GS = "https://script.google.com/macros/s/ABC-123/exec"
def planilha(p, done, step=40, chave="segredo"):
    """Simula o Apps Script (a lógica real é testada em test_script.js)."""
    calls = []
    def h(route):
        q = json.loads(route.request.post_data); calls.append(q)
        if q["chave"] != chave: r = {"erro": "chave"}
        elif q["step"] != step: r = {"erro": "meta", "step": step}
        else:
            for k, v in q["mudancas"].items(): done.pop(k, None) if v is None else done.__setitem__(k, v)
            r = {"ok": True, "step": step, "done": done}
        route.fulfill(json=r, headers={"Access-Control-Allow-Origin": "*"})
    p.context.route(GS, h); return calls
def ligar(p, chave="segredo"):
    p.click("#plan summary"); p.fill("#purl", GS); p.fill("#pkey", chave); p.click("#pform button")

def test_planilha_junta_os_dois_lados(b):
    p = page(b); done = {"1": "2027-01-03", "5": "sem-data"}; planilha(p, done)
    p.click('[data-i="0"]'); ligar(p); p.wait_for_selector("#pon:not([hidden])")
    assert set(done) == {"0", "1", "5"} and txt(p, "#saved") == "R$ 2,70"
    p.click('[data-i="1"]'); p.wait_for_timeout(1600); assert set(done) == {"0", "5"}
    del done["5"]; p.click("#psync"); p.wait_for_timeout(300); assert txt(p, "#saved") == "R$ 0,10"
    p.reload(); p.wait_for_timeout(400); assert p.is_visible("#pon") and txt(p, "#saved") == "R$ 0,10"
    p.click("#poff"); p.click('[data-i="2"]'); p.wait_for_timeout(1500); assert set(done) == {"0"}
    assert not p.errors, p.errors

def test_planilha_chave_errada_e_meta_diferente(b):
    p = page(b); done = {"1": "2027-01-03"}; planilha(p, done)
    ligar(p, "errada"); p.wait_for_timeout(300); assert "recusou a chave" in txt(p, "#pmsg") and p.is_visible("#pform")
    p.click('[data-s="10"]'); p.click('[data-i="0"]'); p.fill("#pkey", "segredo"); p.click("#pform button"); p.wait_for_timeout(300)
    assert "R$ 25.027,80" in txt(p, "#pmsg") and txt(p, "#saved") == "R$ 0,10" and set(done) == {"1"}

def test_planilha_sem_conexao_envia_depois(b):
    p = page(b); done = {}; planilha(p, done); ligar(p); p.wait_for_selector("#pon:not([hidden])")
    p.context.unroute(GS); p.context.route(GS, lambda r: r.abort()); p.click('[data-i="0"]'); p.wait_for_timeout(1600)
    assert "Sem conexão" in txt(p, "#pmsg") and not done
    p.context.unroute(GS); planilha(p, done); p.click("#psync"); p.wait_for_timeout(300); assert set(done) == {"0"}

def test_backup_nao_leva_a_chave(b):
    p = page(b); planilha(p, {}); ligar(p); p.wait_for_selector("#pon:not([hidden])")
    p.evaluate("void (navigator.clipboard.writeText=()=>Promise.reject())"); p.click("#copy"); p.wait_for_timeout(200)
    assert "done" in p.input_value("#code") and "segredo" not in p.input_value("#code")

def test_sem_rolagem_lateral(b):
    for w, s in ((360, "dark"), (390, "light"), (768, "dark"), (1200, "light")):
        p = page(b, w, s); p.click('[data-k="5"]'); p.click("#plan summary")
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
