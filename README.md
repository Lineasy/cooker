# Nest Cooker

| App | Rôle | Adresse |
|---|---|---|
| **Nest Cooker** | recettes, minuteurs, courses | https://lineasy.github.io/nest-cooker/ |
| **Nest Cortex** | corps et habitudes du foyer, dossier `nest-cortex/` ; app Android dans un dépôt privé | https://lineasy.github.io/nest-cooker/nest-cortex/ |
| **Nest Pulse** | ancien écran des habitudes, gardé pour la sauvegarde, dépôt [nest-pulse](https://github.com/Lineasy/nest-pulse) | https://lineasy.github.io/nest-pulse/ |
| **Nest Mansa** (ex-Nest Dock) | accueil : Maison, Cuisine, Moi, dossier `nest-dock/` | https://lineasy.github.io/nest-cooker/nest-dock/ |

App Android Nest Mansa : https://github.com/Lineasy/nest-cooker/releases/latest

53 recettes, dont 12 de boulangerie et pâtisserie et 12 à suivre par un enfant, pour multicuiseur Moulinex 12 en 1 et air fryer. Aucun serveur, aucun compte.

- `index.html` : page du téléphone (lancement sur la Nest Hub, liste de courses reçue par QR code).
- `hub.html` : l'écran de cuisine. `recipes.js` : recettes. `nutri.js` : valeurs nutritionnelles pour 100 g.
- `enfants.js` : dix recettes pour enfants, et le parcours illustré et parlé de douze plats. `dessins.js` : tous les dessins (ingrédients, assiettes, gestes).
- `voix/` : phrases de la vue enfant, enregistrées à l'avance. Chaque fichier porte l'empreinte de son texte ; après une modification de `enfants.js`, relancer `outils/voix.py`. Voix de synthèse Kokoro 82M, « ff_siwis », licence Apache 2.0.
- `polices/` : Space Grotesk, JetBrains Mono et Andika (SIL Open Font License 1.1).
- Vue adulte par défaut, vue enfant par le bouton « Enfant ». Les écrans orange demandent un appui long d'un adulte : c'est un rappel, pas un verrou.
- Le cadran et les lignes « Toi, Multicuiseur, Air fryer » sont calculés à partir des étapes (fonction `plan` de `hub.html`) : ce sont des estimations.
- `qr.js` : qrcode-generator 1.4.4, Kazuhiko Arase, licence MIT.
- Lancement : ouvrir la page GitHub Pages dans Chrome, sur le même Wi-Fi, puis « Envoyer sur la Nest Hub ». L'envoi passe par DashCast, un récepteur Cast public maintenu par un tiers, qui reçoit seulement l'adresse de la page.
- L'écran charge une image cachée hébergée par Home Assistant pour rester affiché. Polices servies d'ici (`polices/`), rien chez Google Fonts. Méthode reprise de [ha-catt-fix](https://github.com/swiergot/ha-catt-fix) (MIT).
- Favoris, courses et minuteurs restent dans la mémoire de l'écran.

## Valeurs nutritionnelles
Somme des ingrédients crus, divisée par les portions. Épices et sel ajoutés non comptés, sodium non affiché. Pertes à la cuisson non déduites (vitamines C et B9 surtout). Données américaines : les produits français peuvent s'en écarter.
Sélénium écarté (teneur des céréales trop différente entre les États-Unis et l'Europe). Vitamines A et D du lait et de la poudre de lait mises à 0 (lait américain enrichi).
Vitamines B et C absentes de la fiche : blanc de poulet complété par « Chicken, broilers or fryers, meat only, raw », haut de cuisse par « Chicken, roasting, dark meat, meat only, raw », paleron par « Beef, ground, 80% lean meat / 20% fat, raw ». Pour les autres, une donnée manquante compte pour 0.
Copie des données lue dans le paquet Python pyfooda 0.6.0, issue d'USDA FoodData Central (https://fdc.nal.usda.gov/).

- avoine : Oats, raw
- lait : Milk, reduced fat (2%)
- banane : Bananas, raw
- skyr : Yogurt, Greek, plain, nonfat
- yaourtgrec : Yogurt, Greek, plain, lowfat
- cacahuete : Peanut butter, smooth style, without salt
- myrtilles : Blueberries, raw
- framboises : Raspberries, raw
- tomate : Tomatoes, crushed, canned
- poivron : Peppers, sweet, red, raw
- oignon : Onions, raw
- ail : Garlic, raw
- gingembre : Ginger root, raw
- feta : Cheese, Feta
- parmesan : Cheese, Parmesan, hard
- comte : Cheese, Gruyere
- cottage : Cheese, cottage, lowfat, 2% milkfat
- fromagefrais : Cheese, cream, low fat
- huileolive : Oil, olive, salad or cooking
- painc : Bread, whole-wheat, commercially prepared
- chapelure : Bread, crumbs, dry, grated, plain
- epinards : Spinach, raw
- brocoli : Broccoli, raw
- tomcerise : Tomatoes, grape, raw
- tomseche : Tomatoes, sun-dried, packed in oil, drained
- poulet : Chicken, breast, boneless, skinless, raw
- cuisse : Chicken, thigh, boneless, skinless, raw
- miso : Miso
- soja : Soy sauce made from soy and wheat (shoyu)
- miel : Honey
- riz : Rice, white, long grain, unenriched, raw
- rizrond : Rice, white, short-grain, raw, unenriched
- sesame : Seeds, sesame seeds, whole, dried
- cabillaud : Fish, cod, Atlantic, raw
- saumon : Fish, salmon, Atlantic, farmed, raw
- pdt : Potatoes, flesh and skin, raw
- citron : Lemon juice, raw
- capres : Capers, canned
- persil : Parsley, fresh
- haricotsv : Beans, snap, green, raw
- crevettes : Crustaceans, shrimp, raw
- poischiches : Chickpeas, from canned, no added fat
- boeuf5 : Beef, ground, 95% lean meat / 5% fat, raw
- concombre : Cucumber, with peel, raw
- menthe : Spearmint, fresh
- boulgour : Bulgur, dry
- semoule : Couscous, dry
- hrouges : Kidney beans, from canned, no added fat
- concentre : Tomato, paste, canned, without salt added
- cacao : Cocoa, dry powder, unsweetened
- paleron : Beef, chuck, roast, boneless, choice, raw
- carotte : Carrots, raw
- champi : Mushrooms, white, raw
- maizena : Cornstarch
- olives : Olives, pickled, canned or bottled, green
- chou : Cabbage, red, raw
- bun : Rolls, hamburger or hot dog, whole wheat
- corail : Lentils, pink or red, raw
- lentilles : Lentils, raw
- coco : Coconut milk, used in cooking
- tofu : Tofu, extra firm, prepared with nigari
- edamame : Edamame, frozen, unprepared
- pates : Pasta, dry, unenriched
- basilic : Basil, fresh
- coriandre : Coriander (cilantro) leaves, raw
- moutarde : Mustard, prepared, yellow
- thon : Fish, tuna, canned
- laitpoudre : Milk, dry, not reconstituted
- whey : Beverages, Protein powder whey based
- sucre : Sugars, granulated
- chocolat : Chocolate, dark, 70-85% cacao solids
- amande : Nuts, almonds
- noix : Nuts, walnuts, english
- pomme : Apples, gala, with skin, raw
- oeuf : Egg, whole, raw, fresh
- yaourt : Yogurt, plain, whole milk
- farine : Wheat flour, white, all-purpose, unenriched
- beurre : Butter, without salt
- farinec : Wheat flour, whole-grain, soft wheat
- gluten : Vital wheat gluten
- lin : Seeds, flaxseed
- tournesol : Seeds, sunflower seed kernels, dried
- levseche : Leavening agents, yeast, baker's, active dry
- tomfraiche : Tomatoes, red, ripe, raw, year round average
- courgette : Squash, summer, zucchini, includes skin, raw
- aubergine : Eggplant, raw
- poivronv : Peppers, sweet, green, raw
- pimentveg : Peppers, sweet, green, raw
- echalote : Shallots, raw
- citronv : Lime juice, raw
- plantain : Plantains, yellow, raw
- patate : Sweet potato, cooked, boiled, without skin
- cajou : Nuts, cashew nuts, raw
- creme : Cream, fluid, light whipping
- ghee : Butter, Clarified butter (ghee)
- pita : Bread, pita, white, enriched
- mozzarella : Cheese, mozzarella, whole milk
- jambon : Ham, sliced, regular (approximately 11% fat)
- cornflakes : Cereal, corn flakes, plain (vitamines et fer ajoutés aux États-Unis mis à 0)
- fraise : Strawberries, raw
- kiwi : Kiwifruit, green, raw
- petitspois : Peas, green, raw
- tortilla : Tortillas, ready-to-bake or -fry, corn
- mais : Corn, canned, cooked, no added fat
- huiletourn : Oil, sunflower, high oleic (70% and over)
- eau, sel, levure chimique : comptés à 0. levain : moitié farine T65, moitié eau.

## Limites
Kédjénou, kuku paka, vermicelles et boulettes, velouté plantain-cajou, sauce tomate-gingembre : adaptés aux deux appareils et réécrits, d'après un livre de Bamakool & The Gang (BMK). Patate douce : valeurs cuite à l'eau, la crue manque dans la copie. Piment végétarien : valeurs du poivron vert.

Les recettes n'ont pas été testées en cuisine : temps et textures à ajuster, surtout pour l'air fryer dont le modèle n'est pas connu.

## Nest Mansa
*Mansa*, roi ou empereur en mandingue : le titre pris par Soundiata Keïta, guerrier fondateur de l'empire du Mali ([source](https://en.wikipedia.org/wiki/Sundiata_Keita)). Trois onglets : Maison, Cuisine, Moi. Après 45 min de sport, `repas()` choisit un plat riche en féculents et en protéines ; un jour orange ou rouge, un plat rapide. Règle maison, inspirée de l'[ISSN 2017](https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0189-4).

`nest-dock/` : l'accueil de la maison : un cadran de 24 heures (midi en haut), une consigne à la fois, le réveil en une touche et le soir en compte à rebours. L'accueil lit et demande ; `nest-cortex/habitudes.html` reste seule à écrire l'historique. Aucune police, météo ni image chargée ailleurs ; seule la bibliothèque Google Cast vient de gstatic.com. `nest-dock/index.html` s'ouvre sur le téléphone et l'envoie sur la Nest Hub. Les deux apps restent ouvertes dans des cadres : les minuteurs continuent, et une sonnerie ramène Nest Cooker au premier plan.

## App Android
« Moi » est affiché par l'app Cortex (`com.lineasy.cortex.MOI`) : les données de santé ne passent pas par Nest Mansa. `allowBackup=false` : rien ne part dans la sauvegarde Google.

`android/` : app Nest Mansa (WebView) qui affiche `nest-dock/hub.html`, avec un bouton d'envoi natif et de vraies alarmes pour les minuteurs. En ligne, elle suit le site sans réinstallation ; hors connexion, elle utilise la copie embarquée à la compilation.
`.github/workflows/apk.yml` compile et publie `Cooker.apk` dans Releases. La clé de signature est créée au premier build et gardée dans une release en brouillon, invisible du public : ne pas la supprimer ni la publier.
La mémoire de l'app est séparée de celle de Chrome et de la Nest Hub.
