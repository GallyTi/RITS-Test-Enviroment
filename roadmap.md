## Roadmap pre RITS-Test-Environment

Táto roadmapa je navrhnutá tak, aby poskytla štruktúrovaný prístup k vývoju projektu RITS-Test-Environment, pričom sa zameriava na postupné budovanie základných funkcionalít a následné rozširovanie o pokročilé funkcie a integrácie.

### Fáza 1: Základná správa testov a používateľská základňa (Core Foundation)

**Cieľ:** Vytvoriť stabilný základ pre správu testov a používateľov, ktorý umožní základné fungovanie systému.

**Kľúčové Funkcionality:**

*   **Správa používateľov a prístupu:**
    *   Implementácia robustného bezpečnostného mechanizmu.
    *   Definovanie a implementácia rolí (napr. administrátor, tester, biznis používateľ) a prístupových práv.
    *   Možnosť registrácie a správy viacerých používateľov.
*   **Základná správa testov:**
    *   Vytvorenie štruktúry pre definovanie a organizáciu testovacích sád a epikov.
    *   Funkcionalita pre prioritizáciu a označovanie testov.
    *   Možnosť prepojenia súvisiacich testov (cross-connections).
    *   Definovanie a podpora rôznych typov testov (UAT, ITC, atď.).

**Očakávaný Výstup Fázy 1:**
*   Funkčný systém pre správu používateľov s rolami a prístupovými právami.
*   Základná platforma pre vytváranie, organizovanie a prepojovanie testov.

### Fáza 2: Reportovanie, Komunikácia a UI/UX Vylepšenia (Enhancements & Collaboration)

**Cieľ:** Zlepšiť prehľadnosť testovacích procesov, zaviesť základné komunikačné nástroje a optimalizovať používateľské rozhranie.

**Kľúčové Funkcionality:**

*   **Reportovanie a sledovanie:**
    *   Generovanie reportov o stave testov, posledných zmenách a zodpovedných osobách.
    *   Vizualizácia stavu testov (napr. "kankán" zobrazenie pre otestované/neotestované).
    *   Integrácia tlačidla pre hlásenie chýb priamo z testovacieho prostredia s možnosťou priloženia obrázkov a záznamu času.
    *   Sledovanie zodpovedných osôb za neúspešné testy.
*   **Komunikácia a spolupráca:**
    *   Vytvorenie centralizovaného systému pre správu problémov a komunikáciu, ktorý nahradí e-mailovú komunikáciu.
*   **UI/UX a produktivita:**
    *   Optimalizácia používateľského rozhrania pre mobilné zariadenia (mobile-friendly design).
    *   Vytvorenie úvodnej stránky (frontpage) s prehľadom úloh, stavu a osobným poznámkovým blokom.

**Očakávaný Výstup Fázy 2:**
*   Zlepšená transparentnosť testovacích procesov prostredníctvom reportov a vizualizácií.
*   Efektívnejšia interná komunikácia a správa problémov.
*   Intuitívnejšie a prístupnejšie používateľské prostredie.

### Fáza 3: Pokročilé Funkcie a Externé Integrácie (Advanced Features & Integrations)

**Cieľ:** Rozšíriť funkcionalitu systému o pokročilé nástroje pre správu testov a integrovať ho s externými platformami pre zvýšenie efektivity.

**Kľúčové Funkcionality:**

*   **Pokročilá správa testov:**
    *   Možnosť importu testov z externých súborov (napr. XLS) a prepojenie odpovedí/stĺpcov na testovacie prípady.
    *   Funkcionalita pre kopírovanie a duplikovanie testov pre rýchlejšie vytváranie.
*   **Rozšírená komunikácia a automatizácia:**
    *   Automatické posielanie správ na MS Teams pre zodpovedné osoby pri zmenách stavu (napr. "Inprogress responsible").
    *   Komplexný systém upozornení (denné, e-mailové) pre rôzne udalosti v systéme.
    *   Integrácia s Outlookom a MS Teams pre bezproblémovú komunikáciu.
*   **Nástroje pre administrátorov:**
    *   Časovač pre administrátorov na sledovanie času stráveného na problémoch, kto na čom pracuje a na koho sa čaká.
*   **Budúce Integrácie (Next Iterations):**
    *   Integrácia s Confluence pre dokumentáciu.
    *   Integrácia s nástrojmi pre plánovanie projektov (Project Planner).
    *   Integrácia s nástrojmi pre správu požiadaviek (Demand Manager).

**Očakávaný Výstup Fázy 3:**
*   Vysoko efektívny systém pre správu testov s pokročilými funkciami.
*   Plne integrované komunikačné kanály.
*   Nástroje pre detailné sledovanie a optimalizáciu práce administrátorov.
*   Pripravenosť na ďalšie rozšírenia a integrácie s podnikovými systémami.