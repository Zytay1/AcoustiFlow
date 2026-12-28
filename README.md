# AcoustiFlow 0.3

[Ouvrir le prototype](https://zytay1.github.io/AcoustiFlow/)

Pré-étude indicative en français. Aucune validation pour une étude d’exécution. Le dépôt est public. Ne jamais y déposer de plans, de fiches privées ou d’affaires.

## Essai guidé

1. Dans Réseau VMC, cliquer sur le ventilateur pour remplacer les puissances non pondérées par octave. Le chemin de démonstration est fictif.
2. Cliquer sur la gaine 1 puis sur « + Diffuseur » pour ajouter une seconde branche en parallèle du silencieux. Saisir sur chacune des deux branches 250 m³/h et 50 % pour cet exemple. Le partage de puissance est une hypothèse explicite indépendante du débit. Saisir des pertes qui ne comptent pas deux fois ce partage.
3. Sélectionner chaque composant et renseigner ses pertes et puissances de bruit propre en sortie. Un zéro initial n’est pas une donnée fabricant. Un bruit propre vide est négligé. Documenter les sources. Exporter le schéma en SVG si nécessaire.
4. Dans Climatisation, renseigner LwA de jour et de nuit, Q et distance. Dans Extérieur, ajouter des récepteurs et corriger les distances et résiduels recopiés. Un seul rejet VMC peut être inclus à la fois. Choisir la bonne sortie.
5. Dans Résultats, dérouler les chemins et exporter en CSV UTF-8 séparé par des points-virgules. Les niveaux en gaine sont des puissances, pas des pressions dans une pièce.
6. Conserver un indice dans le navigateur ou télécharger une copie .acoustiflow. Les anciens projets linéaires sont lus comme une chaîne. Les données restent locales, sans chiffrement. Éviter les postes partagés et conserver des sauvegardes distinctes.

## Hypothèses et limites

Une source VMC, branches sans boucle, gaines circulaires pour la vitesse, parts identiques à toutes les octaves. La bibliothèque est propre au projet. Les types des accessoires ne déterminent pas automatiquement leurs pertes. La simulation extérieure suppose des sources ponctuelles indépendantes en champ lointain sans écran ni météo. Les expressions sont décrites dans l’aide de l’application.

La CAO à l’échelle, les traitements de pièce, la cartographie, les catalogues vérifiés, les comptes, le stockage distant, les imports de plans, l’IA, les rapports et la conformité normative restent à développer. Le fichier CSV ne remplace pas un classeur de calcul.
