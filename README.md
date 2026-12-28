# AcoustiFlow 0.5

[Ouvrir le prototype](https://zytay1.github.io/AcoustiFlow/)

Pré-étude indicative en français. Aucune validation pour une étude d’exécution. Le dépôt est public. Ne jamais y déposer de plans, de fiches privées ou d’affaires.

## Démarrer une étude

1. Cliquer sur Nouvelle affaire et renseigner le nom et l’indice. Au démarrage, aucune affaire n’est chargée. Les copies locales existantes restent accessibles dans Affaires récentes.
2. Dans Réseau VMC, renseigner la source en dB par octave. Sélectionner un élément et ajouter ses composants en aval. Pour une dérivation, indiquer les parts de puissance sur chaque branche, pour un total de 100 %. Ne pas déduire deux fois cette répartition dans les pertes.
3. Déplacer les symboles en vue Plan 2D. Le fond PNG ou JPEG est local et temporaire. Les positions des éléments sont enregistrées dans le projet, sans l’image. Le schéma SVG exporté ne contient pas le fond de plan.
4. Saisir les données de chaque composant et leur origine. Une perte manquante suspend le calcul de la bande concernée. Laisser le bruit propre vide uniquement lorsqu’il est négligeable.
5. Pour les groupes extérieurs, renseigner les puissances jour et nuit, Q et les distances. Ajouter les récepteurs dans Extérieur et renseigner les résiduels. Un seul rejet VMC peut être inclus à la fois.
6. Conserver un indice sur ce navigateur ou télécharger un fichier .acoustiflow. La copie de récupération est locale, unique et non chiffrée. Conserver une sauvegarde séparée. Les composants favoris sont propres à chaque affaire.

## Mesurer un réseau

Dans Réseau VMC, ouvrir le plan 2D et charger une image PNG ou JPEG. Cliquer sur Étalonner, choisir les deux extrémités d’une cote connue et saisir sa valeur en mètres. Utiliser une cote longue et vérifier une seconde distance. L’échelle reste attachée au projet. La réinitialiser si le fond change et rouvrir le même fichier image après import.

Placer les symboles aux emplacements réels avant de mesurer. Les positions automatiques initiales sont arbitraires. La longueur est celle de la liaison depuis le centre du symbole amont, en suivant les segments orthogonaux et les points de passage. Elle exclut les dénivelés. « Inverser le coude » permute les axes du tracé. Un coude graphique ne crée pas de perte singulière automatique.

Choisir une section circulaire ou rectangulaire. La vitesse découle du débit et de la section intérieure saisie. Dans le sélecteur d’atténuation, choisir la perte totale en dB ou un coefficient documenté en dB/m pour chaque octave. Seule la méthode sélectionnée est appliquée. En mode linéaire, la perte vaut le coefficient multiplié par la longueur 2D. Le bruit propre reste un niveau total de sortie.

## Hypothèses et limites

Une source VMC, branches sans boucle, gaines circulaires ou rectangulaires pour la vitesse, parts identiques à toutes les octaves. La bibliothèque est propre au projet. Les types des accessoires ne déterminent pas automatiquement leurs pertes. La simulation extérieure suppose des sources ponctuelles indépendantes en champ lointain sans écran ni météo. Les expressions sont décrites dans l’aide de l’application.

La CAO à l’échelle, les traitements de pièce, la cartographie, les catalogues vérifiés, les comptes, le stockage distant, les imports de plans, l’IA, les rapports et la conformité normative restent à développer. Le fichier CSV ne remplace pas un classeur de calcul.
