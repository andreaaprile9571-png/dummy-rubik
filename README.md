# Dummy Rubik

App web in italiano che insegna a risolvere il cubo di Rubik 3x3 con il metodo a strati per principianti.

- **Impara**: dieci lezioni con un cubo 3D animato.
- **Risolvi**: copi i colori del tuo cubo e segui la soluzione una mossa alla volta.
- **Allenati**: provi una singola tappa o il cubo intero, con suggerimenti.
- **Formule**: le sette sequenze da ricordare.

## Avvio

Apri `index.html` nel browser. Non serve installare nulla.

## Test

Con Node.js 22: `node --test`

## File

| File | Contenuto |
| --- | --- |
| `index.html` | Pagina e stile |
| `engine.js` | Modello del cubo, controlli e risolutore |
| `lessons.js` | Testi delle lezioni |
| `app.js` | Cubo 3D e interfaccia |
| `icons/`, `manifest.webmanifest` | Logo e icona dell'app |
| `test/engine.test.js` | Test del risolutore |

Il cubo si tiene sempre con il centro giallo sopra e il verde davanti all'inizio. I progressi restano nel browser.
