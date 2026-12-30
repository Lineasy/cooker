/* Un proverbe par jour, Afrique et Asie en alternance, sans répétition pendant 76 jours. Tout est dans ce fichier : aucune connexion.
   Texte d'origine vérifié dans les recueils ci-dessous ; traductions françaises faites pour Nest Cortex, au plus près du sens littéral.
   Swahili : Université de l'Illinois, https://swahiliproverbs.afrst.illinois.edu/
   Zoulou : Boston University, African Proverbs Project, https://www.bu.edu/africa/?p=7518 ; University of Mpumalanga, https://openscholar.ump.ac.za/bitstream/20.500.12714/358/1/Cross-parallels-in-isiZulu-proverbial-messages.pdf ; https://www.dstv.com/mzansimagic/en-eg/news/isizulu-proverbs-a-treasury-of-wisdom-shaka-ilembe
   Yoruba : University of Nebraska, https://yoruba.unl.edu/ ; akan : Rattray, Ashanti Proverbs, 1916 (orthographe modernisée), https://archive.org/details/ashantiproverbst00rattuoft
   Japonais et chinois : https://en.wikiquote.org/wiki/Japanese_proverbs et https://en.wikiquote.org/wiki/Chinese_proverbs ; coréen : https://en.wikipedia.org/wiki/Korean_proverbs */
(function (root) {
'use strict';
const S = 'swahili', Z = 'zoulou', Y = 'yoruba', K = 'akan', J = 'japonais', C = 'chinois', O = 'coréen';
const AF = [
  [S, 'Doucement, doucement : c’est ainsi qu’on avance.', 'Pole pole ndio mwendo'], [S, 'La hâte n’apporte pas de bénédiction.', 'Haraka haraka haina baraka'], [S, 'Une personne, ce sont les autres.', 'Mtu ni watu'],
  [S, 'Neuf est tout près de dix.', 'Tisa karibu na kumi'], [S, 'L’intelligence est une richesse.', 'Akili ni mali'], [S, 'Petit à petit, la mesure se remplit.', 'Haba na haba hujaza kibaba'],
  [S, 'La colère est une perte.', 'Hasira hasara'], [S, 'Le caractère est comme la peau.', 'Tabia ni ngozi'], [S, 'À chaque porte sa clé.', 'Kila mlango kwa ufunguo wake'],
  [S, 'Un long silence finit par un grand bruit.', 'Kimya kingi kina mshindo mkuu'], [S, 'Vivre longtemps, c’est voir beaucoup.', 'Kuishi kwingi ni kuona mengi'], [S, 'Emprunter est une noce, rembourser est un deuil.', 'Kukopa harusi, kulipa matanga'],
  [S, 'Se perdre en chemin, c’est apprendre le chemin.', 'Kupotea njia ndiko kujua njia'], [S, 'Les yeux n’ont pas de rideau.', 'Macho hayana pazia'], [S, 'Un seul riz, bien des façons de le cuire.', 'Mchele mmoja mapishi mengi'],
  [S, 'Le feu n’engendre pas le feu.', 'Moto hauzai moto'], [S, 'Qui sème n’importe comment mange n’importe comment.', 'Mpanda ovyo, hula ovyo'], [S, 'Le patient mange des fruits mûrs.', 'Mstahimilivu hula mbivu'],
  [S, 'Qui veut ce qui est sous le lit doit se baisser.', 'Mtaka cha mvunguni sharti ainame'], [S, 'Qui veut tout perd tout.', 'Mtaka yote hukosa yote'], [S, 'Le chemin du menteur est court.', 'Njia ya mwongo ni fupi'],
  [S, 'Le voleur n’a que quarante jours.', 'Siku za mwizi ni arobaini'], [S, 'Le remède du feu, c’est le feu.', 'Dawa ya moto ni moto'], [S, 'Voyageur, prends garde aux crocodiles.', 'Abiria linda mamba'],
  [S, 'Ce qui est excellent s’obtient au prix fort.', 'Aali hupatikana kwa ghali'], [S, 'La mer ne cesse jamais de bouger.', 'Bahari haishi zingo'],
  [Z, 'Une personne est une personne grâce aux autres.', 'Umuntu ngumuntu ngabantu'], [Z, 'Les mains se lavent l’une l’autre.', 'Izandla ziyagezana'], [Z, 'On demande le chemin à ceux qui sont passés devant.', 'Indlela ibuzwa kwabaphambili'],
  [Z, 'Le fer se plie quand on le met au feu.', 'Insimbi igotshwa ngokufakwa emlilweni'], [Z, 'L’arbre se courbe tant qu’il est vert.', 'Umuthi ugotshwa usemanzi'], [Z, 'Aucun beau garçon n’est sans défaut.', 'Akukho soka elingenasici'],
  [Z, 'Les citrouilles poussent pour ceux qui n’ont pas de grenier.', 'Amathanga ahlanzela abangenangobo'],
  [Y, 'La parole est un œuf : si elle tombe, elle se brise.', 'Ẹyin lọ̀rọ̀; bó bá balẹ̀, fífọ́ ní ń fọ́'], [Y, 'Le proverbe est le cheval de la parole.', 'Òwe lẹṣin ọ̀rọ̀'],
  [K, 'Personne ne montre le ciel à un enfant.', 'Obi nkyerɛ abɔfra Nyame'], [K, 'Le faucon dit : tout ce que le Créateur a fait est beau.', 'Ɔsansa se: ade a Onyame ayɛ nyinaa yɛ'], [K, 'C’est Dieu qui pile le foufou de celui qui n’a pas de bras.', 'Onyame na ɔwɔ basin fufuo ma no']
];
const AS = [
  [J, 'Sept fois à terre, huit fois debout.', '七転び八起き'], [J, 'Le bon remède est amer à la bouche.', '良薬口に苦し'], [J, 'Continuer est une force.', '継続は力なり'], [J, 'Là où il y a de la peine, il y a aussi de la joie.', '苦あれば楽あり'],
  [J, 'Le faucon habile cache ses griffes.', '能ある鷹は爪を隠す'], [J, 'L’oiseau qui s’envole ne trouble pas l’eau qu’il quitte.', '立つ鳥跡を濁さず'], [J, 'Même sur une pierre, reste trois ans.', '石の上にも三年'], [J, 'Même les singes tombent des arbres.', '猿も木から落ちる'],
  [J, 'Qui n’entre pas dans l’antre du tigre n’aura pas son petit.', '虎穴に入らずんば虎子を得ず'], [J, 'À vouloir redresser la corne, on tue le bœuf.', '角を矯めて牛を殺す'], [J, 'Accoucher est plus facile que s’en inquiéter.', '案ずるより産むが易し'],
  [J, 'Demain soufflera le vent de demain.', '明日は明日の風が吹く'], [J, 'Le clou qui dépasse reçoit le marteau.', '出る釘は打たれる'], [J, 'Le chien qui marche finit par rencontrer un bâton.', '犬も歩けば棒に当たる'],
  [O, 'Une tour bâtie avec soin s’écroulerait-elle ?', '공든 탑이 무너지랴'], [O, 'Belles paroles à l’aller, belles paroles au retour.', '가는 말이 고와야 오는 말이 곱다'], [O, 'Quand l’eau est claire en amont, elle l’est en aval.', '윗물이 맑아야 아랫물이 맑다'],
  [O, 'Le jour, les oiseaux écoutent ; la nuit, ce sont les souris.', '낮말은 새가 듣고 밤말은 쥐가 듣는다'], [O, 'Tamisée, la farine s’affine ; répétés, les mots deviennent rudes.', '가루는 칠수록 고와지고 말은 할수록 거칠어진다'],
  [O, 'Au bœuf la force du bœuf, à l’oiseau celle de l’oiseau.', '소는 소힘, 새는 새힘'], [O, 'Manger le faisan, et ses œufs avec.', '꿩 먹고 알 먹고'],
  [C, 'Petit trou non réparé, grand trou bien pénible.', '小洞不補，大洞吃苦'], [C, 'Le fil de l’épée vient de la meule, le parfum du prunier vient du grand froid.', '寶劍鋒從磨礪出，梅花香自苦寒來'], [C, 'Lire dix mille livres vaut moins que parcourir dix mille lieues.', '讀萬卷書不如行萬里路'],
  [C, 'Les affaires du jour se finissent le jour même.', '今日事，今日畢'], [C, 'Trois moines, et plus personne pour l’eau.', '三個和尚沒水喝'], [C, 'Le maître te fait passer la porte, le reste dépend de toi.', '師傅領進門，修行在個人'],
  [C, 'Donner un poisson vaut moins qu’apprendre à pêcher.', '授人以魚不如授之以漁'], [C, 'L’eau porte le bateau, elle peut aussi le renverser.', '水能載舟，亦能覆舟'], [C, 'Réfléchis trois fois, puis agis.', '三思而後行'],
  [C, 'Mordu un jour par un serpent, on craint dix ans la corde du puits.', '一朝被蛇咬，十年怕井繩'], [C, 'Une part de labour, une part de récolte.', '一分耕耘，一分收穫'], [C, 'Sur chaque montagne, chante le chant de cette montagne.', '到什麼山上唱什麼歌'],
  [C, 'Qui écoute tous les avis y voit clair, qui n’en croit qu’un reste dans le noir.', '兼聽則明，偏信則暗'], [C, 'Le temps file comme une flèche.', '光陰似箭'], [C, 'Dix mille changements, une même origine.', '萬變不離其宗'],
  [C, 'Bien préparée, toute chose réussit ; sans préparation, elle échoue.', '凡事豫則立，不豫則廢'], [C, 'Nul n’est heureux mille jours, nulle fleur n’est rouge cent jours.', '人無千日好，花無百日紅']
];
/* Le même toute la journée, sur tous les écrans. */
function du(d) { const n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), L = n % 2 ? AS : AF, p = L[(n >> 1) * 17 % L.length]; return { t: p[1], o: p[2], l: 'Proverbe ' + p[0], latin: L === AF }; }
const Proverbes = { AF, AS, du }; if (typeof module !== 'undefined') module.exports = Proverbes; else root.Proverbes = Proverbes;
})(typeof self !== 'undefined' ? self : this);
