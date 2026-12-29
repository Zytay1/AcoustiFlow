"""Recette locale. Python 3, Playwright et Chromium. Aucun accès à une affaire de chantier."""
import math
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[2] / "index.html").as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None)
    page = browser.new_page()
    page.set_default_timeout(4000)
    errors, dialogs = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda a: (dialogs.append(a.message), a.accept()))
    page.goto(url)
    ev = page.evaluate
    ev("""show(6);show(1);addKind('Registre');addKind('Té');addKind('Silencieux');
        addKind('Bouche');choose(2);addKind('Bouche');
        d.fan=F.map(()=>-100);d.bg=[40,40];
        d.parts.forEach((v,i)=>Object.assign(v,{net:'Extraction',flow:i<2?180:90,
          dia:160,loss:zeros(),noise:F.map(()=>-100),manualM:1,drop:1}));
        const a=d.parts[0]; a.noise=emptyBands();a.global17=55;a.regime17=regime17(a);
        Object.assign(d.parts[2],{ref:'Essai fictif',mounting:'Essai en ligne'});
        d.parts[2].fixed02=R02.confirmFixed(d.parts[2]);
        d.parts[2].loss=F.map(()=>20);show(1)""")
    vals = ev("compute(d).globals")
    assert math.isclose(vals[3], 35-10*math.log10(2))
    assert math.isclose(vals[5], 55-10*math.log10(2))
    ev("d.parts[2].share=d.parts[4].share=60")
    assert ev("compute(d).states.slice(3).every(x=>x.status==='unknown')")
    ev("""d.parts[2].share=d.parts[4].share=100; d.parts[2].noise=emptyBands();
        exportCSV()""")
    assert dialogs and "bruits propres" in dialogs.pop()
    assert ev("compute(d).states[4].status==='unknown'")
    ev("""d.parts[2].noise=F.map(()=>-100);d.parts[2].loss=[10,20,20,20,20,20,20,30];
         d.rooms=[{id:'room',label:'Bureau',use:'Local',longueur:5,largeur:4,hauteur:3,alpha:.2}];
         Object.assign(d.parts[3],{roomId:'room',distance:2,directivity:2}); show(5)""")
    assert ev("compute(d).rooms[0].state.status==='bounded'")
    assert ev("studyHTML().includes('Aucune source étudiée')&&studyHTML().includes('21,99 à 41,99')")
    with page.expect_download() as job:
        ev("exportCSV()")
    csv = job.value.path().read_text(encoding="utf-8-sig")
    assert '21,99 à 41,99' in csv and 'Aucune source étudiée' in csv
    ev("window.print=()=>{};printStudy()")
    assert "21,99 à 41,99" in page.locator("#study15").text_content()
    assert page.pdf(format="A4").startswith(b"%PDF")
    ev("el('study15')?.remove();d.include=true;d.outlet=4;d.q=2;d.r=10;show(3)")
    assert ev("compute(d).exterior[0][0].emergence.status==='bounded'")
    ev("d.include=false;show(2);addGroup()")
    assert ev("compute(d).exterior[0][0].sources.status==='unknown'")
    page.get_by_label("À l’arrêt · Jour").check()
    assert ev("compute(d).periods[0][3]===0")
    ev("Object.assign(d.units[0],{night:0,r:1,q:1});show(3)")
    assert ev("compute(d).exterior[0][1].sources.status==='exact'")
    print('A1, A2, CSV, PDF OK')
    ev("""show(7); Object.assign(d.studio[0],{name:'Salle',points:[[0,0],[5,0],[5,4],[0,4]],
         height:3,closed:true,mean:1,uniform:true});Studio.act('run')""")
    assert "strictement" in page.locator("#stAlert").text_content()
    assert ev("Studio.valid(d.studio)&&d.studio[0].mean===1")
    assert ev("!soloCalc({longueur:5,largeur:4,hauteur:3,alpha:1,sources:[]}).ready")
    ev("d.rooms[0].alpha=1")
    assert ev("!compute(d).rooms[0].absorptionCheck.ok")
    ev('window.oldStudio=structuredClone(d.studio)')
    ev("""d=normal({...blank(),name:'Débits',rev:'A',circuit20:1});selected=0;show(1);
        addKind('Gaine');addKind('Bouche');startPort20(1);addKind('Grille extérieure');
        d.parts.forEach((a,i)=>Object.assign(a,{flow:i?180:120,manualM:i?0:10,
            dia:160,drop:[0,33,12][i]}));show(1)""")
    assert ev("hydraulics().includes('bilan à vérifier')")
    ev("d.parts[0].flow=180;show(1)")
    assert ev("hydraulics().includes('50,9 Pa')")
    ev("d.parts[1].flow=null")
    assert ev("circuitIssues20(d).length>0")
    # Ouvrir un ancien JSON sans les champs de la branche et conserver α = 1.
    ev("dirty=false")
    legacy = ev("""()=>{
        const o=normal({...blank(),name:'Reprise',rev:'A',outlet:0,integrated:true,studio:window.oldStudio})
        return JSON.stringify(o)
    }""")
    ev("s=>read(s)",legacy)
    assert ev("d.name==='Reprise' && d.studio[0].mean===1")
    ev("show(7);Studio.act('run')")
    assert "strictement" in page.locator("#stAlert").text_content()
    assert not errors, errors
    page.route("**/a1.js",lambda route:route.abort())
    page.reload()
    assert "Calcul suspendu" in page.locator("body").inner_text()
    assert not errors, errors
    print('A3, continuité, module absent OK')
