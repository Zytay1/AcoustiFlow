# Campagne 02 · Contre-vérification de l’intégration A1–A3

**Bilan sous Node 24.24.0** — Sur neuf scénarios synthétiques, sept donnent les résultats attendus et deux reproduisent des écarts. Les deux tests « Constat » décrivent le comportement livré. Leur réussite confirme la reproductibilité du défaut. Après correction, remplacer ces assertions par les critères attendus.

La base examinée est la copie locale d’intégration `ade2271de39509173f2f426807d06fcb4fec1aec` indiquée dans la transmission. Lancer `node --test tests/acoustique/diagnostic-revue.js` depuis la racine de cette copie. L’empreinte du HTML est contrôlée avant exécution.

## Écarts à traiter

| Repère et gravité proposée | Entrées | Attendu | Observé et incidence |
|---|---|---|---|
| Q1 · Moyenne | Extraction/rejet à 180 et 180,01 m³/h, soufflage/air neuf à 90 et 90,01 m³/h | Accepter les deux écarts égaux à la tolérance annoncée de 0,01 m³/h | Seconde paire bloquée. La soustraction en virgule flottante donne 0,010000000000005116 contre 0,009999999999990905 sur la première. Le cumul extérieur devient indisponible. |
| Q2 · Faible | 3 m et 4 m orthogonaux en plan, dénivelé de 2,50 m, sans longueur imposée | Distinguer 7,00 m de projection et 9,50 m de parcours total | Le CSV donne 9,50 m sous « Longueur 2D m ». Le calcul de longueur est correct, l’intitulé prête à confusion. |

Pour Q1, centraliser la comparaison et ménager une marge purement numérique à la borne. Contrôler 0,0099, 0,0100 et 0,0101 m³/h dans les deux sens et sur des sommes de branches. Examiner `index.html` lignes 470, 481, 982 et 1181, ainsi que `src/integration/resultats.js` lignes 51 et 63. Pour Q2, renommer la colonne « Longueur retenue (m) » ou séparer la projection de la longueur totale. Vérifier également la présence d’une longueur manuelle, lignes 1327 et 2687–2690 du HTML.

## Comparaison indépendante des deux circuits

L’essai fictif utilise des niveaux de puissance constants par bande de 50, 60, 45 et 55 dB à l’extraction, au rejet, au soufflage et à l’air neuf. Chaque terminal ajoute 10 dB par bande, avec une atténuation nulle. Les puissances sont additionnées en unités linéaires après pondération A. Les deux terminaux intérieurs à 2 m, Q = 2, desservent une pièce de 5 × 4 × 3 m avec α = 0,20. La référence et le moteur donnent **51,40 dB(A)**.

En extérieur, les distances rejet / air neuf / groupe sont respectivement de 10 / 25 / 12 m, 20 / 15 / 10 m et 30 / 5 / 8 m. Les directivités valent 2 / 2 / 1. Le groupe de 72 dB(A) fonctionne le jour et s’arrête la nuit. Les deux terminaux de ventilation restent actifs.

| Récepteur | Période | Résiduel dB(A) | Sources dB(A) | Ambiant dB(A) | Émergence dB |
|---|---|---:|---:|---:|---:|
| Cour | Jour | 40 | 42,33 | 44,33 | 4,33 |
| Cour | Nuit | 30 | 39,22 | 39,71 | 9,71 |
| Façade A | Jour | 44 | 41,96 | 46,11 | 2,11 |
| Façade A | Nuit | 34 | 34,92 | 37,50 | 3,50 |
| Façade B | Jour | 47 | 44,86 | 49,07 | 2,07 |
| Façade B | Nuit | 37 | 40,39 | 42,03 | 5,03 |

Les résultats bruts concordent à 10⁻⁸ dB près. Le CSV et le HTML avant impression affichent les six lignes avec l’arrondi attendu au dixième. L’absence d’une distance de rejet sur la façade A laisse les deux autres récepteurs calculables. La suppression de cette façade conserve les distances de la façade B. Un déséquilibre de 1 m³/h côté soufflage bloque cette paire, le cumul extérieur et l’export, tout en préservant les niveaux de l’autre paire.

## Reprise et limites

L’essai de lecture d’un ancien JSON sans plusieurs champs facultatifs préserve le tracé, la hauteur dérogatoire de 0 m, la longueur imposée et le niveau nocturne de 0 dB(A). Un second passage JSON conserve le projet normalisé. La valeur α = 1 reste enregistrée et bloque le calcul. La saisie de huit coefficients valides par octave rétablit le calcul du réseau sans effacer cette valeur historique.

Les données sont entièrement fictives. Aucune affaire de chantier anonymisée ni ancienne sauvegarde réelle n’a été fournie pour ce lot. Le script charge les modules et le JavaScript intégrés, simule les services du navigateur, neutralise l’affichage interactif et intercepte le CSV avant téléchargement. Ce contrôle ne couvre ni les catalogues, ni les gestes utilisateur, ni le rendu Firefox ou Safari, ni la pagination PDF. Il ne valide aucune conformité de chantier.

## Vérification complémentaire dans les navigateurs

Les quatre anciennes suites (acoustique, rugosité, simple flux, double flux) et la recette initiale du retour passent sous Chromium. La recette complémentaire lance cette dernière depuis le fichier local sur trois moteurs. Elle teste l’absence de module sur une copie temporaire sans a1.js afin de ne pas dépendre de l’interception des URL locales. Sur Firefox et WebKit, le contenu destiné à l’impression est contrôlé sans fabriquer de PDF.

Cas synthétique de 61 récepteurs dont un principal. Un groupe extérieur de 65 dB(A) le jour et 50 dB(A) la nuit, Q = 2, dessert les points secondaires à 10–69 m. Les 120 valeurs de contribution du CSV sont comparées à la loi de divergence avec une tolérance de 0,051 dB. Les 60 libellés figurent chacun deux fois dans le document imprimable sur les trois moteurs. Sous Chromium, les 120 lignes sont présentes dans le PDF A4 de quatre pages.

**Q3 · Lisibilité moyenne.** Les pages 2 et 3 poursuivent le tableau des récepteurs sans rappeler les colonnes ni les unités. Le point POSTE019 est réparti entre les pages 1 et 2. La fonction table de la ligne 2011 produit une ligne de titres sans groupe d’en-tête. Dans index.html, utiliser un thead avec les titres, puis des groupes tbody regroupant si possible les lignes jour et nuit d’un même récepteur. En impression, appliquer display:table-header-group au thead, limiter les coupures à l’intérieur des petites paires et prévoir des marges A4. Contrôler les sélecteurs existants après ce changement.

Essais réalisés avec Python, Playwright 1.62.0, Chromium 158, Firefox 153 et WebKit 26.5. Le contrôle WebKit ne remplace pas un essai Safari sur appareil Apple. Aucune affaire de chantier anonymisée n’était fournie. Aucun site distant n’a été modifié.
