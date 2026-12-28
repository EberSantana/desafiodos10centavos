"""Gera apps-script/Index.html a partir do index.html do site. Rodar: python3 apps-script/gerar.py"""
import pathlib, re
raiz = pathlib.Path(__file__).resolve().parent.parent
s = (raiz / "index.html").read_text(encoding="utf8")
# O Apps Script define título e viewport e não serve ícones nem manifesto.
s = re.sub(r'<(meta (name|property)|link rel="(canonical|manifest|icon|apple-touch-icon)")[^>]*>\n?', "", s)
s = s.replace("<head>", '<head><base target="_blank">', 1)
(raiz / "apps-script" / "Index.html").write_text(s, encoding="utf8")
