# AcoustiFlow 0.20 | Remise technique A1 à A3

**29 décembre 2026 · proposition à intégrer et à tester sur une branche dédiée.** La révision de référence déclarée par la transmission est `f1cfc05b01d7a3357b0ebdcb331d3792c8d82971`. Les douze empreintes de l’archive ont été contrôlées. L’état actuel de GitHub reste à comparer. Les trois fichiers d’origine sont inchangés.

## Répartition

| Responsable | Périmètre | Fichiers |
|---|---|---|
| Premier ChatGPT | Architecture, interface, 2D et 3D, stockage, compatibilité, raccordement au moteur, exports, fusion et publication après validation | `index.html`, `README.md`, `.nojekyll` |
| Agent acoustique et coordination | Propagation, acoustique des locaux, extérieur, lecture critique des hypothèses | `src/acoustique/a1.js`, `src/acoustique/a2-a3.js`, `docs/acoustique/audit-formules.md` |
| Agent aéraulique | Sections, pertes, accessoires, bilans et circuits | `docs/acoustique/controle-reseau.md`, `docs/acoustique/audit-aeraulique.md`, `tests/acoustique/aeraulique-020.js` |
| Agent qualité et coordination | Cas de référence, comparaison avec la copie 0.20, contrôle de la remise et tests | Autres fichiers de `tests/acoustique/`, `docs/acoustique/qualite.md` et présente notice |

Cette organisation reprend les dossiers réservés au chapitre 9. Les constats aérauliques sont fournis pour revue. Toute création ultérieure d’un dossier `src/aeraulique/` est à coordonner avec l’intégrateur.

## Reprise par l’intégrateur

1. Relever le SHA de la branche de départ actuelle. Garder les modifications en cours dans leur branche. Partir d’une copie propre et créer une branche dédiée, par exemple `fix/acoustique-a1-a3`.
2. Depuis la racine du dépôt, lancer `git apply --check /chemin/AcoustiFlow-A1-A3.patch` puis, en l’absence de conflit, `git apply /chemin/AcoustiFlow-A1-A3.patch`. Le dossier `fichiers/` contient les mêmes ajouts pour une intégration manuelle. Choisir une seule méthode. En cas de collision, comparer les fichiers.
3. Vérifier `node --test tests/acoustique/*.test.js` avec Node récent. Les scripts de diagnostic `*-020.js` sont réservés au fichier HTML d’origine. Ils reproduisent aussi des anomalies. Ils ne constituent pas une recette du nouveau site.
4. Charger les deux scripts classiques avant le code qui lance le premier calcul. Sur un site GitHub Pages de projet, conserver les chemins relatifs `./src/acoustique/a1.js` et `./src/acoustique/a2-a3.js`. Vérifier que les deux fichiers sont livrés avec le site. Si l’un est indisponible, signaler le défaut et bloquer le résultat concerné.
5. Conserver un commit séparé pour le raccordement. Rejouer les tests sur la branche fusionnée et vérifier les résultats dans le navigateur, les anciennes affaires sur copie, le CSV et l’impression. Transmettre le SHA, les éventuels écarts et le résultat des essais. En cas de retour arrière, annuler d’abord le raccordement, puis les ajouts isolés, avec `git revert` sur les commits concernés.

## A1 | Propagation entre deux nœuds

Le code 0.20 applique les pertes aux octaves mais ne les déduit pas de `globals` (lignes 450–487). Conserver le calcul spectral existant et gérer séparément les sources globales. La nouvelle API n’utilise ni le DOM ni les affaires enregistrées.

```js
const A1 = globalThis.AcoustiFlowA1;
const A23 = globalThis.AcoustiFlowA23;
const registre = A1.propagate({added:{lwa:55, origin:'Exemple fictif'}});
const sortie = A1.propagate({
  sources: registre.sources, share:1, loss:Array(8).fill(20)
});
// sortie.status === 'exact', sortie.min === sortie.max === 35
```

- Initialiser le nœud 0 avec `A1.propagate()`. Conserver un état par nœud. Pour le nœud j, passer `sources: etats[a.parent].sources` et `loss: detail.total` en dB de 63 à 8 000 Hz. Le cumul par source inclut toute réduction déjà comprise dans le total.
- Pour chaque port indépendant et chaque liaison sans dérivation, prendre `share:1`. À une dérivation, prendre `shares[j]/100` et vérifier la somme des parts. Si le parent est bloqué ou la répartition invalide, marquer **le résultat complet** inconnu, y compris si le canal global est vide. Ne pas appliquer deux fois la correction de partage.
- Passer `added:{lwa:global,origin:a.origin}` pour une contribution globale locale connue. Ajouter la référence et la provenance dans le rapport. Utiliser `added:null` en l’absence de source globale distincte. Un bruit attendu mais inconnu exige `added:{lwa:null}` ou un blocage explicite équivalent. Un spectre déjà compté ne doit pas être ajouté une seconde fois.
- Traiter le cas d’un bruit négligé uniquement comme une hypothèse explicite et traçable. Conserver les alertes sur le régime, les bruits propres et les spectres incomplets. Distinguer une fiche constructeur au régime retenu, une mesure documentée et une hypothèse de calcul.
- Combiner les contributions avec `A23.combine([wa(values[j]), etats[j]])` si la voie spectrale représente bien des données disponibles. Une voie absente peut être représentée par `{status:'empty'}`. Une voie inconnue doit rester inconnue. Conserver les statuts à côté des champs numériques historiques.
- Pour une salle, utiliser les huit gains de `soundField` si les données sont valides. Passer leur opposé comme tableau `loss` au dernier appel de propagation des sources globales, puis combiner avec le LpA des bandes spectrales reçues. En extérieur, faire de même avec le gain géométrique identique dans les huit bandes. Ne jamais additionner directement LwA et LpA. Voir `recepteur.test.js`.
- Une même source parvenant par plusieurs chemins peut donner des bornes prudentes. La méthode ne traite pas la cohérence de phase. Ne pas déduire une conformité d’un intervalle.

**Justification.** Si les fractions inconnues d’énergie pondérée A par bande sont positives ou nulles et totalisent 1, la transmission en puissance est une moyenne pondérée des facteurs 10^(−ΔLᵢ/10). Elle est comprise entre leurs extrêmes. Pour un LwA de 55 et des pertes de 10 à 30 dB, le résultat est compris entre 25 et 45 dB(A). Des pertes toutes égales à 20 dB donnent 35 dB(A). La méthode suppose que l’énergie est contenue dans les huit octaves représentées et que le partage est indépendant de la fréquence. Si cette hypothèse est injustifiée, demander le spectre et indiquer « inconnu ». Le statut exact qualifie le calcul sous ces hypothèses. Il ne rend pas une donnée estimée équivalente à une mesure.

## A2 | Même règle au moteur, au tableau et au CSV

Utiliser `A23.period(residuel, contributionsLpA)` pour chaque récepteur et chaque période aux lignes 482–486 et 1957–1965. L’objet retourné contient `residual`, `sources`, `ambient`, `emergence`. Les trois derniers champs portent `status`, `min` et `max`. Conserver l’ordre historique des colonnes et, si nécessaire, un adaptateur pour `periods`. Ne convertir en nombre unique qu’un statut exact.

| Entrée de la préétude | Résultat proposé |
|---|---|
| Aucune source retenue, résiduel 40 | Résiduel 40 dB(A), afficher « Aucune source étudiée » et laisser les résultats dérivés indisponibles |
| Source explicitement à l’arrêt, modélisée par `{status:'silent'}` | Ambiant 40 dB(A), émergence 0 dB. Ne pas déduire cet état d’une case vide |
| Source présente, donnée manquante | `unknown`, afficher « À compléter » |
| Source à 0 dB(A) | Conserver la valeur numérique dans la somme |
| Contribution bornée | Conserver les deux bornes dans l’ambiant et l’émergence |

## A3 | Domaine commun proposé

Adopter **0 < α < 1** pour les huit bandes dans ce modèle de préétude. C’est une convention logicielle proposée. Une valeur proche de 1 exige aussi de vérifier la pertinence du champ diffus. Ne pas remplacer 1 par 0,999. Préserver la lecture des anciens fichiers Studio, y compris une valeur de 1. Distinguer les bornes des champs de saisie de la validité mathématique.

- Après résolution des valeurs moyennes et des éventuelles dérogations, appeler `A23.absorptionStatus(alpha)` dans Studio, pièce seule et réseau. Utiliser `errors[].index` pour identifier les octaves invalides et distinguer donnée manquante et hors domaine.
- Pour le T60, appeler `A23.sabine(V,S,alpha)` et n’afficher `rt` que si `ok` est vrai. Harmoniser les contrôles et les libellés des lignes 1396, 1423, 1627, 2348 et 2384. Ne pas durcir la lecture des affaires historiques aux lignes 2281–2282.
- Les modules ne réécrivent aucune affaire. Après branchement, recalculer les résultats des anciennes affaires sur copie en conservant géométrie, débits et dérogations. Comparer les résultats et informer l’utilisateur des évolutions.

## Points bloquants avant diffusion

Contrôler le champ d’état dans le schéma, la fiche du tronçon, la comparaison des silencieux, les résultats du local, la vue extérieure, le CSV et l’impression. Réviser notamment `note17` (ligne 190), `roomLevels` (1634), le filtre CSV (2646) et le comparateur (1575–1590). Le CSV de la version 0.20 relit le tableau extérieur depuis le DOM. Vérifier titres et cellules si une colonne de statut est ajoutée. Ne pas présenter « Atteinte en simulation » si le bruit propre indispensable reste inconnu.

Les quatre scripts Playwright du dossier de transmission restent à rejouer avec Chromium. Examiner aussi chaque constat dans les notes d’audit. Aucune validation de chantier, de catalogue complet ni de conformité normative n’est incluse.
