import json, html, sys, os, datetime
sys.path.insert(0, os.path.dirname(__file__))
from datos import GUIAS, PINES, F

WEB = '/home/claude/velans'
E = html.escape
def n(x): return f'{x:,}'.replace(',', '.')

FRASE = {'calorias-bebidas-bar':'una caña y un vermut','desayunos-ligeros-de-bar':'un café con leche y una tostada con tomate','tapas-mas-ligeras':'unas bravas y dos cañas','calorias-roscon-turron-dulces-navidad':'una porción de roscón con chocolate','menu-del-dia-ligero':'crema de verduras y merluza a la plancha'}
CSS = open(os.path.join(os.path.dirname(__file__), 'guia.css')).read()

def fila(x, maxk):
    w = max(4, round(100 * x['k'] / maxk))
    po = f'<small>{E(x["po"])}</small>' if x.get('po') else ''
    return f'<tr><th scope="row">{E(x["n"])}{po}</th><td class="bar"><span style="width:{w}%"></span></td><td class="k">{n(x["k"])} <small>kcal</small></td></tr>'

def tabla(items, titulo):
    m = max(x['k'] for x in items) or 1
    return f'<table><caption>{E(titulo)}</caption><thead><tr><th scope="col">Qué</th><th scope="col"><span class="sr">Comparación</span></th><th scope="col">Calorías</th></tr></thead><tbody>' + ''.join(fila(x, m) for x in items) + '</tbody></table>'

def pagina(g, otras):
    cuerpo = []
    if 'tabla' in g: cuerpo.append(tabla(g['tabla'], g['tabla_titulo']))
    if 'grupos' in g:
        for t, items in g['grupos']: cuerpo.append(tabla(items, t))
    if 'combos' in g:
        cuerpo.append(tabla([{'n': c['n'], 'k': c['k'], 'po': ''} for c in g['combos']], 'Combinaciones sumadas' if 'tabla' in g or 'grupos' in g else g['tabla_titulo']))
    claves = ''.join(f'<li>{E(c)}</li>' for c in g['claves'])
    faq = ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in g['faq'])
    ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in g['faq']]}
    rel = ''.join(f'<li><a href="{o["slug"]}.html">{E(o["h1"])}</a></li>' for o in otras)
    url = f'https://velans.es/{g["slug"]}.html'
    return f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(g["titulo"])} · Velan’s Fitness</title>
<meta name="description" content="{E(g["desc"])}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{E(g["h1"])}"><meta property="og:description" content="{E(g["desc"])}"><meta property="og:url" content="{url}"><meta property="og:type" content="article">
<meta name="theme-color" content="#111216">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="fitness/fonts/outfit.woff2" as="font" type="font/woff2" crossorigin>
<style>{CSS}</style>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head><body>
<header><div class="wrap bar"><a class="brand" href="/"><img src="velans-v-metal.png" alt="" width="32" height="32"><span>Velan’s <small>Fitness</small></span></a><a class="btn" href="app/">Abrir la app</a></div></header>
<main class="wrap">
<p class="kicker"><a href="/">Guías</a> · Calorías reales</p>
<h1>{E(g["h1"])}</h1>
<p class="lead">{E(g["intro"])}</p>
{''.join(cuerpo)}
<p class="nota">Cifras orientativas por ración habitual en España, sacadas de la misma base de datos que usa la app. Cada bar sirve a su manera: tómalas como referencia, no como valor exacto.</p>
<h2>Lo que conviene saber</h2>
<ul class="claves">{claves}</ul>
<aside class="cta"><h2>Apúntalo hablando</h2><p>Di «{E(FRASE[g["slug"]])}» en Velan’s Fitness y lo suma a tu día con sus calorías y macros. Gratis y sin registro.</p><a class="btn" href="app/">Probar Velan’s Fitness</a></aside>
<h2>Preguntas frecuentes</h2>
{faq}
<h2>Más guías</h2>
<ul class="rel">{rel}</ul>
</main>
<footer><div class="wrap"><span>© 2026 Velan’s Fitness</span> · <a href="privacidad-app.html">Privacidad</a> · <a href="aviso-legal.html">Aviso legal</a></div></footer>
</body></html>
'''

for g in GUIAS:
    otras = [o for o in GUIAS if o is not g]
    open(f'{WEB}/{g["slug"]}.html', 'w').write(pagina(g, otras))
print('páginas', len(GUIAS))

# ── Pines ──
PIN_CSS = open(os.path.join(os.path.dirname(__file__), 'pin.css')).read()
def pin_html(p):
    if p['tipo'] == 'ranking':
        m = max(x['k'] for x in p['items'])
        filas = ''.join(f'<li><div class="row"><span class="nm">{E(x["n"])}</span><b>{n(x["k"])}<small> kcal</small></b></div><div class="tr"><i style="width:{max(3, round(100*x["k"]/m))}%"></i></div></li>' for x in p['items'])
        body = f'<ol class="rank n{len(p["items"])}">{filas}</ol>'
    else:
        a, b = p['a'], p['b']
        ga = a['k'] <= b['k']
        def lado(x, light):
            return f'<div class="vs-c {"light" if light else "heavy"}"><div class="num">{n(x["k"])}</div><div class="u">kcal</div><div class="nm">{E(x["n"])}</div>{'<div class="po">'+E(x["po"])+'</div>' if x.get("po") and x["po"].lower()!=x["n"].lower() else ''}</div>'
        body = f'<div class="vs">{lado(a, ga)}<div class="vs-x">vs</div>{lado(b, not ga)}</div>'
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{PIN_CSS}</style></head><body><div class="pin">
<div class="top"><img src="file://{WEB}/velans-v-metal.png"><span>Velan’s <em>Fitness</em></span></div>
<h1>{E(p["titulo"])}</h1><p class="sub">{E(p["sub"])}</p>
{body}
<p class="dato">{E(p["dato"])}</p>
<div class="foot"><div class="mic">🎙</div><div><b>Apúntalo hablando</b><span>velans.es · gratis y sin registro</span></div></div>
</div></body></html>'''

os.makedirs(f'{WEB}/img/pines/fitness', exist_ok=True)
os.makedirs('/home/claude/pines-fitness/html', exist_ok=True)
for i, p in enumerate(PINES, 1):
    open(f'/home/claude/pines-fitness/html/{i:02d}.html', 'w').write(pin_html(p))
print('pines', len(PINES))
