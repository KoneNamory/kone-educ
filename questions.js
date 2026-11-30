// Banque de questions KONE.EDUC : bilan de niveau gratuit et « 15 minutes par jour ».
// Chaque question : q (énoncé), c (choix), a (indice de la bonne réponse), s (compétence), e (explication).
// Pour ajouter des questions : respecter ce format ; la bonne réponse est c[a].
window.KE_NIVEAUX = [
  ['primaire', 'Primaire (CM1 – CM2)'],
  ['college1', 'Collège (6e – 5e)'],
  ['college2', 'Collège (4e – 3e, BEPC)'],
  ['lycee1', 'Lycée (Seconde)'],
  ['lycee2', 'Lycée (1re – Terminale, BAC)']
];
window.KE_MATIERES_BILAN = [['maths', 'Mathématiques', '📐'], ['francais', 'Français', '📖']];
window.KE_QUESTIONS = {
  maths: {
    primaire: [
      { q: 'Combien font 7 × 8 ?', c: ['54', '56', '63', '48'], a: 1, s: 'Tables de multiplication', e: '7 × 8 = 56.' },
      { q: 'Quel est le résultat de 1 000 − 375 ?', c: ['625', '735', '675', '725'], a: 0, s: 'Calcul posé', e: '1 000 − 375 = 625.' },
      { q: 'Quelle fraction est égale à 1/2 ?', c: ['2/3', '3/6', '2/5', '1/4'], a: 1, s: 'Fractions', e: '3/6 se simplifie par 3 : 3/6 = 1/2.' },
      { q: 'Un cahier coûte 250 FCFA. Combien coûtent 6 cahiers ?', c: ['1 250 FCFA', '1 500 FCFA', '1 600 FCFA', '1 350 FCFA'], a: 1, s: 'Problèmes', e: '6 × 250 = 1 500 FCFA.' },
      { q: 'Combien de centimètres y a-t-il dans 3 mètres ?', c: ['30 cm', '300 cm', '3 000 cm', '3 cm'], a: 1, s: 'Mesures', e: '1 m = 100 cm, donc 3 m = 300 cm.' },
      { q: 'Quel est le périmètre d’un carré de 5 cm de côté ?', c: ['10 cm', '25 cm', '20 cm', '15 cm'], a: 2, s: 'Géométrie', e: 'Périmètre du carré = 4 × côté = 4 × 5 = 20 cm.' },
      { q: 'Quel nombre est le plus grand ?', c: ['0,9', '0,85', '0,099', '0,89'], a: 0, s: 'Nombres décimaux', e: '0,9 = 0,90, plus grand que 0,89 et 0,85.' },
      { q: 'Combien font 84 : 4 ?', c: ['21', '24', '22', '20'], a: 0, s: 'Division', e: '4 × 21 = 84.' },
      { q: 'Combien de minutes y a-t-il dans 2 heures et demie ?', c: ['120 min', '150 min', '130 min', '250 min'], a: 1, s: 'Mesures', e: '2 h = 120 min, plus 30 min = 150 min.' },
      { q: 'Arrondi à la dizaine la plus proche, 347 donne :', c: ['340', '350', '300', '400'], a: 1, s: 'Nombres entiers', e: '347 est plus près de 350 que de 340.' }
    ],
    college1: [
      { q: 'Combien font −3 + 8 ?', c: ['−11', '5', '−5', '11'], a: 1, s: 'Nombres relatifs', e: '−3 + 8 = 5.' },
      { q: 'Calculez 2 + 3 × 4.', c: ['20', '14', '24', '9'], a: 1, s: 'Priorités opératoires', e: 'La multiplication d’abord : 3 × 4 = 12, puis 2 + 12 = 14.' },
      { q: 'Simplifiez la fraction 12/18.', c: ['2/3', '3/4', '4/6', '6/8'], a: 0, s: 'Fractions', e: '12/18 = (6 × 2)/(6 × 3) = 2/3.' },
      { q: 'Quelle est l’aire d’un rectangle de 6 cm sur 4 cm ?', c: ['20 cm²', '24 cm²', '10 cm²', '24 cm'], a: 1, s: 'Aires', e: 'Aire = longueur × largeur = 6 × 4 = 24 cm².' },
      { q: 'Quel est 20 % de 5 000 FCFA ?', c: ['500 FCFA', '1 000 FCFA', '2 000 FCFA', '250 FCFA'], a: 1, s: 'Pourcentages', e: '20 % de 5 000 = 0,2 × 5 000 = 1 000.' },
      { q: 'Dans un triangle, deux angles mesurent 50° et 60°. Le troisième mesure :', c: ['70°', '80°', '90°', '60°'], a: 0, s: 'Géométrie', e: 'La somme des angles vaut 180° : 180 − 50 − 60 = 70°.' },
      { q: 'Si x = 3, combien vaut 2x + 5 ?', c: ['10', '11', '16', '8'], a: 1, s: 'Calcul littéral', e: '2 × 3 + 5 = 6 + 5 = 11.' },
      { q: 'Combien font 3/4 + 1/4 ?', c: ['4/8', '1', '3/16', '1/2'], a: 1, s: 'Fractions', e: '3/4 + 1/4 = 4/4 = 1.' },
      { q: 'Quel nombre est divisible par 3 ?', c: ['124', '205', '171', '100'], a: 2, s: 'Divisibilité', e: '1 + 7 + 1 = 9, multiple de 3 : 171 est divisible par 3.' },
      { q: 'Une moto roule à 60 km/h pendant 2 h 30 min. Quelle distance parcourt-elle ?', c: ['120 km', '150 km', '180 km', '130 km'], a: 1, s: 'Proportionnalité', e: '60 × 2,5 = 150 km.' }
    ],
    college2: [
      { q: 'Développez (x + 3)².', c: ['x² + 9', 'x² + 6x + 9', 'x² + 3x + 9', '2x + 6'], a: 1, s: 'Identités remarquables', e: '(a + b)² = a² + 2ab + b², donc x² + 6x + 9.' },
      { q: 'Résolvez 3x − 7 = 11.', c: ['x = 6', 'x = 4/3', 'x = 18', 'x = 3'], a: 0, s: 'Équations', e: '3x = 18, donc x = 6.' },
      { q: 'Dans un triangle rectangle, les côtés de l’angle droit mesurent 3 et 4. L’hypoténuse mesure :', c: ['7', '5', '6', '√7'], a: 1, s: 'Théorème de Pythagore', e: '3² + 4² = 9 + 16 = 25, et √25 = 5.' },
      { q: 'Factorisez x² − 16.', c: ['(x − 4)²', '(x − 4)(x + 4)', '(x − 8)(x + 2)', 'x(x − 16)'], a: 1, s: 'Factorisation', e: 'a² − b² = (a − b)(a + b) avec b = 4.' },
      { q: 'Quelle est l’image de 2 par la fonction f(x) = 3x − 1 ?', c: ['5', '6', '7', '1'], a: 0, s: 'Fonctions', e: 'f(2) = 3 × 2 − 1 = 5.' },
      { q: 'Combien vaut 10³ × 10⁻⁵ ?', c: ['10⁻²', '10⁸', '10⁻¹⁵', '10²'], a: 0, s: 'Puissances', e: '10³ × 10⁻⁵ = 10^(3 − 5) = 10⁻².' },
      { q: 'Dans le triangle ABC rectangle en A, cos(B) est égal à :', c: ['AC / BC', 'AB / BC', 'AB / AC', 'BC / AB'], a: 1, s: 'Trigonométrie', e: 'cos = côté adjacent / hypoténuse = AB / BC.' },
      { q: 'La moyenne des notes 12, 15 et 9 est :', c: ['12', '13', '11', '36'], a: 0, s: 'Statistiques', e: '(12 + 15 + 9) / 3 = 36 / 3 = 12.' },
      { q: 'Simplifiez √50.', c: ['5√2', '25√2', '2√5', '10√5'], a: 0, s: 'Racines carrées', e: '√50 = √(25 × 2) = 5√2.' },
      { q: 'Résolvez le système : x + y = 10 et x − y = 4.', c: ['x = 7 ; y = 3', 'x = 6 ; y = 4', 'x = 3 ; y = 7', 'x = 8 ; y = 2'], a: 0, s: 'Systèmes d’équations', e: 'En additionnant : 2x = 14, x = 7, puis y = 3.' }
    ],
    lycee1: [
      { q: 'Résolvez x² = 9.', c: ['x = 3', 'x = −3 ou x = 3', 'x = 9', 'x = 4,5'], a: 1, s: 'Équations', e: 'x² = 9 admet deux solutions : −3 et 3.' },
      { q: 'Quel est le coefficient directeur de la droite passant par A(1 ; 2) et B(3 ; 8) ?', c: ['2', '3', '6', '1/3'], a: 1, s: 'Droites', e: '(8 − 2) / (3 − 1) = 6 / 2 = 3.' },
      { q: 'L’ensemble des solutions de 2x − 4 > 0 est :', c: [']−∞ ; 2[', ']2 ; +∞[', '[2 ; +∞[', ']−∞ ; −2['], a: 1, s: 'Inéquations', e: '2x > 4 donc x > 2 : ]2 ; +∞[.' },
      { q: 'Un prix de 10 000 FCFA augmente de 10 % puis baisse de 10 %. Le prix final est :', c: ['10 000 FCFA', '9 900 FCFA', '10 100 FCFA', '9 000 FCFA'], a: 1, s: 'Évolutions en pourcentage', e: '10 000 × 1,1 × 0,9 = 9 900 FCFA.' },
      { q: 'Les vecteurs u(2 ; 3) et v(4 ; 6) sont :', c: ['orthogonaux', 'colinéaires', 'opposés', 'de même norme'], a: 1, s: 'Vecteurs', e: 'v = 2u, donc ils sont colinéaires.' },
      { q: 'La fonction carré f(x) = x² est décroissante sur :', c: [']−∞ ; 0]', '[0 ; +∞[', 'ℝ', 'aucun intervalle'], a: 0, s: 'Fonctions de référence', e: 'x² décroît sur ]−∞ ; 0] puis croît sur [0 ; +∞[.' },
      { q: 'On lance un dé équilibré à 6 faces. Probabilité d’obtenir un nombre pair :', c: ['1/6', '1/3', '1/2', '2/3'], a: 2, s: 'Probabilités', e: '3 cas favorables (2, 4, 6) sur 6 : 1/2.' },
      { q: 'Le milieu du segment [AB] avec A(2 ; 4) et B(6 ; 0) a pour coordonnées :', c: ['(4 ; 2)', '(8 ; 4)', '(2 ; 2)', '(4 ; 4)'], a: 0, s: 'Repérage', e: '((2 + 6)/2 ; (4 + 0)/2) = (4 ; 2).' },
      { q: 'Combien vaut |−7| ?', c: ['−7', '7', '0', '1/7'], a: 1, s: 'Valeur absolue', e: 'La valeur absolue d’un nombre est sa distance à 0 : 7.' },
      { q: 'L’équation réduite de la droite de pente 2 passant par (0 ; −1) est :', c: ['y = −x + 2', 'y = 2x − 1', 'y = 2x + 1', 'y = x − 2'], a: 1, s: 'Droites', e: 'y = mx + p avec m = 2 et p = −1.' }
    ],
    lycee2: [
      { q: 'La dérivée de f(x) = x³ est :', c: ['3x²', 'x²', '3x', 'x⁴/4'], a: 0, s: 'Dérivation', e: '(xⁿ)′ = n·xⁿ⁻¹, donc 3x².' },
      { q: 'Le discriminant de x² − 5x + 6 vaut :', c: ['1', '49', '−1', '11'], a: 0, s: 'Second degré', e: 'Δ = b² − 4ac = 25 − 24 = 1.' },
      { q: 'Les racines de x² − 5x + 6 = 0 sont :', c: ['1 et 6', '2 et 3', '−2 et −3', '−1 et 6'], a: 1, s: 'Second degré', e: '(x − 2)(x − 3) = x² − 5x + 6.' },
      { q: 'La limite de 1/x quand x tend vers +∞ est :', c: ['+∞', '1', '0', '−∞'], a: 2, s: 'Limites', e: '1/x devient aussi petit que l’on veut : la limite est 0.' },
      { q: 'Combien vaut ln(e²) ?', c: ['e', '2', '2e', '1'], a: 1, s: 'Logarithme', e: 'ln(eˣ) = x, donc ln(e²) = 2.' },
      { q: 'Une suite arithmétique a u₀ = 3 et une raison r = 4. Combien vaut u₅ ?', c: ['20', '23', '19', '24'], a: 1, s: 'Suites', e: 'u₅ = u₀ + 5r = 3 + 20 = 23.' },
      { q: 'Une primitive de f(x) = 2x est :', c: ['2', 'x²', 'x² / 2', '2x²'], a: 1, s: 'Primitives', e: 'La dérivée de x² est 2x.' },
      { q: 'La dérivée de eˣ est :', c: ['x·eˣ⁻¹', 'eˣ', '1/x', 'e'], a: 1, s: 'Exponentielle', e: 'La fonction exponentielle est égale à sa dérivée.' },
      { q: 'Si f′(x) > 0 sur un intervalle, alors f est sur cet intervalle :', c: ['décroissante', 'constante', 'croissante', 'nulle'], a: 2, s: 'Dérivation', e: 'Une dérivée positive signifie une fonction croissante.' },
      { q: 'La somme 1 + 2 + 3 + … + 100 vaut :', c: ['5 000', '5 050', '10 100', '4 950'], a: 1, s: 'Suites', e: 'n(n + 1)/2 = 100 × 101 / 2 = 5 050.' }
    ]
  },
  francais: {
    primaire: [
      { q: 'Quel mot est un nom ?', c: ['manger', 'maison', 'rapide', 'souvent'], a: 1, s: 'Nature des mots', e: '« maison » désigne une chose : c’est un nom.' },
      { q: 'Choisissez la bonne orthographe : « Les enfants ___ dans la cour. »', c: ['joue', 'jouent', 'joues', 'jouer'], a: 1, s: 'Accord sujet-verbe', e: 'Sujet pluriel (les enfants) : « jouent ».' },
      { q: 'Quel est le pluriel de « cheval » ?', c: ['chevals', 'chevaux', 'chevales', 'chevaus'], a: 1, s: 'Pluriel des noms', e: 'Les noms en -al font souvent leur pluriel en -aux : chevaux.' },
      { q: '« Hier, je ___ au marché. »', c: ['vais', 'suis allé', 'irai', 'aller'], a: 1, s: 'Temps des verbes', e: '« Hier » indique le passé : « je suis allé ».' },
      { q: 'Quel est le contraire de « grand » ?', c: ['gros', 'haut', 'petit', 'long'], a: 2, s: 'Vocabulaire', e: 'Le contraire (antonyme) de « grand » est « petit ».' },
      { q: 'Dans « Le chat dort », quel est le sujet ?', c: ['dort', 'le chat', 'chat dort', 'le'], a: 1, s: 'Grammaire de la phrase', e: 'C’est « le chat » qui fait l’action de dormir.' },
      { q: 'Quel mot s’accorde correctement : « une robe ___ »', c: ['bleu', 'bleus', 'bleue', 'bleues'], a: 2, s: 'Accord de l’adjectif', e: '« robe » est féminin singulier : « bleue ».' },
      { q: 'Choisissez le bon homophone : « Il ___ un livre. »', c: ['a', 'à', 'as', 'ah'], a: 0, s: 'Homophones', e: 'On peut dire « il avait un livre » : c’est le verbe avoir, « a ».' },
      { q: 'Quel mot est un verbe ?', c: ['beau', 'courir', 'table', 'très'], a: 1, s: 'Nature des mots', e: '« courir » exprime une action : c’est un verbe.' },
      { q: 'Quelle phrase est correctement ponctuée ?', c: ['Où vas-tu.', 'Où vas-tu ?', 'où vas-tu ?', 'Où vas-tu !'], a: 1, s: 'Ponctuation', e: 'Une question commence par une majuscule et finit par un point d’interrogation.' }
    ],
    college1: [
      { q: 'Conjuguez « finir » au présent avec « nous ».', c: ['nous finons', 'nous finissons', 'nous finirons', 'nous finissions'], a: 1, s: 'Conjugaison', e: 'Verbe du 2e groupe : nous finissons.' },
      { q: 'Dans « Awa mange une mangue », « une mangue » est :', c: ['le sujet', 'un complément d’objet direct', 'un complément circonstanciel', 'un attribut'], a: 1, s: 'Fonctions', e: 'Awa mange quoi ? une mangue : COD.' },
      { q: 'Choisissez : « Ils se sont ___ les mains. »', c: ['lavé', 'lavés', 'lavées', 'laver'], a: 0, s: 'Accord du participe passé', e: 'Le COD « les mains » est placé après le verbe : pas d’accord, « lavé ».' },
      { q: 'Quel est le synonyme de « rapide » ?', c: ['lent', 'prompt', 'calme', 'lourd'], a: 1, s: 'Vocabulaire', e: '« prompt » a un sens proche de « rapide ».' },
      { q: 'Quel temps est utilisé dans « Il marchait lentement » ?', c: ['passé simple', 'imparfait', 'présent', 'futur'], a: 1, s: 'Temps des verbes', e: 'Terminaison « -ait » : imparfait.' },
      { q: 'Choisissez le bon homophone : « ___ livres sont sur la table. »', c: ['Ces', 'Ses', 'C’est', 'S’est'], a: 0, s: 'Homophones', e: '« Ces » : déterminant démonstratif (ces livres-là).' },
      { q: 'Dans un récit, le narrateur est :', c: ['toujours l’auteur', 'celui qui raconte l’histoire', 'le personnage principal', 'le lecteur'], a: 1, s: 'Lecture et compréhension', e: 'Le narrateur est la voix qui raconte, pas forcément l’auteur.' },
      { q: '« Le soleil est une boule de feu. » Cette figure de style est :', c: ['une comparaison', 'une métaphore', 'une personnification', 'une hyperbole'], a: 1, s: 'Figures de style', e: 'Rapprochement sans outil de comparaison : métaphore.' },
      { q: 'Quel mot est un adverbe ?', c: ['doucement', 'doux', 'douceur', 'adoucir'], a: 0, s: 'Nature des mots', e: 'Les adverbes en -ment modifient le sens du verbe : doucement.' },
      { q: 'Conjuguez « aller » au futur avec « je ».', c: ['j’allerai', 'j’irai', 'j’irais', 'j’allais'], a: 1, s: 'Conjugaison', e: 'Futur de « aller » : j’irai.' }
    ],
    college2: [
      { q: 'Quelle proposition est subordonnée relative ?', c: ['quand il pleut', 'qui habite à Cocody', 'parce qu’il est malade', 'si tu veux'], a: 1, s: 'Propositions', e: 'Introduite par le pronom relatif « qui », elle complète un nom.' },
      { q: 'Conjuguez « venir » au passé simple avec « ils ».', c: ['ils venirent', 'ils vinrent', 'ils venaient', 'ils sont venus'], a: 1, s: 'Conjugaison', e: 'Passé simple de « venir » : ils vinrent.' },
      { q: '« Il faut que tu ___ tes devoirs. »', c: ['fais', 'fasses', 'feras', 'faisais'], a: 1, s: 'Subjonctif', e: '« Il faut que » est suivi du subjonctif : que tu fasses.' },
      { q: '« Je meurs de faim » est :', c: ['une litote', 'une hyperbole', 'un euphémisme', 'une antithèse'], a: 1, s: 'Figures de style', e: 'Exagération volontaire : hyperbole.' },
      { q: 'Dans un texte argumentatif, la thèse est :', c: ['un exemple', 'l’opinion défendue par l’auteur', 'la conclusion du texte', 'un connecteur logique'], a: 1, s: 'Argumentation', e: 'La thèse est la position que l’auteur cherche à faire admettre.' },
      { q: 'Quel connecteur exprime l’opposition ?', c: ['donc', 'car', 'cependant', 'ensuite'], a: 2, s: 'Connecteurs logiques', e: '« cependant » introduit une opposition.' },
      { q: 'Choisissez : « Les lettres que j’ai ___ »', c: ['écrit', 'écrits', 'écrite', 'écrites'], a: 3, s: 'Accord du participe passé', e: 'Avec avoir, accord avec le COD placé avant (« que » = les lettres, féminin pluriel) : écrites.' },
      { q: 'Transformez au discours indirect : Il dit : « Je suis fatigué. »', c: ['Il dit qu’il est fatigué.', 'Il dit que je suis fatigué.', 'Il dit : il est fatigué.', 'Il dit qu’il était fatigué hier.'], a: 0, s: 'Discours rapporté', e: 'Au discours indirect, « je » devient « il » : il dit qu’il est fatigué.' },
      { q: 'Le registre qui cherche à faire rire est le registre :', c: ['tragique', 'comique', 'lyrique', 'épique'], a: 1, s: 'Registres littéraires', e: 'Le registre comique vise à faire rire.' },
      { q: 'Quel mot est mal orthographié ?', c: ['apercevoir', 'appeler', 'apprendre', 'aparaître'], a: 3, s: 'Orthographe', e: 'On écrit « apparaître », avec deux « p ».' }
    ],
    lycee1: [
      { q: 'Un sonnet comporte :', c: ['12 vers', '14 vers', '10 vers', '16 vers'], a: 1, s: 'Poésie', e: 'Deux quatrains et deux tercets : 14 vers.' },
      { q: 'Un alexandrin est un vers de :', c: ['8 syllabes', '10 syllabes', '12 syllabes', '14 syllabes'], a: 2, s: 'Poésie', e: 'L’alexandrin compte 12 syllabes.' },
      { q: '« Cette obscure clarté » est :', c: ['une métaphore', 'un oxymore', 'une anaphore', 'une litote'], a: 1, s: 'Figures de style', e: 'Deux termes contradictoires rapprochés : oxymore.' },
      { q: 'La focalisation interne présente l’histoire :', c: ['du point de vue d’un personnage', 'd’un narrateur qui sait tout', 'de l’extérieur, comme une caméra', 'du point de vue du lecteur'], a: 0, s: 'Narration', e: 'En focalisation interne, on voit à travers les yeux d’un personnage.' },
      { q: '« Va, je ne te hais point » est :', c: ['une hyperbole', 'une litote', 'une gradation', 'une périphrase'], a: 1, s: 'Figures de style', e: 'Dire moins pour suggérer plus : litote.' },
      { q: 'Dans un commentaire, la problématique est :', c: ['le résumé du texte', 'la question à laquelle l’analyse va répondre', 'la biographie de l’auteur', 'la conclusion'], a: 1, s: 'Méthode', e: 'La problématique guide toute l’analyse.' },
      { q: 'Le genre théâtral comprend notamment :', c: ['la tragédie et la comédie', 'le roman et la nouvelle', 'l’ode et le sonnet', 'l’essai et le pamphlet'], a: 0, s: 'Genres littéraires', e: 'Tragédie et comédie sont des genres du théâtre.' },
      { q: 'Quel mot introduit une concession ?', c: ['puisque', 'bien que', 'afin que', 'dès que'], a: 1, s: 'Connecteurs logiques', e: '« bien que » introduit une concession (+ subjonctif).' },
      { q: 'La répétition d’un mot en début de vers ou de phrase s’appelle :', c: ['une anaphore', 'une allitération', 'une antithèse', 'un chiasme'], a: 0, s: 'Figures de style', e: 'C’est l’anaphore.' },
      { q: 'Conjuguez « croire » au passé simple avec « je ».', c: ['je croyai', 'je crus', 'je croirai', 'je croyais'], a: 1, s: 'Conjugaison', e: 'Passé simple de « croire » : je crus.' }
    ],
    lycee2: [
      { q: 'Une dissertation commence par :', c: ['la conclusion', 'une introduction avec problématique et plan', 'une citation seule', 'un résumé du sujet'], a: 1, s: 'Méthode', e: 'L’introduction amène le sujet, pose la problématique et annonce le plan.' },
      { q: 'Le mouvement de la Négritude est associé à :', c: ['Victor Hugo', 'Léopold Sédar Senghor et Aimé Césaire', 'Molière', 'Émile Zola'], a: 1, s: 'Littérature africaine', e: 'Senghor, Césaire et Damas ont fondé la Négritude.' },
      { q: 'Qui a écrit « Les Soleils des indépendances » ?', c: ['Ahmadou Kourouma', 'Bernard Dadié', 'Camara Laye', 'Mongo Beti'], a: 0, s: 'Littérature africaine', e: 'Roman de l’Ivoirien Ahmadou Kourouma (1968).' },
      { q: 'Un argument doit être appuyé par :', c: ['une question', 'un exemple', 'une figure de style', 'une hypothèse'], a: 1, s: 'Argumentation', e: 'L’exemple illustre et prouve l’argument.' },
      { q: 'Le réalisme cherche surtout à :', c: ['exprimer les sentiments du poète', 'représenter la réalité telle qu’elle est', 'imaginer des mondes merveilleux', 'imiter les auteurs antiques'], a: 1, s: 'Mouvements littéraires', e: 'Le réalisme peint la société et le réel avec précision.' },
      { q: '« Climbié » est une œuvre de :', c: ['Bernard Dadié', 'Aminata Sow Fall', 'Cheikh Hamidou Kane', 'Ferdinand Oyono'], a: 0, s: 'Littérature africaine', e: '« Climbié » (1956) est un roman de l’Ivoirien Bernard Dadié.' },
      { q: 'Le résumé de texte doit :', c: ['donner l’avis du candidat', 'reformuler les idées essentielles en respectant leur ordre', 'citer de longs passages', 'ajouter des exemples personnels'], a: 1, s: 'Méthode', e: 'On reformule fidèlement, sans avis personnel, dans l’ordre du texte.' },
      { q: 'Dans « Il pleure dans mon cœur / Comme il pleut sur la ville », on trouve :', c: ['une comparaison', 'une métonymie', 'une litote', 'une prétérition'], a: 0, s: 'Figures de style', e: 'L’outil « comme » marque une comparaison.' },
      { q: 'Le registre pathétique cherche à :', c: ['faire rire', 'émouvoir le lecteur', 'critiquer avec ironie', 'raconter des exploits'], a: 1, s: 'Registres littéraires', e: 'Le pathétique vise à susciter la pitié, l’émotion.' },
      { q: 'Une antithèse oppose :', c: ['deux sons', 'deux idées ou deux mots de sens contraire', 'deux personnages', 'deux temps verbaux'], a: 1, s: 'Figures de style', e: 'L’antithèse rapproche des termes opposés pour les faire ressortir.' }
    ]
  }
};
