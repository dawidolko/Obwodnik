# Data sources

Every source below was opened on 2026-12-21. The same list is on the site; its master copy is `src/lib/content/sources.ts`. The site describes rules in its own words and never reproduces a standard.

- **Regulation on the technical conditions for buildings (Poland)** (`building`), Dziennik Ustaw 2026 poz. 1579. Separate N and PE, residual-current devices and circuit breakers, separate circuits, cable routes and plaster cover, doorbell, measurements before use (§ 187, 191 to 194, 382). <https://api.sejm.gov.pl/eli/acts/DU/2026/1579/text.pdf>
- **Regulation on confirming qualifications in the energy field (Poland)** (`qualifications`), Dziennik Ustaw 2022 poz. 1392. Who needs a qualification certificate and for which work (§ 4 and 5). <https://eli.gov.pl/api/acts/DU/2022/1392/text.html>
- **Polish Energy Law, article 54** (`energy`), Prawo energetyczne, art. 54. Qualification certificates are valid for five years. <https://lexlege.pl/prawo-energetyczne/art-54/>
- **Polish Construction Law, article 62** (`construction`), Prawo budowlane, art. 62. Periodic inspection at least every 5 years, including tests of the electrical installation. <https://lexlege.pl/prawo-budowlane/art-62/>
- **Regulation on health and safety at power equipment (Poland)** (`work`), Dziennik Ustaw 2021 poz. 1210. The order of steps before work on switched-off equipment (§ 25). <https://eli.gov.pl/api/acts/DU/2021/1210/text.html>
- **Regulation on the operation of the power system (Poland)** (`grid`), Dziennik Ustaw 2023 poz. 819. Voltage 230/400 V, frequency 50 Hz and the permitted deviations. <https://eli.gov.pl/api/acts/DU/2023/819/text.html>
- **ETI, catalogue of ASTI circuit breakers** (`eti`), ETI Polam. Characteristics B, C and D, the 1.13 and 1.45 In currents, module width 18 mm, TH 35 rail. <https://www.etigroup.eu//images/product_db/levels/pl-PL/3449_TD.pdf>
- **Elpar, technical data of power cables** (`elpar`), Fabryka Kabli Elpar. Current-carrying capacity, temperature factors, smallest sizes, voltage drop and the selection formulas. <https://www.elpar.pl/uploads/download/parametry_techniczne_kabli_elektroenergetycznych.pdf>
- **Training material: SEP rules up to 1 kV (Poland)** (`networks`), CKZ nr 1 w Dębicy. TN, TT and IT systems, disconnection times, the PEN conductor and where it is split. <https://www.ckznr1.debica.pl/wp-content/uploads/2022/05/Aktualne-przepisy-SEP-do-1kV.pdf>
- **SEP (Association of Polish Electrical Engineers), carrying out measurements** (`measuring`), Stowarzyszenie Elektryków Polskich. Scope and conditions of measurements, insulation resistance, fault loop, switches in line conductors. <https://sep.com.pl/opracowania/opracowania_wykonywanie_pomiarow2009.pdf>
- **Inżynier Budownictwa magazine, use of residual-current devices** (`rcdUse`), Inżynier Budownictwa. 30 mA protection for sockets up to 20 A and for every bathroom circuit. <https://inzynierbudownictwa.pl/?p=7401>
- **Inżynier Budownictwa magazine, bathroom installations** (`bathroom`), Inżynier Budownictwa. Zones, IPX4 in zones 1 and 2, sockets outside the zones, showers without a tray. <https://inzynierbudownictwa.pl/?p=11855>
- **Inżynier Budownictwa magazine, can a washing machine stand by a shower** (`bathroomSizes`), Inżynier Budownictwa. Zone sizes: 225 cm high and 60 cm beyond zone 1. <https://inzynierbudownictwa.pl/czy-pralka-moze-stac-obok-prysznica/>
- **Polish education platform ZPE, material for electrical technicians** (`zpe`), Zintegrowana Platforma Edukacyjna. Conductor colours, cable marking, kinds of residual-current devices. <https://zpe.gov.pl/pdf/Pczo06Bsa>
- **Hager, type A residual-current devices** (`hager`), Hager. The difference between types AC and A. <https://assets1.sc.hager.com/poland/pdf/25PL128_Ulotka_info%20RCCB.pdf>
- **ABB, frequently asked questions about RCCBs** (`abb`), ABB. How often to press the TEST button where no local rule says so. <https://library.e.abb.com/public/8d7aeb25c10b4a839c43878fa9718de4/FAQ_RCCBs.pdf>
- **SIU, resistor colour code chart** (`resistors`), Southern Illinois University. Digits, multipliers and tolerances of the bands. <https://engr.siu.edu/staff/spezia/Web150/website/references/Widerstandscode.pdf>
- **Eurostat nrg_pc_204, electricity prices for households** (`eurostat`), Eurostat. The price in Poland in the first half of 2026: 1.2724 PLN/kWh with taxes, provisional, published 2026-10-19. <https://ec.europa.eu/eurostat/databrowser/view/nrg_pc_204/default/table>

## Photographs

`src/lib/content/photos.ts` lists photographs on Wikimedia Commons by part and by chapter, each with its page, title, author and licence as the page on Commons gave them on 2026-12-22. Every picture was looked at and its caption says what it shows. `npm run photos` keeps two scaled WebP copies of each in `public/photos/`, at most 1200 and 480 pixels, otherwise unchanged. The author and the licence stand under each photograph, and all of them are listed on the page of sources. The MIT licence of the code does not cover the photographs: each keeps its own, mostly CC BY-SA. The site loads nothing from Wikimedia. The names on the photograph of the consumer unit (`content/board.ts`) say only what can be read or seen in the picture. The descriptions of the parts in `src/lib/content/parts.ts` are written for this site and name their source on the page of the part.

## Left out because no open source confirmed it

- The lower limit of the tripping current of a residual-current device and its maximum time.
- Thresholds of the effects of alternating current on the human body.
- The side of the line conductor in a socket as a requirement.

## Keeping it fresh

The household price of electricity (`HOUSEHOLD_PRICE`) comes from Eurostat table nrg_pc_204 and changes every half-year. After reading the sources again, change `CHECKED` in `sources.ts`.
