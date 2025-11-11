Fáza 1: Príprava Projektu a Definícia Dátovej Štruktúry (Základy)
Toto je najdôležitejšia časť. Ak tu spravíme chyby, bude nás to prenasledovať celý čas.
Inicializácia Projektu:
Vytvoríme nový Next.js projekt pomocou príkazu npx create-next-app@latest.
Počas inštalácie zvolíme TypeScript – je nevyhnutný pre robustnosť a predchádzanie chybám.
Nainštalujeme a nakonfigurujeme Tailwind CSS a shadcn/ui podľa ich oficiálnej dokumentácie.
Definícia Dátových Modelov (TypeScript Interfejsy):
Musíme presne zadefinovať, ako budú naše dáta vyzerať. Vytvoríme si súbor types.ts (alebo podobný), kde zadefinujeme štruktúry. Pre začiatok budeme pracovať s mockovacími (fiktívnymi) dátami priamo v kóde, aby sme sa nemuseli trápiť s databázou.
TestCase (Testovací Scenár):
id: unikátny identifikátor (string alebo number)
title: názov testu (napr. "ITC_953_WET_Delivery_confirmation...")
description: krátky popis
responsible: kto je zodpovedný (string)
status: 'Passed' | 'Failed' | 'InProgress' | 'NotStarted'
dateCompleted: dátum ukončenia (string alebo Date)
steps: pole objektov typu TestStep
TestStep (Krok Testu):
id: unikátny identifikátor v rámci testu
description: popis kroku
expectedResult: očakávaný výsledok
actualResult: screenshot alebo text (string, URL obrázku)
status: 'Passed' | 'Failed' | 'InProgress'
comment: voliteľný komentár
Základná Štruktúra Adresárov:
Vytvoríme si prehľadnú štruktúru. Napríklad:
/app - hlavný adresár pre stránky (Next.js App Router)
/components - pre znovupoužiteľné React komponenty (napr. tlačidlo, modálne okno)
/data - tu si dočasne uložíme naše fiktívne dáta (mock-tests.ts)
/types - pre naše TypeScript definície
Fáza 2: Vývoj UI - Prehľad Testov a Detail Testu (Vizualizácia)
Teraz premeníme dáta na niečo, na čo sa dá pozerať a klikať.
Hlavná Stránka (Dashboard):
Vytvoríme tabuľku (použijeme komponent z shadcn/ui) zobrazujúcu zoznam všetkých testovacích scenárov z našich fiktívnych dát.
Stĺpce: Názov, Status (farebne odlíšený – badge/štítok), Zodpovedný, Dátum ukončenia, Akcie (tlačidlo "Detail").
Pridáme základné filtre nad tabuľkou: filtrovanie podľa statusu a vyhľadávanie podľa názvu.
Stránka Detailu Testu:
Po kliknutí na "Detail" sa načíta nová stránka, ktorá zobrazí všetky informácie o danom TestCase.
Zobrazíme hlavičku testu (názov, popis, zodpovedný atď.).
Pod hlavičkou bude zoznam všetkých krokov (TestStep) v tabuľkovej forme.
Každý riadok kroku bude obsahovať: popis, očakávaný výsledok, náhľad obrázku (actualResult), status (ako dropdown/prepínač) a tlačidlo na pridanie komentára.
Modálne Okno pre Obrázky:
Po kliknutí na náhľad obrázku v detaile testu sa otvorí modálne okno (komponent Dialog z shadcn/ui).
V modálnom okne bude obrázok vo väčšom rozlíšení s možnosťou priblíženia a oddialenia (na to budeme musieť použiť jednoduchú knižnicu alebo vlastný kód).
Fáza 3: Implementácia Interaktivity a Logiky (Funkčnosť)
Oživíme statické stránky.
Zmena Statusu Kroku:
Implementujeme logiku, aby používateľ mohol v detaile testu zmeniť status každého kroku (Passed, Failed, InProgress).
Status celého testovacieho scenára (TestCase) sa bude automaticky prepočítavať:
Ak je čo i len jeden krok "Failed", celý test je "Failed".
Ak sú všetky kroky "Passed", celý test je "Passed".
Ak nie sú všetky kroky "Passed" a žiadny nie je "Failed", test je "InProgress".
Správa Stavov (State Management):
Pre jednoduchú aplikáciu nám bude stačiť React-ový useState a useContext na zdieľanie stavu medzi komponentmi. Nemusíme hneď siahať po zložitých riešeniach ako Redux.
Vytváranie Testov zo Šablóny (Modularita):
Vytvoríme si preddefinovanú štruktúru (šablónu) testu v našich dátach.
Na hlavnej stránke pridáme tlačidlo "Vytvoriť nový test".
Po kliknutí sa vytvorí kópia šablóny, ktorú si môže používateľ upraviť. Toto je zatiaľ len klientská operácia, neukladáme to permanentne.
Fáza 4: Pokročilé Funkcie a Dokončenie (Pridaná Hodnota)
Export do PDF/Tlač:
Na stránke detailu testu pridáme tlačidlo "Exportovať".
Vytvoríme špeciálnu CSS štylizáciu pre tlač, ktorá skryje navigačné prvky a naformátuje stránku do podoby reportu (landscape, ako si spomínal). Toto je jednoduchšia cesta ako generovanie PDF na strane klienta.
Použijeme @media print v CSS, aby sme dosiahli požadovaný vzhľad pri tlači (alebo "Uložiť ako PDF").
Nasadenie (Deployment):
Keď budeme mať funkčný prototyp, môžeme ho nasadiť na niektorú z free hostingových služieb.
Vercel je ideálna voľba, pretože je priamo od tvorcov Next.js. Nasadenie je extrémne jednoduché – prepojíme náš Git repozitár a Vercel sa postará o zvyšok.
Alternatívy: Netlify, GitHub Pages.
Budúcnosť a Kritické Úvahy:
Perzistencia Dát: Momentálne budeme pracovať s fiktívnymi dátami v kóde. To znamená, že po každom obnovení stránky sa zmeny stratia. V ďalšom kroku by sme museli dáta ukladať, napr. do localStorage prehliadača (jednoduché), alebo implementovať reálny backend s databázou (napr. Supabase, Firebase, alebo vlastné API), aby dáta boli trvalé a zdieľané medzi používateľmi.
Autentifikácia: Zatiaľ neriešime prihlasovanie. Každý, kto má odkaz, uvidí aplikáciu.
Nahrávanie Obrázkov: Namiesto pevných odkazov na obrázky by sme v budúcnosti potrebovali riešiť ich nahrávanie, napr. na cloudové úložisko ako Cloudinary alebo AWS S3.







Dokončenie CRUD pre Kroky: Implementovať pridávanie, mazanie a editáciu krokov, ako sme si práve popísali. Toto je najvyššia priorita.
CRUD pre Testovacie Scenáre: Na hlavnej stránke pridať tlačidlo "Create New Test Case", ktoré otvorí formulár na vytvorenie úplne nového testu. Tiež pridať možnosť test vymazať.
Správa Obrázkov:
Nahrávanie: V detaile kroku pridať tlačidlo "Upload Image", ktoré umožní nahrať súbor z počítača.
Backend: Súbor sa nahrá do Supabase Storage (ich ekvivalent AWS S3).
Frontend: Po úspešnom nahratí sa URL obrázku uloží do poľa imageGallery v databáze.
Mazanie: K náhľadom obrázkov pridať ikonu "x" na ich odstránenie.
Autentifikácia a Používatelia:
Implementovať prihlasovanie cez email a heslo pomocou Supabase Auth.
Vytvoriť prihlasovaciu stránku.
Upraviť databázu tak, aby každý test a krok vedel, ktorý používateľ ho vytvoril alebo upravil (created_by, updated_by).
Namiesto hardkódovaného mena "Vitek Tomas" v histórii budeme používať meno prihláseného používateľa.
"Polishing" a UX Vylepšenia:
Notifikácie: Po úspešnom uložení poznámok zobraziť malú notifikáciu "Notes saved!" (použijeme komponent Toast z shadcn).
Lepšie Formuláre: Použiť knižnicu ako react-hook-form na validáciu formulárov.
Vylepšenie Prehliadača Obrázkov: Implementovať tvoj nápad s dynamickou veľkosťou modálneho okna.
Real-time Aktualizácie: (Pokročilé) Použiť Supabase Realtime Subscriptions, aby sa zmeny prejavili ostatným používateľom okamžite, bez nutnosti obnoviť stránku.