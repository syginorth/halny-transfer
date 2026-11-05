# Halny Transfer

Strona demonstracyjna fikcyjnej jednoosobowej firmy z Zakopanego, która wozi pasażerów z lotnisk Kraków Balice i Katowice Pyrzowice na Podhale.

Projekt łączy dwa źródła:

- **DESIGN.md** – układ inspirowany językiem wizualnym aplikacji przewozowych: formularz zamówienia przejazdu w hero, przyciski w kształcie pigułki, karty z zaokrągleniem 16 px, naprzemienne jasne i ciemne pasy, ilustracje 4:3.
- **[landing-page-design](https://github.com/elayadesign/ai-design-skills)** – zasady strony lądowania: jedna główna akcja, skala typografii Tailwind, font Geist, skala odstępów, animacje na krzywej `cubic-bezier(0.22, 1, 0.36, 1)`, sekcja z hasłem podświetlanym słowo po słowie.

Czarno-biała paleta z oryginału została zastąpiona zielenią świerku (`#0e3b2e`). Szczegóły w [DESIGN.md](./DESIGN.md).

## Uruchomienie

To czysty HTML, CSS i JavaScript bez budowania. Otwórz `index.html` w przeglądarce albo uruchom lokalny serwer:

```bash
python3 -m http.server 8000
```

Strona działa też od razu na GitHub Pages (Settings → Pages → branch `main`).

## Co jest w środku

| Plik | Zawartość |
|---|---|
| `index.html` | Strona główna: hero z formularzem wyceny, usługi, hasło, nocne przyloty, jak to działa, cennik, opinie, FAQ, końcowe wezwanie do działania |
| `assets/styles.css` | Tokeny kolorów, odstępów i typografii oraz wszystkie komponenty |
| `assets/app.js` | Menu mobilne, animacje przy przewijaniu, wycena i rezerwacja z walidacją, baner cookies |
| `404.html` | Własna strona błędu |
| `polityka-prywatnosci.html`, `regulamin.html` | Wzory dokumentów (do sprawdzenia przez prawnika przed użyciem) |

Formularz liczy cenę w przeglądarce i nie wysyła danych na serwer. W prawdziwym wdrożeniu trzeba go podpiąć np. pod Formspree, Netlify Forms albo własne API.

## Inne firmy, do których pasuje ten układ

Szablon sprawdza się wszędzie tam, gdzie klient zamawia usługę przez krótki formularz „skąd, dokąd, kiedy” i od razu widzi cenę.

| Firma (fikcyjna) | Forma | Branża | Formularz w hero | Kolor zamiast czerni |
|---|---|---|---|---|
| **Halny Transfer**, Zakopane | JDG | Transfery lotniskowe | Lotnisko, adres, data → cena | Zieleń świerku `#0e3b2e` |
| **Przeprowadzki Bałtyk**, Gdańsk | Sp. z o.o., 18 osób | Przeprowadzki | Skąd, dokąd, metraż → wycena | Granat morski `#0b2a4a` |
| **Rowerowy Kurier Wisła**, Kraków | JDG | Kurier rowerowy | Odbiór, dostawa, rozmiar paczki → cena | Bordo `#5c1a2b` |
| **Laweta24 Mazowsze**, Radom | JDG z 3 lawetami | Pomoc drogowa | Lokalizacja auta, cel, typ pojazdu → cena | Grafit z bursztynem `#1f1f1f` / `#d98e04` |
| **Czysto i Kropka**, Wrocław | Sp. z o.o., 25 osób | Sprzątanie mieszkań | Adres, metraż, data → cena | Butelkowa zieleń `#0f4c45` |
| **Szkoła Jazdy Zakręt**, Poznań | JDG | Nauka jazdy | Kategoria, termin startu → cena kursu | Śliwka `#3b1f4a` |
| **Pudełko Smaku**, Łódź | Sp. z o.o., 40 osób | Catering dietetyczny | Kaloryczność, dni, adres → cena | Oliwka `#3d4a1f` |
| **AgroSerwis Kujawy**, Włocławek | Sp. z o.o., 60 osób | Transport i serwis maszyn rolniczych | Maszyna, lokalizacja, termin → wycena | Ciemna zieleń z żółcią `#1e3a1e` / `#e2b714` |

Zmiana firmy to głównie podmiana treści w `index.html` i wartości `--primary`, `--primary-hover` oraz odcieni szarości w `:root` w `assets/styles.css`.

## Licencja

MIT. Firma, osoby, opinie, ceny i dane rejestrowe są zmyślone na potrzeby demonstracji.
