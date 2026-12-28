# AcoustiFlow 0.4

[Ouvrir le prototype](https://zytay1.github.io/AcoustiFlow/)

Pré-étude indicative en français. Aucune validation pour une étude d’exécution. Le dépôt est public. Ne jamais y déposer de plans, de fiches privées ou d’affaires.

## Démarrer une étude

1. Cliquer sur Nouvelle affaire et renseigner le nom et l’indice. Au démarrage, aucune affaire n’est chargée. Les copies locales existantes restent accessibles dans Affaires récentes.
2. Dans Réseau VMC, renseigner la source en dB par octave. Sélectionner un élément et ajouter ses composants en aval. Pour une dérivation, indiquer les parts de puissance sur chaque branche, pour un total de 100 %. Ne pas déduire deux fois cette répartition dans les pertes.
3. Déplacer les symboles en vue Plan 2D. Le fond PNG ou JPEG est local et temporaire. Les positions des éléments sont enregistrées dans le projet, sans l’image. Le schéma SVG exporté ne contient pas le fond de plan.
4. Saisir les données de chaque composant et leur origine. Une perte manquante suspend le calcul de la bande concernée. Laisser le bruit propre vide uniquement lorsqu’il est négligeable.
5. Pour les groupes extérieurs, renseigner les puissances jour et nuit, Q et les distances. Ajouter les récepteurs dans Extérieur et renseigner les résiduels. Un seul rejet VMC peut être inclus à la fois.
6. Conserver un indice sur ce navigateur ou télécharger un fichier .acoustiflow. La copie de récupération est locale, unique et non chiffrée. Conserver une sauvegarde séparée. Les composants favoris sont propres à chaque affaire.

## Hypothèses et limites

Une source VMC, branches sans boucle, gaines circulaires pour la vitesse, parts identiques à toutes les octaves. La bibliothèque est propre au projet. Les types des accessoires ne déterminent pas automatiquement leurs pertes. La simulation extérieure suppose des sources ponctuelles indépendantes en champ lointain sans écran ni météo. Les expressions sont décrites dans l’aide de l’application.

La CAO à l’échelle, les traitements de pièce, la cartographie, les catalogues vérifiés, les comptes, le stockage distant, les imports de plans, l’IA, les rapports et la conformité normative restent à développer. Le fichier CSV ne remplace pas un classeur de calcul.
