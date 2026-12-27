# Stir & Spell

"Mix. Shake. Sip." Een potion-ontdekspel met echte café-recepten (Expo SDK 58 + Supabase).
Kies 2 of 3 ingrediënten, schud je gsm om te roeren en ontdek welk drankje je gebrouwen hebt.

## Wat heb je nodig?

- **Node.js 22 (vanaf 22.13), 24 (vanaf 24.3) of 26 en nieuwer.** Controleer met `node --version`.
  Node 20 is te oud: dan start de bundler (Metro) niet.
- De app **Expo Go** op je gsm (App Store of Play Store).
- Een gratis project op [supabase.com](https://supabase.com).

> **PowerShell en "running scripts is disabled"?** Gebruik dan `npm.cmd` en `npx.cmd` in plaats van `npm` en `npx`.
> Ze doen exact hetzelfde, maar worden niet tegengehouden door de beveiligingsinstelling van PowerShell.

## 1. Supabase instellen

### Bestaand project

Heb je de tabellen al aangemaakt? Open de **SQL Editor** van het project uit `.env.local`
en voer [supabase/upgrade.sql](supabase/upgrade.sql) één keer uit vóór je met deze versie brouwt.
Sla de stappen voor een nieuw project over. De spelers, ontdekkingen en aantallen blijven bewaard.

De app roept nu één functie aan, `record_brew`. Die bewaart een eerste ontdekking en het brouwsel
samen. Als een stap mislukt, draait de database beide stappen terug. Bij een herhaling telt het
brouwsel opnieuw mee en blijft de eerste ontdekkingsdatum behouden. Elke speler kan alleen de
eigen brouwgeschiedenis lezen. Bij een wissel van speler begint de app met lege lijsten.

### Nieuw project

1. Maak een project aan op supabase.com (regio Central EU).
2. Open de **SQL Editor**, plak de inhoud van `supabase/setup.sql` en klik op **Run**.
   Dat maakt de tabellen, de policies (Row Level Security) en de voorbeelddata aan.
3. Ga naar **Authentication → Sign In / Providers**, zet **Allow anonymous sign-ins** aan en klik op **Save changes**.
   De app logt spelers anoniem in: ze kiezen enkel een heksennaam, zonder e-mail of wachtwoord.
4. Klik bovenaan op **Connect** → Framework → **Expo React Native** en kopieer de twee waarden.

## 2. `.env.local` invullen

Maak (of open) het bestand `.env.local` in de hoofdmap van het project:

```
EXPO_PUBLIC_SUPABASE_URL=https://jouwproject.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
```

- Gebruik de **publishable** key (begint met `sb_publishable_`), nooit de secret key.
- Expo leest enkel variabelen die met `EXPO_PUBLIC_` beginnen. Hou deze namen dus exact zo.
- `.env.local` staat in `.gitignore` en komt dus niet op GitHub.

## 3. Installeren en opstarten (PowerShell)

Ga eerst naar de map van het project:

```powershell
cd "pad\naar\stir-and-spell-app"
```

Installeer de packages (eenmalig, of opnieuw als de map `node_modules` weg is):

```powershell
npm.cmd install
```

Start de app:

```powershell
npx.cmd expo start
```

Scan de QR-code: op Android met **Expo Go → Scan QR code**, op iPhone met de gewone Camera-app.
Je gsm en je laptop moeten op **hetzelfde wifi-netwerk** zitten.

### Lukt het niet via wifi? (schoolnetwerk) → `--tunnel ngrok`

```powershell
npx.cmd expo start --tunnel ngrok
```

- Dit gaat via het internet, dus je gsm hoeft niet op hetzelfde netwerk te zitten. De eerste keer laden duurt wat langer.
- Gebruik `--tunnel ngrok` en niet enkel `--tunnel`: zonder `ngrok` vraagt Expo een Expo-account.
- Het package `@expo/ngrok` dat hiervoor nodig is, staat al in `devDependencies` en wordt mee geïnstalleerd.

Andere handige toetsen in de terminal: **r** = app herladen, **Ctrl+C** = server stoppen.
Gaat er iets raar na een update van packages, start dan opnieuw met `npx.cmd expo start --clear`.

## Structuur

```
src/
├── app/                      Schermen (Expo Router)
│   ├── _layout.tsx           Providers + Stack.Protected (welkom of de app)
│   ├── welcome.tsx           Eerste start: heksennaam kiezen
│   ├── result.tsx            Brouwresultaat (modal)
│   ├── (tabs)/               NativeTabs: Cauldron (index), Book, Most Brewed (rankings), Settings
│   └── potion/[id]/          Potion detail (index) en Recipe (dynamische route)
├── components/               Herbruikbare componenten (props + callbacks)
├── context/                  AuthContext, DataContext, SettingsContext
├── lib/                      Supabase client, tekeningen (images.ts), PDF maken en delen, datum
├── theme.ts                  Kleuren van Night en Day café (Lavender Haze)
└── types.ts                  Interfaces voor de data
assets/
├── images/ingredients/       Tekening per ingrediënt (bv. lavender.png)
├── images/potions/           Tekening per drankje (bv. moonlit-draught.png)
├── images/failed-brew.png    Mislukt brouwsel (fles met doodshoofd)
├── images/witch-hat.png      Welkomstscherm
└── sounds/                   Geluidseffecten (borrelen, belletje, bloop, boer)
supabase/setup.sql            Tabellen, policies en voorbeelddata
supabase/upgrade.sql          Bestaande database bijwerken met behoud van gegevens
```

### Tekeningen

De tekeningen zijn PNG's met een transparante achtergrond. In `src/lib/images.ts` staat per id van een
ingrediënt of drankje welke afbeelding erbij hoort (bv. `potionImages[potion.id]`). De bundler moet elke
afbeelding vooraf kennen, daarom staat daar een vaste lijst met `require()`. Voeg je in Supabase een nieuw
drankje toe, zet dan ook een PNG in `assets/images/potions/` en een regel met zijn id in `images.ts`.

## Waar zit wat? (opdracht 2)

| Vereiste | Waar |
| --- | --- |
| Expo Router, 4+ schermen, dynamische route | `src/app`, `potion/[id]`, `result.tsx` met parameters |
| FlatList | The Shelf (horizontaal), Potion Book (2 kolommen), Most Brewed (pull to refresh) |
| useState / useEffect / Context | `context/`, schudden en roeren in `(tabs)/index.tsx` |
| AsyncStorage | Instellingen (`SettingsContext`, ingeladen bij opstart) en afgevinkte ingrediënten (`recipe.tsx`) |
| Expo-features | Accelerometer (schudden, met permissie + "Hold to stir"), Print + Sharing (recept als PDF) |
| Backend | Supabase: lezen (ingrediënten, drankjes, recepten, ontdekkingen, je eigen brouwsels) en schrijven (speler, ontdekking, brouwsel, reset) |
