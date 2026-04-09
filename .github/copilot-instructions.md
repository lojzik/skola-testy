# Instrukce pro Copilot

## Přehled projektu

Offline vzdělávací kvízová aplikace HTML+JavaScript pro chemii na úrovni 8. třídy. Žádné buildovací nástroje, žádný framework, žádné závislosti — čistý vanilla JS + CSS spouštěný přímo ze souborového systému. Udržují se dvě vzájemně synchronní vstupní body:

- `index.html` — vícefilová varianta (odkazuje na externí CSS/JS soubory)
- `index-single.html` — plně soběstačná jednofová varianta (vše inline)

**Po každé změně libovolného zdrojového souboru je nutné znovu vygenerovat `index-single.html`** tímto PowerShell příkazem z kořene projektu:

```powershell
$css = Get-Content css/style.css -Raw
$js  = (Get-Content js/modules.js, js/engine.js, js/modules/chemistry.js, js/app.js -Raw) -join "`n"
$html = Get-Content index.html -Raw
$html = $html -replace '<link rel="stylesheet" href="css/style\.css" />', "<style>`n$css`n</style>"
$html = $html -replace '(?s)<script src="js/modules\.js">.*?</script>\s*<script src="js/engine\.js">.*?</script>\s*<script src="js/modules/chemistry\.js">.*?</script>\s*<script src="js/app\.js">.*?</script>', "<script>`n$js`n</script>"
Set-Content index-single.html $html -Encoding UTF8
```

## Architektura

### Pořadí načítání skriptů (kritické)

```
js/modules.js  →  js/engine.js  →  js/modules/chemistry.js  →  js/app.js
```

Každý soubor zpřístupňuje globální IIFE: `AppModules`, `QuizEngine`, `App`. Chemistry volá `AppModules.register()` při načtení, proto musí být `modules.js` první.

### Přidání nového modulu

1. Vytvořit `js/modules/<predmet>.js`
2. Uvnitř zavolat `AppModules.register({ id, name, submodules: [{ id, name, generators: [fn, ...] }] })`
3. Každá generátorová funkce vrací objekt úkolu:
   ```js
   {
     question : string,   // text zadání v češtině
     unit     : string,   // jednotka očekávané odpovědi, např. "mol/L"
     answer   : number,   // správná číselná hodnota
     formula  : string,   // zobrazí se po kliknutí na "Napověz vzorec"
     steps    : string[]  // postup řešení (zobrazen při špatné odpovědi)
   }
   ```
4. Přidat `<script src="js/modules/<predmet>.js"></script>` do `index.html` **před** `app.js`
5. Znovu vygenerovat `index-single.html`

App ani QuizEngine **nevyžadují žádné změny** při přidávání nových modulů — vše zjišťují přes `AppModules.getAll()`.

### Chování QuizEngine

- 10 úkolů na sezení (`TASK_COUNT`), generátory se střídají round-robin
- 120 s odpočet na každý úkol (`TIMER_SECONDS`)
- Tolerance odpovědi: ±1 % relativně, s absolutní zálohou ±0,005 pro hodnoty blízké nule
- Skóre se počítá pouze za **správnou odpověď na první pokus** — příznak `taskAttempted` brání opakovanému získání bodu
- `handleTimeUp()` volá `QuizEngine.submitAnswer(NaN)` pro uzamčení úkolu ještě před případným opakovaným pokusem

### Nápověda vzorce

Každý úkol skrývá vzorec, dokud uživatel neklikne na **"💡 Napověz vzorec"**. V `renderTask()` dostane `#formula-hint` třídu `.hidden` a `#formula-toggle` se zobrazí. `revealFormula()` je prohodí.

## Generování čistých čísel (bez periodických desetinných míst)

Generátory úkolů musí produkovat výsledky s nejvýše 5 desetinnými místy. Dvě pomocné konstanty v `chemistry.js` to zajišťují:

```js
// Jmenovatele mají pouze faktory 2 a 5 → dělení libovolného ukončeného desetinného čísla
// hodnotou z NICE vždy dá opět ukončené desetinné číslo.
const NICE     = [0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 1.0, 1.25, 1.6, 2.0, 2.5];

// Násobky 0,5 — bezpečné multiplikátory pro molární hmotnosti (celá čísla nebo x,5)
const NICE_MOL = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0];
```

Při výpočtu hmotnosti prvku ze sloučeniny používej `mCpd = k * M` (celočíselný násobek molární hmotnosti) — zaručuje, že `m(X) = k * mEl` je vždy čisté číslo.

Všechny generované hodnoty před uložením jako `answer` vždy zaokrouhli pomocí `roundTo(value, 5)`.

## Klíčové konvence

- **Český jazyk UI** — všechny texty viditelné uživateli jsou česky; tento stav zachovej
- **Zkratka `$(id)`** — `app.js` používá `function $(id) { return document.getElementById(id); }` pro přístup k DOM
- **Viditelnost** — přepíná se výhradně CSS třídou `.hidden` (`display: none`), nikdy inline styly
- **Žádné inline styly v JS** — výjimkou je jen šířka časové lišty (`fill.style.width`); vše ostatní používá CSS třídy
- **CSS custom properties** — definovány na `:root` v `style.css`; používej je pro všechny barvy, mezery a dotykové plochy (`--touch: 48px`)
- **Vstup na mobilu** — `#answer-input` má `font-size: 1rem` (≥16 px) kvůli zabránění automatického přiblížení na iOS; tuto hodnotu nesnižuj
- **Desetinný vstup** — `handleSubmit()` nahrazuje `,` za `.` před `parseFloat`, aby fungoval český zápis desetinných čísel
