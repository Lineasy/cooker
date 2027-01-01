/* Recettes pour enfants : ajoutées aux autres (Data, Nutri), avec leur parcours illustré et parlé (Enfants).
   Parcours : n nom court, a article pour la voix, f nombre de personnes, al allergène à signaler, it ingrédients [dessin, nom, quantité],
   e étapes { t phrase (<b> = à retenir), s dessin } ou, quand un adulte est nécessaire, { g consigne lue à l'enfant, r réglages écrits pour l'adulte, k appareil 'a'|'m'|'', n étape minutée de la recette }.
   Après toute modification d'une phrase : outils/voix.py refait les sons. */
(function (root) {
const node = typeof module !== 'undefined', Data = node ? require('./recipes.js') : root.Data, Nutri = node ? require('./nutri.js') : root.Nutri;
const EP = 'Épicerie', FL = 'Fruits et légumes';
Object.assign(Data.ING, {
  pita: ['pain pita', 'Boulangerie', 65, 'pains pita'], mozzarella: ['mozzarella', 'Frais'], jambon: ['jambon blanc', 'Frais'], cornflakes: ['pétales de maïs non sucrés', EP], fraise: ['fraises', FL], kiwi: ['kiwi', FL, 75, 'kiwis'],
  petitspois: ['petits pois', 'Surgelés'], tortilla: ['tortilla', 'Boulangerie', 60, 'tortillas'], mais: ['maïs en boîte, égoutté', EP], huiletourn: ['huile de tournesol', EP]
});
Object.assign(Nutri.N, {
  pita: [275, 9.1, 1.2, 55.7, 2.2, 2.62, 0.84, 26, 120, 86, 0, 107, 0.03, 0, 0, 0, 0],
  mozzarella: [299, 22.17, 22.14, 2.4, 0, 0.44, 2.92, 20, 76, 505, 2.28, 7, 0.04, 0, 179, 0.4, 0],
  jambon: [164, 16.6, 8.8, 3.63, 1.3, 1.02, 1.35, 22, 287, 24, 0.42, 7, 0.33, 4, 0, 0.7, 0],
  cornflakes: [365, 6.4, 1.6, 79.52, 3.5, 0, 0.6, 29, 128, 4, 0, 0, 0, 0, 0, 0, 0],
  fraise: [32, 0.67, 0.3, 7.68, 2, 0.41, 0.14, 13, 153, 16, 0, 24, 0.05, 58.8, 1, 0, 0],
  kiwi: [60.95, 1.14, 0.52, 14.66, 3, 0.31, 0.14, 17, 312, 34, 0, 25, 0.06, 92.7, 4, 0, 0],
  petitspois: [81.02, 5.42, 0.4, 14.45, 5.7, 1.47, 1.24, 33, 244, 25, 0, 65, 0.17, 40, 38, 0, 0],
  tortilla: [217.97, 5.7, 2.85, 44.64, 6.3, 1.23, 1.31, 72, 186, 81, 0, 5, 0.22, 0, 0, 0, 0],
  mais: [67.0, 2.29, 1.22, 14.34, 2.0, 0.27, 0.32, 13.0, 132.0, 3.0, 0.0, 37.0, 0.04, 1.6, 2.0, 0.0, 0],
  huiletourn: [884.08, 0, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
});
Data.CATS.push(['enfant', 'Enfants']);
Data.REC.push(
{ id: 'pizzapita', c: 'enfant', t: 'Mini-pizzas sur pain pita', w: 'Croustillantes au bord, filantes au milieu, prêtes en vingt minutes.', s: 4, p: 10, k: 12,
  i: [['pita', 260], ['tomate', 160], ['mozzarella', 150], ['jambon', 80], ['tomcerise', 100], ['huileolive', 10]], x: ['1 c. à c. d’origan'],
  e: [{ t: 'Étale les tomates concassées sur les pitas et parsème d’origan. Ajoute le jambon déchiré, la mozzarella râpée et les tomates cerises coupées en quatre.', i: ['pita', 'tomate', 'jambon', 'mozzarella', 'tomcerise'] },
    { t: 'Arrose d’un filet d’huile. Cuis 2 pitas à la fois : le fromage doit être fondu et le bord doré.', d: 'a', s: '190 °C, 6 min', m: 6, i: ['huileolive'] },
    { t: 'Cuis les 2 autres pitas.', d: 'a', s: '190 °C, 6 min', m: 6 }],
  tip: 'Trop de sauce ramollit le pain : 2 cuillères à soupe par pita suffisent.', keep: '2 jours au frais. Réchauffe 3 min à 180 °C.' },
{ id: 'nuggets', c: 'enfant', t: 'Nuggets de poulet aux pétales de maïs', w: 'Très croustillants, sans friture, avec une sauce miel-moutarde.', s: 4, p: 20, k: 22,
  i: [['poulet', 500], ['cornflakes', 100], ['farine', 30], ['oeuf', 50], ['yaourtgrec', 150], ['miel', 10], ['moutarde', 10], ['carotte', 300], ['huileolive', 10]], x: ['1 c. à c. de paprika doux', 'Sel'],
  e: [{ t: 'Écrase les pétales de maïs avec le paprika. Mélange yaourt, miel et moutarde. Coupe les carottes en bâtonnets.', i: ['cornflakes', 'yaourtgrec', 'miel', 'moutarde', 'carotte'] },
    { t: 'Coupe le poulet en bouchées et sale-le. Passe-le dans la farine, l’œuf battu, puis les pétales en pressant. Lave-toi les mains et la planche.', i: ['poulet', 'farine', 'oeuf'] },
    { t: 'Vaporise d’huile. Cuis la moitié en une couche et retourne à mi-cuisson. Vise 74 °C à cœur.', d: 'a', s: '190 °C, 11 min', m: 11, i: ['huileolive'] },
    { t: 'Cuis le reste. Sers avec les carottes et la sauce.', d: 'a', s: '190 °C, 11 min', m: 11 }],
  tip: 'Congèle les nuggets crus à plat : 3 minutes de cuisson en plus, et vérifie les 74 °C. Pas de miel avant 1 an.', keep: '3 jours au frais. Réchauffe 4 min à 180 °C.' },
{ id: 'croque', c: 'enfant', t: 'Croque-monsieur au comté', w: 'Doré dehors, coulant dedans, sans béchamel ni beurre.', s: 4, p: 8, k: 14,
  i: [['painc', 320], ['jambon', 160], ['comte', 120], ['fromagefrais', 80]], x: ['Muscade (facultatif)'],
  e: [{ t: 'Tartine 8 tranches de pain de fromage frais. Garnis-en 4 de jambon et de comté râpé, puis referme en pressant.', i: ['painc', 'fromagefrais', 'jambon', 'comte'] },
    { t: 'Cuis 2 croques à la fois et retourne-les à mi-cuisson.', d: 'a', s: '180 °C, 7 min', m: 7 },
    { t: 'Cuis les 2 autres, puis attends 2 minutes avant de couper : le fromage est brûlant.', d: 'a', s: '180 °C, 7 min', m: 7 }],
  tip: 'Si le pain du dessus s’envole, pique-le avec deux cure-dents, à retirer avant de servir.', keep: 'À manger tout de suite.' },
{ id: 'bolo', c: 'enfant', t: 'Pâtes bolognaise aux légumes cachés', w: 'Carotte et courgette disparaissent dans la sauce.', s: 4, p: 15, k: 45,
  i: [['boeuf5', 400], ['pates', 320], ['tomate', 800], ['carotte', 200], ['courgette', 200], ['oignon', 120], ['huileolive', 15], ['parmesan', 40]], x: ['1 c. à c. d’origan', 'Sel'],
  e: [{ t: 'Mets l’huile, le bœuf et l’oignon haché dans la cuve, couvercle ouvert. Laisse colorer, puis émiette.', d: 'm', s: 'Crust/Fry, 10 min', m: 10, i: ['boeuf5', 'oignon', 'huileolive'] },
    { t: 'Ajoute tomates, carottes et courgette en petits dés, origan et sel. Ferme et lance.', d: 'm', s: 'Stew, 30 min', m: 30, i: ['tomate', 'carotte', 'courgette'] },
    { t: 'Dans les 12 dernières minutes, cuis les pâtes à la casserole.', m: 10, i: ['pates'] },
    { t: 'Verse la sauce dans un saladier et mixe-la un peu, pas dans la cuve. Mélange aux pâtes et ajoute le parmesan.', i: ['parmesan'] }],
  tip: 'Double la sauce : elle se congèle très bien en portions.', keep: 'Sauce : 3 jours au frais, 3 mois au congélateur.' },
{ id: 'gateauyaourt', c: 'enfant', t: 'Gâteau au yaourt', w: 'Le premier gâteau qu’on sait faire seul : tout se mesure avec le pot.', s: 8, u: 'part', p: 10, k: 50,
  i: [['yaourt', 125], ['sucre', 110], ['oeuf', 150], ['farine', 210], ['levchim', 11], ['huiletourn', 55]], x: ['1 c. à c. de vanille', 'Un peu d’huile pour la cuve'],
  e: [{ t: 'Mélange le yaourt, 1 pot de sucre, les œufs et la vanille.', i: ['yaourt', 'sucre', 'oeuf'] },
    { t: 'Ajoute 3 pots de farine et la levure, puis un demi-pot d’huile. Mélange jusqu’à une pâte lisse.', i: ['farine', 'levchim', 'huiletourn'] },
    { t: 'Huile la cuve et place deux bandes de papier cuisson en croix. Verse la pâte, ferme et lance. La lame doit ressortir sèche.', d: 'm', s: 'Baking Dessert, 50 min', m: 50 },
    { t: 'Laisse 10 minutes couvercle ouvert, puis démoule grâce au papier.', m: 10 }],
  tip: 'Encore humide au centre ? Relance le même programme et arrête au bout de 10 minutes.', keep: '3 jours en boîte, 2 mois au congélateur.' },
{ id: 'brochettes', c: 'enfant', t: 'Brochettes de fruits, sauce chocolat', w: 'Un dessert sans cuisson, à tremper.', s: 4, p: 15, k: 0,
  i: [['fraise', 250], ['banane', 240], ['kiwi', 225], ['chocolat', 60], ['lait', 40]], x: ['8 piques en bois sans pointe'],
  e: [{ t: 'Lave les fraises. Épluche bananes et kiwis, et coupe tout en grosses rondelles.', i: ['fraise', 'banane', 'kiwi'] },
    { t: 'Enfile les fruits en alternant les couleurs.' },
    { t: 'Chauffe le chocolat et le lait 30 secondes au micro-ondes, puis mélange jusqu’à une sauce lisse. Recommence 15 secondes si besoin.', i: ['chocolat', 'lait'] }],
  tip: 'Coupe les bouts pointus des piques. Évite les grains de raisin entiers pour les petits : risque d’étouffement.', keep: 'À manger dans l’heure : la banane noircit.' },
{ id: 'alloco', c: 'enfant', t: 'Bananes plantain dorées, sauce citron', w: 'L’alloco d’Afrique de l’Ouest, doré à l’air fryer au lieu d’être frit.', s: 4, p: 10, k: 14,
  i: [['plantain', 540], ['huileolive', 15], ['yaourtgrec', 120], ['citron', 20]], x: ['Sel', 'Paprika doux'],
  e: [{ t: 'Épluche les plantains et coupe-les en rondelles d’un centimètre. Mélange avec l’huile et un peu de sel.', i: ['plantain', 'huileolive'] },
    { t: 'Mélange le yaourt, le citron et une pincée de paprika.', i: ['yaourtgrec', 'citron'] },
    { t: 'Étale les rondelles sans les superposer et secoue à mi-cuisson. Elles doivent être dorées et fondantes.', d: 'a', s: '190 °C, 14 min', m: 14 }],
  tip: 'Choisis des plantains presque noirs : verts, ils restent durs et peu sucrés.', keep: '2 jours au frais. Réchauffe 3 min à 190 °C.' },
{ id: 'rizcanton', c: 'enfant', t: 'Riz cantonais', w: 'Coloré, doux, et tout cuit dans la même cuve ou presque.', s: 4, p: 10, k: 35,
  i: [['riz', 240], ['carotte', 100], ['petitspois', 150], ['oeuf', 150], ['jambon', 120], ['soja', 20], ['huileolive', 10]], x: ['Eau : une fois et demie le volume du riz'],
  e: [{ t: 'Rince le riz. Mets-le dans la cuve avec l’eau, la carotte en petits dés et les petits pois. Ferme et lance : la durée est automatique.', d: 'm', s: 'Rice Cereal', i: ['riz', 'carotte', 'petitspois'] },
    { t: 'Pendant ce temps, bats les œufs et cuis une omelette fine à la poêle avec l’huile. Coupe-la en lanières.', i: ['oeuf', 'huileolive'] },
    { t: 'Mélange le riz, l’omelette, le jambon en morceaux et la sauce soja.', i: ['jambon', 'soja'] }],
  tip: 'La sauce soja est déjà très salée : n’ajoute pas de sel.', keep: 'Au frais dans l’heure, à manger le lendemain et bien réchauffé.' },
{ id: 'quesadilla', c: 'enfant', t: 'Quesadillas haricots, maïs et fromage', w: 'Des tortillas pliées, fondantes et croustillantes, façon Mexique.', s: 4, p: 12, k: 12,
  i: [['tortilla', 240], ['hrouges', 150], ['mais', 100], ['comte', 120], ['yaourtgrec', 100]], x: ['1 c. à c. de paprika doux', '4 piques en bois'],
  e: [{ t: 'Écrase les haricots avec le paprika et étale-les sur une moitié de chaque tortilla. Ajoute le maïs et le fromage râpé, puis plie en deux et pique pour tenir fermé.', i: ['hrouges', 'tortilla', 'mais', 'comte'] },
    { t: 'Cuis 2 quesadillas à la fois et retourne-les à mi-cuisson.', d: 'a', s: '190 °C, 6 min', m: 6 },
    { t: 'Cuis les 2 autres. Retire les piques, attends 2 minutes et sers avec le yaourt.', d: 'a', s: '190 °C, 6 min', m: 6, i: ['yaourtgrec'] }],
  tip: 'Ne remplis pas trop : le fromage doit coller les deux faces.', keep: '2 jours au frais. Réchauffe 3 min à 180 °C.' },
{ id: 'mafe', c: 'enfant', t: 'Mafé doux de poulet, patate douce', w: 'Une sauce cacahuète onctueuse, sans piment, venue du Mali et du Sénégal.', s: 4, p: 15, k: 47,
  i: [['cuisse', 600], ['cacahuete', 80], ['tomate', 400], ['concentre', 30], ['carotte', 200], ['patate', 300], ['oignon', 120], ['huileolive', 10], ['riz', 240]], x: ['20 cl d’eau chaude', 'Sel'],
  e: [{ t: 'Mets l’huile, le poulet en morceaux et l’oignon émincé dans la cuve, couvercle ouvert. Laisse dorer.', d: 'm', s: 'Crust/Fry, 10 min', m: 10, i: ['cuisse', 'oignon', 'huileolive'] },
    { t: 'Délaie le beurre de cacahuète et le concentré dans les tomates et l’eau chaude.', i: ['cacahuete', 'concentre', 'tomate'] },
    { t: 'Ajoute la sauce, les carottes et la patate douce en cubes. Ferme et lance. Remue une fois à mi-cuisson et vise 74 °C au cœur du poulet.', d: 'm', s: 'Stew, 35 min', m: 35, i: ['carotte', 'patate'] },
    { t: 'Dans les 15 dernières minutes, cuis le riz à la casserole.', m: 12, i: ['riz'] }],
  tip: 'Contient de l’arachide, un allergène fréquent : demande avant de servir à un invité.', keep: '3 jours au frais, 2 mois au congélateur.' }
);
const DORE = 'Un grand s’occupe de la cuisson. C’est très chaud, on regarde de loin.';
const KIDS = {
  pizzapita: { n: 'Mini-pizzas', a: 'des mini-pizzas', f: 4, it: [['pita', 'Pains pita', '4'], ['saucetomate', 'Sauce tomate', '8 cuillères'], ['rape', 'Mozzarella râpée', '1 grand bol'], ['jambon', 'Jambon', '2 tranches'], ['tomates', 'Petites tomates', '8'], ['huile', 'Huile d’olive', '1 cuillère']],
    e: [{ t: 'Étale <b>2 cuillères de sauce</b> sur chaque pain', s: ['etale', 'pita', 'saucetomate'] }, { t: 'Déchire le <b>jambon</b> en petits morceaux et pose-les', s: ['pose', 'pita', ['jambon']] },
      { g: 'Un grand coupe les petites tomates en quatre.', r: 'Tomates cerises en quatre, dans la longueur.', s: ['coupe', ['tomates']] }, { t: 'Pose les <b>tomates</b>, puis le <b>fromage</b> partout', s: ['pose', 'pita', ['tomates', 'rape']] },
      { g: DORE, r: 'Un filet d’huile. Air fryer, 190 °C, 6 min, 2 pains à la fois. Puis les 2 autres.', k: 'a', n: 1 }] },
  paindore: { n: 'Pain perdu', a: 'du pain perdu aux framboises', f: 2, it: [['pain', 'Pain', '4 tranches'], ['oeuf', 'Œufs', '2'], ['lait', 'Lait', '1 petit verre'], ['skyr', 'Skyr', '2 pots'], ['framboise', 'Framboises', '2 poignées'], ['miel', 'Miel', '1 cuillère']],
    e: [{ t: 'Casse <b>2 œufs</b> dans le saladier', s: ['verse', '#fff6dc', ['oeuf', 'oeuf']] }, { t: 'Verse le <b>lait</b> et <b>1 pot de skyr</b>', s: ['verse', '#fff6dc', ['lait', 'skyr']] }, { t: 'Mélange bien, sans éclabousser', s: ['melange', '#ffe9b0'] }, { t: 'Trempe le pain, <b>un côté puis l’autre</b>', s: ['trempe', 'pain', '#ffe9b0'] },
      { g: DORE, r: 'Pain à plat sur du papier cuisson percé. Air fryer, 180 °C, 9 min. Retourne-le à la moitié.', k: 'a', n: 2 }, { t: 'Ajoute le <b>skyr</b>, les <b>framboises</b> et le <b>miel</b>', s: ['pose', 'pain', ['skyr', 'framboise', 'miel']] }] },
  bolo: { n: 'Pâtes bolo', a: 'des pâtes bolognaise', f: 4, it: [['pates', 'Pâtes', '1 paquet'], ['boeuf', 'Bœuf haché', '1 barquette'], ['saucetomate', 'Tomates', '2 boîtes'], ['carotte', 'Carottes', '2'], ['courgette', 'Courgette', '1'], ['oignon', 'Oignon', '1']],
    e: [{ t: 'Lave bien les <b>carottes</b> et la <b>courgette</b>', s: ['lave', ['carotte', 'courgette']] }, { g: 'Un grand coupe les légumes et fait dorer la viande.', r: 'Légumes en petits dés. Bœuf, oignon haché et huile dans la cuve, couvercle ouvert. Crust/Fry, 10 min, en remuant.', k: 'm', n: 0 },
      { t: 'Verse les <b>tomates</b> et les légumes dans le saladier', s: ['verse', '#e23b2e', ['saucetomate', 'carotte', 'courgette']] }, { t: 'Mélange tout', s: ['melange', '#e2553a'] },
      { g: 'Un grand verse tout dans la cuve. Ça va mijoter longtemps.', r: 'Saladier dans la cuve, sel, origan. Stew, 30 min. Pâtes (320 g) à la casserole 12 min avant la fin. Mixe la sauce hors de la cuve.', k: 'm', n: 1 }, { t: 'Mets du <b>fromage</b> sur tes pâtes', s: ['pates', 'rape'] }] },
  gateauyaourt: { n: 'Gâteau au yaourt', a: 'un gâteau au yaourt', f: 8, it: [['yaourt', 'Yaourt', '1 pot'], ['sucre', 'Sucre', '1 pot'], ['oeuf', 'Œufs', '3'], ['farine', 'Farine', '3 pots'], ['levure', 'Levure', '1 sachet'], ['huile', 'Huile', 'un demi-pot']],
    e: [{ t: 'Verse le <b>yaourt</b> dans le saladier. <b>Garde le pot !</b>', s: ['verse', '#fff', ['yaourt']] }, { t: 'Remplis <b>1 pot de sucre</b> et verse-le', s: ['verse', '#fff', ['sucre', 'yaourt']] }, { t: 'Casse <b>3 œufs</b> dans le saladier, puis mélange', s: ['verse', '#fff6dc', ['oeuf', 'oeuf', 'oeuf']] }, { t: 'Verse <b>3 pots de farine</b> et le sachet de <b>levure</b>', s: ['verse', '#fff3cf', ['farine', 'levure']] },
      { t: 'Verse <b>un demi-pot d’huile</b>', s: ['verse', '#ffe3a3', ['huile', 'yaourt']] }, { t: 'Mélange jusqu’à ce qu’il n’y ait <b>plus de boules</b>', s: ['melange', '#ffe3a3'] },
      { g: 'Un grand met le gâteau à cuire. Ça va sentir très bon.', r: 'Cuve huilée, deux bandes de papier cuisson en croix. Baking Dessert, 50 min. Puis 10 min couvercle ouvert avant de démouler.', k: 'm', n: 2 }] },
  nuggets: { n: 'Nuggets', a: 'des nuggets de poulet', f: 4, it: [['poulet', 'Poulet', '3 blancs'], ['flocons', 'Pétales de maïs', '1 grand bol'], ['oeuf', 'Œuf', '1'], ['yaourt', 'Yaourt grec', '1 pot'], ['miel', 'Miel', '1 cuillère'], ['moutarde', 'Moutarde', '1 cuillère']],
    e: [{ t: 'Mets les pétales dans un sac et <b>écrase-les</b> !', s: ['ecrase', '#f5a52e'] }, { t: 'Verse le <b>yaourt</b>, le <b>miel</b> et la <b>moutarde</b> dans un bol', s: ['verse', '#fff3cf', ['yaourt', 'miel', 'moutarde']] }, { t: 'Mélange : c’est ta sauce !', s: ['melange', '#ffe79a'] },
      { g: 'Le poulet cru, c’est pour le grand. Toi, tu regardes.', r: 'Poulet en bouchées, salé. Farine, œuf battu, pétales. Ensuite, mains et planche lavées.', s: ['coupe', ['poulet']] }, { g: DORE, r: 'Un peu d’huile. Air fryer, 190 °C, 11 min par fournée, à retourner. 74 °C à cœur.', k: 'a', n: 2 }, { t: 'Trempe ton nugget dans la <b>sauce</b>', s: ['plat', 'nuggets'] }] },
  brochettes: { n: 'Fruits au choco', a: 'des brochettes de fruits au chocolat', f: 4, it: [['fraise', 'Fraises', '1 barquette'], ['banane', 'Bananes', '2'], ['kiwi', 'Kiwis', '3'], ['chocolat', 'Chocolat', '6 carrés'], ['lait', 'Lait', '4 cuillères'], ['pics', 'Piques en bois', '8']],
    e: [{ t: 'Lave bien les <b>fraises</b> sous l’eau', s: ['lave', ['fraise']] }, { t: 'Épluche les <b>bananes</b>', s: ['pose', 'banane'] }, { g: 'Un grand coupe les fruits et le bout pointu des piques.', r: 'Fruits en grosses rondelles. Pointes des piques coupées.', s: ['coupe', ['banane', 'kiwi']] }, { t: 'Enfile les fruits : <b>rouge, jaune, vert</b>', s: ['enfile'] },
      { g: 'Un grand fait fondre le chocolat.', r: 'Chocolat et lait, 30 s au micro-ondes. Mélange, puis 15 s de plus si besoin. Laisse tiédir.', s: ['melange', '#5b2c14', ['chocolat', 'lait']] }, { t: 'Et maintenant, trempe les fruits dans le <b>chocolat</b> !', s: ['plat', 'brochettes'] }] },
  croque: { n: 'Croque-monsieur', a: 'des croque-monsieur', f: 4, it: [['pain', 'Pain', '8 tranches'], ['fromagefrais', 'Fromage frais', '8 cuillères'], ['jambon', 'Jambon', '4 tranches'], ['rape', 'Fromage râpé', '4 poignées']],
    e: [{ t: 'Étale le <b>fromage frais</b> sur les 8 tranches', s: ['etale', 'pain', 'fromagefrais'] }, { t: 'Pose <b>1 tranche de jambon</b> sur 4 pains', s: ['pose', 'pain', ['jambon']] }, { t: 'Ajoute <b>1 poignée de fromage</b> sur chaque jambon', s: ['pose', 'pain', ['rape']] }, { t: 'Ferme avec l’autre pain et <b>appuie fort</b>', s: ['plie', 'pain'] },
      { g: DORE, r: 'Air fryer, 180 °C, 7 min, 2 croques à la fois, à retourner. Attends 2 min avant de couper : le fromage brûle.', k: 'a', n: 1 }] },
  alloco: { n: 'Bananes dorées', a: 'des bananes plantain dorées', f: 4, it: [['plantain', 'Bananes plantain', '3'], ['huile', 'Huile', '1 cuillère'], ['yaourt', 'Yaourt grec', '1 pot'], ['citron', 'Citron', 'un demi'], ['sel', 'Sel', '1 pincée']],
    e: [{ g: 'Un grand épluche et coupe les bananes plantain.', r: 'Peau fendue au couteau, rondelles d’un centimètre.', s: ['coupe', ['plantain']] }, { t: 'Mets les rondelles dans le saladier avec <b>1 cuillère d’huile</b>', s: ['verse', '#ffc23a', ['plantain', 'huile']] }, { t: 'Ajoute <b>1 pincée de sel</b> et mélange avec les mains', s: ['melange', '#ffc23a', ['sel']] },
      { t: 'Dans un bol, mélange le <b>yaourt</b> et le <b>citron</b>', s: ['verse', '#fff', ['yaourt', 'citron']] }, { g: DORE, r: 'Rondelles sans se chevaucher. Air fryer, 190 °C, 14 min, à secouer à la moitié.', k: 'a', n: 2 }] },
  rizcanton: { n: 'Riz cantonais', a: 'du riz cantonais', f: 4, it: [['riz', 'Riz', '1 bol'], ['carotte', 'Carotte', '1'], ['pois', 'Petits pois', '1 bol'], ['oeuf', 'Œufs', '3'], ['jambon', 'Jambon', '3 tranches'], ['soja', 'Sauce soja', '1 cuillère']],
    e: [{ t: 'Rince le <b>riz</b> sous l’eau', s: ['passoire', 'riz'] }, { g: 'Un grand coupe la carotte en tout petits dés.', r: 'Carotte en petits dés.', s: ['coupe', ['carotte']] }, { t: 'Mets le riz, la <b>carotte</b> et les <b>petits pois</b> dans la cuve froide', s: ['verse', '#fff', ['riz', 'carotte', 'pois']] },
      { g: 'Un grand ajoute l’eau et lance le riz.', r: 'Eau : une fois et demie le volume du riz. Rice Cereal, durée automatique. Le multicuiseur sonne tout seul.', k: 'm' }, { t: 'Casse <b>3 œufs</b> dans un bol et mélange-les', s: ['verse', '#ffc84a', ['oeuf', 'oeuf', 'oeuf']] },
      { g: 'Un grand cuit l’omelette à la poêle.', r: 'Omelette fine, 10 g d’huile, puis en lanières.', s: ['melange', '#ffc84a', ['oeuf']] }, { t: 'Déchire le <b>jambon</b>', s: ['pose', 'jambon'] }, { g: 'Un grand sort le riz de la cuve. C’est brûlant.', r: 'Attends que le riz soit prêt. Verse-le dans un saladier et laisse-le tiédir 5 min.', s: ['melange', '#fff', ['riz']] }, { t: 'Ajoute tout, avec <b>1 cuillère de sauce soja</b>, et mélange', s: ['melange', '#fff', ['jambon', 'oeuf', 'soja']] }] },
  quesadilla: { n: 'Quesadillas', a: 'des quesadillas, comme au Mexique', f: 4, it: [['tortilla', 'Tortillas', '4'], ['haricots', 'Haricots rouges', '1 bol'], ['mais', 'Maïs', '1 petite boîte'], ['rape', 'Fromage râpé', '4 poignées'], ['yaourt', 'Yaourt grec', '1 pot']],
    e: [{ t: 'Écrase les <b>haricots</b> avec une fourchette', s: ['ecrase', '#a82a38', 1] }, { t: 'Étale les haricots sur <b>la moitié</b> de chaque tortilla', s: ['etale', 'tortilla', 'haricots'] }, { t: 'Ajoute du <b>maïs</b> et <b>1 poignée de fromage</b>', s: ['pose', 'tortilla', ['mais', 'rape']] }, { t: 'Plie la tortilla <b>en deux</b> et appuie', s: ['plie', 'tortilla'] },
      { g: DORE, r: 'Une pique dans chaque tortilla pour la tenir. Air fryer, 190 °C, 6 min, 2 à la fois, à retourner. Retire les piques.', k: 'a', n: 1 }, { t: 'Souffle dessus, puis trempe dans le <b>yaourt</b>', s: ['plat', 'quesadilla'] }] },
  mafe: { n: 'Mafé', a: 'un mafé, un plat du Mali', f: 4, al: 'Attention, il y a de la cacahuète. Un grand vérifie que personne n’y est allergique.', it: [['poulet', 'Poulet', '1 barquette'], ['cacahuete', 'Beurre de cacahuète', '4 cuillères'], ['saucetomate', 'Tomates', '1 boîte'], ['carotte', 'Carottes', '2'], ['patate', 'Patate douce', '1'], ['riz', 'Riz', '1 bol']],
    e: [{ t: 'Lave les <b>carottes</b> et la <b>patate douce</b>', s: ['lave', ['carotte', 'patate']] }, { g: 'Un grand coupe les légumes et fait dorer le poulet.', r: 'Légumes en cubes. Poulet, oignon émincé et huile dans la cuve, couvercle ouvert. Crust/Fry, 10 min.', k: 'm', n: 0 },
      { t: 'Verse les <b>tomates</b> et <b>4 cuillères de beurre de cacahuète</b>', s: ['verse', '#d97a3c', ['saucetomate', 'cacahuete']] }, { t: 'Mélange longtemps, la sauce devient <b>toute douce</b>', s: ['melange', '#d98a4a'] },
      { g: 'Un grand verse la sauce et les légumes dans la cuve.', r: 'Sauce, légumes, 30 g de concentré, 20 cl d’eau chaude, sel. Stew, 35 min, 74 °C au cœur du poulet. Riz (240 g) à la casserole.', k: 'm', n: 2 }] },
  croquettes: { n: 'Croquettes', a: 'des croquettes de thon', f: 3, it: [['pdt', 'Pommes de terre', '4'], ['thon', 'Thon', '2 boîtes'], ['oeuf', 'Œuf', '1'], ['chapelure', 'Chapelure', '1 bol'], ['yaourt', 'Yaourt grec', '1 pot'], ['citron', 'Citron', 'un demi']],
    e: [{ g: 'Un grand coupe et cuit les pommes de terre à la vapeur.', r: 'Petits cubes dans le panier vapeur, eau au repère. Steam Soup, 25 min. Laisse tiédir avant la suite.', k: 'm', n: 0 }, { t: 'Écrase les pommes de terre <b>tièdes</b>', s: ['ecrase', '#ffe3a3', 1] }, { t: 'Ajoute le <b>thon</b> et <b>1 œuf</b>, puis mélange', s: ['verse', '#ffe3a3', ['thon', 'oeuf']] },
      { t: 'Fais <b>12 boules</b> et aplatis-les', s: ['boules', '#e9b877'] }, { t: 'Roule-les dans la <b>chapelure</b>', s: ['roule', '#e9b877', '#c98f4b'] }, { t: 'Mélange le <b>yaourt</b> et le <b>citron</b> pour la sauce', s: ['verse', '#fff', ['yaourt', 'citron']] },
      { g: DORE, r: 'Un peu d’huile. Air fryer, 200 °C, 12 min, à retourner à la moitié.', k: 'a', n: 3 }] }
};
/* Phrases communes, et ce que dit la voix pour chaque écran. */
const DIT = { accueil: 'On cuisine quoi ? Touche une assiette !', mains: 'D’abord, lave-toi bien les mains avec du savon.', table: 'Pose tout ça sur la table. Touche ce que tu as trouvé.', grand: 'Appelle un grand !', attente: 'C’est parti ! Tu peux aller jouer, je sonne quand c’est prêt.', pret: 'C’est prêt ! Appelle un grand.', bravo: 'Bravo ! Tu as super bien travaillé. Alors, c’était bon ?', miam: 'Super ! On le refera.', bof: 'D’accord. La prochaine fois, on essaiera autre chose.' };
const FEM = /\b1 (cuillère|tranche|poignée|boîte|petite|pincée|barquette)/g;
const MOT = ['', '', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'];
const net = t => t.replace(/<[^>]+>/g, '').replace(FEM, 'une $1').replace(/\b([2-8])\b/g, (_, d) => MOT[d]).replace(/\b12\b/g, 'douze').replace(/\b1 (?=[a-zéèœ])/gi, 'un ').replace(/’/g, '\'').replace(/\s+/g, ' ').trim();
const phrase = t => { t = net(t); return /[.!?]$/.test(t) ? t : t + '.'; };
const LISTE = k => k.it.map(([, n, q]) => { n = n[0].toLowerCase() + n.slice(1); return phrase('Il te faut ' + (/^\d+$/.test(q) ? (q === '1' ? (/^(carotte|courgette|patate)/.test(n) ? 'une ' : 'un ') : q + ' ') + n : q === 'un demi' ? 'un demi ' + n : q + (/^[aeiouhéèœ]/.test(n) ? ' d’' : ' de ') + n)); });
const plat = k => phrase('Aujourd’hui, on prépare ' + k.a + '. ' + (k.al || ''));
const dire = e => e.g ? phrase(DIT.grand + ' ' + e.g) : phrase(e.t);
const cle = t => { let h = 2166136261; for (const c of new TextEncoder().encode(t)) h = Math.imul(h ^ c, 16777619); return (h >>> 0).toString(36); };
const toutes = () => [...new Set([...Object.values(DIT).map(phrase), ...Object.values(KIDS).flatMap(k => [plat(k), ...LISTE(k), ...k.e.map(dire)])])];
const api = { KIDS, DIT, phrase, plat, dire, LISTE, cle, toutes };
if (node) module.exports = api; else root.Enfants = api;
})(this);
