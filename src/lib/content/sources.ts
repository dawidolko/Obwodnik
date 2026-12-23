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

/* Opened or read again for the chapters added after the review. */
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
export const checkedOn = (id: string): string => (READ_LATER.has(id) ? LATER : CHECKED);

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
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export const HOUSEHOLD_PRICE = 1.2724;
