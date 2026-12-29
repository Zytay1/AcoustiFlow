# A1 • Contrôle d’un té en extraction Ø160

**Base de contrôle** — AcoustiFlow 0.20, copie locale du 29 décembre 2026, révision indiquée `f1cfc05b01d7a3357b0ebdcb331d3792c8d82971`. Les lignes citées renvoient à `index.html` de cette copie.

## Cas à reproduire

Dans le sens de propagation du bruit, placer un registre puis un té circulaire convergent à 90°. Le trajet en ligne dessert une bouche via un silencieux. Le piquage latéral dessert directement la seconde bouche. En extraction, l’air circule des bouches vers le collecteur. Fixer tous les diamètres à 160 mm, activer le cumul des débits et conserver les sections manuelles (`auto=false`, `sumFlows=true`, lignes 608–637). Saisir 90 m³/h sur chaque bouche.

Les valeurs suivantes servent à tester le calcul. Aucune mesure de chantier ni fiche fabricant n’est utilisée. Le modèle prend ρ = 1,2 kg/m³, ν = 15 mm²/s et une rugosité de 0,09 mm. La section vaut π × 0,16² / 4 = 0,020106 m².

| Grandeur | Collecteur | En ligne | Latéral |
|---|---:|---:|---:|
| Débit (m³/h) | 180 | 90 | 90 |
| Vitesse (m/s) | 2,487 | 1,243 | 1,243 |
| Reynolds | 26 526 | 13 263 | 13 263 |
| Perte linéaire de référence (Pa/m) | 0,592 | 0,172 | 0,172 |
| Perte du té par trajet (Pa) | — | 1,967 | 1,558 |

Le code `tee20` prend pour référence la pression dynamique du collecteur, soit 3,7105 Pa. À ce point, ses coefficients valent 0,53 en ligne et 0,42 sur le piquage (lignes 958–978). Chaque trajet reçoit sa propre perte, une seule fois (lignes 996 et 1017–1031). L’inversion du piquage dans le test permute les deux pertes. Ne convertir aucune de ces valeurs en atténuation acoustique.

## Critères d’acceptation acoustiques

Isoler la contribution du registre, fixée à 55 dB(A). Pour cet essai seulement, supposer que le silencieux atténue de 20 dB dans chacune des huit octaves et que les autres pertes sont nulles. Le partage automatique par section donne 50 % par branche, soit 10 log₁₀(0,5) = −3,0103 dB (lignes 458–478 et 1355). La contribution isolée exclut le ventilateur et tout bruit propre ajouté en aval.

| Point contrôlé | Version 0.20 observée | Cible A1 |
|---|---:|---:|
| Avant partage | 55,00 dB(A) | 55,00 dB(A) |
| Branche latérale sans silencieux | 51,99 dB(A) | 51,99 dB(A) |
| En ligne après silencieux | 51,99 dB(A) | 31,99 dB(A) |

- Avec 120 et 60 m³/h à diamètres identiques, le partage acoustique automatique observé reste de 50 % par branche. Il dépend des sections dans ce modèle.
- Pour chaque enfant d’une dérivation, transmettre `shares[j] / 100` au module A1. Pour un tronçon sans dérivation ou un port indépendant du caisson, transmettre 1. Le tableau `shares` peut être vide à cet indice. Ne pas appliquer une seconde fois la correction `split`.
- Avec 60 % + 60 % saisis, la version 0.20 signale le défaut et invalide les octaves mais conserve 52,78 dB(A) dans `globals` pour chaque branche. Bloquer aussi la contribution globale sur les trajets concernés, même si les fractions sont individuellement valides. Garder l’état inconnu jusqu’aux résultats et exports. À la ligne 1634, un niveau global non fini est actuellement écarté du calcul de salle.
- Sans spectre du registre, une atténuation variable ne permet pas de donner un niveau unique en général. Les bornes de puissance en gaine ne constituent pas des niveaux de pression en salle.

**Portée des vérifications.** Exécution sous Node des fonctions de cumul, section, vitesse, té et de la boucle de propagation extraite de `compute`, sans interface ni catalogue. Contrôle indépendant des pertes linéaires par résolution de Colebrook par dichotomie (formulation aux lignes 1006–1016). Les coefficients de té n’ont pas été comparés à l’édition d’origine. La recette de l’interface, des exports et de la version intégrée reste à effectuer.
