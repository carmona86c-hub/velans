from playwright.sync_api import sync_playwright
import glob, os
from PIL import Image
out='/home/claude/velans/img/pines/fitness'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1000,'height':1500})
    for f in sorted(glob.glob('/home/claude/pines-fitness/html/*.html')):
        n=os.path.basename(f)[:-5]
        pg.goto('file://'+f); pg.wait_for_timeout(250)
        # comprobar que nada se sale
        over=pg.evaluate("""()=>{const r=[];document.querySelectorAll('.nm,h1,.rank,.vs').forEach(e=>{const b=e.getBoundingClientRect(); if(e.scrollWidth>e.clientWidth+1||b.bottom>1500-400) r.push(e.className+':'+Math.round(b.bottom))});return r}""")
        if over: print(n,'AVISO',over)
        pg.screenshot(path=f'/tmp/{n}.png')
        Image.open(f'/tmp/{n}.png').convert('RGB').save(f'{out}/{n}.jpg',quality=88)
    b.close()
print('ok')
