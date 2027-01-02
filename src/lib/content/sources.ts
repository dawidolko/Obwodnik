/*
 * Every document the numbers and rules on the site come from. Each was opened
 * and read on the date given; a claim that no source confirmed was left out.
 */
import type { Lang } from '../site.ts';

export interface Source {
  title: Record<Lang, string>;
  publisher: string;
  url: string;
  gives: Record<Lang, string>;
}

const LATER = '2026-12-23';
const READ_LATER = new Set([
  'building',
  'grid',
  'measuring',
  'networks',
  'symbols',
  'rst',
  'dehn',
  'phoenix',
  'stoen',
  'fif',
  'cables',
  'enea',
  'boxes',
  'elbud',
  'legrand',
  'rcdTimes',
  'boardGuide',
  'examSheet',
  'examGuide',
]);
export const LATEST = '2026-12-30';
const READ_LATEST = new Set([
  'aid',
  'aidPatient',
  'rescue',
  'fire',
  'fireKinds',
  'fireLabel',
  'strip',
  'body',
  'hagerBasics',
  'rcd30',
  'signs',
  'signsWork',
  'buildingLaw',
  'energyLaw',
  'renewables',
  'fronius',
  'charger',
  'chargerCable',
  'chargerGuide',
  'motorSwitch',
  'sew',
  'starDelta',
  'arc',
  'examRules',
  'wage',
  'mcbSheet',
  'contactorSheet',
]);
const NEWER = '2027-01-02';
const READ_NEWER = new Set(['beama']);
export const checkedOn = (id: string): string =>
  READ_NEWER.has(id) ? NEWER : READ_LATEST.has(id) ? LATEST : READ_LATER.has(id) ? LATER : CHECKED;

export const CHECKED = '2026-12-21';

const source = (
  publisher: string,
  url: string,
  pl: [title: string, gives: string],
  en: [title: string, gives: string],
): Source => ({
  publisher,
  url,
  title: { pl: pl[0], en: en[0] },
  gives: { pl: pl[1], en: en[1] },
});

export const SOURCES = {
  rcdTimes: source(
    'protoSmart',
    'https://protosmart.pl/blog/protokoly-i-pomiary/badanie-rcd',
    [
      'Badanie wyłączników różnicowoprądowych: czasy, pomiar i protokół',
      'Czas do 300 ms przy IΔn i 40 ms przy 5 IΔn oraz prąd zadziałania od 0,5 do 1 IΔn, z numerami punktów PN-EN 61008-1.',
    ],
    [
      'Testing residual-current devices: times, measurement and report',
      'Time up to 300 ms at IΔn and 40 ms at 5 IΔn, tripping current from 0.5 to 1 IΔn, with the clauses of PN-EN 61008-1.',
    ],
  ),
  boardGuide: source(
    'Amperio',
    'https://amperio.com.pl/poradnik/schemat-rozdzielnicy-domowej',
    [
      'Schemat rozdzielnicy domowej',
      'Do 10 gniazd i do 20 punktów świetlnych na obwód według N SEP-E-002, typowe pary wyłącznika i przewodu. Samej normy nie czytaliśmy.',
    ],
    [
      'Diagram of a home consumer unit',
      'Up to 10 sockets and up to 20 lighting points per circuit after N SEP-E-002, usual pairs of breaker and cable. We have not read the standard itself.',
    ],
  ),
  examSheet: source(
    'Okręgowa Komisja Egzaminacyjna',
    'https://okemagazyn.blob.core.windows.net/ek212arkusze/ele_02_2021_06_01_SG.pdf',
    [
      'Arkusz egzaminu zawodowego ELE.02, część praktyczna, czerwiec 2021',
      'Czas 180 minut, cztery oceniane rezultaty i przebieg pracy, karta oceny instalacji.',
    ],
    [
      'Sheet of the ELE.02 vocational exam, practical part, June 2021',
      'Time of 180 minutes, four assessed results and the course of work, the assessment card.',
    ],
  ),
  examGuide: source(
    'Centralna Komisja Egzaminacyjna',
    'https://teb.pl/wp-content/uploads/2023/02/Technik_elektryk-1.pdf',
    [
      'Informator o egzaminie zawodowym, technik elektryk 311303',
      'Budowa egzaminu, przykładowe zadanie praktyczne ELE.02 i lista ocenianych rezultatów.',
    ],
    [
      'Guide to the vocational exam, electrical technician 311303',
      'The shape of the exam, a sample practical ELE.02 task and the list of assessed results.',
    ],
  ),
  building: source(
    'Dziennik Ustaw 2026 poz. 1579',
    'https://api.sejm.gov.pl/eli/acts/DU/2026/1579/text.pdf',
    [
      'Rozporządzenie w sprawie warunków technicznych, jakim powinny odpowiadać budynki',
      'Osobne N i PE, wyłączniki, ochrona przeciwprzepięciowa, miejsce licznika, osobne obwody, trasy i tynk nad przewodami, dzwonek, pomiary przed użytkowaniem (§ 187, 189, 191 do 194, 382).',
    ],
    [
      'Regulation on the technical conditions for buildings (Poland)',
      'Separate N and PE, protective devices, surge protection, the place of the meter, separate circuits, cable routes and plaster cover, doorbell, measurements before use (§ 187, 189, 191 to 194, 382).',
    ],
  ),
  qualifications: source(
    'Dziennik Ustaw 2022 poz. 1392',
    'https://eli.gov.pl/api/acts/DU/2022/1392/text.html',
    [
      'Rozporządzenie w sprawie stwierdzania posiadania kwalifikacji',
      'Kto i do jakich prac potrzebuje świadectwa kwalifikacyjnego (§ 4 i 5).',
    ],
    [
      'Regulation on confirming qualifications in the energy field (Poland)',
      'Who needs a qualification certificate and for which work (§ 4 and 5).',
    ],
  ),
  energy: source(
    'Prawo energetyczne, art. 54',
    'https://lexlege.pl/prawo-energetyczne/art-54/',
    ['Ustawa Prawo energetyczne, art. 54', 'Pięć lat ważności świadectw kwalifikacyjnych.'],
    ['Polish Energy Law, article 54', 'Qualification certificates are valid for five years.'],
  ),
  construction: source(
    'Prawo budowlane, art. 62',
    'https://lexlege.pl/prawo-budowlane/art-62/',
    [
      'Ustawa Prawo budowlane, art. 62',
      'Kontrola okresowa co najmniej raz na 5 lat, z badaniem instalacji elektrycznej.',
    ],
    [
      'Polish Construction Law, article 62',
      'Periodic inspection at least every 5 years, including tests of the electrical installation.',
    ],
  ),
  work: source(
    'Dziennik Ustaw 2021 poz. 1210',
    'https://eli.gov.pl/api/acts/DU/2021/1210/text.html',
    [
      'Rozporządzenie w sprawie bezpieczeństwa i higieny pracy przy urządzeniach energetycznych',
      'Kolejność czynności przed pracą przy wyłączonych urządzeniach (§ 25).',
    ],
    [
      'Regulation on health and safety at power equipment (Poland)',
      'The order of steps before work on switched-off equipment (§ 25).',
    ],
  ),
  grid: source(
    'Dziennik Ustaw 2023 poz. 819',
    'https://eli.gov.pl/api/acts/DU/2023/819/text.html',
    [
      'Rozporządzenie w sprawie funkcjonowania systemu elektroenergetycznego',
      'Napięcie 230/400 V, częstotliwość 50 Hz, dopuszczalne odchylenia, zabezpieczenie główne w warunkach przyłączenia.',
    ],
    [
      'Regulation on the operation of the power system (Poland)',
      'Voltage 230/400 V, frequency 50 Hz, the permitted deviations, the main protection in the connection terms.',
    ],
  ),
  eti: source(
    'ETI Polam',
    'https://www.etigroup.eu//images/product_db/levels/pl-PL/3449_TD.pdf',
    [
      'ETI, katalog wyłączników nadprądowych ASTI',
      'Charakterystyki B, C, D, prądy 1,13 i 1,45 In, szerokość modułu 18 mm, szyna TH 35.',
    ],
    [
      'ETI, catalogue of ASTI circuit breakers',
      'Characteristics B, C and D, the 1.13 and 1.45 In currents, module width 18 mm, TH 35 rail.',
    ],
  ),
  elpar: source(
    'Fabryka Kabli Elpar',
    'https://www.elpar.pl/uploads/download/parametry_techniczne_kabli_elektroenergetycznych.pdf',
    [
      'Elpar, parametry techniczne kabli',
      'Obciążalność przewodów, współczynniki temperatury, najmniejsze przekroje, spadki napięcia, wzory doboru.',
    ],
    [
      'Elpar, technical data of power cables',
      'Current-carrying capacity, temperature factors, smallest sizes, voltage drop and the selection formulas.',
    ],
  ),
  networks: source(
    'CKZ nr 1 w Dębicy',
    'https://www.ckznr1.debica.pl/wp-content/uploads/2022/05/Aktualne-przepisy-SEP-do-1kV.pdf',
    [
      'Materiał szkoleniowy: przepisy SEP do 1 kV',
      'Układy TN, TT, IT, czasy wyłączenia, przewód PEN i miejsce jego rozdziału.',
    ],
    [
      'Training material: SEP rules up to 1 kV (Poland)',
      'TN, TT and IT systems, disconnection times, the PEN conductor and where it is split.',
    ],
  ),
  measuring: source(
    'Stowarzyszenie Elektryków Polskich',
    'https://sep.com.pl/opracowania/opracowania_wykonywanie_pomiarow2009.pdf',
    [
      'SEP, wykonywanie pomiarów w instalacjach',
      'Zakres i warunki pomiarów, izolacja, pętla zwarcia, łączniki w przewodach fazowych, faza na lewym styku gniazda, kolejność PEN i mostka w układzie TN-C.',
    ],
    [
      'SEP (Association of Polish Electrical Engineers), carrying out measurements',
      'Scope and conditions of measurements, insulation, fault loop, switches in line conductors, the line on the left contact of a socket, the order of PEN and the bridge in TN-C.',
    ],
  ),
  rcdUse: source(
    'Inżynier Budownictwa',
    'https://inzynierbudownictwa.pl/?p=7401',
    [
      'Inżynier Budownictwa, zastosowanie wyłączników różnicowoprądowych',
      'Ochrona 30 mA dla gniazd do 20 A i wszystkich obwodów w łazience.',
    ],
    [
      'Inżynier Budownictwa magazine, use of residual-current devices',
      '30 mA protection for sockets up to 20 A and for every bathroom circuit.',
    ],
  ),
  bathroom: source(
    'Inżynier Budownictwa',
    'https://inzynierbudownictwa.pl/?p=11855',
    [
      'Inżynier Budownictwa, instalacje w łazienkach',
      'Strefy, stopień ochrony IPX4 w strefach 1 i 2, gniazda poza strefami, prysznic bez brodzika.',
    ],
    [
      'Inżynier Budownictwa magazine, bathroom installations',
      'Zones, IPX4 in zones 1 and 2, sockets outside the zones, showers without a tray.',
    ],
  ),
  bathroomSizes: source(
    'Inżynier Budownictwa',
    'https://inzynierbudownictwa.pl/czy-pralka-moze-stac-obok-prysznica/',
    [
      'Inżynier Budownictwa, czy pralka może stać obok prysznica',
      'Wymiary stref: 225 cm wysokości i 60 cm poza strefą 1.',
    ],
    [
      'Inżynier Budownictwa magazine, can a washing machine stand by a shower',
      'Zone sizes: 225 cm high and 60 cm beyond zone 1.',
    ],
  ),
  zpe: source(
    'Zintegrowana Platforma Edukacyjna',
    'https://zpe.gov.pl/pdf/Pczo06Bsa',
    [
      'ZPE, materiały dla technika elektryka',
      'Kolory żył, oznaczenia przewodów, rodzaje wyłączników różnicowoprądowych.',
    ],
    [
      'Polish education platform ZPE, material for electrical technicians',
      'Conductor colours, cable marking, kinds of residual-current devices.',
    ],
  ),
  hager: source(
    'Hager',
    'https://assets1.sc.hager.com/poland/pdf/25PL128_Ulotka_info%20RCCB.pdf',
    ['Hager, wyłączniki różnicowoprądowe typu A', 'Różnica między typem AC i A.'],
    ['Hager, type A residual-current devices', 'The difference between types AC and A.'],
  ),
  beama: source(
    'BEAMA, March 2025',
    'https://www.beama.org.uk/static/fbf52c82-78e8-4b89-8e7cf271aa9dd8bb/BEAMA-GUIDE-TO-THE-SELECTION-AND-APPLICATION-OF-RESIDUAL-CURRENT-DEVICES-4RCDs5.pdf',
    [
      'BEAMA RCD Handbook (marzec 2025)',
      'Typy wyłączników różnicowoprądowych AC, A i B: prąd przemienny sinusoidalny, pulsujący prąd stały, gładki prąd stały do 6 mA bez utraty czułości dla typu A oraz gładki prąd stały i przemienny nałożony na stały dla typu B (s. 19).',
    ],
    [
      'BEAMA RCD Handbook (March 2025)',
      'Residual-current device types AC, A and B: sinusoidal alternating current, pulsating direct current, smooth direct current up to 6 mA without desensitising type A, and smooth direct current as well as alternating current superimposed on smooth direct current for type B (p. 19).',
    ],
  ),
  abb: source(
    'ABB',
    'https://library.e.abb.com/public/8d7aeb25c10b4a839c43878fa9718de4/FAQ_RCCBs.pdf',
    [
      'ABB, pytania o wyłączniki różnicowoprądowe',
      'Jak często naciskać przycisk TEST, gdy nie mówią o tym przepisy lokalne.',
    ],
    [
      'ABB, frequently asked questions about RCCBs',
      'How often to press the TEST button where no local rule says so.',
    ],
  ),
  symbols: source(
    'INPE nr 144, na stronie Viessmann',
    'https://www.viessmann.edu.pl/wp-content/uploads/RT4_Zalacznik_ELEKTRYKA_Symbole_graficzne-_wg_PN-EN-60617.pdf',
    [
      'Symbole graficzne według PN-EN 60617, tablica INPE',
      'Kształt i numery symboli instalacyjnych (część 11) i obwodowych.',
    ],
    [
      'Graphical symbols after PN-EN 60617, a table of INPE',
      'The shape and numbers of installation symbols (part 11) and circuit symbols.',
    ],
  ),
  rst: source(
    'RST, dr inż. Tomasz Maksimowicz',
    'https://rst.pl/jak-przylaczyc-ogranicznik-przepiec/',
    [
      'Jak przyłączyć ogranicznik przepięć',
      'Typy 1 i 2, kolejność aparatów, przekroje 16 i 6 mm², kiedy nie dobezpieczać.',
    ],
    [
      'How to connect a surge protective device',
      'Types 1 and 2, the order of devices, 16 and 6 mm² conductors, when back-up protection is not needed.',
    ],
  ),
  dehn: source(
    'DEHN',
    'https://strefaklienta.dehn.pl/pliki/publikacje/ds327_producenci_rozdzielnic_pl.pdf',
    [
      'DEHN, materiały dla producentów rozdzielnic',
      'Długość przewodów przyłączeniowych: do 0,5 m, nigdy ponad 1 m.',
    ],
    [
      'DEHN, material for makers of switchboards',
      'Length of the connecting leads: up to 0.5 m, never over 1 m.',
    ],
  ),
  phoenix: source(
    'Phoenix Contact, elektro.info',
    'https://kursy.elektro.info.pl/wp-content/uploads/2020/06/Ograniczniki_przepiec_w_praktyce.pdf',
    [
      'Ograniczniki przepięć w praktyce',
      'Napięcie na długich przewodach, największe zabezpieczenie wstępne, układ V.',
    ],
    [
      'Surge protective devices in practice',
      'Voltage on long leads, the largest upstream protection, the V connection.',
    ],
  ),
  stoen: source(
    'Stoen Operator, 2022',
    'https://eon.pl/-/media/Przetargi/PZ-10472/Zalacznik-nr-3-do-SIWZ---wytyczne-dla-ukladow-pomiarowych.ashx',
    [
      'Stoen Operator, wytyczne przyłączy i układów pomiarowych',
      'Plombowanie, selektywność zabezpieczeń przedlicznikowych, ograniczniki przed licznikiem. Dotyczy sieci w Warszawie.',
    ],
    [
      'Stoen Operator, guidelines for connections and metering',
      'Seals, selectivity of pre-meter protection, surge devices before the meter. It covers the network in Warsaw.',
    ],
  ),
  fif: source(
    'F&F Filipowski',
    'https://fif.com.pl/pliki/0/878/lk-713k-instrukcja-obslugi.pdf',
    [
      'F&F, instrukcja lampki sygnalizacyjnej LK-713K',
      'Zabezpieczenie do 6 A, pobór prądu, przekrój przewodów, montaż.',
    ],
    [
      'F&F, manual of the LK-713K phase lamp',
      'Protection of up to 6 A, current drawn, conductor size, mounting.',
    ],
  ),
  cables: source(
    'Zakłady Kablowe BITNER',
    'https://bitner.com.pl/baza-wiedzy/ukladanie-kabli-w-ziemi-na-podstawie-normy-n-sep-e-004-wybrane-aspekty/',
    [
      'Bitner, układanie kabli w ziemi według N SEP-E-004',
      'Głębokości, warstwy piasku, kolor i położenie folii, oznaczniki.',
    ],
    [
      'Bitner, laying cables in the ground after N SEP-E-004',
      'Depths, layers of sand, colour and position of the tape, markers.',
    ],
  ),
  enea: source(
    'Enea Operator, 2025',
    'https://www.operator.enea.pl/media/2710/elektroenergetyczne-linie-kablowe-niskiego-napiecia-obowiazuje-od-01102025pdf.pdf',
    [
      'Enea Operator, linie kablowe niskiego napięcia',
      'Głębokość w terenie rolnym i leśnym, odległości od kabli i rurociągów za N SEP-E-004:2004.',
    ],
    [
      'Enea Operator, low-voltage cable lines',
      'Depth in farmland and forest, distances from cables and pipes after N SEP-E-004:2004.',
    ],
  ),
  boxes: source(
    'Napięcie, Piotr Bibik',
    'https://www.napiecie.salama.pl/puszka-instalacja-elektryczna/',
    [
      'Puszka, element oprzewodowania budynku',
      'Co znaczy standard 60 mm, głębokości puszek, osadzanie i pierścienie dystansowe.',
    ],
    [
      'The box as part of the wiring of a building',
      'What the 60 mm standard means, depths of boxes, setting them and spacer rings.',
    ],
  ),
  elbud: source(
    'Elbud Impex',
    'https://www.elbud-impex.com.pl/puszki-elektryczne-rodzaje-dobor-montaz/',
    [
      'Puszki elektryczne: rodzaje, dobór i montaż',
      'Rodzaje puszek, stopnie IP44 i IP55, dławnice, złączki do drutu i linki.',
    ],
    [
      'Electrical boxes: kinds, choice and mounting',
      'Kinds of boxes, IP44 and IP55, glands, connectors for solid and stranded cores.',
    ],
  ),
  legrand: source(
    'Legrand',
    'https://assets.legrand.com/pim/NP-FT-GT/LE10060_PL.pdf',
    [
      'Legrand, instrukcja zestawu Céliane with Netatmo',
      'Gniazdo sterowane łącznikiem jako zwykły przypadek instalacji.',
    ],
    [
      'Legrand, manual of the Céliane with Netatmo set',
      'A socket controlled by a switch as an ordinary case of an installation.',
    ],
  ),
  resistors: source(
    'Southern Illinois University',
    'https://engr.siu.edu/staff/spezia/Web150/website/references/Widerstandscode.pdf',
    ['SIU, tablica kodu barwnego rezystorów', 'Cyfry, mnożniki i tolerancje pasków.'],
    ['SIU, resistor colour code chart', 'Digits, multipliers and tolerances of the bands.'],
  ),
  eurostat: source(
    'Eurostat',
    'https://ec.europa.eu/eurostat/databrowser/view/nrg_pc_204/default/table',
    [
      'Eurostat nrg_pc_204, ceny energii dla gospodarstw domowych',
      'Cena w Polsce w pierwszym półroczu 2026: 1,2724 zł/kWh z podatkami, wartość wstępna z 19.10.2026.',
    ],
    [
      'Eurostat nrg_pc_204, electricity prices for households',
      'The price in Poland in the first half of 2026: 1.2724 PLN/kWh with taxes, provisional, published 2026-10-19.',
    ],
  ),
  aid: source(
    'gov.pl',
    'https://www.gov.pl/attachment/7e2e1f2f-2140-4b9d-8a80-67f68ce184a1',
    [
      'Sposób udzielania pierwszej pomocy w wybranych nagłych wypadkach',
      'Porażenie prądem: odłączenie źródła, wezwanie pomocy, 30 uciśnięć i 2 oddechy, 100 do 120 uciśnięć na minutę.',
    ],
    [
      'First aid in selected emergencies (Poland)',
      'Electric shock: cutting off the source, calling for help, 30 compressions and 2 breaths, 100 to 120 compressions a minute.',
    ],
  ),
  aidPatient: source(
    'pacjent.gov.pl',
    'https://pacjent.gov.pl/print/pdf/node/3631',
    [
      'Pierwsza pomoc, poradnik dla pacjenta',
      'Użycie defibrylatora i bezpłatne numery 112, 999, 998 i 997.',
    ],
    [
      'First aid, a guide for patients (Poland)',
      'Using a defibrillator and the free numbers 112, 999, 998 and 997.',
    ],
  ),
  rescue: source(
    'Państwowa Straż Pożarna, 2023',
    'https://www.gov.pl/attachment/b6c345fb-a1d0-4cc3-a25f-595dc538f33b',
    [
      'Ratownictwo medyczne w krajowym systemie ratowniczo-gaśniczym',
      'Konsultacja w szpitalu po każdym porażeniu; mały ślad oparzenia nie mówi o obrażeniach wewnętrznych (tab. 12.2).',
    ],
    [
      'Medical rescue in the national rescue and firefighting system (Poland)',
      'A hospital consultation after every shock; a small burn mark says nothing about injuries inside (table 12.2).',
    ],
  ),
  fire: source(
    'KM PSP Szczecin',
    'https://www.gov.pl/web/kmpsp-szczecin/jak-gasic-gasnica',
    [
      'Jak gasić gaśnicą?',
      'Czym i kiedy gasić samemu, odległość 1 m, kierunek strumienia, zakaz użycia wody.',
    ],
    [
      'How to use a fire extinguisher (Poland)',
      'When to fight a fire yourself and with what, the distance of 1 m, where to aim, no water.',
    ],
  ),
  fireKinds: source(
    'KP PSP Tczew',
    'https://www.gov.pl/web/kppsp-tczew/zasady-uzycia-podrecznego-sprzetu-gasniczego',
    [
      'Zasady użycia podręcznego sprzętu gaśniczego',
      'Gaśnice do urządzeń pod napięciem: proszkowe i śniegowe.',
    ],
    [
      'Using portable fire equipment (Poland)',
      'Extinguishers for live equipment: powder and carbon dioxide.',
    ],
  ),
  fireLabel: source(
    'Instytut Energetyki, projekt CIOP',
    'https://ien.com.pl/images/projekty/CIOP-etap-3---Zalecenia-v1.pdf',
    [
      'Zalecenia: gaszenie urządzeń elektrycznych',
      'Dopuszczenie na etykiecie gaśnicy, zwykle do 1000 V z odległości 1 m; strona DC fotowoltaiki po odłączeniu domu.',
    ],
    [
      'Recommendations: extinguishing electrical equipment (Poland)',
      'The approval on the label, usually up to 1000 V from 1 m; the DC side of a PV system after the house is cut off.',
    ],
  ),
  strip: source(
    'Komenda Główna PSP',
    'https://www.gov.pl/web/kgpsp/bezpieczne-obchodzenie-sie-z-pradem',
    [
      'Bezpieczne obchodzenie się z prądem',
      'Urządzenia dużej mocy poza listwą zasilającą; 16 A przy 230 V to 3680 W.',
    ],
    [
      'Handling electricity safely (Poland)',
      'High-power devices off the power strip; 16 A at 230 V is 3680 W.',
    ],
  ),
  body: source(
    'Instytut Energetyki, program CIOP',
    'https://ien.com.pl/images/projekty/Prezentacja-CIOP---szkolenia.pdf',
    [
      'Prezentacja szkoleniowa: skutki przepływu prądu przez ciało',
      'Strefy od AC-1 do AC-4 i prąd, przy którym trudno puścić przewód, około 10 mA.',
    ],
    [
      'Training slides: effects of current through the body (Poland)',
      'Zones AC-1 to AC-4 and the current from which it is hard to let go, about 10 mA.',
    ],
  ),
  hagerBasics: source(
    'Hager',
    'https://assets1.sc.hager.com/poland/pdf/25PL025_Podstawy%20zabezpiecze%C5%84%20w%20instalacjach%20elektrycznych%20-%20instrukcja%20techniczna.pdf',
    [
      'Podstawy zabezpieczeń w instalacjach elektrycznych (25PL025)',
      'Oznaczenia i typy AC, A, F i B wyłączników różnicowoprądowych, skala skutków prądu, dobór aparatu.',
    ],
    [
      'Basics of protection in electrical installations (25PL025, in Polish)',
      'Markings and types AC, A, F and B of residual-current devices, a scale of the effects of current, choice of the device.',
    ],
  ),
  rcd30: source(
    'Politechnika Łódzka',
    'https://imsi.p.lodz.pl/sites/i25/files/2023-12/ins%20BHP%20A4.pdf',
    [
      'Instrukcja laboratoryjna BHP A4',
      '30 mA jako granica, która przez najwyżej kilka sekund nie zagraża życiu.',
    ],
    [
      'Laboratory manual on safety, A4 (Poland)',
      '30 mA as the limit that for a few seconds at most does not threaten life.',
    ],
  ),
  signs: source(
    'EPFL',
    'https://www.epfl.ch/campus/security-safety/en/lab-safety/useful-documents/pictograms/',
    ['Piktogramy bezpieczeństwa z numerami ISO 7010', 'Znaczenie znaków W012, M021, E003 i F001.'],
    [
      'Safety pictograms with their ISO 7010 numbers',
      'The meaning of signs W012, M021, E003 and F001.',
    ],
  ),
  signsWork: source(
    'SPF Emploi, Belgia',
    'https://emploi.belgique.be/fr/themes/bien-etre-au-travail/lieux-de-travail/signalisation-de-securite-et-de-sante/application-de',
    [
      'Zastosowanie normy ISO 7010 w miejscu pracy',
      'Znaczenie znaku P031: nie zmieniać położenia łącznika.',
    ],
    [
      'Applying ISO 7010 at the workplace (Belgium, in French)',
      'The meaning of sign P031: do not change the position of the switch.',
    ],
  ),
  buildingLaw: source(
    'Dziennik Ustaw 2026 poz. 524',
    'https://api.sejm.gov.pl/eli/acts/DU/2026/524/text.pdf',
    [
      'Prawo budowlane, tekst jednolity',
      'Kontrola instalacji co 5 lat i protokół (art. 62 i 62a), fotowoltaika bez pozwolenia i uzgodnienia powyżej 6,5 kW (art. 29).',
    ],
    [
      'Construction Law, consolidated text (Poland)',
      'A check of the installation every 5 years and its report (art. 62 and 62a), solar panels without a permit and the duties above 6.5 kW (art. 29).',
    ],
  ),
  energyLaw: source(
    'Dziennik Ustaw 2026 poz. 43',
    'https://api.sejm.gov.pl/eli/acts/DU/2026/43/text.pdf',
    [
      'Prawo energetyczne, tekst jednolity',
      'Zgłoszenie mikroinstalacji i 30 dni operatora (art. 7), świadectwa kwalifikacyjne (art. 54).',
    ],
    [
      'Energy Law, consolidated text (Poland)',
      'Notifying a micro-installation and the 30 days of the operator (art. 7), qualification certificates (art. 54).',
    ],
  ),
  renewables: source(
    'Dziennik Ustaw 2026 poz. 68',
    'https://api.sejm.gov.pl/eli/acts/DU/2026/68/text.pdf',
    [
      'Ustawa o odnawialnych źródłach energii',
      'Mikroinstalacja: do 50 kW, sieć poniżej 110 kV (art. 2 pkt 19).',
    ],
    [
      'Act on renewable energy sources (Poland)',
      'A micro-installation: up to 50 kW on a network below 110 kV (art. 2 item 19).',
    ],
  ),
  fronius: source(
    'Fronius',
    'https://manuals.fronius.com/html/4204260302/pl.html',
    [
      'Primo GEN24, instrukcja obsługi',
      'Napięcie na panelach przy każdym świetle; typ i prąd różnicówki dla tego falownika.',
    ],
    [
      'Primo GEN24, operating instructions (in Polish)',
      'Voltage on the panels in any light; the type and current of the residual-current device for this inverter.',
    ],
  ),
  charger: source(
    'go-e',
    'https://go-e.com/fileadmin/Support/Anleitungen/Polisch/instrukcja-montazu-i-obslugi-go-e-charger-core.pdf',
    [
      'go-e Charger CORE, instrukcja montażu i obsługi',
      'Moce 3,7, 7,4, 11 i 22 kW, wykrywanie 6 mA prądu stałego i zabezpieczenia w rozdzielnicy.',
    ],
    [
      'go-e Charger CORE, installation manual (in Polish)',
      'Powers of 3.7, 7.4, 11 and 22 kW, detection of 6 mA DC and the devices needed in the board.',
    ],
  ),
  chargerCable: source(
    'go-e',
    'https://go-e.com/fileadmin/Support/Anleitungen/Polisch/instrukcja-montazu-i-obslugi-go-e-ladowarka-gemini-11-22-kw.pdf',
    [
      'go-e Gemini 11/22 kW, instrukcja',
      'Przykładowe przekroje: 5 x 2,5 mm² dla 11 kW i 5 x 6 mm² dla 22 kW.',
    ],
    [
      'go-e Gemini 11/22 kW, manual (in Polish)',
      'Example cables: 5 x 2.5 mm² for 11 kW and 5 x 6 mm² for 22 kW.',
    ],
  ),
  chargerGuide: source(
    'Urząd Dozoru Technicznego, 2023',
    'https://nowahuta.sep.com.pl/wydarzenia/Materialy/20231212/20231212_dok1.pdf',
    [
      'Stacje i punkty ładowania pojazdów elektrycznych. Przewodnik',
      'Wydzielony obwód (s. 9), kiedy ładowarka jest punktem, a kiedy stacją badaną przez UDT (s. 17 i 31). Kopia na serwerze SEP.',
    ],
    [
      'Charging stations and points for electric vehicles. A guide (Poland)',
      'A circuit of its own (p. 9), when a charger is a point and when a station tested by the inspectorate (p. 17 and 31). A copy on a SEP server.',
    ],
  ),
  motorSwitch: source(
    'ETI Polam',
    'https://www.etipolam.com.pl/images/userfiles/pl-PL/ETI%20POLAM/Wsparcie%20Techniczne/Artykuly/Artykuly2/64_03_2012_MS_18.pdf',
    [
      'Wyłączniki silnikowe MS18',
      'Nastawiany człon przeciążeniowy, człon zwarciowy od 11-krotności nastawy, reakcja na zanik fazy.',
    ],
    [
      'MS18 motor protection switches (in Polish)',
      'An adjustable overload release, a short-circuit release from 11 times the setting, the reaction to a lost phase.',
    ],
  ),
  sew: source(
    'SEW-EURODRIVE, 2025',
    'https://download.sew-eurodrive.com/download/pdf/33091099.pdf',
    [
      'Silniki trójfazowe, instrukcja',
      'Układ zacisków U, V, W na płytce, zwory gwiazdy i trójkąta (s. 269).',
    ],
    [
      'Three-phase motors, operating instructions (in Polish)',
      'The terminals U, V, W on the board, the links of star and delta (p. 269).',
    ],
  ),
  starDelta: source(
    'ETI Polam',
    'https://www.etipolam.com.pl/images/userfiles/pl-PL/ETI%20POLAM/Wsparcie%20Techniczne/Instrukcje/SZR/DTR_gwiazda_trojkat.pdf',
    [
      'Rozrusznik gwiazda-trójkąt, dokumentacja',
      'Prąd i moment trzy razy mniejsze w gwieździe; nastawa przekaźnika 0,58 prądu silnika.',
    ],
    [
      'Star-delta starter, documentation (in Polish)',
      'Current and torque three times lower in star; a relay set to 0.58 of the motor current.',
    ],
  ),
  arc: source(
    'Siemens',
    'https://cache.industry.siemens.com/dl/files/288/109482288/att_870494/v1/5SM6-AFD-units---Primer_4882_201603081324574123.pdf',
    [
      '5SM6, podręcznik o detektorach iskrzenia',
      'Dlaczego łuku szeregowego nie widzi ani wyłącznik nadprądowy, ani różnicowoprądowy (s. 15 i 18).',
    ],
    [
      '5SM6 AFD units, primer',
      'Why neither a breaker nor a residual-current device sees a series arc (p. 15 and 18).',
    ],
  ),
  examRules: source(
    'CKE, 2025',
    'https://cke.gov.pl/images/_EGZAMIN_ZAWODOWY/Formula_2019/Informatory/Informatory_Cz%C4%99%C5%9B%C4%87%20og%C3%B3lna__Formu%C5%82a%202019_akt.28%20VIII%202025.pdf',
    [
      'Informator o egzaminie zawodowym, część ogólna',
      'Część pisemna: 60 minut i 40 zadań (s. 11). Progi 50% i 75% (s. 16).',
    ],
    [
      'Guide to the vocational exam, general part (Poland)',
      'Written part: 60 minutes and 40 questions (p. 11). Pass marks of 50% and 75% (p. 16).',
    ],
  ),
  wage: source(
    'Dziennik Ustaw 2026 poz. 1213',
    'https://api.sejm.gov.pl/eli/acts/DU/2026/1213/text.pdf',
    ['Minimalne wynagrodzenie w 2027 r.', '4950 zł, z czego liczy się opłata za egzamin: 10%.'],
    ['Minimum wage for 2027 (Poland)', 'PLN 4950, the base of the exam fee, which is 10% of it.'],
  ),
  contactorSheet: source(
    'Hager',
    'https://assets.hager.com/step-content/P/PDS_159055343301PL/Document/std.lang.all/ESC225_3301_pl-PL.pdf',
    [
      'ESC225, karta katalogowa stycznika 25 A',
      'Prąd 25 A w kategorii AC-1 i 8,5 A w AC-3 dla silników.',
    ],
    [
      'ESC225, data sheet of a 25 A contactor (in Polish)',
      '25 A in category AC-1 and 8.5 A in AC-3, for motors.',
    ],
  ),
  mcbSheet: source(
    'Hager',
    'https://assets.hager.com/step-content/P/PDS_397598653301PL/Document/std.lang.all/MBN116E_3301_pl-PL.pdf',
    [
      'MBN116E, karta wyłącznika B16',
      'Zdolność 6 kA, prąd przy temperaturach od -15 do 70 °C, moment 2,8 Nm, zaciski 1 do 35 mm².',
    ],
    [
      'MBN116E, data sheet of a B16 breaker (in Polish)',
      'Breaking capacity 6 kA, current at -15 to 70 °C, torque 2.8 Nm, terminals 1 to 35 mm².',
    ],
  ),
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export const HOUSEHOLD_PRICE = 1.2724;
