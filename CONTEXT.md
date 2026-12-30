# Project context

## Product intent

Spelet `./terminal` på `buildapp.se/terminal/`: uppgifter faller som tetrisblock i en
kopia av VS Code:s terminal, spelaren skriver kommandot innan blocket landar. För
vibe-kodare och programmeringsstudenter som behöver terminalen men inte kan den än.
Humor och påskägg är en del av målet, men varje skämt ska bära en lärdom.

Flyttat hit från `buildapp-se/ai` 2026-10-17 med historiken kvar (`git filter-repo`);
Den gamla adressen `buildapp.se/ai/terminal.html` togs bort, ingen vidarebefordran: spelet var aldrig länkat.

## Architecture

- `index.html` är hela spelet: HTML, CSS och JS i en fil, inget byggsteg, bara svenska.
  GitHub Pages project site under `buildapp.se/terminal/`.
- Uppgifterna ligger som data i `TASKS`
  (`[paket, svårighet 1–5, uppgift, svar, förklaring, PowerShell-svar, PowerShell-förklaring]`,
  paketen `fs`, `git`, `cc` (Vad Claude gör: det Claude kör själv), `sql` (sqlite3, egen punkt nedan) och `stop` (Vibe-kodaren: kommandon som agenter ber dig köra själv, förklaringen börjar med varför agenten stannade); PowerShell-svaret `'='` betyder samma som bash, saknas det
  visas uppgiften bara i bash), med mallord som `{d}` och `{f2}` ur `POOLS`. Ett svar kan
  vara en lista med varianter, en kedja (lista av listor, ett steg per kommando) och
  innehålla jokern `{any}`.
- Rättningen normaliserar i stället för att jämföra strängar: flaggordning, ihopslagna
  flaggor (`-rn`), citattecken, `./` och avslutande `/` spelar ingen roll, men ordet i ett
  argument måste stämma. `;`, `&&` (bara bash) och flera argument till
  `mkdir`/`touch`/`rm` rensar flera block (kombo). I bash kortsluter `&&` och `||` som på
  riktigt; i PowerShell 5.1 är de parsefel.
- Den rena logiken står mellan `pure:start` och `pure:end` och testas av
  `terminal.test.js` (`node terminal.test.js`), som också kör varje svar i `TASKS` mot sig
  självt och kräver en förklaring i `GLOSS` för varje del av varje svar (hjälpkortet).
  Sist kör testet hela skriptet mot en DOM-attrapp (`boot`), så att `OUT`, `sample`, `gitWorld` och annat utanför `pure` testas utan webbläsare.
  `node tools/typecheck.mjs` typkontrollerar hela skriptet med `tsc` (`strict: true`, utan `noImplicitAny` än) utan
  byggsteg: skriptet plockas ut ur `index.html` med samma radnummer och görs till en modul, så att spelets globala
  namn (`screen`) inte krockar med DOM:ens. Typer skrivs som JSDoc i `index.html`.
  `stallcheck.js` (lokal server på 8766, Playwright ur fackligastudier) leker med slumpade kommandon
  i alla paket och skal och larmar om blocken slutar komma. Fångade 2026-10-17 att `spawn` fastnade i
  hemmappen när de nyss använda uppgifterna var de enda som gick där; sista fasen tar nu alla uppgifter.
  `node uicheck.js <url> [del av namnet]` (Playwright ur fackligastudier) spelar sidan i båda skalen, 393 och 1 280 px, och kontrollerar det
  testet inte ser: layout, fokus, tangenter, poäng, topplista, quizets bästa och kraschen. Kör den när gränssnittet ändras.
  Tabellerna som slås upp med spelarens text saknar prototyp (`Object.setPrototypeOf(o, null)`),
  annars kraschar `toString` och `constructor`.
- **SQL-paketet** (2026-12-28): paketet `sql` har en egen prompt, `sqlite>`, och är därför inte med i Allt (`inPack`). `sqlRun` i den rena delen är en liten SQL-motor mot två tabeller (`SQLSEED`); namn, rader och feltexter jämförs med `node:sqlite` i testet. Rutan runt svaren, NULL, feltexterna och pilen under felet är avlästa i sqlite3 3.53.4 i en riktig terminal (2026-12-29). Undantag: får rutan inte plats skriver spelet raderna med | emellan, riktiga sqlite3 bryter texten inuti rutan, och långa rader klipps inte i felet. `nightCopy` lägger tillbaka `natt.db` om den saknas i mappen eller är trasig, så att vägen ut alltid finns. `SQLLATER` är orden som finns i SQLite men inte i motorn. Databasen är en fil i låtsasfilsystemet (`butik.db`, kopian `natt.db`), läggs bara till i det paketet, och skrivs först vid COMMIT. Rättningen godkänner en annan sats om den ger samma svar eller samma ändring både nu och i orörd databas (`sqlSame`). Efter 5 och 14 lösta block kör Claude ett UPDATE utan WHERE (`OOPS`, `claudeOops`): först med BEGIN (ROLLBACK räddar), sedan utan (bara `.restore natt.db`). Förstör spelaren databasen själv ser `dbHurt` det och `spawn` släpper ett räddningsblock. Det motorn inte kan säger den till om, i stället för att kalla det fel.
- **Mot Claude** (2026-12-29, `prefs.kind === 'duel'`): `start()` skapar `S.duel`, och resten av spelet frågar bara om den finns. Lokal kod, ingen AI. Claude går bara på `tick(dt)` (`claudeTick`), så paus, hjälpkort och fönsterbyte stoppar honom.
  - Val av block: det lägsta fallande han hinner med innan det landar (`claudeCan`). Bara "det lägsta" gav honom block som landade mitt i, och nästan inga poäng.
  - Tempo (`claudePace`), nivå n: betänketid 8 · 0,81^(n-1) s, skrivtid 0,26 · 0,9^(n-1) s per tecken, högst 30 % av fallet. Högst tre block i luften (nivå 1: två), annars avgör brunnen i stället för tävlingen. Avstämt med simulerade spelare i Filer, Git och Allt: den som kan kommandona vinner nivå 1 och 3, nivå 6 är jämn, nivå 10 mycket svår.
  - Rätt svar körs med `run()` och `S.by = 'claude'`: världen, utskriften och varningarna är som dina, men `hist`, poäng, fel, streak, Bit och kommandoraden rörs inte. I vim, en agent eller sqlite3 fortsätter han (annars gick han att stoppa genom att skriva `claude`). Block med `cd` tar han bara i Filer & mappar (`claudeMoves`): annars flyttar han dig ut ur repot medan git-block faller. Skriver du ett svar som han tog högst 15 s tidigare (`tooLate`) är det inget fel, och raden körs inte igen.
  - Fel svar (`wrongAnswer`): hans andra val, och hinner du före kommer felet på nästa; sedan vart fjärde. Kommandot körs inte och blocket är värt 2. Samma krockregler som quizet plus `ALSO`.
  - Poäng: 1 per block, 0 för landat block eller öppnat hjälpkort, ledtråd gratis. Inga nivåhöjningar, bossfrågor eller laddningar, och inget i `term-highscores`. Full brunn: Claude vinner.
  - SQL är inte med: egen prompt, och en egen berättelse där Claude redan glömmer WHERE.
  - `term-duel` är `{"ps": 3, "bash": 1}`, högsta slagna nivån per skal (`duelBeaten` gör allt utom heltal 0 till 10 till 0). Claudes nivå är skild från startnivån (`otherLevel`).
- **Nya kommandon** (2026-12-29): första gången visar blocket hela svaret ("skriv: ls"), andra gången bara namnet (`nameOf`), sedan inget. Ändrar bara vad som står på blocket, aldrig tempo, antal eller vilka uppgifter som dras: "ingen lugn start" gäller, och Repetera är ett nej, så inget schema och ingen lista över missade kommandon.
  - Första besöket (`askShell`, `begin`): Enter startar en runda i Filer & mappar med visningen på, `m` går till menyn med den av. Skalet sparas först där, så att en omladdning mitt i frågan inte räknas som återbesök. Tills frågan är besvarad (`asking`) går inställningar och blad tillbaka till den, och en ny runda ur menyraden startar med visningen på. Saknas `term-known` men `term-shell` finns är visningen av. Byts under inställningar, gäller nästa block.
  - `term-known` är `{"on": true, "ps": {"fs|Lista filerna i mappen du står i": 2}, "bash": {}}`: paket och mall ur `TASKS`, 1 till 3. 3 är "kan" och det enda räknaren visar (`knownCount`). Löst utan ledtråd, hjälpkort eller landning ger ett steg om blocket visade något, annars 3 direkt (`knownStep`, `learn`). En kedja räknas på sista steget, och hjälp i ett tidigare steg följer med (`b.aided`). Ändras en uppgifts text i `TASKS` börjar den om på 0.
  - `release()` sätter `b.stage` (0 svaret, 1 namnet, annars inget) och ritar raden före höjdmätningen. Samlade kedjor, quizet och Mot Claude visar inget; de två sista räknar inget heller.
  - Halva poängen när svaret eller namnet stod på blocket, som en ledtråd, men full mat till Bit. Klick på ett sådant block går direkt till hjälpkortet, `hint` hoppar över det.
- **Blocket svarar** (2026-12-30): medan du skriver av ett svar som står på blocket tänds bokstäverna gröna (`lightUp`, `typedPart` i den rena delen), och nästa bokstav är understruken. Vid rätt svar flyger raden från prompten till blocket och poängen visas där (`shoot`).
  - Bara block med hela svaret synligt (`b.stage === 0`, eller landat) reagerar på tangenterna. I sqlite3 räknas raderna du redan skrivit av satsen med. Block med bara namnet, eller inget, gör det inte: då gick svaret att gissa fram bokstav för bokstav, gratis, fast en ledtråd kostar halva poängen. Aldrig rött, för `ls` och `gci` är också rätt.
  - `lightUp` ändrar bara färg och understrykning, aldrig blockets höjd (`b.h` mäts vid släppet). `uicheck.js` kontrollerar det för varje svar.
  - `shoot` är bara bild: siffran är den `settle()` räknat ut, loggen säger samma sak i text, och inget väntar på animationen. Flygtiden 180 ms och etiketten 800 ms står både i `shoot` och i CSS (`.aim`, `.shot`, `.gain`), ändra dem ihop. Reducerad rörelse: inget skott, etiketten står stilla. Claudes block i Mot Claude får inget skott. Tar segerpoängen slut på duellen täcker resultatet den sista träffen.
- **Trädet reagerar** (2026-12-30): utforskaren öppnas när en runda i Filer & mappar eller Allt börjar (även Mot Claude) om fönstret är minst 1 200 px, och visar vad varje kommando gjorde. Smalare än så blir brunnen en enda fil och COLS under 64, så där skriver spelet i stället en rad i loggen (`# projekt/: + backup/`, `worldLine`), likaså när du stängt trädet eller är i zen.
  - `render()` jämför `S.fs` med `S.shown` (förra ritningen) genom `worldDiff` i den rena delen. Saknas `S.shown` (ny värld) sparas den bara. Lägger spelet självt till en fil (`addDb`, `nightCopy`): kör `snap()` efteråt, annars ser det ut som spelarens ändring. Kör aldrig `render()` mitt i ett kommando: den första ritningen tar skillnaden och nästa suddar animationen.
  - `.git` och `.hemligt` (`UNSEEN`) nämns aldrig, varken i trädet eller på raden. `changes()` går inte att återanvända: den hoppar med flit över ett borttaget repo inuti ett annat.
  - En flytt kräver att raden hade `mv` (`S.moving`) och samma innehåll. `ls` tänder bara det som skrevs ut (`listed` från `fake`, alla listningar på raden, även undermappar med `-R`), så `.env` tänds inte av `ls` i bash. Ligger det i en hopfälld mapp tänds mappens rad.
  - `treeReact` är bara bild: nästa ritning suddar allt. Tiderna (0,85 s, 0,5 s) står i CSS, städningen (900 ms) i `treeReact`. Reducerad rörelse: stillastående färg och ord i en sekund. Färg är aldrig enda signalen utom för `ls`, där utskriften säger samma sak.
  - Stänger du trädet (`treeShut`) är det stängt till omladdning eller tills du öppnar det. Git, SQL och de andra paketen öppnar det inte. Trädet får aldrig antyda vilket block som ska lösas.
- **Bonusblock** (2026-12-30): block 3, 10, 17 och så vidare i en vanlig runda bär en bonus (`bonusKind` i den rena delen, `giveBonus` i `release()`). Den startar av sig själv när blocket löses före botten, och effekten står på blocket.
  - Dubbla poäng i 20 s och halv fart i 15 s (`BOOSTSECS`) varannan gång. Ligger minst två block på botten när bonusblocket släpps blir det i stället en städning av de landade, utan poäng; är de borta när det löses blir det halv fart. En ny bonus ersätter den som går.
  - Dubbleringen ligger i `settle()`, inte i `points()`, och gäller från nästa Enter. Dubbla poäng räknas på topplistan.
  - Klockan är `S.boost.until` mot `S.time`, aldrig väggtid: paus, hjälpkort, bossfråga och fönsterbyte stoppar den. `boostDraw` (från `stats()` och `fresh()`) ritar tiden i flikraden och skenet i brunnen.
  - Halv fart gäller först när hela blocket syns, och nya block kommer i samma takt. Därför kan ett block hinna ikapp ett annat: det väntar ovanför (`air` i `tick`, i alla lägen) och landar aldrig i luften.
  - Bonusen är borta om blocket landar eller om hjälpkortet eller sökrutan öppnats (`dropBonus`). Ledtråd eller ett svar som står på blocket räknas inte, annars fick en nybörjare den aldrig. `clear` och agentens `y` ger ingen bonus.
  - Räknas inte och får ingen: Mot Claude, och i SQL Claudes glömda WHERE och räddningsblocken. Nästa block får den i stället.
- **Fri lek i menyn** (Patrik 2026-10-18): menyn har en egen värld utan block (`S.sandbox`, skapas i `menu()`), så att kommandoraden går att prova innan rundan. Allt skrivet körs med `run()` och inget räknas. Tom rad: Enter startar, siffror byter paket, ← → nivå, ↑ ↓ paket tills första kommandot (sedan historik). `start` startar också. `start()` och `quiz()` börjar om med `fresh()`, så leken följer inte med. Bokstavsgenvägarna `s` och `m` togs bort: de krockade med `mkdir` och `ls`. Testat i `sandbox.js` i scratchpad.
- **Skal:** väljs vid första besöket (förval PowerShell på Windows), byts med klick i menyn
  och under inställningar (kugghjulet eller Ctrl+,), låst under en runda (`S.ps`). Spelet
  härmar Windows PowerShell 5.1, eftersom det är den som finns på Patriks dator. PowerShell
  rättas med alias (`PSALIAS`), skiftlägesokänsligt, förkortade och positionella parametrar
  (`PSPARAMS`, `PSPOS`; filsystemets dynamiska parametrar förlorar mot de vanliga) och ger
  PowerShells egna felmeddelanden. Hjälpkortet visar svaret i ditt skal (`PS>` eller `$`)
  och det andra skalets svar under.
- **Låtsasfilsystem:** `WORLD` (hemmappen med `projekt/`, rundan börjar där) körs av
  `fake()`, som tar rättningens kanoniska form och därför tjänar båda skalen. Fria kommandon
  och block i Filer & mappar körs mot det; prompten följer mappen. Filer & mappar släpper ett
  block i taget: ny mapp ger först "lista", sedan "kör programmet" om det finns ett, sedan
  "gå in". Mallorden dras ur filsystemet (dolda namn aldrig) och varje uppgift provkörs på en
  kopia (`doable`). I PowerShell är bara `.git` och `.hemligt` dolda.
  Sedan 2026-10-17 (testagenternas fynd) kan `fake` det vanligaste i båda skalen: globbar och PowerShells
  kommalistor (ett kommando per mål via `each`), `>`/`>>` för alla kommandon, variabler (`ENV0` plus `S.env`:
  `export`, `X=v`, `$env:X = v`, `$?` sätts per kommando i `run`), find, grep, tree, less, test-path, get-item.
  Resultatet kan bära `note`, som visas i stället för tystnad (inga träffar). Det `fake` svarar vinner över `OUT`. Sedan 2026-12-08 kör `fake` också `sort`/`uniq` på filer och `piped` sort (-n, -u, -r), uniq (-c, -d), wc med flaggor, Sort-Object, Get-Unique, Group-Object (med Sort-Object Count och Select-Object -First efter) och Measure-Object -Word/-Character; `gitWorld` kör `git rm` och `git mv` (flera källor in i en mapp), och `git status` visar renamed (`renames`, från 50 % likhet med `similar` sedan 2026-12-09 (bitar om högst 64 byte och det mest lika paret först, som git), samma i commit-sammanfattningen med `renameName` och procenten, och i `git diff --staged` och `git diff HEAD`). Diffens `@@`-rader har gits funktionssammanhang (`funcLine`). `git stash show`, `drop` och `clear` läser `S.stash`. `git ls-files`, `check-ignore` (`ignoreRule` i pure), `tag` (`S.tags`) och `blame` läser världen sedan 2026-12-09. `repoChanges` ger en rad per fil för en tillagd eller borttagen mapp; bara en otrackad mapp står som mapp. `COLS` mäts med ett absolut spann (i loggens flex sträcktes det, och COLS blev 20).
  PowerShell-tabeller tappar kolumner när `COLS` (mäts i `resized()`) är under 64. `syntax()` ger bash- och
  PowerShell-felen för `;;` och tom pipe. `toy` svarar på which/type/Get-Command, `editorCmd` öppnar nano/code/notepad
  i redigeraren. Test i `terminal.test.js`.
- **Utskrifter (`OUT`, `sample`):** block utanför Filer & mappar skriver en kort, typisk utskrift när
  de löses (git, gh, npm, curl, ping, wrangler, firebase med flera), i verktygets riktiga form med
  påhittade värden. Nyckeln är kommandots början, den längsta vinner; tysta kommandon får raden att
  tystnad betyder att det gick bra, även i Filer & mappar. Nytt kommando i `TASKS`: lägg en rad i `OUT`,
  annars visas inget (`altcheck.js` i scratchpad hittar sådana). Rör i Filer & mappar körs av `piped`:
  första kommandot mot filsystemet, sedan head/tail/sort/wc eller Select-Object/Measure-Object på raderna.
  Nätverkskommandona (ping, nslookup, dig, host, nc, traceroute, Test-Connection, Resolve-DnsName, Test-NetConnection, wget) svarar för
  värden man skrev (`netHost`, `ipOf`, fasta påhittade adresser). Efter `kill 4821` misslyckas curl, wget och Invoke-WebRequest mot port 3000.
  `node -e`/`-p`, `python -c` och `bash -c` kör koden i argumentet i `fake` (utskrifter och räknestycken), sedan 2026-12-09.
- **Världen (`S`) ändras av allt man skriver**, block eller inte, i spelet och i quizet (2026-10-17, Patriks krav):
  `fake` kör filsystemet för varje kommando (fel räknas bara för fria kommandon och Filer & mappar),
  `gitWorld` gör clone (ny mapp), init, commit, grenar och restore, som riktig git (agent B 2026-10-17):
  bara `main` finns lokalt från start, `POOLS.b` ligger under `remotes/origin/` tills man byter till dem;
  omöjligheter ger gits egna fel (`gitRefs`, ren och testad) och räknas som fel även när blocket matchar.
  `S.index` är staging: commit tar bara det stagade (`-a` stagar kända filer), `git stash`/`pop`/`list`
  (pop slår ihop med en fil som stagats under tiden, `merge3`; en konflikt ligger i `S.unmerged` tills `git add`),
  `git reset` (`--soft`, `--hard`, `HEAD~n` via `back`, `origin/main`). Varje commit sparar sitt träd och sin förälder (`par`; `other` i en merge-commit). Sedan 2026-12-23 har varje gren en egen kedja: `S.commits` (den du står på), `S.refs` (lokala), `S.origin` (GitHub, `GHWORK` ger grenarna där en commit var); `rev` läser refs, `logOf` historiken, ett repo inuti ett annat rörs aldrig av det yttre (`isRepo`, `swap`), `gitPipe` skickar git-utskriften genom `piped`, `checkoutTree` byter filerna, `merge`, `push` och `pull` ligger bredvid `gitWorld`.
  `gitOk(b)` provkör ett blocks git-kommandon innan det dras. Commit utan något stagat löser ändå blocket
  (rundan börjar rent) men skriver gits text och tipset om `git add`. `S.commits` börjar med `SEEDLOG`.
  `git status` och `branch` i `OUT` läser `S`, `git log` och `show` ligger i `gitWorld`; källkontrollen visar Staged Changes.
  `render()` ritar om prompten, statusradens gren (`#branch`), utforskaren (fälls ut till mappen du står i),
  källkontrollen och öppen fil efter varje kommando. Fria kommandon som inte löser block är fortfarande fel i spelet,
  men händer ändå. Quizet (`fresh()` + `quiz()`) har en levande terminal: bokstav (eller siffra + bokstav vid
  para ihop) och Enter svarar, tomt Enter går vidare, allt annat körs. Test `worldcheck.js` i scratchpad.
- **Redigeraren går att skriva i** (Patriks krav 2026-10-17): klick i koden byter till en `textarea` (`editing`), fliken får en prick när något ändrats,
  Ctrl+S sparar (`saveEdit`), Esc slutar utan att spara, flikbyte släpper osparat. Filer sparas i `S.fs` (Changes visar M, `cat` ser det),
  README i sessionen (`let README`). stats.json skrivs av spelet: ändrad `score` eller `best` sparad ger fusklarmet (`alarm()`, samma som
  Debug Console, rör aldrig `S.score`), annan ändring sparas inte och är inget fusk. Test `editcheck.js` i scratchpad.
- **Debug Console är ett fält** (2026-10-17, förr larmade fliken direkt och Patrik förstod inte varför): `S.score`, `best` eller `S` visar värden,
  `S.score = ...` eller `best = ...` som man skriver själv ger fusklarmet med den inskrivna siffran, okänt ger `ReferenceError`. Test `alarmcheck.js`.
- **Svårighet per skal:** `t[1]` får vara `[bash, PowerShell]` (läses via `lvOf`) när PowerShell-svaret är en pipe där bash har ett kort kommando.
  Sökning i alla filer är `[1, 3]`: Patrik tyckte `Get-ChildItem -Recurse | Select-String TODO` var svårt på nivå 1 (2026-10-17). Test `lvcheck.js`.
- **Hello world** (Patriks krav 2026-10-17): två kedjeblock i Filer & mappar (svårighet 2), JavaScript och Python: skapa filen, skriv koden, kör. Alla kedjor (Patrik 2026-10-17): först ett block per steg efter varandra (`STEPTEXT`, `chainParts`, nästa släpps när steget före är löst, så a && b && c på en rad löser alla), från nivå svårighet + 2 ett samlat block med "steg x av y" som faller med farten delad med antal steg.
  `node`/`python`/`bash` på en fil som inte finns i `PROGS` kör det som står i filen (`runFile`: bara utskriftsrader, console.log, print, echo,
  Write-Output), så egna ändringar i redigeraren syns när man kör. PowerShell rättas i gemener, men låtsasskalet får originaltexten
  (`canon(u, ps, keep)`), annars blev det hello world i filen. Test `hellocheck.js` (trädet, redigeraren, utskriften, löst block, egen text).
- **Bit, terminaldjuret** (Patriks idé 2026-10-17): nere till höger i terminalen. Äter en bit per löst steg (hjälp ger ingen mat, som inga poäng),
  quizet matar också. Växer vid tvåpotenserna 1, 2, 4 ... 1 024 (`PET_STAGES`, `petStage`); varje stadium lär ut något om bitar.
  Räknaren syns binärt i hela nibbles med inledande nollor (`binStr`, Patrik: 0000, 0001, 0010), klick förklarar platsvärdena (`binParts`).
  Humör i `petSVG`: sover i menyn, rädd när högen når övre tredjedelen och vid allt i `DANGER` (ren tabell, agent E 2026-10-17: dcg 0.16.0:s regler med regelnamn, varför och säkrare väg, plus sådant dcg släpper igenom som chmod 777 och DROP TABLE; högst en varning per regel och runda; block med farligt svar får en röd ⚠; `node tools/dcg-check.mjs` jämför tabellen med riktiga `dcg test` och kräver dcg lokalt),
  ledsen vid fel, knuff mot hjälpkortet efter tre fel i rad. Blicken följer lägsta fallande block. Pratar sparsamt (minst 30 s mellan tips).
  Terminalen svarar som skalet, Bit förklarar varför (Patrik 2026-10-18): bash-vanor i PowerShell (`ls -a`, `--help` på en cmdlet) ger bara PowerShells fel i terminalen och förklaringen som tips från Bit.
  Från 1 000 px bor Bit i ett sidofält till höger (`#chat`, som Copilot Chat och Claude Code i VS Code, Patrik 2026-10-17): stor figur, binärregistret som lampor med
  platsvärdena under, mätare till nästa stadium och en logg med etiketterna Tips, Varning, Kul att veta (`FACTS`, högst varannan minut) och Nytt
  (nivå, kombo från tre, clear-laddning, rundans slut, tillväxt). Varningar skrivs också i terminalen. Knappen i titelraden stänger panelen.
  Smalare: Bit i terminalens hörn med pratbubblor (`placePet`).
  Sparas i `term-pet` (integritetstexten 1.1). Test: `terminal.test.js` för de rena delarna.
- **Tab** (`complete`): bash fyller i det entydiga och listar vid andra Tab, PowerShell bläddrar. Dolda namn bara efter punkt.
- **Versionsfrågor** (`VERS` i `toy`): `git --version`, `node -v`, `python -V`, `wrangler --version`, `firebase --version`, `npx --version` (även `npx wrangler --version`) med flera är aldrig fel. `python -v` är verbose, inte version. `true`, `false` och `:` i bash är tysta och sätter `$?` (sedan 2026-12-09).
- **Små paket:** `draw` släpper inga dubbletter av block som redan ligger i brunnen, utom som sista
  utväg i `spawn` när alla uppgifter redan ligger där (annars frös rundan i paket med 15 uppgifter).
  Svårighetsspärren är halva nivån men höjs tills minst 8 uppgifter passar (`maxLvFor`): Terminalvett har tre
  lätta, och Patrik fick ping och ipconfig fyra gånger var (2026-10-17).
- **Poäng:** landade block ger halva poängen utan kombo, block med hjälp 0, CPM räknar bara tecken i delar som
  löste något, varje felaktig del i en rad räknas som ett fel. `whoami`, `hostname`, `date`
  och `history` svarar utan att räknas som fel (`toy()`).
- **VS Code-ramen** är klickbar sedan 2026-10-17: allt har `data-do` (en rad i `DO`) eller `data-menu` (en lista i `MENUS`), en klicklyssnare för allt. Aktivitetsfältets vyer (utforskaren, sök, källkontroll, kör, tillägg) öppnas i ett sidofält som i VS Code (`VIEWS`, `openSide`; klick på aktiv ikon stänger). Utforskaren visar låtsasfilsystemet som träd, en fil öppnas som förhandsflik i redigeraren; källkontrollen visar U/M/D mot senaste commit (`S.base`, annars `WORLD`; `changes`) och rundans commits som Graph (`S.commits`, `commit()`; varje löst `git commit`, `--amend` byter senaste meddelandet). Meddelanderutan plus Enter eller Commit-knappen kör `git commit -m "…"` genom `run()` (`sideCommit`, Patriks idé 2026-10-17), så rätt meddelande löser blocket och fel räknas som fel. Test `scmcheck.js` i scratchpad. README.md är en flik i redigeraren. Draglisten (`#sash`) mellan redigeraren och panelen ändrar höjden, även med pil upp och ner; `resized()` mäter om brunnen. Panelflikarna (problems, output, debug, ports) och smala skärmar använder fortfarande blad i terminalen (`sheet()`). Sök (förstoringsglaset, kommandocentret, Ctrl+P/F) letar i `TASKS` på uppgift, svar och förklaring med vardagsord i `SYN` och påskägg i `EGGS`. Varje skämt ska lära något.
- **Hjälpkortet** öppnas med klick på blocket eller med ett riktigt hjälpkommando (sedan 2026-10-17, Patriks idé): `man` i bash, `Get-Help`/`help`/`man` i PowerShell. Utan namn blocket närmast botten (samma ordning som `target()`), med namn blocket vars svar börjar med kommandot, okänt namn ger skalets riktiga fel. Bash `help` är spelets egen hjälptext.
- **Ledtråd** (Patrik 2026-12-02, byggd 2026-12-23): första klicket eller `hint` går till `tip(b)` (`b.hinted`, `b.hintAt` = steget), andra till `help(b)`. Udda halv mat ligger i `S.half`.
- **Loggen** (`#log`): alla rader går genom `put`, som sparar 500 rader och följer med ner bara när spelaren redan är längst ner (ett eget kommando följer alltid med).
- **`?` i sökrutan** förklarar en inklistrad rad med `explainLine`, kör aldrig något. `GLOSSMORE` gäller bara där.
- **Ctrl+R** (`seek`, `lineKey`): medan sökningen pågår är `#cmd` sökordet och `#mirror` ritar träffen.
- **Tangentraden** (`#keys`, `fitKeys`) skickar syntetiska `keydown` till `#cmd`, så varje tangent går samma väg som en riktig.
- **`node tools/shell-check.mjs`** (bara Windows, cirka en minut) jämför `fake()` med riktig Git Bash och PowerShell 5.1. Kör den när `fake` eller `piped` ändras.
- **Hjälp ger 0 poäng** för blocket (`b.helped`), rundan räknas ändå (Patriks val 2026-10-17, ersätter att hela rundan stängdes ute). Sökning mitt i en runda nollar blocken som faller just då.
- **Quizläget** (sedan 2026-10-17, Patriks idé: ai-quizet var för enkelt som bossfråga): väljs under `# läge` i menyn (klick, `prefs.kind`). Tio frågor per paket ur `TASKS` (`makeQuiz` i den rena delen): åtta flerval åt båda hållen (`vilket`: uppgiften, välj kommandot; `vad`: kommandot, välj uppgiften) och två omgångar para ihop fyra (siffra väljer kommando, bokstav beskrivning; rätt på första försöket ger poäng). Felsvaren tas helst från samma kommando (`ls -a` mot `ls -l`) och aldrig från en uppgift vars svar också godkänns (`clash`: samma svar, en kedja som innehåller svaret, cmdlets som bara skiljer sig i växlar, eller samma grupp i `NEAR`, uppgifter där det ena kommandot också löser den andra). Felsvaren rangordnas efter likhet (samma kommando, samma ifyllda ord, kedja mot kedja), så att ett namn inte avslöjar svaret. Mallorden är desamma i hela quizet, så att rätt svar inte avslöjas av ett namn. Resultatskärmen visar antal rätt och vilka du ska öva på; bästa resultatet per paket och skal sparas i `term-quiz` och syns i menyn. `--help` och `git help` svarar i båda skalen (`helpText`, riktiga `git --help`); cmdlets i PowerShell får sitt fel plus tips om `Get-Help`. Quizläget testat i `terminal.test.js` (alla paket och skal ger tio frågor utan krockar) och `quizmode.js` i scratchpad.
- **Bossfrågan:** varje ny nivå ställer en fråga ur quizet på buildapp.se/ai, `<script src="/ai/quiz-data.js">` (ai-repot, samma fil som `quiz.html` läser; Patrik gillade dem, 2026-10-17). Flerval tas som de är, para ihop blir "vilken beskrivning passar X" med två felsvar ur samma omgång. Saknas filen (lokalt utan `/ai/`) blir det en `vad`-fråga ur rundans paket. Lokalt test: `bosscheck.js` skickar `/ai/quiz-data.js` till ai-repots fil. Rätt svar ger en `clear`-laddning (max 3), fel kostar inget och visar förklaringen. Läget `boss` fryser blocken; blad, sök och inställningar är spärrade under bossfrågan och quizet.
- **Typsnitt:** JetBrains Mono från `fonts/` (latin-delen, variabel vikt, OFL), inga anrop till Google sedan 2026-11-25; `JBM fb` är Consolas i samma mått tills den laddat.
- **Ljud:** `terminal-ljud.js`; `?ljud=gemini` laddar `terminal-ljud-gemini.js` (samma
  gränssnitt), `?ljud=mp3` spelar Lyria-spåren i `_musik/` (bara lokalt, gitignorerat).
- **Små påskägg (`egg`, `enterVim`, `train`, `KONAMI`, `palette`):** `vim`/`vi` i bash låser allt du skriver i vim tills `:q!`, `:wq` med flera (blocken faller under tiden; tips var tredje försök, Ctrl+C ger vims riktiga svar). `sl` kör ett tåg över brunnen och låser prompten i 3 sekunder. `sudo su`/`-i`/`-s` ger sudoers-raden, `sudo make me a sandwich` xkcd 149; `sudo` i PowerShell ger Windows 11:s riktiga "Sudo is disabled" (avläst på Patriks dator). Konami-koden växlar en grön CRT-skärm (`html.crt`), sparas inte. Ctrl+Shift+P, eller `>` i sökrutan, listar menyernas kommandon som en palett. Help, Svåra tecken (`DO.chars`) visar var ~, |, \, $ med flera sitter på svenskt tangentbord i Windows och Mac (Patrik hittade inte ~ 2026-10-17); hjälpkortet för ~ säger AltGr + ¨. Test `eggcheck.js` i scratchpad.
- **Påskägget formatera om datorn:** `WIPE` fångar `rm -rf / --no-preserve-root`, `rm -rf /*`, `dd ... of=/dev/sd`, `mkfs`, `format C:`, `Format-Volume` och `Clear-Disk` (direkt, utan fråga, med flit: Patrik 2026-10-17, sådant ska aldrig köras på chans), `Remove-Item C:\ -Recurse`, `del /s /q C:\`. Vanlig `rm -rf /` ger fortfarande GNU:s spärr. bash ger kernel panic, PowerShell blåskärm med procent; sedan en svart skärm där man installerar om i fyra steg (`SETUP`), fel steg börjar om. Steget sparas i `term-crash`, så vanlig F5 startar i kraschen igen. Ctrl+F5 och Ctrl+Shift+R fångas i `keydown` och rensar nyckeln innan omladdningen (efteråt syns ingen skillnad mot F5); Shift-klick på omladdningsknappen går inte att se, rensad webbplatsdata fungerar alltid. Reducerad rörelse hoppar över procenträkningen. Test: `crashcheck.js`, `wipecheck.js` i scratchpad.
- **Lagring:** `localStorage` på `buildapp.se`: `term-highscores`, `term-sound`,
  `term-shell`, `term-crash`, `term-quiz`, `term-pet`, `term-duel`, `term-known`. Ursprunget är delat med `/ai/`, så data
  följde med flytten. Nycklarna redovisas i spelets egen `integritet.html` (sedan 2026-10-17,
  tidigare i `buildapp.se/ai/integritet.html`); en ny nyckel kräver att den sidan uppdateras.

## Important decisions

- PowerShell 5.1, inte 7: det är vad en Windows-dator har från början. `&&` och `cd -` finns
  bara i 7, och det får hjälpkortet säga.
- Skalet låses per runda, ingen "lugn start". Men högst nivå + 1 block faller samtidigt (två på nivå 1), och `maxLvFor` håller svårighet 1 så länge paketet har minst 7 sådana uppgifter (Patrik 2026-10-17, efter Antigravitys granskning). Filer & mappar har kvar ett block i taget.
- Paketen står i svårighetsordning i menyn (`PACKS`): Filer & mappar, Git & GitHub, Terminalvett, Vad Claude gör, Vibe-kodaren, Cloudflare & Firebase, Allt (Patrik 2026-10-17). Sparat val är nyckeln, inte numret.

## Environments and operations

`git push` till `main`, GitHub Pages bygger automatiskt. Ingen backend.
Webbläsartest: Playwright från `C:/dev/abf-fackligastudier/node_modules/playwright` mot
`uv run --no-project python -m http.server` lokalt.

## Audits
- Database: 2026-10-25, none, localStorage
- OWASP Top 10: 2026-12-23, pass, full read of `index.html` and the other hand-written files by Claude. A03 injection: markup typed in the terminal, used as file name, branch name and commit message, and placed in all six `localStorage` keys, run in headless Chromium: nothing executed and no element was created. A08: a wrongly typed `term-pet` stopped the page, fixed. Prototype pollution through `git add __proto__/x`, fixed. Secrets: gitleaks 0, on the new commits only. A01, A07 and A10 do not apply: no server, no login, no requests built from input. Not checked this time: A05 headers (own row). Earlier: 2026-10-30, pass (Mistral Large)
- ZAP baseline: 2026-10-27, n/a, static site on GitHub Pages with no server, cookies or forms; headers, TLS and markup are covered by their own columns, so a passive ZAP scan would repeat them
- npm audit: 2026-10-27, n/a, no package.json
- Headers (automated): 2026-10-27, pass, 6 of 6 on buildapp.se/terminal, Observatory B+ on buildapp.se
- Secrets: 2026-10-28, pass, gitleaks 0 findings in 101 commits
- Actions: 2026-10-28, n/a, no GitHub Actions workflows
- UX: 2026-12-23, warn, ux-checks 6 of 7 pass on / and integritet.html with --interact (Zeigarnik warn, intentional: reload restarts the round); screenshots at 393 and 1280 px reviewed; still open and Patrik's choice: on a phone Bit's speech bubble covers the last log lines
- WCAG 2.2 AA: 2026-12-23, pass, axe-core 0 violations live in 8 states (menu, search, play, Ctrl+R, help, settings, game over, quiz) at 393 and 1280 px; keyboard pass: every control reached with Shift+Tab (Tab completes in the command line, controls after it are reached by wrapping around), visible focus on all; no screen reader tested
- OG image: 2026-11-25, pass, 1200x630 PNG, 58 kB, https://buildapp.se/terminal/og.png, on / and integritet.html (integritet had none before 2026-11-25)
- Speed: 2026-11-25, pass, Playwright trace live, median of 3 runs before and 5 after, 390 px Slow 4G 4x CPU: / LCP 1 628 ms (was 1 820), FCP 988 ms (was 1 616), CLS 0, 191 kB, 0 render-blocking (was 1, Google Fonts CSS); integritet.html LCP 764 ms (was 1 404), CLS 0 (was 0,2284). 1440 px: / LCP 152 ms, CLS 0,0034; integritet LCP 88 ms. LCP on / at 390 px is script-rendered menu text (380 kB inline script)
- Markup: 2026-10-28, pass, W3C 0 HTML errors on / and integritet.html, 0 broken links (GET); 3 CSS errors on / are validator gaps for valid Baseline CSS (field-sizing, container-type, @container); 2 "section lacks heading" warnings
- Lighthouse: 2026-12-23, warn, live mobile, 3 runs: accessibility 100, best practices 100, SEO 100, performance 86, 86, 90 (FCP 2,7 s, LCP 3,0 to 3,5 s, TBT 0 ms, CLS 0,015 simulated); the LCP is menu text written by the inline script, see BACKLOG "Fartpass 2026-11-25"
- internet.nl: 2026-12-23, warn, buildapp.se 73 %: IPv6 and RPKI pass, DNSSEC missing, HSTS under 1 year, weak ciphers and hash allowed, no CAA, CSP partial; all but CSP are Cloudflare zone settings
- Git history: 2026-12-23, warn, gitleaks 0 findings; no mail addresses or personnummer added since 2026-12-22 (searched added lines); earlier full search 2026-10-28 found no addresses or family names; personal gmail as author on 15 commits, accepted by owner 2026-10-28, none new (178 commits via noreply)
- TLS: 2026-10-28, pass, SSL Labs A+ on all 4 buildapp.se endpoints (2 IPv4, 2 IPv6), HSTS max-age=15552000; includeSubDomains
- Search Console: 2026-10-28, pass, sc-domain:buildapp.se verified, /terminal/ submitted and indexed (crawled 2026-10-21), sitemap.xml valid, 0 errors
- Dependabot: 2026-10-29, pass, 0 open alerts
- Mutation: 2026-12-23, warn, own operator mutations (`mutera.cjs`, not Stryker) on 13 pure functions: 125 of 156 killed (80 %) before 13 new assertions, not rerun after; many survivors are equivalent. Earlier 2026-11-24: Stryker 9.6.1 (command runner, `terminal.test.js`) on `REMOTE` to `pathspec` in the pure section (git branches, `back`, `pathspec`): 94,79 % (79,75 % before new tests), 2 more killed and checked by hand after the run; 17 survivors are regex anchors on tokens that are already exact flags, `ref.slice(4)` and contrived names; the rest of the script not measured (no Stryker setup in the repo: the pure section is copied into a module in scratch). Earlier the same day `udiff`/`diffCls` got tests by hand-mutation, no score recorded
