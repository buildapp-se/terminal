# ./terminal

Kommandon faller som tetrisblock, skriv rätt innan de landar.

Ett gratis webbläsarspel som lär ut bash, PowerShell och git i en låtsas-VS Code. Varje block är en uppgift på svenska ("Skapa grenen dark-mode och byt till den") och du löser den genom att skriva det riktiga kommandot innan blocket når botten.

**Spela:** https://buildapp.se/terminal/

## Vad som finns

- 169 uppgifter i sju paket: Filer & mappar, Git & GitHub, Terminalvett, Vad Claude gör, Vibe-kodaren, Cloudflare & Firebase och SQL (egen prompt, `sqlite3`), plus Allt.
- bash eller PowerShell, med ett låtsasfilsystem där `ls`, `cd`, `cat`, `mkdir` och `git status` fungerar.
- Mot Claude: du och en simulerad Claude tävlar om samma block, först till 10. Han är snabb men svarar ibland fel, och säger "Klart!" ändå. Tio nivåer. Allt körs lokalt, ingen AI-tjänst anropas.
- Bit, terminaldjuret i sidopanelen, som växer i tvåpotenser, lär ut bitar och varnar för farliga kommandon.
- Sök på `?` och klistra in ett kommando, så förklaras varje del och farliga kommandon får en varning. Inget körs.
- Ny i terminalen? Första gången du möter ett kommando står det på blocket, andra gången bara namnet, sedan inget. Menyn räknar hur många du kan.
- Bokstäverna på blocket tänds medan du skriver av dem, och när du trycker Enter flyger kommandot upp och träffar blocket.
- På en bred skärm ligger mappträdet öppet bredvid blocken: det du listar tänds, nya mappar dyker upp, borttagna filer stryks över och flyttade glider till sin nya mapp.
- Ledtråd för halva poängen, Ctrl+R i historiken och en rad med Tab, pil upp och svåra tecken på telefon.
- Kedjor, kombos med `&&`, agentläge (`claude`), quizläge och fri lek i menyn.
- Inget konto, inget att installera. Bara inställningar och topplista sparas, lokalt i webbläsaren.

## Köra lokalt

Ren HTML, CSS och JavaScript utan ramverk eller byggsteg. Öppna `index.html` i en webbläsare.

Test: `node terminal.test.js` kontrollerar varje uppgift och varje godkänt svar.
`node tools/shell-check.mjs` (Windows) jämför låtsasskalet med riktig Git Bash och PowerShell 5.1.

## Byggt med

Claude Code (Claude Opus 5.5). Antigravity (Gemini) granskade koden och skrev den alternativa ljudmotorn i `terminal-ljud-gemini.js`.

## Licens

GNU General Public License v3.0, se [LICENSE](LICENSE). Du får använda, ändra och sprida koden, men ändrade versioner som sprids måste också vara öppna under GPL-3.0.
