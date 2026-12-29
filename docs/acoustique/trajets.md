# Campagne 02 • Pressions par trajet et par piquage

**Proposition autonome** sur la base de revue A1–A3, identifiant local communiqué `ade2271de39509173f2f426807d06fcb4fec1aec`. Aucun changement du HTML, de l’adaptateur, des affaires ou des tables de la version intégrée. Ce module n’est pas chargé d’office. Il complète les contrôles R1 à R4 avec un calcul explicite par voie. Les résultats restent des estimations de pression externe hors caisson et hors réserve.

## Exemple exécutable

Depuis la racine de la copie de revue, lancer cet exemple dans Node.js. Dans le navigateur, l’intégrateur pourra charger le script classique puis utiliser `globalThis.AcoustiFlowTrajets`. Les valeurs ci-dessous sont **fictives**. Elles servent uniquement à vérifier l’addition et l’inversion des voies.

```js
const T = require('./src/aeraulique/trajets.js');
const nodes = [
  {id:1, parent:0, net:'Extraction', kind:'tee', flow:180, dia:160, basePa:4, branchId:3},
  {id:2, parent:1, net:'Extraction', kind:'indoor', flow:90, dia:125, basePa:10},
  {id:3, parent:1, net:'Extraction', kind:'indoor', flow:90, dia:125, basePa:20},
  {id:4, parent:0, net:'Rejet', kind:'outdoor', flow:180, dia:160, basePa:12}
];
const network = {circuit20:1, density:1.2, nodes};
const [common,straight,branch] = nodes;
const junction = {net:common.net, density:network.density, common, straight, branch};
common.loss = {
  mode:'totals', straightPa:3, branchPa:8, origin:'Exemple fictif uniquement',
  point:T.point(junction)
};
console.log(T.tee({...junction, loss:common.loss}));
const result = T.evaluate(network);
console.log(result.ports.Extraction.paths, result.pairs[0].totalPa); // 44
common.branchId = 2;
console.log(T.evaluate(network).pairs[0].totalPa); // 39
```

| Configuration | Terminal 2 | Terminal 3 | Pression externe |
|---|---:|---:|---:|
| Latéral 3 | 4 + 3 + 10 = 17 Pa | 4 + 8 + 20 = 32 Pa | max(17, 32) + 12 = 44 Pa |
| Latéral 2 | 4 + 8 + 10 = 22 Pa | 4 + 3 + 20 = 27 Pa | max(22, 27) + 12 = 39 Pa |

Les 4 Pa de liaison commune n’incluent aucune perte du té. Chaque chemin traverse une seule voie. Les pertes des chemins parallèles ne s’additionnent pas. À débits et sections identiques, les valeurs du raccord suivent les voies physiques et les pertes des terminaux conservent leurs identifiants.

## Contrat de calcul

`evaluate({circuit20,density,nodes})` utilise le sens de dessin depuis le caisson. Le sens réel est déterminé par le nom du piquage. Chaque nœud contient les champs suivants.

| Champ | Sens |
|---|---|
| `id`, `parent` | Identifiant entier positif unique, parent entier du même piquage. La valeur 0 désigne le caisson. Un seul départ par piquage. L’ordre du tableau est libre. |
| `net` | `Extraction` ou `Rejet` en simple flux (1). Ajouter `Air neuf` et `Soufflage` en double flux (2). Réseau libre exclu. |
| `kind` | `segment` avec un enfant, `tee` avec deux enfants, `indoor` ou `outdoor` sans enfant. Extraction et soufflage aboutissent à des terminaux intérieurs. |
| `flow`, `dia` | Débit positif en m³/h, diamètre circulaire en mm obligatoire aux trois cols de chaque té. Masse volumique `density` en kg/m³. |
| `basePa` | Perte de la liaison et de ses accessoires **hors té et hors transition comprise dans le té**, déjà calculée par le moteur de l’intégrateur. Valeur finie ≥ 0. Une valeur inconnue bloque le trajet. |
| `branchId`, `loss` | Uniquement au té. Désigner l’enfant latéral par son identifiant et préciser le mode de perte ci-dessous. |

`tee({net,density,common,straight,branch,loss})` traite un seul raccord. Les trois objets de géométrie portent `flow` et `dia`. La réponse contient `status`, `commonPa`, `straightPa`, `branchPa` et, si valide, `mode` et `origin`. Pour chaque chemin, additionner la composante commune et sa seule composante de voie. En cas d’échec, les trois valeurs sont nulles et `reason` identifie le blocage.

| `loss.mode` | Valeurs admises en plus du mode | Application |
|---|---|---|
| `auto` | Aucune | Modèle circulaire à section droite constante. Toutes les pertes calculées sont affectées aux voies. |
| `totals` | `origin`, `point`, `straightPa`, `branchPa` | Deux pertes totales de parcours du raccord, transition comprise. Aucun ajout commun. |
| `split` | Les quatre champs précédents et `commonPa` | Perte commune et deux suppléments hors perte commune. Dans l’exemple, 2 Pa communs et 1 / 6 Pa par voie donnent les mêmes 44 Pa. |
| `common` | `origin`, `point`, `commonPa` | Même perte totale sur les deux voies. Réserver ce choix à une justification explicite. Une case de voie vide n’autorise pas ce choix. |

Les pertes de voie peuvent être signées pour représenter une récupération documentée. La pression de sélection de la paire doit rester positive ou nulle. L’API rejette les combinaisons ambiguës de champs. Conserver dans `origin` la nature de la donnée, la référence et les conditions du relevé ou de la fiche. Une hypothèse doit rester clairement identifiée. L’API vérifie la présence de cette mention, sans authentifier la source.

`point(junction)` fige dans cet ordre le piquage, la masse volumique, puis les couples débit/diamètre commun, droit et latéral. **Mémoriser ce point avec la saisie documentée et ne pas le régénérer à chaque calcul.** Un changement des conditions exige une nouvelle confirmation. Recontrôler séparément toute modification de référence, de géométrie interne ou de montage à dimensions identiques.

## Domaine des tés et branchement

- Les tables automatiques reprennent `tee20`, lignes 978–998 de la revue. Le calcul multiplie chaque coefficient par ρv²/2 sur la section commune. En extraction et air neuf, té convergent circulaire à 90°, débit latéral / commun entre 0,1 et 0,9 et section latérale / commune entre 0,1 et 1. En soufflage et rejet, té divergent à piquage conique, vitesse latérale / droite entre 0 et 2 et vitesse droite / commune entre 0 et 1. Bornes incluses, débits strictement positifs. Les interpolations restent internes aux tables. Voir les vérifications ponctuelles et les limites de l’[audit précédent](audit-aeraulique.md).
- **Té réduit Ø160/125/125**. Le mode automatique renvoie `straight-section`. Les modes documentés acceptent directement les pertes adaptées aux trois cols et au point étudié. Si la réduction est réellement séparée, modéliser le col droit Ø160 puis un tronçon distinct comportant cette réduction. Ne jamais ajouter un cône fictif pour faire entrer un té réduit dans les tables. Les tés rectangulaires restent hors périmètre.
- Construire un tableau normalisé à partir des données de l’affaire. Résoudre le côté latéral via les enfants du té et `side20` avant tout tri. Ne pas recopier directement les objets historiques. Exclure les termes déjà portés par le raccord des pertes linéaires et locales aux lignes 1023–1055. Les anciens champs `drop`, `extra`, `zeta`, `step` sont refusés quand ils sont renseignés sur l’entrée normalisée. La séparation réelle des montants de `basePa` reste sous la responsabilité de l’adaptateur.
- Pour une ancienne affaire, conserver les valeurs sources. Demander confirmation si un total par voie, un complément, une perte commune ou une transition ne peuvent pas être distingués. Une modification de diamètre ne constitue jamais une validation automatique de données antérieures.

## Sorties et recette

Chaque piquage de `result.ports` fournit son débit cumulé, les trajets `paths`, le plus pénalisant `critical` et `totalPa`. Un trajet détaille le terminal, les étapes `steps` et la pression. À égalité, l’identifiant de terminal le plus petit prévaut. Les paires de `result.pairs` additionnent les deux pressions critiques de chaque ventilateur. Les débits sont comparés à 0,01 m³/h près par nœud, par piquage et entre les deux piquages d’une paire.

Les états sont `ok` ou `unknown`. Lire les résultats par paire. Une discontinuité localisée laisse la paire indépendante disponible. Une erreur globale d’identification empêche de constituer les paires. Un total indisponible vaut `null`. Ne pas le convertir en zéro. Lire `issues` pour identifier notamment une discontinuité (`continuity`), un point périmé (`stale-point`), une géométrie hors domaine (`straight-section`, `outside-table`) ou des pertes incompatibles (`ambiguous-loss`).

Lancer `node --test tests/acoustique/trajets.test.js`. Les 13 essais autonomes ont réussi sur les données synthétiques de cette campagne. Ils couvrent les permutations, les limites, le contrôle des saisies, les tés successifs et deux ventilateurs. Aucun essai de l’interface après raccordement ni vérification exhaustive de catalogue n’est inclus. Ces contrôles ne qualifient ni un matériel ni un chantier.
