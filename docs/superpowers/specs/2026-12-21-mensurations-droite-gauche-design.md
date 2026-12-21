# Mensurations droite / gauche — design court (validé par Marie le 21 décembre 2026)

**Pourquoi** : Marie a écrit « 5957 » pour dire bras (ou cuisse) 59 à droite, 57 à gauche ; enregistré comme 5957 cm.
**Voulu** : Bras droit / Bras gauche, Cuisse droite / Cuisse gauche (« cuisse » : la mesure se prend à la cuisse, mot proposé, Marie d'accord).
**Approches** : 1) deux cases par membre (choisi) ; 2) une case « 59/57 » à découper : écarté, source d'erreurs.
**Ce qui change**
- Formulaire : `brasDroit`, `brasGauche`, `cuisseDroite`, `cuisseGauche` (côte à côte) à la place de `bras`, `cuisse`.
- Anciennes mesures `bras`, `cuisse` : gardées, affichées seules (« 35 ») et comparées entre elles.
- Tableaux (coaché et coach) : colonnes « Bras (D / G) » « 59 / 57 » et « Cuisse (D / G) ».
- Évolution et comparaison côté par côté ; rappels mensurations comptent les nouvelles cases.
- Garde : une valeur au-dessus de 300 est refusée (« Vérifiez… »).
- `firestore.rules` : nouvelles clés autorisées ; **Marie doit recopier les règles dans la console Firebase**.
