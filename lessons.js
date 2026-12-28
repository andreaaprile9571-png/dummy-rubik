// Testi delle lezioni. Ogni caso parte dalla posizione che la sua formula risolve.
{
const { ALG, SEXY } = E, x = (a, n) => Array(n).fill(a).join(' ');
window.LESSONS = [
{ t: 'Conosci il cubo', goal: 'Capire quali pezzi si muovono e quali no.',
  text: ['Non si risolve un adesivo alla volta, ma un <b>pezzo</b> alla volta. I pezzi sono di tre tipi: toccali qui sotto e guardali sul cubo.'],
  parts: [
    ['Centri', 'Sono 6, con un solo colore. Non cambiano mai posto fra loro, quindi dicono di che colore sarà la faccia. Giallo e bianco sono sempre opposti, come verde e blu, arancione e rosso.', 1],
    ['Spigoli', 'Sono 12, con due colori. Uno spigolo è a posto solo quando tutti e due i colori combaciano con i centri vicini.', 2],
    ['Angoli', 'Sono 8, con tre colori. Un angolo resta sempre un angolo: non può diventare uno spigolo.', 3]],
  tip: 'Per tutta l\'app tieni il cubo così: centro <b>giallo sopra</b>, centro <b>bianco sotto</b>. Non dovrai mai capovolgerlo.',
  err: 'Se il tuo cubo ha colori disposti in modo diverso, le formule valgono lo stesso, ma il risolutore no: usa lo schema classico.' },
{ t: 'Le mosse', goal: 'Leggere una formula senza pensarci.', moves: true,
  text: ['Ogni lettera è una faccia da girare di un quarto di giro in <b>senso orario</b>, come se la guardassi di fronte. L\'apostrofo vuol dire al contrario, il 2 vuol dire mezzo giro.', 'Tocca una mossa e guarda che cosa fa.'],
  tip: 'Le lettere vengono dall\'inglese: R destra, L sinistra, U sopra, D sotto, F davanti, B dietro. La y minuscola vuol dire girare tutto il cubo.',
  err: 'Per le facce dietro e sotto "orario" sembra al contrario. Segui la freccia rosa e non sbagli.' },
{ t: 'La margherita', k: 0, goal: 'Quattro petali bianchi intorno al centro giallo.',
  text: ['Cerca i quattro spigoli con il bianco e portali in alto. Non importa quale colore hanno sul fianco: per ora contano solo i petali bianchi.'],
  cases: [
    ['A metà', 'Il bianco è nel piano di mezzo: basta girare la faccia che lo contiene e sale.', [['', 'R']]],
    ['Bianco sotto', 'Il bianco guarda in basso: mezzo giro e arriva in cima.', [['', 'F2']]],
    ['In basso, di fianco', 'Prima portalo a metà, poi libera il posto e fallo salire.', [['Portalo a metà.', 'F'], ['Metti un posto vuoto a sinistra e fallo salire.', "U L'"]]],
    ['In alto, di fianco', 'È in cima ma guarda davanti: fallo scendere a metà e poi risalire dal lato giusto.', [['Fallo scendere a metà.', 'F'], ['Libera il posto a destra e fallo salire.', "U' R"]]]],
  tip: 'Prima di far salire un petalo, gira il piano di sopra in modo che lì non ci sia già un altro petalo.',
  err: 'Se un petalo scende mentre ne fai salire un altro, il posto non era libero. Riportalo su e riprova.' },
{ t: 'La croce bianca', k: 1, goal: 'I quattro petali scendono e formano la croce sotto.', below: true,
  text: ['Guarda il colore sul fianco di ogni petalo. Gira il piano di sopra finché combacia con il centro della stessa faccia, poi gira quella faccia due volte.'],
  cases: [
    ['Già allineato', 'Il fianco del petalo combacia con il centro davanti.', [['Due giri davanti e il bianco scende.', 'F2']]],
    ['Da allineare', 'Il petalo è sopra la faccia sbagliata.', [['Gira sopra finché i colori combaciano.', "U'"], ['Ora fallo scendere.', 'F2']]]],
  tip: 'Fai un petalo per volta e poi gira tutto il cubo per passare al successivo.',
  err: 'Una croce bianca con i fianchi sbagliati non vale: ogni braccio deve combaciare anche con il centro laterale.' },
{ t: 'Gli angoli bianchi', k: 2, goal: 'Tutto il primo strato completo.', below: true,
  text: ['Cerca in alto un angolo con il bianco. Portalo davanti a destra, sopra il posto fra i centri dei suoi altri due colori. Poi ripeti la <b>mossa magica</b> finché entra dritto.'],
  f: ['La mossa magica', SEXY, 'Per infilare gli angoli bianchi. Ripeti finché serve.'],
  cases: [
    ['Bianco a destra', 'Basta una volta.', [['', SEXY]]],
    ['Bianco sopra', 'Servono tre volte.', [['', x(SEXY, 3)]]],
    ['Bianco davanti', 'Servono cinque volte.', [['', x(SEXY, 5)]]],
    ['Già lì, ma storto', 'È nel posto giusto con il bianco di lato: continua con la mossa magica.', [['', x(SEXY, 2)]]]],
  tip: 'Recitala con le mani: destra su, sopra a sinistra, destra giù, sopra a destra.',
  err: 'Non fermarti a metà della mossa magica, anche se l\'angolo sembra già a posto: finisci sempre tutte e quattro le mosse.' },
{ t: 'Il secondo strato', k: 3, goal: 'Due strati su tre finiti.',
  text: ['Cerca in alto uno spigolo <b>senza giallo</b>. Gira sopra finché il suo colore davanti combacia con il centro. Il colore che ha in cima ti dice se deve scendere a destra o a sinistra.'],
  f: ['Spigolo verso destra', ALG.destra, 'Per inserire uno spigolo del secondo strato a destra.'], f2: ['Spigolo verso sinistra', ALG.sinistra, 'Per inserire uno spigolo del secondo strato a sinistra.'],
  cases: [
    ['Va a destra', 'Il colore in cima è quello del centro a destra.', [['Allontanalo e apri il posto.', "U R U' R'"], ['Chiudi con la faccia davanti.', "U' F' U F"]]],
    ['Va a sinistra', 'È la stessa formula allo specchio.', [['Allontanalo e apri il posto.', "U' L' U L"], ['Chiudi con la faccia davanti.', "U F U' F'"]]]],
  tip: 'La prima mossa allontana sempre lo spigolo dal suo posto: se va a destra, gira prima a sinistra.',
  err: 'In alto ci sono solo spigoli con il giallo? Quello che cerchi è incastrato nel secondo strato: fai la formula una volta lì e uscirà.' },
{ t: 'La croce gialla', k: 4, goal: 'Una croce gialla in cima.',
  text: ['Guarda solo gli spigoli gialli in cima e ignora gli angoli. Vedrai un punto, una L, una linea o già la croce. La formula è sempre la stessa.'],
  f: ['Croce gialla', ALG.croce, 'Per passare da punto a L, da L a linea, da linea a croce.'],
  cases: [
    ['Linea', 'Tienila orizzontale, da sinistra a destra.', [['', ALG.croce]]],
    ['L', 'Tienila in alto a sinistra, come le nove in punto.', [['La L diventa una linea.', ALG.croce], ['La linea diventa una croce.', ALG.croce]]],
    ['Punto', 'Solo il centro è giallo: servono tre giri di formula.', [['Il punto diventa una L.', ALG.croce], ['Metti la L in alto a sinistra.', 'U2'], ['La L diventa una linea.', ALG.croce], ['La linea diventa una croce.', ALG.croce]]]],
  tip: 'È la mossa magica con una mossa davanti prima (F) e una dopo (F\').',
  err: 'Se vedi un solo spigolo giallo, o tre, il cubo è stato rimontato male: con le sole mosse non succede mai.' },
{ t: 'I lati della croce', k: 5, goal: 'I fianchi della croce gialla combaciano con i centri.',
  text: ['Gira il piano di sopra e conta quanti fianchi combaciano. Trova sempre la posizione in cui sono almeno due. Se sono quattro hai già finito.'],
  f: ['Lati della croce', ALG.lati, 'Per scambiare lo spigolo davanti con quello a sinistra.'],
  cases: [
    ['Due vicini', 'Tieni quelli giusti dietro e a destra.', [['Si scambiano gli altri due.', ALG.lati]]],
    ['Due opposti', 'Tienili davanti e dietro, fai la formula e ne avrai due vicini.', [['Prima volta.', ALG.lati], ['Metti i due lati giusti dietro e a destra.', "y' U'"], ['Seconda volta: tutti a posto.', ALG.lati]]]],
  tip: 'La destra va su, giù, su, giù. Sopra gira sempre dalla stessa parte: una volta, una volta, due volte.',
  err: 'Non dimenticare l\'ultima U: serve a riallineare tutto.' },
{ t: 'Gli angoli al posto giusto', k: 6, goal: 'Ogni angolo nel suo posto, anche se storto.',
  text: ['Un angolo è al posto giusto se i suoi tre colori sono quelli dei tre centri vicini, anche se è girato male. Trovane uno e tienilo davanti a destra.'],
  f: ['Angoli al posto giusto', ALG.angoli, 'Per far ruotare di posto gli altri tre angoli.'],
  cases: [
    ['Uno è giusto', 'Tienilo davanti a destra: lui resta fermo, gli altri tre girano.', [['', ALG.angoli]]],
    ['Nessuno è giusto', 'Fai la formula da dove vuoi, poi cerca quello giusto.', [['Prima volta.', ALG.angoli], ['Porta l\'angolo giusto davanti a destra.', 'y'], ['Seconda volta.', ALG.angoli]]]],
  tip: 'Destra e sinistra si alternano, e in mezzo c\'è sempre una mossa sopra. A volte la formula va ripetuta due volte.',
  err: 'Non controllare se l\'angolo è dritto: qui conta solo che i tre colori siano quelli giusti.' },
{ t: 'Gli ultimi angoli', k: 7, goal: 'Cubo risolto.',
  text: ['Porta un angolo storto davanti a destra. Ripeti la formula finché il giallo guarda in alto. Poi gira <b>solo il piano di sopra</b> per portare lì il prossimo angolo storto.'],
  f: ['Raddrizza gli angoli', ALG.gira, 'Per girare un angolo su sé stesso. Ripeti 2 o 4 volte.'],
  cases: [
    ['Due angoli storti', 'Il primo richiede due ripetizioni, il secondo quattro.', [['Primo angolo: due volte.', x(ALG.gira, 2)], ['Gira solo sopra: arriva il secondo.', 'U'], ['Secondo angolo: quattro volte.', x(ALG.gira, 4)], ['Ultimo giro sopra.', "U'"]]]],
  tip: 'A metà strada il resto del cubo sembrerà distrutto. È normale: si ricompone da solo con l\'ultimo angolo.',
  err: 'Qui sbagliano quasi tutti: non girare l\'intero cubo fra un angolo e l\'altro, e finisci sempre la formula con la D.' }
];
}
