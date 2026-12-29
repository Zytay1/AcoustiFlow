# AcoustiFlow | Silencieux et propagation aux récepteurs

**Campagne 02 · Base locale ade2271de39509173f2f426807d06fcb4fec1aec · 29 décembre 2026**

Les 464 pertes d’insertion vérifiées concordent avec les fiches publiques. **Le bruit propre au point de fonctionnement reste à documenter.** Deux défauts de sélection peuvent donner un total numérique malgré une donnée périmée ou contradictoire. Les contrôles portent sur le code reçu, sans intervention dans les fichiers de l’intégrateur.

## 1. Décisions avant intégration

| Priorité | Situation reproduite | Valeur observée et action proposée |
|---|---|---|
| Haute · S08 | Saisie fixe d’un bruit propre à 180 m³/h, puis passage de tout le trajet à 360 m³/h. | Le moteur renvoie encore un niveau unique et réutilise le spectre. Dans `noiseInfo`, les saisies fixes et les courbes passent avant le contrôle du raccordement, lignes 1491–1498. Conserver la saisie et suspendre son emploi jusqu’à reconfirmation du régime. Vérifier aussi tout changement de réseau, modèle, section ou sens. |
| Haute · S09 | Deux points de même modèle, réseau et débit portent des puissances incompatibles de 20 et 40 dB à 1 kHz. Une puissance de 34 dB arrive après atténuation. | La première valeur trouvée commande le résultat. Selon l’ordre des points, la sortie vaut 34,17 ou 40,97 dB. La saisie interactive prévoit le remplacement, mais la validation des points à la ligne 2737 ne contrôle pas leur unicité. Détecter le conflit à l’ouverture et au calcul, conserver les deux références et demander arbitrage. |
| Haute · Couverture | Le LwA amont est global et le domaine fréquentiel de la fiche est inconnu. | L’hypothèse des huit octaves permet une estimation conditionnelle. Ajouter un état de couverture par source et suspendre toute conclusion sur une cible lorsque cette hypothèse reste à justifier. |
| Moyenne · Courbes | Deux points de référence différente peuvent partager le même modèle et le même réseau. | Vérifier qu’ils décrivent le même montage et la même grandeur avant toute interpolation. Conserver les conditions et le sens acoustique. Ne jamais interpoler entre deux variantes de silencieux. |

Pour les affaires antérieures sans trace du régime de saisie, garder toutes les valeurs et demander une confirmation lors du premier recalcul. Un identifiant de catalogue stable doit désigner le fabricant, la gamme, le diamètre, la longueur et la variante. L’indice numérique actuel de `products` dépend de l’ordre du tableau. Préserver la correspondance avec ces indices lors des futures mises à jour.

## 2. Contrôle documentaire des catalogues

| Source et périmètre | Contrôle indépendant | Résultat |
|---|---|---|
| [Lindab SLU, notice du 14 novembre 2023](https://itsolution.lindab.com/LindabWebProductsDoc/PDF/Documentation/ADS/fr/Technical/slu.pdf), p. 2–3 | Variantes intégrées de Ø125 à Ø800, isolants 50 puis 100 mm. Longueur nominale utilisée comme clé. | 36 variantes et 288 pertes concordantes. Les petits diamètres hors catalogue AcoustiFlow restent exclus. |
| [VIM SIL VMC et SIL VMC AL, catalogue 2025](https://www.vim.fr/download/files/documentation/CT-SIL-VMC-SIL-VMC-AL.pdf), p. 1654 | Versions galvanisées et aluminium de Ø125 à Ø630. Longueurs de 600 mm jusqu’à Ø315, puis 900 mm. | 22 variantes et 176 pertes concordantes. |
| [ISO 7235:2003, notice de portée](https://www.iso.org/standard/30385.html) | Distinction entre perte par insertion, puissance du bruit d’écoulement et perte de pression totale en laboratoire. | Les niveaux régénérés doivent être documentés séparément. La notice ne chiffre aucun modèle. |

Les lignes des deux PDF ont été extraites indépendamment et comparées à `index.html`, lignes 119–129. Le test S01 conserve les empreintes des données normalisées, au format JSON compact des lignes dans l’ordre des fiches. Chaque ligne comporte diamètre, longueur nominale, épaisseur pour Lindab ou gamme pour VIM, puis les huit pertes. Une nouvelle édition, une modification de gamme ou un changement d’ordre exige une nouvelle comparaison. Les variantes sont identifiées par leur longueur nominale. L’encombrement de pose est à vérifier séparément.

### Cas VIM SIL VMC galvanisé Ø160 × 600 à 180 m³/h

La vitesse moyenne calculée sur le diamètre nominal vaut 2,487 m/s. La fiche donne les pertes d’insertion suivantes. Les deux autres lignes de valeurs acoustiques décrivent un essai synthétique de propagation.

| Grandeur | 63 Hz | 125 Hz | 250 Hz | 500 Hz | 1 kHz | 2 kHz | 4 kHz | 8 kHz |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Perte VIM en dB | 2 | 4 | 8 | 16 | 26 | 26 | 23 | 10 |
| Lw amont fictif en dB | 60 | 60 | 60 | 60 | 60 | 60 | 60 | 60 |
| Lw transmis avant ajout du bruit propre en dB | 58 | 56 | 52 | 44 | 34 | 34 | 37 | 50 |

À 1 kHz, si un bruit propre **fictif** de 34 dB est ajouté, la sortie atteint 37,01 dB. À défaut de bruit propre renseigné, le total reste indisponible. Aucune valeur de bruit propre mesurée à 180 m³/h ne figure dans les fiches consultées.

Demander au fabricant une sélection identifiant le modèle, le montage, le sens de circulation de l’air, le côté de réception du bruit, le débit réel, les huit puissances acoustiques non pondérées en dB réf. 1 pW et le protocole d’essai. Joindre la page ou le fichier, la date et les éventuelles limites de mesure. Pour Lindab, la page 1 renvoie à LindQST. Aucune sélection de ce logiciel n’a été fournie ou validée.

## 3. Essais fonctionnels et domaine de validité

| Cas | Données et méthode indépendante | Résultat sur la base reçue |
|---|---|---|
| S02–S03 | Huit pertes documentées avec bruit propre absent, partiel, puis synthétique complet. | Absence et saisie partielle suspendent le total jusqu’en salle. Le niveau complet est ajouté après atténuation. Une valeur de 0 dB reste une puissance finie. |
| S04–S05 | Deux points fictifs de 20 et 40 dB à 120 et 270 m³/h. 180 m³/h est leur moyenne géométrique. | 30 dB à 180 m³/h. Les deux bornes sont reprises exactement. 119,99 et 270,01 m³/h restent indisponibles. Un point d’un autre réseau ou modèle est écarté. L’interpolation logarithmique est une hypothèse de préétude. |
| S06 | Salle de 5 × 4 × 3 m, Q = 2 à 2 m, α de 0,8 à 0,1 par pas de −0,1. Registre à 55 dB(A), ventilateur à 60 dB par bande, bruit propre fictif de 15 dB au silencieux et 0 dB à la bouche. | Le registre seul donne 29 à 53 dB(A) après le silencieux. En salle, les huit positions extrêmes de l’énergie A et le fond spectral des composants donnent au total 45,81 à 47,11 dB(A), conformément au moteur. |
| S07 | Double flux à 180 m³/h par voie. Rejet à 65 dB et air neuf à 55 dB par bande. Terminaux à 0 dB par bande sans perte. Q = 2. Distances rejet/prise de 10/20 m puis 20/10 m. | 44,11 puis 39,45 dB(A) pour les sources, identiques jour et nuit. Une distance manquante au second point suspend ce point seul. Les circuits intérieurs sont exclus de ce calcul. |

**Conditions à conserver dans les notes de calcul**

- Pour la prise d’air, vérifier le spectre rayonné vers l’extérieur à contre-courant de l’écoulement. Pour le rejet, confirmer le spectre côté refoulement. Vérifier les conditions de terminaison et l’éventuelle correction déjà incluse dans les données afin d’éviter de compter deux fois une perte ou une directivité. La divergence géométrique seule ne qualifie pas les effets d’écran, de sol ou de façade.
- Les bornes A1 supposent que l’énergie pondérée A pertinente est comprise dans les huit octaves de 63 à 8 000 Hz et que la fraction de puissance est identique à toutes les fréquences. Demander la plage intégrée du LwA, la pondération et le régime. Des octaves absentes, notamment 63 ou 8 000 Hz, restent inconnues. Une correction à 1 kHz ou une répétition de bande voisine ne reconstitue pas le spectre.
- En salle, les pertes et le gain de salle sont cumulés à la même fréquence avant recherche des extrêmes. L’intervalle décrit l’incertitude spectrale du modèle. Il n’inclut ni les erreurs de saisie sur l’absorption et la distance, ni les modes propres, le champ proche ou les transmissions par les parois. Refaire le calcul pour les valeurs plausibles de Q, α et distance si ces hypothèses influent sur le choix. Une cible comprise dans l’intervalle demeure indécidable.

## 4. Contribution volontairement négligée

**Règle proposée pour une future version, non normative.** La version reçue conserve uniquement l’hypothèse de gaine droite sans bruit propre ajouté lorsque ses huit cases sont vides. Les accessoires sans données restent bloquants. Maintenir cette règle jusqu’à décision explicite et traçable sur chaque contribution.

1. Identifier la source, son régime, sa provenance, la justification, le responsable et la date. Distinguer une source arrêtée, une donnée manquante, un niveau mesuré et un majorant documenté. Un symbole « inférieur à » fournit au mieux une borne haute.
2. Calculer à chaque récepteur et pour chaque régime la somme énergétique U des majorants des contributions candidates à l’omission, après propagation. Retenir la borne basse B des contributions conservées. Sans majorant fiable, sans B fini ou hors domaine, conserver le blocage.
3. Évaluer l’effet maximal par **Δ = 10 log₁₀(1 + 10^((U − B)/10))**. À titre d’exemple, une tolérance de projet de 0,5 dB demande U ≤ B − 9,14 dB environ. Une contribution située 10 dB sous B ajoute 0,414 dB. Deux contributions identiques à ce niveau ajoutent 0,792 dB ensemble.
4. Si le projet autorise cette approximation, vérifier aussi la borne haute totale avec les contributions réintégrées face à chaque cible concernée, y compris par octave si nécessaire. Documenter l’écart dans l’écran, le rapport et le CSV. Révoquer la décision après tout changement de régime, de réseau, de produit ou de récepteur. Sans spectre, aucune conclusion par octave ne découle d’un seul LwA.

## 5. Rejouer les contrôles

Depuis la racine de la copie de revue, lancer sous Node.js 24 la commande suivante.

```sh
node --test tests/acoustique/diagnostic-silencieux.js
```

Sept essais de référence aboutissent et deux diagnostics reproduisent les anomalies. Pour exiger leur correction, exécuter sous Linux ou macOS la commande suivante.

```sh
ACTIVER_CIBLES=1 node --test tests/acoustique/diagnostic-silencieux.js
```

Sur la base reçue, les deux contrôles stricts S08 et S09 échouent comme prévu. Sous PowerShell, définir `$env:ACTIVER_CIBLES='1'` avant le lancement. Le test charge les fonctions originales du HTML et les modules d’intégration dans un contexte Node isolé. Il ne couvre ni les interactions du navigateur, ni les mesures sur chantier, ni la qualification réglementaire.

## 6. Module de contrôle à raccorder par l’intégrateur

Le fichier autonome `src/acoustique/regimes.js` expose `AcoustiFlowRegimes` dans le navigateur et les mêmes fonctions sous Node. Il ne modifie ni le catalogue, ni les entrées, ni le format des affaires. Cas visés : spectre fixe et points tabulés du silencieux circulaire. Les courbes de vitesse restent à examiner séparément.

- **S08.** Après confirmation explicite, l’intégrateur mémorise `R.confirmFixed(a,products[a.model])` dans un champ facultatif de l’affaire. La fonction lie les huit valeurs, le débit, le piquage, les caractéristiques du modèle, la référence et le montage éventuel. Un modèle personnalisé sans catalogue doit aussi avoir un montage et une référence. Si le résultat est nul, compléter les données. Ne jamais fabriquer une confirmation à l’ouverture ni à chaque calcul.
- Avant de réutiliser un spectre fixe, appeler `R.checkFixed(a,products[a.model],confirmation)`. Si `ok` est faux, conserver les valeurs et renvoyer un résultat bloqué dans noiseInfo. Les motifs incomplete, unconfirmed et stale distinguent saisie incomplète, absence de confirmation et changement du régime. Vérifier également l’identité physique du modèle lors d’une migration du catalogue.
- **S09.** Après validation du schéma des entrées, appeler `R.inspectPoints(a,products[a.model],p.soundPoints || [])` pour la série concernée. Utiliser le contrôle aussi à l’import pour chaque série, même si elle est encore inutilisée. En cas de conflit, signaler le débit et les références sans écraser les points. Les doublons identiques se regroupent dans le résultat sans toucher au projet. Une série conflictuelle est suspendue jusqu’à arbitrage.
- En mode point, reprendre les huit valeurs et conserver les références. Si le motif est verify-mounting, les deux points sont dans bracket. Cette proposition prudente exige de confirmer la compatibilité des deux régimes avant de reprendre l’interpolation logarithmique existante. Ne pas extrapoler. Si des variantes ou montages distincts coexistent, les séparer en séries identifiées avant tout appel. Le champ facultatif mounting est à définir avec l’intégrateur. Le module ne vérifie pas l’authenticité des documents.
- Tests du module dans `tests/acoustique/regimes.test.js`. Les diagnostics S08 et S09 de la base doivent être remplacés par leurs assertions cibles une fois le module réellement raccordé. Adapter la préparation de S08 pour confirmer la saisie initiale.
