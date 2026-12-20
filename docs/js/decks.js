'use strict';
// Each language has a question followed by four parallel choices.
// The first choice is the literal answer. Shuffle choice indices once per card.
const DECKS = {
  wrong: [
    [['What do you carry into an exam hall?','A hall ticket','A family pack of biryani','A lucky coconut','My entire fan club'],
     ['పరీక్ష హాలుకి ఏం తీసుకెళ్తావ్?','హాల్ టికెట్','ఫ్యామిలీ ప్యాక్ బిర్యానీ','లక్కీ కొబ్బరికాయ','నా ఫ్యాన్స్ అందరినీ']],
    [['What does the college bell do?','Signals the end of class','Orders two teas','Wakes up the principal','Starts a flash mob'],
     ['కాలేజీ బెల్ ఏం చేస్తుంది?','క్లాస్ అయిందని చెబుతుంది','రెండు టీలు ఆర్డర్ చేస్తుంది','ప్రిన్సిపాల్‌ని లేపుతుంది','ఫ్లాష్ మాబ్ మొదలెడుతుంది']],
    [['Why do we have a library?','To read and borrow books','For silent DJ nights','To hatch new toppers','To charge our dreams'],
     ['లైబ్రరీ ఎందుకు ఉంటుంది?','పుస్తకాలు చదవడానికి, తీసుకెళ్లడానికి','సైలెంట్ డీజే నైట్స్‌కి','టాపర్లను పొదగడానికి','కలల్ని ఛార్జ్ చేయడానికి']],
    [['What is a semester?','Part of an academic year','A six-month suspense thriller','A type of dosa','A distant cousin of a monster'],
     ['సెమిస్టర్ అంటే ఏంటి?','విద్యా సంవత్సరంలో ఒక భాగం','ఆరు నెలల సస్పెన్స్ థ్రిల్లర్','దోశలో ఒక రకం','మాన్స్టర్‌కి దూరపు చుట్టం']],
    [['How many minutes are in an hour?','60','Two if it’s lunch','800 in a lecture','Ask the class rep'],
     ['గంటలో ఎన్ని నిమిషాలు?','60','లంచ్ బ్రేక్ అయితే రెండు','లెక్చర్ అయితే 800','సీఆర్‌ని అడగాలి']],
    [['What is the full form of ID?','Identification','Instant Dosa','Internal Disaster','I’m Dreaming'],
     ['ఐడీ అంటే ఏంటి?','ఐడెంటిఫికేషన్','ఇన్‌స్టంట్ దోశ','ఇంటర్నల్ డిజాస్టర్','ఇంకా డ్రీమింగ్']],
    [['What do you use to write on a blackboard?','Chalk','A frozen idli','An attendance shortage','Coconut chutney'],
     ['బ్లాక్‌బోర్డు మీద దేనితో రాస్తారు?','చాక్‌పీస్‌తో','గడ్డకట్టిన ఇడ్లీతో','తక్కువ అటెండెన్స్‌తో','కొబ్బరి చట్నీతో']],
    [['What does Wi-Fi connect you to?','A wireless network','The canteen uncle’s thoughts','My future salary','Yesterday’s homework'],
     ['వైఫై దేనికి కనెక్ట్ చేస్తుంది?','వైర్‌లెస్ నెట్‌వర్క్‌కి','క్యాంటీన్ అంకుల్ ఆలోచనలకి','నా ఫ్యూచర్ జీతానికి','నిన్నటి హోంవర్క్‌కి']],
    [['What is an assignment?','A task set by a teacher','A group selfie in PDF form','A midnight horror story','A handwriting marathon'],
     ['అసైన్‌మెంట్ అంటే ఏంటి?','సార్ ఇచ్చిన పని','పిడీఎఫ్‌లో గ్రూప్ సెల్ఫీ','అర్ధరాత్రి హారర్ స్టోరీ','చేతిరాత మారథాన్']],
    [['Where does a college bus stop?','At the bus stop','Inside my alarm clock','At the moon’s tea stall','On the attendance sheet'],
     ['కాలేజీ బస్సు ఎక్కడ ఆగుతుంది?','బస్టాప్‌లో','నా అలారం గడియారంలో','చందమామ టీ కొట్టు దగ్గర','అటెండెన్స్ షీట్ మీద']],
    [['What is a lab coat for?','Protection during practicals','A slow-motion hero entry','Hiding six samosas','Winter in the AC lab'],
     ['ల్యాబ్ కోటు ఎందుకు?','ప్రాక్టికల్స్‌లో రక్షణకి','స్లో మోషన్‌లో హీరో ఎంట్రీకి','ఆరు సమోసాలు దాచడానికి','ఏసీ ల్యాబ్‌లో చలికి']],
    [['What do you call someone who teaches maths?','A maths teacher','The Minister of X','A calculator whisperer','The lost-angle detective'],
     ['లెక్కలు చెప్పే వాళ్లని ఏమంటారు?','లెక్కల మాస్టారు','ఎక్స్ శాఖ మంత్రి','కాలిక్యులేటర్ మాంత్రికుడు','కోణాల డిటెక్టివ్']]
  ],
  quiz: [
    [['Which hand can tell the time but can’t clap?','A clock hand','A helping hand','A class rep’s hand','A high five'],
     ['ఏ ముల్లు టైమ్ చెబుతుంది కానీ గుచ్చుకోదు?','గడియారం ముల్లు','గులాబీ ముల్లు','చేప ముల్లు','బాబు పెన్సిల్ మొన']],
    [['What has teeth but can’t bite a single mirchi bajji?','A comb','A hostel dog','The class topper','A hungry junior'],
     ['పళ్లున్నా ఒక్క మిర్చి బజ్జీ కూడా కొరకలేదు. ఏంటి?','దువ్వెన','హాస్టల్ కుక్క','క్లాస్ టాపర్','ఆకలితో ఉన్న జూనియర్']],
    [['What gets wetter the more it dries you?','A towel','A fan','A hair dryer','The afternoon sun'],
     ['నిన్ను తుడిచే కొద్దీ తడిసిపోతుంది. ఏంటి?','తువ్వాలు','ఫ్యాన్','హెయిర్ డ్రయ్యర్','మధ్యాహ్నం ఎండ']],
    [['Sir asks for the opposite of “రా” (come). What do you say?','పో · Go','చాయ్ · Tea','రేపు · Tomorrow','అబ్బా · Oh no'],
     ['“రా”కి వ్యతిరేక పదం చెప్పమన్నారు సార్. ఏం చెబుతావ్?','పో','చాయ్','రేపు','అబ్బా']],
    [['What belongs to you, but the attendance sir uses it more often?','Your name','Your lunch box','Your scooter','Your earphones'],
     ['నీదే కానీ అటెండెన్స్ తీసే సారే ఎక్కువగా వాడతారు. ఏంటి?','నీ పేరు','నీ లంచ్ బాక్స్','నీ స్కూటర్','నీ ఇయర్‌ఫోన్స్']],
    [['A room has four corners. A cat sits in each and sees three cats. How many cats?','Four','Twelve','Sixteen','One very busy cat'],
     ['గదికి నాలుగు మూలలు. ఒక్కో మూలలో పిల్లి. ప్రతిదానికీ మూడు పిల్లులు కనిపించాయి. మొత్తం ఎన్ని?','నాలుగు','పన్నెండు','పదహారు','ఒక్కటే, మహా బిజీ పిల్లి']],
    [['Which thing can travel around the world stuck in a corner of an envelope?','A stamp','A hostel bed','The principal’s chair','A college gate'],
     ['కవరు మూలన కూర్చుని ప్రపంచం చుట్టేస్తుంది. ఏంటి?','తపాలా బిళ్ల','హాస్టల్ మంచం','ప్రిన్సిపాల్ కుర్చీ','కాలేజీ గేటు']],
    [['In Telugu, what does “బుర్ర తినకు” really mean?','Stop annoying me','Skip breakfast','Study all night','Order a full plate'],
     ['ఫ్రెండ్ “బుర్ర తినకు” అన్నాడంటే అర్థం ఏంటి?','విసిగించకు','టిఫిన్ మానేయ్','రాత్రంతా చదువు','ఫుల్ ప్లేట్ ఆర్డర్ చెయ్']],
    [['Two fathers and two sons share three dosas, one each. How?','Grandpa, dad and son','One dosa vanished','Four people, four plates','Canteen magic'],
     ['ఇద్దరు తండ్రులు, ఇద్దరు కొడుకులు తలా ఒకటి చొప్పున మూడు దోశలు తిన్నారు. ఎలా?','తాత, నాన్న, కొడుకు','ఒక దోశ మాయమైంది','నలుగురు, నాలుగు ప్లేట్లు','క్యాంటీన్ మాయ']],
    [['If you pass the runner in second place at sports day, where are you?','Second','First','Third','At the juice stall'],
     ['స్పోర్ట్స్ డేలో రెండో స్థానంలో ఉన్నవాడిని దాటావు. ఇప్పుడు నీ స్థానం?','రెండు','ఒకటి','మూడు','జ్యూస్ బండి దగ్గర']],
    [['Which Telugu word means both yesterday’s next day and tomorrow’s previous day?','ఈ రోజు','నిన్న','రేపు','ఎల్లుండి'],
     ['నిన్నటికి రేపు, రేపటికి నిన్న. ఏ రోజు?','ఈ రోజు','నిన్న','రేపు','ఎల్లుండి']],
    [['Which has a neck but no head, and wears a cap to class?','A water bottle','A pencil','A lecturer','A cricket bat'],
     ['మెడ ఉంది, తల లేదు. టోపీ పెట్టుకుని క్లాస్‌కి వస్తుంది. ఏంటి?','వాటర్ బాటిల్','పెన్సిల్','లెక్చరర్','క్రికెట్ బ్యాట్']]
  ]
};
const PROMPTS={
  truth:[
    ['What’s your most creative excuse for being late?','లేట్‌గా వచ్చి చెప్పిన వింత సాకు ఏంటి?'],
    ['What was the last thing you searched for during class?','క్లాసులో చివరిసారి ఫోన్‌లో ఏం వెతికావ్?'],
    ['Which movie title suits your last exam?','నీ లాస్ట్ ఎగ్జామ్‌కి ఏ సినిమా టైటిల్ సరిపోతుంది?'],
    ['Have you ever waved back at someone waving to the person behind you?','నీ వెనకున్న వాళ్లకి హాయ్ చెబితే నీకే అనుకుని హాయ్ చెప్పావా?'],
    ['What’s the worst cooking experiment you’ve tried?','నువ్వు చేసిన వంటల్లో అన్నిటికంటే ఘోరమైన ప్రయోగం ఏంటి?'],
    ['What’s the funniest thing you misheard in a lecture?','క్లాసులో తప్పుగా విని నవ్వుకున్న మాట ఏంటి?'],
    ['Which song would expose your secret music taste?','నీకు ఇష్టమని చెబితే ఫ్రెండ్స్ నవ్వే పాట ఏది?'],
    ['If your bag could complain, what would it say?','నీ బ్యాగ్‌కి నోరుంటే నీ మీద ఏం కంప్లైంట్ చేస్తుంది?'],
    ['What nickname did your family give you?','ఇంట్లో నిన్ను ముద్దుగా ఏమని పిలుస్తారు?'],
    ['Which class makes you wish you had a fast-forward button?','ఏ క్లాసుకి ఫాస్ట్ ఫార్వర్డ్ బటన్ ఉంటే బాగుంటుంది?'],
    ['What food could convince you to attend an 8 AM class?','ఉదయం ఎనిమిది గంటల క్లాస్‌కి ఏ టిఫిన్ పెడితే వస్తావ్?'],
    ['When did you last pretend to understand a joke?','జోక్ అర్థం కాకపోయినా చివరిసారి ఎప్పుడు నవ్వావ్?']
  ],
  dare:[
    ['Sell an invisible samosa like a TV host for 15 seconds.','కనిపించని సమోసాని టీవీ యాంకర్‌లా 15 సెకన్లు అమ్మి చూపించు.'],
    ['Give a dramatic movie intro to your water bottle.','నీ వాటర్ బాటిల్‌కి మాస్ హీరోలా ఇంట్రో ఇవ్వు.'],
    ['Read the attendance like a cricket commentator.','క్రికెట్ కామెంటరీలా అటెండెన్స్ పిలువు.'],
    ['Sing your timetable to a tune you make up.','నీ టైమ్‌టేబుల్‌కి సొంత ట్యూన్ కట్టి పాడు.'],
    ['Act like a phone on 1% battery.','ఒక్క శాతం ఛార్జ్ ఉన్న ఫోన్‌లా నటించు.'],
    ['Convince everyone that Sunday needs a holiday too.','ఆదివారానికి కూడా సెలవు ఎందుకు కావాలో అందరినీ ఒప్పించు.'],
    ['Deliver a weather report for the last bench.','లాస్ట్ బెంచ్ వాతావరణ వార్తలు చదువు.'],
    ['Say “పచ్చి మిర్చి బజ్జీ” five times fast.','“పచ్చి మిర్చి బజ్జీ” ఐదుసార్లు వేగంగా చెప్పు.'],
    ['Thank your alarm clock in an award speech.','అవార్డు అందుకుంటూ నీ అలారానికి థ్యాంక్స్ చెప్పు.'],
    ['Mime a slow-motion walk into a surprise test.','సడన్ టెస్ట్ ఉన్న క్లాసులోకి స్లో మోషన్‌లో వచ్చినట్టు నటించు.'],
    ['Announce a bus route from your desk to the canteen.','నీ బెంచ్ నుంచి క్యాంటీన్‌కి బస్ రూట్ అనౌన్స్ చెయ్.'],
    ['Rap about your favourite chutney for ten seconds.','నీకు ఇష్టమైన చట్నీ గురించి పది సెకన్లు ర్యాప్ చెయ్.']
  ]
};
const SPINS=[
  [25,'#8a4be1',['Give your pen a superhero name.','నీ పెన్నుకి సూపర్ హీరో పేరు పెట్టు.']],
  [50,'#e33466',['Imitate a sleepy rooster at 8 AM.','ఉదయం ఎనిమిదైనా నిద్ర మత్తులో ఉన్న కోడిలా అరువు.']],
  [75,'#ec661d',['Pitch a new college fest in exactly five words.','సరిగ్గా ఐదు మాటల్లో కొత్త కాలేజీ ఫెస్ట్ గురించి చెప్పు.']],
  [25,'#087b92',['Give a villain laugh for three seconds.','మూడు సెకన్లు విలన్‌లా నవ్వు.']],
  [100,'#4053c7',['Invent a two-line Telugu song about exams.','పరీక్షల మీద రెండు లైన్ల తెలుగు పాట కట్టి పాడు.']],
  [50,'#bc3283',['Pretend to order tea in zero gravity.','అంతరిక్షంలో తేలుతూ టీ ఆర్డర్ చేసినట్టు నటించు.']],
  [75,'#087659',['Describe biryani without saying rice, spice or chicken.','బియ్యం, మసాలా, చికెన్ అనకుండా బిర్యానీ గురించి చెప్పు.']],
  [50,'#be4418',['Say your name backwards like a movie trailer.','సినిమా ట్రైలర్‌లా నీ పేరు వెనక నుంచి చెప్పు.']]
];
