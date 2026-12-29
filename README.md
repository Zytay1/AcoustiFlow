# AcoustiFlow 0.20

## Branche de revue A1–A3 et campagne 02

Conserver les chemins relatifs de tous les scripts dans `src/acoustique/`, `src/aeraulique/` et `src/integration/`. L’ouverture du HTML seul ne suffit plus. Démarrage local avec `python -m http.server 8000 --bind 127.0.0.1` puis http://127.0.0.1:8000/. Les résultats restent des préétudes.

- A1. Les intervalles en dB(A) supposent toute l’énergie pondérée A dans les huit bandes modélisées. Vérifier cette hypothèse ou demander un spectre. Ne pas interpréter une borne comme une preuve de conformité.
- A2. Seul le résiduel est affiché en l’absence de source. L’arrêt jour ou nuit d’un groupe se déclare explicitement, un champ vide signifie que la donnée manque. Le niveau numérique 0 dB(A) reste une contribution.
- A3. Utiliser 0 < α < 1 dans les huit bandes. Une ancienne valeur de 1 reste lisible et doit être corrigée avant calcul. Vérifier aussi la pertinence du champ diffus pour les locaux très absorbants.

Contrôles depuis la racine avec Node récent et Python équipé de Playwright et Chromium. Exécuter `node --test tests/acoustique/*.test.js tests/integration/*.test.js` puis `python tests/integration/recette.py`. Pour la campagne 02, lancer aussi `python tests/integration/campagne02.py chromium` et `python tests/integration/impression.py chromium` avec Poppler. Les diagnostics diagnostic-*.js ciblent uniquement la base ade2271. Les scripts se terminant par -020.js diagnostiquent la copie historique uniquement.

[Ouvrir le prototype](https://zytay1.github.io/AcoustiFlow/)

Pré-étude indicative en français. Aucune validation pour une étude d’exécution. Le dépôt est public. Ne jamais y déposer de plans, de fiches privées ou d’affaires.

## Configurer les circuits du caisson

Les anciennes affaires restent en « Réseau libre » pour conserver leur calcul. Dans Réseaux CVC, sélectionner la configuration souhaitée. Vérifier les départs après conversion. Le spectre historique est conservé sur Extraction, les autres piquages nécessitent leur propre Lw par octave, au débit étudié.

- En simple flux par extraction, choisir Extraction pour tracer vers les pièces, puis Rejet pour repartir du caisson vers une grille extérieure, un chapeau toiture ou une tourelle passive.
- En double flux, ajouter Soufflage vers les pièces et Air neuf vers la prise extérieure. Le dessin part toujours du caisson, même à contre-courant de l’air. Chaque bouton de piquage revient au caisson. Prévoir un tronc unique par piquage, puis des tés.
- Sélectionner le caisson et compléter Données acoustiques par octave. Le modèle utilise les spectres émis aux piquages, sans calcul de transmission interne dans la CTA. Les circuits se combinent énergétiquement au récepteur commun. Vérifier le sens et le point de fonctionnement des équipements, en particulier en aspiration.
- En dimensionnement automatique ou en débits cumulés, laisser le débit du terminal extérieur unique vide pour reprendre le cumul intérieur correspondant. Si plusieurs terminaux se partagent ce débit, les renseigner séparément. L’égalité extraction/rejet et soufflage/air neuf suppose l’absence de fuite, recyclage et correction de densité.
- Dans Environnement, cocher « Inclure le bruit extérieur de la VMC ». Saisir la directivité et la distance à chaque récepteur. Les terminaux extérieurs sont génériques. Renseigner les caractéristiques du produit réel. Le calcul suppose le même fonctionnement jour et nuit. Une source motorisée en toiture nécessite ses propres données de rayonnement.
- Le besoin de pression externe par ventilateur additionne les chemins critiques de ses deux côtés. Les pertes internes du caisson et les réserves sont exclues.

## Étude complète · version 0.20

Créer une affaire et choisir **Étude complète**, **Réseau seul** ou **Pièce seule**. La navigation comprend Accueil, Bâtiment, Réseaux CVC, Visualisation 3D, Acoustique, Environnement, Bibliothèque et Résultats. Les commandes de climatisation restent accessibles dans Réseaux CVC. La synchronisation spatiale concerne le réseau VMC.

1. Dans Bâtiment, nommer chaque pièce, dessiner et fermer son contour puis saisir sa hauteur. Terminer toutes les pièces commencées avant de tracer le réseau. Indiquer le bâtiment, l’étage et l’altitude du plancher dans le même repère. Deux étages de noms différents à la même altitude apparaissent superposés. Les champs bâtiment et étage identiques partagent un fond PDF et un même repère. Étalonner le PDF une seule fois par étage. Cliquer sur ＋ Local pour conserver le bâtiment, l’étage, le cadrage et le fond et commencer le tracé suivant. Utiliser des plans ayant la même origine et la même orientation. Aucune superposition automatique de plans décalés ou tournés.
2. Les données d’absorption de Bâtiment alimentent l’étude complète. En cas de passage depuis une affaire en réseau seul, contrôler le calage des éléments et réaffecter manuellement les bouches aux locaux de Bâtiment. Les coordonnées réseau existantes sont conservées, avec l’échelle déjà définie ou 0,02 m par unité de dessin. Sauvegarder une copie avant migration.
3. Dans Réseaux CVC, renseigner la hauteur du réseau au-dessus du plancher. Chaque élément hérite du niveau de son parent et utilise la hauteur générale, sauf si sa hauteur individuelle est renseignée. Les hauteurs existantes sont conservées. « Uniformiser les hauteurs » les efface après confirmation. Ajuster les coordonnées dans Implantation 3D. Le plan affiché suit l’étage de l’élément sélectionné. Les autres niveaux apparaissent en gris. La liaison horizontale est tracée à la hauteur du parent, le dévoiement vertical au point aval. La longueur inclut la différence absolue d’altitude. Une longueur saisie au tableau remplace la longueur totale, dévoiement compris.
4. Choisir explicitement le local de chaque bouche ou diffuseur dans Pièce desservie. Aucun déplacement ne change cette affectation. Une différence d’étage est signalée. La cohérence de la position à l’intérieur du local reste à vérifier par le concepteur.
5. Dans Visualisation 3D, sélectionner un repère ou utiliser le menu des composants. Les modifications de X, Y, Z et du niveau sont communes au plan et à la vue en volume. Les sections connues sont représentées avec une épaisseur minimale de visibilité. Les repères des accessoires sont symboliques. Renseigner les trois dimensions constructeur dans Encombrement réel pour montrer leur enveloppe rectangulaire. La vue ne constitue pas un contrôle de collisions ou un plan de fabrication.
6. Cliquer sur Calculer le réseau dans Réseaux CVC ou Résultats. En étude complète, corriger les alertes bloquantes, y compris les affectations, hauteurs et données acoustiques manquantes. Les modifications de l’affaire invalident les résultats. Les dimensions, affectations et coordonnées restent dans le fichier, les fonds PDF sont temporaires. Après réouverture, recharger le même PDF par étage. Le site reconnaît son contenu et restaure la page et l’échelle. Pour les anciennes affaires sans échelle enregistrée, étalonner une fois puis enregistrer.

## Géométrie des locaux · Bâtiment

Ouvrir **Bâtiment** depuis la barre de navigation. Le dessin démarre vide. Le sélecteur de local regroupe les libellés bâtiment, étage et pièce. En étude complète, ces locaux sont liés au réseau VMC. Pièce seule conserve ses propres données.

1. Saisir longueur et largeur puis cliquer sur Créer le rectangle, ou choisir Tracé libre puis Tracer. Cliquer sur les sommets et revenir sur le premier pour fermer la pièce. Maintenir Maj pour aligner un segment. Les contours croisés et les murs de moins de 1 cm sont refusés au calcul.
2. Sur un PDF, sélectionner une page, cliquer sur les deux extrémités d’une cote connue et saisir sa longueur réelle en mètres. Utiliser Tracer après étalonnage. La bibliothèque PDF est chargée en ligne. Le document est traité localement et le fond reste temporaire. Le fichier d’affaire conserve les coordonnées métriques des contours, l’empreinte du fichier, la page et ses dimensions en mètres. Pour corriger une cote ou changer de page, détacher le PDF puis ouvrir « Changer de page ou corriger la cote ». Le nouvel étalonnage ne modifie pas les coordonnées existantes. Vérifier la superposition avec le réseau et les pièces.
3. Déplacer les poignées, zoomer avec la molette et faire glisser le fond pour recadrer. En tracé, maintenir Alt pour déplacer le fond. Le réglage du plafond incliné interpole la hauteur de gauche à droite selon l’axe X du plan. La vue en volume pivote par glissement.
4. Valider le contour, puis saisir les coefficients d’absorption moyens pondérés par les surfaces pour les huit octaves ou une valeur commune explicitement choisie. Cliquer sur **Calculer le T60**. Une saisie incomplète bloque le résultat. Une modification invalide le résultat précédent.

Cette première étape estime uniquement la réverbération en champ diffus selon Sabine, sans absorption atmosphérique. Les grandes irrégularités, les absorptions élevées ou très localisées limitent la validité de cette approche. Le volume est intégré pour une toiture plane, horizontale ou inclinée. Les surfaces sont brutes, hors ouvertures et mobilier. La cartographie et la certification acoustique ne sont pas incluses.

## Régulateurs RDR et bouches BDOP · 0.17

- Sélectionner Registre puis la référence VIM RDR et le diamètre réel. Raccorder le terminal et renseigner le débit et la pression différentielle du régulateur en Pa. Les plages dépendent de la variante exacte. Respecter les distances minimales au terminal de trois diamètres au soufflage et un en extraction.
- VIM 2025, p. 1410–1411. Les 196 niveaux tabulés à 50, 100, 150 et 200 Pa sont utilisés pour les RDR. La plage mécanique peut être plus large que les points acoustiques. Faute de tableau HP distinct, saisir la puissance globale documentée pour un RDR HP. Un registre générique accepte aussi une puissance globale.
- Sélectionner Bouche puis VIM BDOP, préciser diamètre, débit, sens et nombre de déflecteurs fermés au soufflage. Reprise et extraction utilisent la colonne extraction sans déflecteur. Les 114 couples de pression et de puissance de la page 1387 alimentent les deux calculs. Quand le fabricant indique moins de 20 dB(A), la valeur de 20 est retenue comme borne haute au point documenté.
- Interpolation linéaire de préétude entre points adjacents valides, sans extrapolation ni interpolation acoustique à partir des bornes. Une case absente ne vaut pas zéro. Un point inconnu pour ces références suspend le total en l’absence de saisie complémentaire.
- Ordre de priorité acoustique des nouvelles références, du plus prioritaire au moins prioritaire — spectre par octave, LwA saisi pour le régime, valeur de catalogue. Les puissances globales sont ajoutées énergétiquement au total pondéré A, sans inventer d’octaves. Leur propagation cumule les pertes de chaque bande et tient compte du partage aux dérivations. Les gains de salle par octave sont pris en compte avant le calcul des bornes. Le total peut donc différer du calcul basé uniquement sur les octaves affichées. Préférer un spectre documenté pour une étude détaillée.
- En mode automatique, une atténuation absente sur un registre ou une BDOP est traitée comme 0 dB de perte par hypothèse. Vérifier les hypothèses, le réglage et le montage avant utilisation.

## Bruit généré par les accessoires · 0.16

Dans Réseau VMC, ouvrir **Données acoustiques par octave**. La perte réduit la puissance entrante. Le passage de l’air dans un accessoire crée une puissance supplémentaire qui s’ajoute énergétiquement après atténuation. Les cases de saisie restent indépendantes du spectre retenu, affiché avec sa provenance. Une case vide et 0 dB ont des significations différentes.

- Laisser les huit cases vides pour rechercher les données locales. Un spectre fixe saisi prime sur la recherche. Une saisie partielle bloque le calcul. Le mode à deux vitesses utilise les cases comme spectre bas.
- Silencieux Lindab SLU et VIM SIL VMC ou SIL VMC AL. Les fiches d’atténuation ne suffisent pas à calculer le bruit généré. Pour enregistrer une sélection fabricant, vérifier la référence, la section, le réseau et le débit, saisir huit niveaux de puissance, puis choisir **Enregistrer ce spectre fabricant** et indiquer sa provenance. Les points sont conservés dans le fichier de l’affaire. Leur enregistrement ou retrait affecte tous les silencieux de même référence et réseau en mode automatique.
- À débit identique, la valeur enregistrée est reprise. Entre deux débits Q1 et Q2, à section constante, estimation par bande selon L1 + (L2 − L1) × log(Q/Q1) / log(Q2/Q1). Vérifier que les conditions de montage et de mesure sont identiques. Hors plage, aucune extrapolation. Il s’agit d’une approximation de préétude. La comparaison des silencieux prend aussi en compte ces points.
- Bouches Lindab montées en conduit. Lire le LwA au point de fonctionnement dans l’abaque et le saisir. Les corrections par octave de la page 2 des fiches [KSU](https://itsolution.lindab.com/lindabwebproductsdoc/pdf/documentation/ads/lindab/technical/ksu.pdf) et [KI](https://itsolution.lindab.com/lindabwebproductsdoc/pdf/documentation/ads/lindab/technical/ki.pdf) sont ajoutées automatiquement pour les diamètres 125, 160 et 200 mm. La KI nécessite une donnée séparée à 63 Hz. En cas de changement de débit, actualiser la saisie.
- VIM ALIZÉ AUTO 15 et 30 m³/h. La perte locale saisie à 70, 100, 136 ou 160 Pa sélectionne le niveau global du catalogue à titre indicatif. Il ne remplace pas un spectre.
- Aucune interrogation en direct des fabricants. Un bruit propre inconnu sur un accessoire empêche de donner un total. Vérifier les hypothèses dans le détail des résultats et les exports.

## Pièce seule · sans réseau

Depuis l’accueil, cliquer sur **Simuler une pièce seule**. La simulation est enregistrée dans le fichier de l’affaire, indépendamment des bouches du réseau. Une seule simulation indépendante est conservée par fichier.

- Pour la réverbération seule, saisir les trois dimensions intérieures et les revêtements ou un coefficient moyen. Les profils Bureau, Séjour et Local technique proposent des hypothèses modifiables. Utiliser les fiches des matériaux réels dès que possible.
- Le calcul de [Sabine](https://www.montana.edu/rmaher/eele217_sp13/reverberation_time.pdf) donne un temps indicatif par octave. Le coefficient moyen pondère les parois par leur surface. Les valeurs de [référence](https://www.acousticalsurfaces.com/acoustic_IOI/101home.htm) de 125 à 4 000 Hz sont prolongées par la valeur voisine aux deux extrémités. Mobilier, ouvertures et occupants ne sont pas modélisés séparément. La cible facultative à 500 Hz donne une aire équivalente supplémentaire, à distinguer de la surface physique à poser.
- Pour la pression, ajouter les sources et renseigner leur puissance sonore, distance et directivité au même point. Préférer les huit octaves. Avec une puissance globale LwA, les huit gains de salle déterminent les bornes du niveau reçu. Une valeur de pression LpA relevée à une distance donnée ne remplace pas la puissance.
- **Note PDF** ouvre la fenêtre d’impression. Choisir l’enregistrement au format PDF. Les résultats restent indicatifs et ne traitent pas l’isolement entre locaux.

## Assistances réseau · 0.15

Dans les propriétés de la pièce, fixer un objectif de pression. Dans Résultats, la comparaison simule un silencieux après le ventilateur sur un départ circulaire unique, au même diamètre. Elle conserve les bruits propres aval. Pour chaque marque, elle indique le modèle le plus court atteignant la cible parmi les références dont le bruit propre est documenté au régime étudié, sinon celui donnant le niveau le plus faible. Chaque pièce est étudiée séparément. Vérifier la vitesse, le bruit propre du silencieux ajouté, la pression disponible et la mise en œuvre avant toute sélection. Le simulateur ne modifie pas le réseau.

Dans Données acoustiques par octave, le bruit propre peut suivre la vitesse si deux spectres documentés pour le même accessoire, le même réglage et la même section sont disponibles. Interpolation par octave en dB proportionnelle au logarithme du rapport des vitesses, sans extrapolation. Il s’agit d’une approximation de projet. Le mode fixe reste disponible. La note PDF réseau est accessible dans Résultats.

Un silencieux à spectre fixe nécessite une référence et une confirmation du régime. Décrire le montage hors catalogue. Les points sont groupés par modèle, réseau et montage. Vérifier les sources contradictoires avant de retirer un point. Confirmer la compatibilité des montages pour interpoler entre deux débits. Aucun point hors plage n’est extrapolé.

## Estimer le niveau sonore dans une pièce

1. Créer les pièces dans le projet. Dans **Réseau VMC**, saisir les huit puissances du ventilateur côté réseau au débit étudié, en dB non pondérés.
2. Insérer un élément **Gaine** pour chaque longueur droite à comptabiliser. Étalonner le plan ou saisir la longueur réelle dans Tableau. Une liaison graphique vers un accessoire ne crée pas de longueur acoustique supplémentaire.
3. Vérifier les pertes des terminaux, silencieux et registres au point de fonctionnement. Les huit champs de perte vides autorisent le modèle disponible. Une saisie en dB ou en dB/m remplace ce modèle. Une saisie partielle suspend le total. Si le bruit généré par un accessoire reste inconnu, compléter sa fiche avant de conclure.
4. Sur chaque bouche ou diffuseur, choisir la pièce, la distance au même point d’écoute et le facteur de directivité Q. Renseigner une fois les dimensions intérieures et le coefficient d’absorption moyen pondéré par les surfaces. Les valeurs par octave priment sur la moyenne. Les remarques cliquables ouvrent les champs à compléter.
5. Dans **Résultats**, vérifier les affectations, les contributions, les pertes et les parts de puissance. L’export CSV inclut les spectres et les niveaux estimés. Seuls les terminaux affectés à la pièce sont pris en compte. Un terminal affecté incomplet suspend son total.

### Hypothèses du moteur 0.14

- [ASHRAE Handbook 2019, chapitre 49](https://handbook.ashrae.org/handbooks/A19/SI/A19_Ch49/a19_ch49_si.aspx), tableaux 16, 19, 22 et 23. Gaines droites en tôle nue. En rectangulaire, interpolation linéaire en fonction du rapport périmètre/section entre les géométries publiées, avec rapport de côtés limité à 4. En circulaire, diamètre maximal 1 520 mm et aucune perte retenue à 8 kHz. Plafond de calcul de 50 dB par gaine et par octave. Les grandes longueurs demandent une vérification spécifique.
- Coudes rectangulaires à 90° arrondis ou à angle vif sans aubes, largeur dans le plan du coude. Aucune atténuation retenue pour un coude circulaire. Aux dérivations, partage proportionnel aux sections de sortie, sinon égal si une section manque ou en mode manuel sans parts imposées. Pas de réflexion supplémentaire au té. Vérifier les anciennes affaires dont la répartition était égale avant la version 0.14.
- Réduction progressive ou en sortie de dérivation sans crédit automatique. Pour un changement brusque isolé entre conduits circulaires, option de calcul en ondes planes avec m rapport des sections. Perte de 10 log₁₀((1+m)²/(4m)) si le bord supérieur de bande reste sous 0,586 × 343 / D, D étant le plus grand diamètre en mètres. Contrôler les réductions après redimensionnement.
- [ASHRAE Fundamentals 2017, chapitre 8](https://handbook.ashrae.org/Handbooks/F17/SI/f17_ch08/f17_ch08_si.aspx). Local parallélépipédique de surface intérieure totale S, champ direct et diffus stationnaire, sources ponctuelles indépendantes. Par bande et par terminal, R = Sα/(1−α) et Lp = Lw + 10 log₁₀(Q/(4πr²) + 4/R). Somme énergétique au même point puis pondération A. Vérifier la validité en champ proche et aux basses fréquences. Hors bruit de fond, transmissions latérales et rayonnement des parois. Le résultat ne permet pas de vérifier le LnAT.

## Choisir une méthode de travail

Dans Réseau VMC, trois vues partagent la même affaire.

- **Dessin 2D** permet de tracer et de déposer des accessoires. Un terminal déposé directement sur le dernier point libre d’une gaine tracée en continu remplace ce point. Les informations de calcul se trouvent dans Propriétés. Les options de style et l’étalonnage se trouvent sous Affichage et tracé.
- **Import de plan** charge un fond local. Les couleurs et les annotations compatibles facilitent le relevé. La reconstruction des raccordements reste manuelle.
- **Tableau** permet de sélectionner un départ, d’ajouter des équipements et de saisir des longueurs et des débits. Une longueur saisie prime sur celle du plan, même après déplacement. Effacer la cellule pour reprendre la mesure sur le plan étalonné. Une insertion sur une longueur saisie répartit celle-ci entre les deux tronçons. Vérifier la répartition des longueurs et des pertes après l’opération.

## Démarrer une étude

1. Cliquer sur Nouvelle affaire et renseigner le nom et l’indice. Au démarrage, aucune affaire n’est chargée. Les copies locales existantes restent accessibles dans Affaires récentes.
2. Dans Réseau VMC, renseigner la source en dB par octave. Sélectionner un élément et ajouter ses composants en aval. À une dérivation, le partage par section de sortie est une hypothèse de préétude. Pour saisir des parts documentées totalisant 100 %, sélectionner une branche puis ouvrir « Bruit réparti ». Ne pas déduire deux fois cette répartition dans les pertes.
3. Déplacer les symboles en vue Plan 2D. Le fond PDF (une page au choix), PNG ou JPEG est local et temporaire. Les positions des éléments sont enregistrées dans le projet, sans l’image. Le schéma SVG exporté ne contient pas le fond de plan.
4. Saisir les données de chaque composant et leur origine. Une perte manquante suspend le calcul de la bande concernée. Une gaine droite sans spectre propre est supposée sans bruit ajouté. Documenter les autres éléments.
5. Pour les groupes extérieurs, renseigner les puissances jour et nuit, Q et les distances. Ajouter les récepteurs dans Extérieur et renseigner les résiduels. En réseau libre, une sortie VMC est sélectionnée. En simple et double flux, tous les terminaux extérieurs de rejet et de prise d’air sont pris en compte lorsque la case VMC est cochée.
6. Conserver un indice sur ce navigateur ou télécharger un fichier .acoustiflow. La copie de récupération est locale, unique et non chiffrée. Conserver une sauvegarde séparée. Les composants favoris sont propres à chaque affaire.

## Modifier un réseau et présélectionner les gaines

Sélectionner la liaison ou l’élément situé juste en aval de l’emplacement voulu. Choisir le composant puis « Insérer avant ». Le réseau aval est conservé. Renseigner les pertes et vérifier les longueurs après division du tracé.

Dans une nouvelle affaire, les sections automatiques sont actives. Pour les anciennes affaires, les activer dans Réseau VMC. Renseigner chaque débit terminal sur une bouche ou un diffuseur et l’associer à sa pièce. Le débit de chaque branche est la somme sans foisonnement. En mode automatique, une proposition de diamètre de raccordement circulaire apparaît si le diamètre est vide. Vérifier la fiche du matériel et imposer le diamètre réel.

En logement collectif simple flux autoréglable, choisir la position de chaque tronçon selon le [guide Cegibat](https://cegibat.grdf.fr/sites/default/files/assets/Cegibat-aide-memoirem-ventilation-mecanique-dtu-683.pdf). Sans position, la présélection prend 4 m/s par hypothèse. Pour les autres profils, une vitesse cible vide utilise 4 m/s comme hypothèse modifiable de préétude sans valeur normative. Les diamètres proposés et les rectangles par pas de 25 mm ne garantissent pas la disponibilité commerciale. Vérifier pressions, pertes linéiques, bruit et conditions du marché.

Le panneau des propriétés affiche le débit connu pendant le dessin. Une branche ouverte ou sans débit suspend le dimensionnement de ses tronçons communs. Sélectionner la bouche ou le diffuseur et saisir le débit dans le bandeau. Les débits renseignés restent indépendants des spectres acoustiques.

Les anciennes affaires en sections manuelles dont les débits sont déjà équilibrés cumulent automatiquement les débits après modification des terminaux, sans modifier les diamètres relevés. Pour les autres, ouvrir « Sections automatiques » et activer le cumul des débits si pertinent. Le changement de mode peut remplacer les débits saisis sur les tronçons intermédiaires.

## Contexte acoustique

Les repères intérieurs sont conditionnels pour la ventilation mécanique des logements neufs concernés par [l’article 6](https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000006831794). Les informations géographiques sont descriptives. Aucun arrêté local n’est recherché automatiquement. Le module extérieur permet de simuler le critère global de l’article R. 1336-7 selon la période et la durée cumulée renseignée, sous réserve de son applicabilité. Les colonnes de cibles sont des repères calculés et ne valent pas constat de conformité.

## Mesurer un réseau

Dans Réseau VMC, ouvrir le plan 2D et charger une image PNG, JPEG ou un PDF (choisir une page si demandé). Cliquer sur Étalonner, choisir les deux extrémités d’une cote connue et saisir sa valeur en mètres. Utiliser une cote longue et vérifier une seconde distance. PDF.js 4.10.38 est chargé à la demande depuis jsDelivr avec contrôle d’intégrité. Le navigateur traite le fichier localement. L’échelle reste attachée au projet. La réinitialiser si le fond change et rouvrir le même fichier image après import.

Placer les symboles aux emplacements réels avant de mesurer. Les positions automatiques initiales sont arbitraires. La longueur est celle de la liaison depuis le centre du symbole amont, en suivant les segments orthogonaux et les points de passage. Elle exclut les dénivelés. « Inverser le coude » permute les axes du tracé. Un coude graphique ne crée pas de perte singulière automatique.

Choisir une section circulaire ou rectangulaire. La vitesse découle du débit et de la section intérieure saisie. Dans le sélecteur d’atténuation, choisir la perte totale en dB ou un coefficient documenté en dB/m pour chaque octave. Seule la méthode sélectionnée est appliquée. En mode linéaire, la perte vaut le coefficient multiplié par la longueur 2D. Le bruit propre reste un niveau total de sortie.

## Hypothèses et limites

Une source VMC, branches sans boucle, gaines circulaires ou rectangulaires pour la vitesse, parts identiques à toutes les octaves. La bibliothèque est propre au projet. Les modèles automatiques couvrent uniquement les cas décrits ci-dessus. La simulation extérieure suppose des sources ponctuelles indépendantes en champ lointain sans écran ni météo. Les expressions sont décrites dans l’aide de l’application.

La CAO complète, le traitement détaillé des réflexions, la cartographie, les catalogues exhaustifs, les comptes, le stockage distant, les imports DWG, l’IA, les rapports d’exécution et la conformité normative restent à développer. Le fichier CSV ne remplace pas un classeur de calcul.

## Dessiner un réseau avec la version 0.13

Dans Réseau VMC, choisir Plan 2D et charger éventuellement une page de PDF. Le navigateur télécharge PDF.js puis traite le plan localement. Étalonner avec une distance connue. Choisir la couleur du réseau et activer Tracer en continu. Cliquer pour prolonger le tracé orthogonal. Cliquer sur une liaison pour insérer un té et repartir de celui-ci. Échap termine le tracé.

Sur ordinateur, glisser un silencieux directement sur la gaine à diviser. Pour une pose au milieu, sélectionner le symbole aval et choisir Insérer avant. Vérifier les atténuations sur les deux nouvelles longueurs. Déposer les bouches et diffuseurs en zone libre depuis le départ sélectionné.

Renseigner les débits terminaux puis contrôler les vitesses de dimensionnement. Hors du profil collectif simple flux autoréglable documenté dans l’application, préciser les vitesses du projet. Largeur réelle représente le diamètre ou la largeur en plan après étalonnage. Les couleurs servent au repérage sur une même arborescence.

## Pertes de charge

Dans Réseaux CVC → Pertes de charge, la rugosité absolue par défaut est de 0,09 mm pour une gaine rigide en acier galvanisé (hypothèse moyenne ASHRAE, chapitre 21, tableau 1). Vérifier la construction, les joints et leur espacement. La valeur de l’affaire prime sur cette hypothèse. Dans les propriétés d’un élément, « Rugosité de la liaison » permet de remplacer cette valeur pour la gaine entrante uniquement. Effacer une saisie pour revenir à la valeur héritée. Zéro reste une valeur explicite.

Le tableau donne la rugosité retenue et sa provenance, puis la rugosité relative ε/Dh sans unité. Par exemple, pour une gaine de diamètre 200 mm en galva, 0,09 / 200 = 0,00045. Le calcul utilise les longueurs de liaison, le diamètre hydraulique, la rugosité relative et les propriétés de l’air modifiables. La méthode de Darcy–Weisbach avec Colebrook est limitée ici aux conduits rigides en régime turbulent établi. Les sections rectangulaires donnent une approximation. Voir [ASHRAE, Duct Design](https://handbook.ashrae.org/handbooks/f17/si/F17_Ch21/f17_ch21_si.aspx).

Dans Perte locale, laisser Pa vide pour utiliser le modèle disponible. Une valeur en Pa ou un ζ saisi est prioritaire pour l’accessoire. En réseau libre, le complément sur la branche remplace la contribution du té. En simple et double flux, ouvrir Perte locale sur le té et vérifier le piquage. Choisir les tables ou documenter les totaux par voie, la perte commune seule ou la commune et les compléments par voie. Confirmer après toute modification du régime. Vérifier les anciennes valeurs avant de confirmer leur remplacement dans le calcul. Le complément hors té concerne la liaison seule. La rubrique Pressions par trajet détaille le chemin critique de chaque piquage et le total externe par ventilateur. Ne pas compter deux fois une même transition. Vérifier les réglages avant utilisation.

- Coude rond lisse à section constante, 90° et R/D 1,5 par défaut. Choisir l’angle et le rayon réels. Té rond convergent à 90°, interpolation sur les rapports de débits et sections, pression dynamique commune. Voir [SMACNA, Duct Design Fundamentals, A-7A et A-10B](https://utahashrae.org/images/meeting/011119/Slides/smacna_duct_design_fundamentals.pdf).
- Té rond divergent à piquage conique selon ASHRAE Principles of HVAC, 9e édition, raccords 5-10 et 5-23. Vérifier la branche latérale, la seconde par défaut. Le modèle suppose un diamètre inchangé sur le passage droit. Les changements de diamètre au té sont inclus dans la branche. Hors modèle, renseigner la contribution de chaque voie.
- Transition circulaire isolée selon ASHRAE Fundamentals 2001, chapitre 34, SD4-1 et ED4-1, interpolation simplifiée selon le rapport de sections entre 0,1 et 4 aux angles proposés. Angle total de 30° par défaut. Une réduction explicite nécessite les deux sections adjacentes.
- Pour les équipements sans modèle intégré, saisir deux points débit/pression documentés pour le même réglage et la même section. Interpolation linéaire sans extrapolation. BDOP et régulateurs VIM gardent leurs propres règles. Une perte de charge en Pa ne fournit ni une atténuation en dB ni un spectre de bruit généré.

## Échelle et navigation dans le plan 2D

1. Choisir une cote connue sur le fond de plan, de préférence longue et lisible. Cliquer sur Étalonner puis sur les deux extrémités de la cote.
2. Entrer la longueur réelle en mètres. Pour une cote de 3 500 mm, saisir 3,50. Vérifier la longueur sur une seconde cote. Refaire le réglage si le fond change de taille.
3. Utiliser la molette au-dessus du détail à examiner ou les boutons − et ＋. Le zoom change la vue sans modifier les dimensions du projet. Le pourcentage rétablit le zoom à 100 %. Cadrer affiche l’ensemble.
4. Glisser sur le fond hors mode de tracé, ou maintenir le bouton central de la souris. Pendant le déplacement d’un symbole, Alt désactive l’alignement sur ses voisins.

Les nouveaux accessoires sont positionnés relativement à leur parent. Pour reprendre un ancien dessin, Simplifier les tracés supprime les points de passage sur l’ensemble du réseau et recalcule les angles en gardant les symboles en place. Contrôler les longueurs et les pertes après cette opération. Annuler permet de revenir immédiatement au dessin précédent.

## Dessin sur fond de plan

Le réglage Symboles fixe leur taille dans les coordonnées du plan. Cette préférence est enregistrée dans le projet et ne change ni les sections ni les longueurs. Choisir Petits ou Micro pour un plan dense. Les étiquettes automatiques s’effacent lorsque l’espace manque. Choisir Sélection ou Masquées pour lire les annotations du fond. Le curseur d’opacité agit sur l’image uniquement.

Utiliser Ctrl+Z pour annuler et Ctrl+Y pour rétablir dans le dessin. Les superpositions de symboles sont contrôlées pendant le déplacement et le tracé. Vérifier les croisements de gaines et les dérivations dans le tableau du réseau.

## Repères PDF

1. Charger la page d’un PDF avec texte sélectionnable. La détection travaille localement sur la page affichée, dans la limite de 1 000 repères.
2. Tracer le réseau et sélectionner le symbole à renseigner. Ouvrir Repères PDF, choisir une valeur et utiliser Localiser pour vérifier son contexte. Le cercle indique le début du bloc de texte.
3. Vérifier le sens, les unités et le rattachement avant de confirmer l’affectation. Les dimensions sont interprétées en mm. Les mentions DN doivent être vérifiées avant utilisation comme diamètre intérieur. Des dimensions de locaux ou de menuiseries peuvent apparaître dans les propositions.
4. En mode automatique, affecter les débits aux terminaux. Le logiciel recalcule les gaines en amont selon les paramètres du projet. En mode manuel, une valeur peut aussi être appliquée directement à une gaine.

La lecture des annotations ne reconstruit pas les connexions. Les scans, les textes convertis en tracés et les unités réparties sur plusieurs blocs peuvent ne donner aucun résultat. Les spectres acoustiques, les pertes des accessoires et les données de référence restent à documenter.

## Couleurs du plan

Après import d’un PDF ou d’une image, ouvrir Couleurs du plan. Cocher les familles de couleurs à conserver ou activer Sélection sur le plan et cliquer sur un bord de gaine. Échap quitte cette sélection. Tout afficher rétablit le fond original.

Le magenta suggère le soufflage et le saumon l’extraction VMC. Vérifier la légende de chaque chantier. Tracer applique la couleur au type choisi pour toute l’affaire et active le dessin continu. Cette association est enregistrée avec l’affaire. Le fond et les filtres visuels restent temporaires.

Les filtres portent sur les pixels colorés, y compris les annotations et les autres lots de même teinte. Le noir et le gris restent visibles. Le masquage ne supprime aucun élément du calcul. Les connexions, les débits sans unité et les chiffres convertis en tracés demandent encore une vérification manuelle.

## Diamètres et réductions

Le calcul circulaire automatique utilise les diamètres du [conduit SR Lindab France](https://www.lindab.fr/Produits/ventilation/safe/conduits-spirales-rigides---galva/sr/) de 125 à 1 600 mm. Il retient le premier diamètre suffisant pour la vitesse cible. Les diamètres manuels et les raccordements imposés restent distincts de cette présélection.

Entre deux éléments circulaires de diamètres différents, la transition est intégrée à la liaison. Elle ne modifie ni les numéros des composants ni la longueur du tracé. Son symbole indique le sens des sections depuis le ventilateur. Une réduction manuelle adjacente évite le doublon. Les transformations rectangulaires et mixtes restent à étudier séparément.

Cliquer sur la transition pour saisir son atténuation par octave et sa perte de charge. Les valeurs sont liées aux deux diamètres. Vérifier la validité des données après chaque changement de débit. Si un raccord complet est déjà pris en compte, éviter les doubles comptes et justifier chaque zéro.

## Contrôle acoustique

Ouvrir Acoustique dans les propriétés ou consulter Résultats. Cliquer sur un point à vérifier pour atteindre les champs surlignés. Les huit bandes de 63 Hz à 8 kHz attendent des puissances non pondérées pour le ventilateur, des pertes par insertion pour les composants et, si nécessaire, les puissances de bruit propre au point de fonctionnement. Une perte linéique nécessite une longueur. Le bruit généré inconnu d’un accessoire bloque le total. Les pertes de charge en Pa sont indépendantes des atténuations en dB. Le niveau en gaine ne suffit pas pour conclure sur le bruit dans la pièce.

## Sélection de références fabricants

Dans Bibliothèque ou les propriétés d’une bouche ou d’un silencieux, filtrer par marque, gamme, diamètre ou longueur. Vérifier le modèle dans la fiche liée avant application. Le débit, le réglage, la pression, la géométrie et les conditions de montage doivent correspondre à l’étude.

- [Lindab SLU](https://itsolution.lindab.com/LindabWebProductsDoc/PDF/Documentation/ADS/fr/Technical/slu.pdf) • 36 variantes de silencieux, isolant 50 ou 100 mm.
- [VIM SIL VMC et SIL VMC AL](https://www.vim.fr/download/files/documentation/CP-SIL-VMC-SIL-VMC-AL.pdf) • 22 variantes en acier galvanisé ou aluminium.
- [Lindab KSU](https://itsolution.lindab.com/LindabWebProductsDoc/PDF/Documentation/ADS/fr/Technical/ksu.pdf) et [KI](https://itsolution.lindab.com/lindabwebproductsdoc/pdf/documentation/ads/fr/technical/ki.pdf) • 3 bouches d’extraction et 9 configurations de soufflage en conduit.
- [VIM ALIZÉ AUTO](https://www.vim.fr/download/files/documentation/CT-ALIZE.pdf) • 8 débits simples en Ø125. Les [références sans manchette](https://www.vim.fr/download/files/documentation/CP-ALIZE.pdf) sont associées aux débits nominaux. Les puissances globales disponibles pour 15 et 30 m³/h sont indicatives selon la pression. Elles ne remplissent aucune bande d’octave.

Les données sont intégrées localement. Les liens permettent de contrôler les éditions et les références. Les fiches ne remplacent pas la sélection fabricant au point de fonctionnement.
