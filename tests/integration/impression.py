"""Rejeu local de la recette intégrateur, puis contrôle de 61 récepteurs.
Lancement depuis la racine : python tests/acoustique/navigateurs-02.py firefox
Seul le code du dossier de revue de confiance doit être utilisé.
"""
from pathlib import Path
import tempfile, os, sys, re, subprocess, shutil
from playwright.sync_api import sync_playwright
base = Path(__file__).resolve().parents[2]
engine = sys.argv[1] if len(sys.argv)>1 else 'chromium'
assert engine in ('chromium','firefox','webkit') and __debug__
original=base/'tests/integration/recette.py'
source=original.read_text(encoding='utf-8')
def replace_once(a,b):
    global source
    assert source.count(a)==1,'Adapter la recette avant le rejeu : '+a
    source=source.replace(a,b)
replace_once('pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None)',
             'getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()) or None)')
replace_once('page = browser.new_page()', 'print(engine, browser.version,flush=True)\n    page = browser.new_page()')
replace_once('page.set_default_timeout(4000)','page.set_default_timeout(10000)')
if engine!='chromium':
    replace_once('assert page.pdf(format="A4").startswith(b"%PDF")','page.emulate_media(media="print")\n    assert page.locator("#study15").is_visible()\n    page.emulate_media(media="screen")')
    replace_once("A1, A2, CSV, PDF OK","A1, A2, CSV, contenu avant impression OK (PDF non généré)")
# Les interceptions route() ne s’appliquent pas uniformément aux URL file://.
# Le fichier testé reste intact, seule la copie temporaire est incomplète.
replace_once('    page.route("**/a1.js",lambda route:route.abort())\n    page.reload()', '    check_many(page)\n    load_incomplete(page)')

def load_incomplete(page):
    with tempfile.TemporaryDirectory() as t:
        temp=Path(t)
        shutil.copy(base/'index.html',temp)
        shutil.copytree(base/'src',temp/'src')
        (temp/'src/acoustique/a1.js').unlink()
        page.goto((temp/'index.html').as_uri())

def check_many(page):
    page.evaluate("""() => {
      d=normal({...blank(),name:'Recette multi',rev:'B',room:'Temoin',outlet:0,
        bg:[39,33],fan:F.map(()=>60),units:[{name:'G1',r:5,q:2,day:65,night:50}],
        points:Array.from({length:60},(_,i)=>({name:'POSTE'+String(i+1).padStart(3,'0'),dist:[10+i],bg:[39,33],r:null}))})
      selected=0;show(5); window.print=()=>{}; printStudy()
    }""")
    with page.expect_download() as job:
        page.evaluate('exportCSV()')
    import csv,math
    with job.value.path().open(encoding='utf-8-sig',newline='') as h:
        rows=[r for r in csv.reader(h,delimiter=';') if r and r[0].startswith('POSTE')]
    assert len(rows)==120
    for i,row in enumerate(rows):
        dist=10+i//2
        expected=(50 if i%2 else 65)+10*math.log10(2/(4*math.pi*dist**2))
        assert row[0]=='POSTE%03d'%(1+i//2) and row[1]==('Nuit' if i%2 else 'Jour')
        assert abs(float(row[3].replace(',','.'))-expected)<.051
    page.emulate_media(media='print')
    sheet=page.locator('#study15')
    assert sheet.is_visible()
    text=sheet.inner_text()
    for i in range(1,61): assert text.count('POSTE%03d'%i)==2
    print('CSV et contenu impression contrôlés pour 60 points secondaires × 2 périodes',flush=True)
    if engine=='chromium':
        with tempfile.TemporaryDirectory() as t:
            out=Path(t)/'controle.pdf'
            page.pdf(path=out, format='A4')
            if shutil.which('pdftotext') and shutil.which('pdfinfo'):
                result=subprocess.check_output(['pdftotext','-layout',str(out),'-']).decode()
                pages=int(re.search(r'Pages:\s*(\d+)',subprocess.check_output(['pdfinfo',str(out)]).decode()).group(1))
                assert pages>1
                for i in range(1,61): assert result.count('POSTE%03d'%i)==2
                print('Contrôle PDF',pages,'pages, 120 lignes récepteurs retrouvées')
                for n,body in enumerate(result.split('\f'),1):
                    if 'POSTE' in body:
                        assert 'Récepteur' in body and 'Période' in body,n
                        for ref in set(re.findall(r'POSTE[0-9]{3}',body)):
                            lines=[line for line in body.splitlines() if ref in line]
                            assert len(lines)==2 and 'Jour' in lines[0] and 'Nuit' in lines[1],(n,ref)
                print('Q3 • en-têtes répétés et 60 paires jour/nuit sur une même page par paire')
            else: raise RuntimeError('Poppler requis')
    page.emulate_media(media='screen')
    page.evaluate('dirty=false')
exec(compile(source,str(original),'exec'),{**globals(),'__file__':str(original)})
