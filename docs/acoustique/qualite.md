# Contrôle du moteur d’origine • AcoustiFlow 0.20

Le diagnostic exécuté sous Node 24.24.0 reproduit **8 cas de référence et 4 écarts**. Les assertions portant sur les écarts décrivent le défaut initial. Elles servent à comparer les résultats obtenus après intégration. Elles ne valident pas une correction.

Depuis la racine du dépôt, exécuter `node tests/acoustique/qualite-020.js`. Après modification du site, ajouter en argument le chemin du fichier `index.html` original. Le script vérifie son empreinte avant de charger les fonctions ciblées. La révision de référence indiquée par la transmission est `f1cfc05b01d7a3357b0ebdcb331d3792c8d82971`.

## Écarts reproduits

| Cas fictif | Observation dans le code 0.20 | Contrôle demandé à l’intégration |
|---|---|---|
| A2 · Voisinage, aucune source, résiduel de 40 dB(A) | Le moteur renvoie un ambiant de 40 dB(A) et une émergence de 0 dB. Le tableau affiche deux tirets. Le CSV reprend ce tableau (lignes 482–486, 1957–1965, 2662–2665). | Employer le même statut « aucune source étudiée » dans les trois sorties. Conserver le résiduel et distinguer le cas où une source existe avec une valeur inconnue. |
| A3 · Local dessiné, α = 1 | Le Studio accepte le coefficient et son calcul de Sabine le permet. Le réseau signale une absorption manquante et ne donne aucun niveau (lignes 1627, 2281–2282, 2383–2385). | Harmoniser la règle ou préciser le domaine propre à chaque calcul. Vérifier également les bornes de saisie et de réouverture des pièces indépendantes (lignes 1396, 2688, 2710). |
| Simple flux, coude seul à l’extraction et grille au rejet | Sans terminal, le débit d’extraction est indéfini. La comparaison des débits ne déclenche aucune alerte dans `circuitIssues20`. Le moteur calcule encore la contribution au voisinage. Le contrôle général `checks` signale bien le raccordement manquant (lignes 297, 1140–1159, 1936–1941). | Vérifier explicitement les deux débits avec `Number.isFinite` avant la comparaison. Signaler le circuit incomplet au voisinage, puis refaire l’essai sur les quatre piquages. |
| Bouche sans bruit propre renseigné | Le contrôle général signale le bruit négligé. Le filtre CSV accepte le niveau calculé avec cette omission. Une seule octave renseignée bloque en revanche le filtre (lignes 304–307, 477–478, 2646). | Distinguer une omission volontaire documentée d’une donnée inconnue. Reporter l’hypothèse à côté du résultat ou rendre le total indisponible. Le calcul intégré dispose déjà de son contrôle préalable (lignes 2154–2164). |

## Cas de référence reproduits

- Deux sources indépendantes de 50 dB donnent 53,0103 dB. Doubler la distance en champ libre réduit le niveau de 6,0206 dB.
- Les contributions de jour et de nuit, l’ambiant et l’émergence au récepteur principal suivent les calculs énergétiques attendus. La ligne de nuit au second récepteur reflète sa distance propre.
- Une puissance nocturne manquante empêche le calcul de l’ambiant de nuit, sans affecter le jour.
- Dans une pièce de 5 × 4 × 3 m, la surface totale vaut 94 m² et le volume 60 m³. Pour α = 0,20, le T60 vaut environ 0,514 s. Le calcul du champ direct et diffus concorde avec la référence.
- Pour cette même emprise avec un plafond de 3 à 5 m, le volume vaut 80 m³ dans les deux sens de tracé. Le test vérifie la surface développée et le rejet d’un contour croisé.
- Le Studio refuse α = 0. Le calcul réseau fonctionne pour les valeurs testées de 0,001, 0,20 et 0,999.
- Quatre puissances distinctes restent indépendantes au départ du caisson double flux. Un écart de débit de 90 m³/h entre extraction et rejet est détecté quand les deux terminaux existent.
- Sur un trajet orthogonal de 7 m avec un dénivelé de 2,5 m, une hauteur imposée à zéro est conservée. Une longueur totale imposée à 8 m prévaut ensuite.

## Limites de cette vérification

Le script utilise les fonctions JavaScript de la copie 0.20 sur des cas fictifs, sans catalogue actif. Il vérifie le HTML produit par `outside` et la condition d’accès au CSV. Le téléchargement, le fichier CSV final, le rendu navigateur, les manipulations 2D et 3D, les plans PDF, les anciennes affaires et la publication restent à tester après intégration. La suite Playwright fournie nécessite Chromium, indisponible dans cet environnement. Aucun de ces essais ne permet de conclure à la conformité d’une installation.
