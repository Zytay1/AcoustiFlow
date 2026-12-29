"""Contrôles des commandes réelles, de l'import et de la pression externe."""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

engine = sys.argv[1] if len(sys.argv)>1 else 'chromium'
assert engine in ('chromium','firefox','webkit') and __debug__
with sync_playwright() as pw:
    browser=getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()) or None)
    page=browser.new_page()
    page.set_default_timeout(4000)
    errors, dialogs=[], []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('dialog',lambda a:(dialogs.append(a.message),a.accept()))
    page.goto((Path(__file__).resolve().parents[2]/'index.html').as_uri())
    ev=page.evaluate
    ev("""show(6);d=normal({...blank(),name:'Essai',rev:'A',outlet:0});selected=0;show(1);
    addKind('Silencieux');Object.assign(d.parts[0],{flow:180,dia:160,net:'Extraction',
    ref:'Essai',noise:F.map(()=>34)});resolveIssue(1,'sound')""")
    page.locator('[data-k="parts.0.mounting"]').fill('En ligne')
    page.get_by_text('Confirmer le spectre fixe au régime actuel',exact=True).click()
    assert ev('!noiseInfo(d.parts[0]).blocked && valid(d)'),dialogs
    ev('dirty=false;read(JSON.stringify(d))')
    assert ev('!noiseInfo(d.parts[0]).blocked')
    ev('d.parts[0].flow=360')
    assert ev('noiseInfo(d.parts[0]).blocked && d.parts[0].noise[4]===34')
    ev("""window.model02=products.find(m=>m.line==='SIL VMC'&&m.dia===160).id;
      d.soundPoints=['A','B'].map((ref,i)=>({model:model02,ref,net:'Extraction',flow:180,bands:F.map(()=>20+i)}));
      dirty=false;read(JSON.stringify(d))""")
    assert 'A / B' in dialogs[-1] and ev('d.soundPoints.length===2')
    ev("""Object.assign(d.parts[0],{model:model02,noise:emptyBands(),mounting:'',flow:180});
      resolveIssue(1,'sound')""")
    assert ev('noiseInfo(d.parts[0]).blocked')
    page.locator('#soundPanel').get_by_text('Retirer',exact=True).first.click()
    assert ev('noiseInfo(d.parts[0]).bands[0]===21')
    ev("""d.soundPoints.push({...d.soundPoints[0],flow:360,bands:F.map(()=>31)});
       d.parts[0].flow=250;resolveIssue(1,'sound')""")
    assert ev('noiseInfo(d.parts[0]).blocked')
    page.get_by_text('Confirmer les montages compatibles pour interpoler',exact=True).click()
    assert ev('!noiseInfo(d.parts[0]).blocked')
    print(engine,browser.version,'S08, S09, import et interpolation OK')
    ev("""show(6);d=normal({...blank(),name:'Essai',rev:'A',outlet:0,circuit20:1});selected=0;show(1);
       addKind('Té');addKind('Bouche');choose(1);addKind('Bouche');startPort20(1);addKind('Grille extérieure');
       d.parts.forEach((a,i)=>Object.assign(a,{flow:[180,90,90,180][i],dia:[160,125,125,160][i],
       manualM:0,drop:[null,10,20,12][i]}));d.parts[0].extra=4;resolveIssue(1,'tee02')""")
    assert ev("hydraulics().includes('Passage droit réduit')")
    page.locator('[data-path="parts.0.mode02"]').select_option('1')
    ev("resolveIssue(1,'tee02')")
    for key,value in [('source02','Cas fictif'),('straight02','3'),('branch02','8')]:
        page.locator('[data-k="parts.0.'+key+'"]').fill(value)
    page.get_by_text('Confirmer les pertes au régime actuel',exact=True).click()
    assert ev("hydraulics().includes('44,0 Pa') && valid(d)"),ev("hydraulics().slice(0,350)")
    ev('dirty=false;read(JSON.stringify(d))')
    assert ev("hydraulics().includes('44,0 Pa')")
    ev('d.parts[0].side20=0')
    assert ev("!hydraulics().includes('39,0 Pa')")
    ev('selected=1;approveTee02()')
    assert ev("hydraulics().includes('39,0 Pa')")
    ev("d.parts[1].step.drop=6")
    assert ev("!hydraulics().includes('39,0 Pa')")
    ev('approveTee02()')
    assert ev("hydraulics().includes('39,0 Pa') && d.parts[1].step.drop===6")
    ev('d.density=1.3')
    assert ev("!hydraulics().includes('39,0 Pa')")
    ev("""d.parts[1].step.drop=null;d.parts[0].mode02=0;d.parts[2].dia=160;show(1)""")
    assert ev("hydraulics().includes('Pa</b> (chemin')")
    assert not errors,errors
    print('Té réduit, 44 et 39 Pa, ancienne transition, régime périmé, retour aux tables OK')
    ev('''d.circuit20=2;startPort20(2);addKind('Diffuseur');startPort20(3);addKind('Grille extérieure');
       d.parts.slice(4).forEach((a,i)=>Object.assign(a,{dia:160,flow:90,manualM:0,drop:10+i}));show(1)''')
    assert ev("hydraulics().includes('21,0 Pa') && !hydraulics().includes('bilan à vérifier')")
    ev("d.parts[3].flow=200")
    assert ev("hydraulics().includes('21,0 Pa') && hydraulics().includes('bilan à vérifier')")
    assert not errors,errors
    print('Double flux, 21 Pa maintenus sur la paire indépendante OK')
    browser.close()
