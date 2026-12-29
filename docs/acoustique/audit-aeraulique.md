# AcoustiFlow 0.20 • Audit aéraulique

**Décision proposée.** Traiter en priorité la continuité des débits avant d’afficher une pression de sélection. Les essais numériques confirment les calculs des cas simples. Ils montrent aussi que des hypothèses incompatibles peuvent coexister dans une même affaire.

Les lignes citées renvoient à la copie `index.html` du 29 décembre 2026, révision annoncée `f1cfc05b01d7a3357b0ebdcb331d3792c8d82971`. Contrôle local sans modification du site. Les références R1 à R4 correspondent aux constats du script joint.

## Points à arbitrer par l’intégrateur

| Priorité | Situation reproduite | Cause et proposition |
|---|---|---|
| Haute • R3 | En simple flux manuel, une gaine de 10 m en Ø160 à 120 m³/h alimente une bouche à 180 m³/h. Le rejet est à 180 m³/h. Avec 33 et 12 Pa aux terminaux, le tableau propose **47,9 Pa**. À 180 m³/h partout, il faudrait 50,9 Pa dans cet exemple. | Le contrôle des terminaux passe aux lignes 1140–1159. L’alerte de discontinuité de `compute` (457, 467–468) ne bloque pas `hydraulics` (1041–1050). Contrôler chaque nœud hors caisson, y compris les liaisons simples, puis suspendre le total de la paire concernée si le bilan échoue. Rendre la tolérance cohérente, par exemple 0,01 m³/h. |
| Haute • R2 | En simple flux, une bouche sans débit et un rejet lié non renseigné ne produisent aucune alerte dans `circuitIssues20`. D’autres contrôles peuvent signaler les données manquantes. | `flow20` retourne NaN et la comparaison de la ligne 1158 est fausse. Tester explicitement les deux valeurs finies avant toute différence. Distinguer « débit à renseigner » de « débits différents ». Vérifier aussi l’impact sur les résultats extérieurs (1940). |
| Moyenne • R1 | À 4 m/s, deux terminaux de 90 m³/h sans diamètre imposé conduisent à un té Ø160 avec deux sorties Ø125. Aucun coefficient automatique n’est alors disponible. | Les sélections indépendantes (608–629) sont cohérentes avec la vitesse. Le modèle du té exige un passage droit de même diamètre (958–962). Signaler cette incompatibilité et proposer, si le montage réel le permet, un passage droit Ø160 suivi d’une réduction distincte. Sinon demander les pertes de chaque voie. Ne pas forcer une valeur nulle. |
| Moyenne • R4 | Saisir 2 Pa sur le corps du té sans compléter les sorties laisse les cumuls indéterminés. | Une perte commune désactive le modèle automatique et les deux compléments deviennent obligatoires (983–987, 1018–1026). Distinguer explicitement « modèle automatique », « perte commune » et « pertes par voie ». Maintenir la distinction entre zéro confirmé et valeur absente. |

**Autre risque constaté par lecture.** La ligne 1048 interroge toutes les alertes du réseau pour chaque paire. En double flux, un déséquilibre sur l’extraction peut donc suspendre l’affichage du soufflage. Si l’indépendance des deux ventilateurs est retenue, affecter chaque alerte à sa paire et garder les défauts de topologie communs bloquants. Ajouter un essai d’insertion au té avec changement de côté et complément manuel pour contrôler les doubles comptes (979–982 et 1027–1032).

## Essais numériques

Exécuter depuis la racine du dépôt contenant la copie 0.20 avec Node.js 18 ou ultérieur.

```sh
node tests/acoustique/aeraulique-020.js
```

Le script accepte aussi le chemin de la copie 0.20 en premier argument. Il vérifie l’empreinte du HTML après normalisation des fins de ligne, puis extrait les fonctions visées. Il remplace l’affichage du tableau, les boutons d’aide et l’initialisation graphique. Les longueurs sont imposées. Aucun catalogue n’est chargé. Les modifications futures du HTML nécessiteront un nouvel adaptateur ou une extraction des fonctions en modules testables.

**Résultat sous Node.js 24.24.0** — 11 groupes d’assertions réussis. Les quatre constats R1 à R4 sont affichés séparément. Ils ne font pas échouer les assertions de référence. Les convertir en critères de recette après choix du comportement attendu.

| Domaine | Contrôles effectués et portée |
|---|---|
| Linéaire, lignes 905–907 et 1003–1016 | Darcy–Weisbach avec résolution indépendante de Colebrook par dichotomie. Gaine Ø160, 180 m³/h, 10 m, ε = 0,09 puis 0 mm. Rectangle 300 × 150 mm, diamètre hydraulique 200 mm, 500 m³/h, 20 m, ε = 0,25 mm. Comparaison aux arrondis du tableau, à 0,0051 Pa/m et 0,051 Pa près. Blocages vérifiés sous Re = 4 000 et au-delà de ε/Dh = 0,05. |
| Sections, lignes 575–580 et 608–629 | À 4 m/s, la sélection circulaire donne Ø125, Ø160 et Ø200 pour 90, 180 et 300 m³/h. Le rectangle proposé à 180 m³/h vaut 125 × 100 mm. La valeur de 4 m/s est une hypothèse de cet essai. |
| Raccords, lignes 944–1001 | Coude lisse, té convergent et permutation du piquage. Té divergent à parts égales et cône 30°, rapport de sections 0,25, dans les deux sens. Pour ces deux derniers, les tests vérifient la mise en œuvre des coefficients du code uniquement. Courbe fictive entre 100 et 200 m³/h, 2 et 8 Pa, donnant 5 Pa à 150 m³/h. Extrapolation et section modifiée refusées. |
| Simple et double flux, lignes 581–606, 1040–1050 et 1140–1160 | Rejet unique lié à 180 m³/h, déséquilibre à 170 détecté. En double flux, ajout d’une paire soufflage et air neuf à 250 m³/h. Les pressions externes fictives à longueur nulle sont respectivement de 45 et 71 Pa. Les pertes internes du caisson sont exclues. |

## Vérifications documentaires et réserves

Le support [SMACNA, Patrick J. Brooks, Duct Design Fundamentals](https://utahashrae.org/images/meeting/011119/Slides/smacna_duct_design_fundamentals.pdf), pages PDF 49 et 58, confirme deux points du code.

- Tableau A-7A, coude rond lisse à R/D = 1,5. Le coefficient de 0,15 à 90° devient 0,09 à 45° après application du facteur 0,60.
- Tableau A-10B, té rond convergent à 90°, rapport de débits 0,5 et rapport de sections 1. Les coefficients sont 0,53 en ligne et 0,42 sur le piquage, appliqués à la pression dynamique du collecteur. Le code limite le rapport de débits à 0,1–0,9. La table publiée va jusqu’à 1. Documenter cette limite avant toute extension.

Ces vérifications ponctuelles complètent la note `controle-reseau.md`. Elles ne couvrent ni les autres géométries, ni la totalité des tables. Les coefficients du té divergent et des transitions cités par le README (154–155), la rugosité tabulée ASHRAE et les fiches fabricants ne sont pas validés dans cet audit. Les débits sont des entrées ou des cumuls. Les essais n’établissent ni l’équilibrage réel, ni le point de fonctionnement d’un ventilateur, ni une conformité. La recette graphique, les anciennes affaires et les tests après intégration restent à réaliser.
