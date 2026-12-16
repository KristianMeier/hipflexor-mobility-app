# Kun Kristian kan gøre dette

## 1. Første iPhone-build og TestFlight (ca. 10 minutter, én gang)

Appen findes ikke hos Apple endnu, så første build kræver, at du logger ind hos Apple én gang.

1. Åbn PowerShell i mappen `C:\Users\kmia\Documents\Kristian\MobilitetTilKontorkroppen`.
2. Kør:
   ```
   npx.cmd eas-cli@latest build -p ios --profile production --auto-submit
   ```
3. Svar på spørgsmålene:
   - "Do you want to log in to your Apple account?" → **Yes**, log ind med dit Apple-id og 2FA-koden.
   - "Reuse this distribution certificate?" → **Yes**.
   - "Generate a new Apple Provisioning Profile?" → **Yes**.
   - Spørger den om at oprette appen i App Store Connect ("Create app"), så svar **Yes**.
     Bundle id er `app.mobilitettilkontorkroppen`.
4. Buildet tager ca. 15–25 minutter i skyen. Bagefter sendes det selv til TestFlight.
5. Åbn **TestFlight**-appen på din iPhone, når du får en mail fra Apple (Apple tjekker buildet først; det tager typisk 10–30 min).
   - Hvis appen ikke dukker op: gå til appstoreconnect.apple.com → **Apps** → **MobilitetTilKontorkroppen** → **TestFlight** → **Internal Testing** → **+** og tilføj dig selv.

Når det er gjort én gang, kan Claude lave nye builds uden dig.

## 2. Test på tv

- Første gang du trykker på Cast-ikonet, spørger iPhone om lov til at bruge det lokale netværk: tryk **Tillad**.
- Telefon og Chromecast skal være på samme wifi.
