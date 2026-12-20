'use strict';
// Strings with two entries are always [English, Telugu].
const GAMES = [
  {
    id:'student', title:['Naughty Student','అల్లరి స్టూడెంట్'], genre:['Arcade','ఆర్కేడ్'], color:'#bd91ff', icon:'zap',
    intro:['Pull off classroom pranks without getting caught!','సార్‌కి దొరక్కుండా క్లాసులో అల్లరి చేసేయ్!'],
    steps:[
      ['Hold the prank button or Space while sir faces the board.','సార్ బోర్డు వైపు ఉన్నప్పుడు అల్లరి బటన్ లేదా స్పేస్ కీ నొక్కి పట్టుకో.'],
      ['Release on yellow. If he catches you on red, you lose a heart.','పసుపు రంగు రాగానే వదిలేయ్. ఎరుపులో దొరికితే ఒక ఛాన్స్ పోతుంది.'],
      ['Finish three pranks before the bell. Each is worth 100 points, plus a time bonus.','బెల్ కొట్టేలోపు మూడు పనులూ పూర్తి చెయ్. ఒక్కో పనికి 100 పాయింట్లు. మిగిలిన టైమ్‌కి బోనస్!']
    ]
  },
  {
    id:'wrong', title:['Wrong Answer Only','తప్పే చెప్పు'], genre:['Comedy','కామెడీ'], color:'#ff946d', icon:'laugh',
    intro:['One sensible answer. Three ways to be gloriously wrong.','ఒక్కటే సరైన జవాబు. దాన్ని వదిలేసి మిగతావాటిలో ఏదైనా చెప్పు!'],
    steps:[
      ['Read the question and pick any silly, incorrect answer.','ప్రశ్న చదివి సరదాగా ఓ తప్పుడు జవాబు ఎంచుకో.'],
      ['Every wrong answer earns 50 points. A sensible answer scores zero.','తప్పు చెబితే 50 పాయింట్లు. నిజం చెబితే సున్నా!'],
      ['Play five questions. Take all the time you need.','మొత్తం ఐదు ప్రశ్నలు. ఆలోచించుకో, టైమ్ లిమిట్ లేదు.']
    ]
  },
  {
    id:'quiz', title:['Telugu Funny Quiz','తెలుగు సరదా క్విజ్'], genre:['Trivia','క్విజ్'], color:'#48ddcc', icon:'brain',
    intro:['Beat the clock with Telugu riddles and campus jokes.','సరదా పొడుపు కథలకు టైమ్ అయిపోయేలోపు జవాబు చెప్పు!'],
    steps:[
      ['Pick the best answer to each of five riddles.','ఐదు పొడుపు కథలకు సరైన జవాబులు ఎంచుకో.'],
      ['You have 15 seconds for each question.','ఒక్కో ప్రశ్నకు 15 సెకన్ల టైమ్.'],
      ['Earn 50 points per correct answer and one more for each second left.','సరైన జవాబుకు 50 పాయింట్లు. మిగిలిన ప్రతి సెకనుకీ ఇంకో పాయింట్.']
    ]
  },
  {
    id:'truth', title:['Truth or Dare','నిజమా సాహసమా'], genre:['Party','పార్టీ'], color:'#fc8acf', icon:'users',
    intro:['Pass the phone. Spill a secret or steal the show!','ఫోన్ పక్కవాళ్లకు ఇవ్వు. నిజం చెప్పు లేదా సాహసం చెయ్!'],
    steps:[
      ['Add 2–6 players and pass the device after every turn.','ఇద్దరు నుంచి ఆరుగురు ఆడొచ్చు. వంతు అయిపోగానే ఫోన్ పక్కవాళ్లకు ఇవ్వండి.'],
      ['Pick Truth or Dare. Finish for 50 points or pass for free.','నిజం లేదా సాహసం ఎంచుకో. పూర్తి చేస్తే 50 పాయింట్లు. ఇష్టం లేకపోతే వదిలేయొచ్చు.'],
      ['Everyone plays twice. Compare individual scores and save your team total.','ఒక్కొక్కరికి రెండు ఛాన్సులు. చివర్లో ఎవరు గెలిచారో చూడు. టీమ్ స్కోరు సేవ్ అవుతుంది.']
    ]
  },
  {
    id:'spin', title:['Lucky Spin','లక్కీ స్పిన్'], genre:['Chance','అదృష్టం'], color:'#80aaff', icon:'dices',
    intro:['Spin the wheel, take a challenge and win points.','చక్రం తిప్పు. సరదా ఛాలెంజ్ పూర్తి చేసి పాయింట్లు గెలుచుకో!'],
    steps:[
      ['Spin three times. The pointer picks a challenge and its reward.','మూడు సార్లు చక్రం తిప్పు. బాణం ఆగిన చోట ఛాలెంజ్, పాయింట్లు తెలుస్తాయి.'],
      ['Do the challenge and tap Claim, or skip it for zero.','ఛాలెంజ్ పూర్తి చేసి పాయింట్లు తీసుకో లేదా దాన్ని వదిలేయ్.'],
      ['Your collected points are saved at the end.','చివర్లో నీ మొత్తం పాయింట్లు సేవ్ అవుతాయి.']
    ]
  }
];
const CONTACT = 'arunkumarreddyseelam@gmail.com';
const PRANKS = [
  [['Fold a paper plane','కాగితం విమానం చెయ్'],['Runway clear, boss!','రన్‌వే క్లియర్ రా మామా!']],
  [['Pass a secret note','చీటీ పక్క బెంచ్‌కి పంపు'],['Canteen at four?','నాలుగింటికి క్యాంటీన్‌లో కలుద్దామా?']],
  [['Launch the plane','విమానం ఎగరేయ్'],['Next stop, last bench!','నెక్స్ట్ స్టాప్ లాస్ట్ బెంచ్!']]
];
const BADGES = [
  ['gamepad-2',['First Bell','మొదటి బెల్'],['Finish a game','ఒక ఆట పూర్తి చెయ్'],s=>s.rounds>0],
  ['graduation-cap',['Backbench Boss','లాస్ట్ బెంచ్ బాస్'],['Clear all three pranks','మూడు అల్లరి పనులూ పూర్తి చెయ్'],s=>s.best.student>=300],
  ['laugh',['Perfectly Wrong','అన్నీ తప్పులే'],['Score 250 in Wrong Answer Only','తప్పే చెప్పులో 250 పాయింట్లు తెచ్చుకో'],s=>s.best.wrong>=250],
  ['brain',['Quiz Star','క్విజ్ స్టార్'],['Get 5 quiz answers right in one game','ఒకే ఆటలో ఐదింటికీ సరైన జవాబు చెప్పు'],s=>s.best.quiz>=250&&s.perfect],
  ['users',['Party Starter','సరదాల సారథి'],['Play both party games','రెండు పార్టీ ఆటలూ ఆడు'],s=>s.best.truth!=null&&s.best.spin!=null],
  ['trophy',['All-rounder','ఆల్‌రౌండర్'],['Play every game','అన్ని ఆటలూ ఆడు'],s=>Object.keys(s.best).length===5]
];
