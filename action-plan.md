# Akčný Plán: RITS-Test-Environment

Tento dokument slúži ako centrálny a jednotný backlog pre vývoj aplikácie. Konsoliduje všetky požiadavky z `roadmap.md`, `roadmapa.md` a `coms.html` do jedného akčného plánu, rozdeleného podľa priorít a logických celkov.

---

### Blok 1: Okamžité Vylepšenia "Quality of Life" (Quick Wins)

*Cieľ: Implementovať malé, ale vysoko hodnotné funkcie, ktoré okamžite zlepšia používateľský zážitok a efektivitu.*

-   **[ ] A. Editácia "in-line"**: Možnosť meniť názvy a popisy testov a krokov priamo na mieste, bez nutnosti otvárať editačné okno.
-   **[ ] B. Vlajky (Flagging)**: Jednoduchá možnosť označiť test ako "Dôležitý" (Important/Urgent) pre lepšiu vizuálnu orientáciu.
-   **[ ] C. Duplikovanie Testu**: Pridať tlačidlo "Klonovať", ktoré vytvorí kópiu existujúceho testu ako šablónu pre nový test.
-   **[ ] D. Podrobnejší Audit Trail**: Zobrazovať, kto a kedy naposledy upravil test/krok (čiastočne existuje, treba rozšíriť o detaily ako pridanie obrázku).

---

### Blok 2: Vylepšenie Správy Statusov a Procesov

*Cieľ: Spresniť a čiastočne zautomatizovať procesy okolo testovania pre lepšiu prehľadnosť a menej manuálnej práce.*

-   **[ ] A. Vylepšené Statusy**: Rozšíriť status `Failed` o pod-statusy (napr. `Failed - Blocked`, `Failed - Awaiting Retest`).
-   **[ ] B. Automatické Zmeny Statusov**:
    -   Ak je aspoň jeden krok `Passed`, zmeniť celkový status z `Not Started` na `In Progress`.
    -   Automatické označenie ako `On Hold`, ak je test neaktívny viac ako X dní (napr. 2 dni).
-   **[ ] C. Retest Flag**: Možnosť explicitne označiť test, že je potrebný jeho retest.
-   **[ ] D. Zodpovednosť za Statusy**:
    -   Priradiť a sledovať zodpovednú osobu za testy v statuse `Failed` (Failed responsible).
    -   Priradiť a sledovať zodpovednú osobu za testy v statuse `In Progress` (Inprogress responsible).

---

### Blok 3: Reportovanie, Komunikácia a UI/UX

*Cieľ: Zlepšiť transparentnosť, zefektívniť komunikáciu a spríjemniť používanie aplikácie na rôznych zariadeniach.*

-   **[ ] A. Reporty a Dashboardy**:
    -   Generovanie reportov o stave testov, posledných zmenách a zodpovedných osobách.
    -   Vizuálny prehľad stavu testov (Kanban/“kankán” view).
-   **[ ] B. Hlásiaci Nástroj (Bug Button)**: Integrovať tlačidlo pre rýchle hlásenie chýb priamo z testu s možnosťou priložiť obrázky a záznam času.
-   **[ ] C. Centralizovaný Komunikačný Systém**: Vytvoriť interný systém pre správu problémov a komunikáciu, ktorý nahradí e-maily.
-   **[ ] D. Mobile-Friendly Design**: Optimalizovať používateľské rozhranie pre mobilné zariadenia.
-   **[ ] E. Úvodná Stránka (Frontpage)**: Vytvoriť personalizovanú úvodnú stránku s prehľadom úloh, stavu a osobným poznámkovým blokom.

---

### Blok 4: Pokročilé Funkcie a Externé Integrácie

*Cieľ: Rozšíriť systém o pokročilé funkcionality a prepojiť ho s kľúčovými externými nástrojmi.*

-   **[ ] A. Správa Testov**:
    -   Vytvorenie testovacích sád a epikov pre lepšiu organizáciu.
    -   Možnosť prepojenia súvisiacich testov (cross-connections).
    -   Podpora rôznych typov testov (UAT, ITC, atď.).
    -   Import testov z externých súborov (XLS) s mapovaním stĺpcov.
-   **[ ] B. Správa Používateľov a Prístupu**:
    -   Implementácia rolí (administrátor, tester, biznis používateľ) a prístupových práv.
    -   Možnosť hromadnej správy používateľov.
-   **[ ] C. Automatizované Notifikácie**:
    -   Automatické posielanie správ na MS Teams alebo Outlook pri zmenách (napr. priradenie zodpovednosti).
    -   Komplexný systém upozornení (denné sumáre, e-mailové notifikácie).
-   **[ ] D. Nástroje pre Administrátorov**:
    -   Časovač na sledovanie času stráveného na riešení problémov, vrátane prehľadu, kto na čom pracuje a na koho sa čaká.
-   **[ ] E. Externé Integrácie (Next Iterations)**:
    -   Integrácia s Jira/GitHub pre prepojenie testov s "issues".
    -   Integrácia s Confluence pre dokumentáciu.
    -   Integrácia s nástrojmi pre plánovanie (Project Planner) a správu požiadaviek (Demand Manager).

---
