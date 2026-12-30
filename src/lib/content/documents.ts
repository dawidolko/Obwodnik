/*
 * The shelf of original documents: acts, standards, data sheets, exam guides
 * and papers of network operators. Every address was opened on LATEST and the
 * page numbers are those of the PDF. Standards are paid, so only their numbers,
 * subjects and languages stand here, as the PKN catalogue gave them.
 * copy: The file lies at a distributor or on a mirror, not at the publisher.
 * look: What to open it for, so that nobody has to read all of it.
 */
import type { Both } from '../drills/types.ts';
import type { SHOTS } from './photos.ts';

export type Shelf = 'start' | 'sheets' | 'law' | 'exam' | 'grid';
export const SHELVES: Shelf[] = ['start', 'sheets', 'law', 'exam', 'grid'];

export interface Doc {
  id: string;
  shelf: Shelf;
  title: Both;
  publisher: string;
  url: string;
  code: 'PL' | 'EN' | 'DE';
  pages?: number;
  photo?: keyof typeof SHOTS;
  copy?: true;
  look: Both[];
}

const HAGER = 'https://assets.hager.com/step-content/P';
const SEJM = 'https://api.sejm.gov.pl/eli/acts/DU';
const CKE = 'https://cke.gov.pl/images/_EGZAMIN_ZAWODOWY/Formula_2019/Informatory';

export const DOCS: Doc[] = [
  {
    id: 'protection-basics',
    shelf: 'start',
    title: [
      'Podstawy zabezpieczeń w instalacjach elektrycznych',
      'Basics of protection in electrical installations',
    ],
    publisher: 'Hager',
    url: 'https://assets1.sc.hager.com/poland/pdf/25PL025_Podstawy%20zabezpiecze%C5%84%20w%20instalacjach%20elektrycznych%20-%20instrukcja%20techniczna.pdf',
    code: 'PL',
    pages: 74,
    photo: 'rcdAbb',
    look: [
      ['str. 8: co znaczą napisy na różnicówce', 'p. 8: what the marks on an RCD mean'],
      ['str. 9: typy AC, A, F i B', 'p. 9: types AC, A, F and B'],
      ['str. 24: gdzie potrzebne jest 30 mA', 'p. 24: where 30 mA is needed'],
    ],
  },
  {
    id: 'measuring-guide',
    shelf: 'start',
    title: [
      'Wykonywanie sprawdzań odbiorczych i okresowych',
      'Initial and periodic verification of installations',
    ],
    publisher: 'SEP, F. Łasak',
    url: 'https://sep.com.pl/opracowania/opracowania_wykonywanie_pomiarow-2021.pdf',
    code: 'PL',
    pages: 100,
    photo: 'clampMeter',
    look: [
      ['str. 2: tabela kolorów żył', 'p. 2: a table of core colours'],
      ['str. 21: ciągłość przewodu ochronnego', 'p. 21: continuity of the protective conductor'],
      ['str. 45: sprawdzanie różnicówek', 'p. 45: testing RCDs'],
    ],
  },
  {
    id: 'surge-guide',
    shelf: 'start',
    title: ['Ochrona przeciwprzepięciowa', 'Surge protection'],
    publisher: 'Hager',
    url: 'https://assets1.sc.hager.com/poland/pdf/26PL023_SPD_web.pdf',
    code: 'PL',
    pages: 15,
    photo: 'railBoard',
    look: [
      ['str. 5: gdzie trafia typ 1, 2 i 3', 'p. 5: where types 1, 2 and 3 go'],
      ['str. 7: jak krótkie mają być przewody', 'p. 7: how short the leads must be'],
      ['str. 8: przykład domu', 'p. 8: an example of a house'],
    ],
  },
  {
    id: 'mcb',
    shelf: 'sheets',
    title: ['Wyłącznik nadprądowy B16, MBN116E', 'Circuit breaker B16, MBN116E'],
    publisher: 'Hager',
    url: `${HAGER}/PDS_397598653301PL/Document/std.lang.all/MBN116E_3301_pl-PL.pdf`,
    code: 'PL',
    pages: 2,
    photo: 'mcbHager',
    look: [['Czytamy ją razem wyżej na tej stronie', 'We read it together higher on this page']],
  },
  {
    id: 'rcd',
    shelf: 'sheets',
    title: ['Różnicówka 40 A, 30 mA, typ A, CDS440D', 'RCD 40 A, 30 mA, type A, CDS440D'],
    publisher: 'Hager',
    url: `${HAGER}/PDS_157329543301PL/Document/std.lang.all/CDS440D_3301_pl-PL.pdf`,
    code: 'PL',
    pages: 2,
    photo: 'rcdEti',
    look: [
      [
        'Prąd różnicowy i typ to dwa osobne wiersze',
        'Residual current and type are two separate rows',
      ],
      ['Cztery moduły szerokości', 'Four modules wide'],
    ],
  },
  {
    id: 'rcbo',
    shelf: 'sheets',
    title: ['Wyłącznik kombinowany B16, 30 mA, ADS916D', 'RCBO B16, 30 mA, ADS916D'],
    publisher: 'Hager',
    url: `${HAGER}/PDS_846281293301PL/Document/std.lang.all/ADS916D_3301_pl-PL.pdf`,
    code: 'PL',
    pages: 2,
    look: [
      ['Charakterystyka B i typ A w jednym aparacie', 'Curve B and type A in one device'],
      ['Dwa moduły zamiast trzech', 'Two modules in place of three'],
    ],
  },
  {
    id: 'spd',
    shelf: 'sheets',
    title: ['Ogranicznik przepięć T1+T2+T3, SPA212', 'Surge arrester T1+T2+T3, SPA212'],
    publisher: 'Hager',
    url: `${HAGER}/PDS_394316973301PL/Document/std.lang.all/SPA212_3301_pl-PL.pdf`,
    code: 'PL',
    pages: 2,
    photo: 'surge',
    look: [
      ['Napięcie, które zostaje za aparatem: 1,5 kV', 'The voltage left after it: 1.5 kV'],
      ['Największe dozwolone zabezpieczenie: 160 A', 'The largest fuse allowed: 160 A'],
    ],
  },
  {
    id: 'contactor',
    shelf: 'sheets',
    title: ['Stycznik 25 A, 2 zestyki, ESC225', 'Contactor 25 A, 2 contacts, ESC225'],
    publisher: 'Hager',
    url: `${HAGER}/PDS_159055343301PL/Document/std.lang.all/ESC225_3301_pl-PL.pdf`,
    code: 'PL',
    pages: 2,
    photo: 'contactorDin',
    look: [
      [
        'Grzałka: 25 A (AC-1). Silnik: tylko 8,5 A (AC-3)',
        'A heater: 25 A (AC-1). A motor: only 8.5 A (AC-3)',
      ],
      ['Trwałość: 30 000 łączeń', 'Life: 30,000 operations'],
    ],
  },
  {
    id: 'switch',
    shelf: 'sheets',
    title: ['Łącznik schodowy 10 AX, WDEM3036', 'Two-way switch 10 AX, WDEM3036'],
    publisher: 'Hager',
    url: `${HAGER}/PDS_818749833301PL/Document/std.lang.all/PDS_WDEM3036_3301_pl-PL.pdf`,
    code: 'PL',
    pages: 1,
    photo: 'switchPl',
    look: [
      ['Osobny limit dla lamp LED: 100 W', 'A separate limit for LED lamps: 100 W'],
      ['IP20, czyli do suchego pokoju', 'IP20, so for a dry room'],
    ],
  },
  {
    id: 'wago',
    shelf: 'sheets',
    title: ['Złączka z dźwigniami 221-413', 'Lever connector 221-413'],
    publisher: 'WAGO',
    url: 'https://asset.conrad.com/media10/add/160267/c1/-/de/001188440DS01/datasheet-1188440-wago-221-413-50-221-connector-clip-flexible-014-4-mm-fixed-02-4-mm-number-of-pins-num-3-50-pcs-transparent-o.pdf',
    code: 'DE',
    pages: 7,
    photo: 'wago221',
    copy: true,
    look: [
      ['Odizoluj 11 mm żyły', 'Strip 11 mm of the core'],
      ['32 A, drut od 0,2 do 4 mm²', '32 A, solid core from 0.2 to 4 mm²'],
    ],
  },
  {
    id: 'ydyp',
    shelf: 'sheets',
    title: ['Przewód YDYp 450/750 V', 'YDYp cable 450/750 V'],
    publisher: 'NKT',
    url: 'https://www.nkt.com/products/low-voltage-cable/building-wires/nkt-instal-plus-ydyp-450-750-v',
    code: 'EN',
    photo: 'cableColours',
    look: [
      ['Żyła może mieć najwyżej 70°C', 'The core may reach 70°C at most'],
      ['Nie układać poniżej -5°C', 'Do not lay it below -5°C'],
      ['Promień gięcia: 4 średnice', 'Bending radius: 4 diameters'],
    ],
  },
  {
    id: 'yky',
    shelf: 'sheets',
    title: ['Kabel ziemny YKY 0,6/1 kV', 'Underground cable YKY 0.6/1 kV'],
    publisher: 'Eltrim',
    url: 'https://megawat-elektrohurt.pl/templates/images/files/56111/1716213605-yky-yky-zo-0-6-1-kv-eltrim-k.pdf',
    code: 'PL',
    pages: 5,
    copy: true,
    look: [
      ['Promień gięcia: od 12 do 15 średnic', 'Bending radius: 12 to 15 diameters'],
      ['Tabela dla każdego przekroju', 'A table for every cross-section'],
    ],
  },
  {
    id: 'tester',
    shelf: 'sheets',
    title: ['Próbnik napięcia testo 750, instrukcja', 'Voltage tester testo 750, manual'],
    publisher: 'Testo',
    url: 'https://static.testo.com/image/upload/Instruction-manual-and-Software/Instruction-manuals/testo-750-pl-instrukcja-obs%C5%82ugi.pdf',
    code: 'PL',
    pages: 14,
    look: [
      ['str. 7: kategoria CAT IV 600 V', 'p. 7: category CAT IV 600 V'],
      [
        'str. 10: sprawdź przyrząd przed pomiarem i po nim',
        'p. 10: test the tester before and after',
      ],
    ],
  },
  {
    id: 'building',
    shelf: 'law',
    title: [
      'Warunki techniczne budynków, Dz.U. 2026 poz. 1579',
      'Technical conditions for buildings, Dz.U. 2026 item 1579',
    ],
    publisher: 'Dziennik Ustaw',
    url: `${SEJM}/2026/1579/text.pdf`,
    code: 'PL',
    pages: 214,
    look: [
      ['§ 187: co musi mieć instalacja w budynku', '§ 187: what an installation must have'],
      ['§ 303 do 310: fotowoltaika', '§ 303 to 310: photovoltaics'],
      [
        'Obowiązuje od 1 grudnia 2026. Projekt zaczęty wcześniej może iść po staremu (§ 394)',
        'In force since 1 December 2026. A project begun earlier may follow the old rules (§ 394)',
      ],
    ],
  },
  {
    id: 'construction',
    shelf: 'law',
    title: ['Prawo budowlane, Dz.U. 2026 poz. 524', 'Building law, Dz.U. 2026 item 524'],
    publisher: 'Dziennik Ustaw',
    url: `${SEJM}/2026/524/text.pdf`,
    code: 'PL',
    pages: 95,
    look: [
      [
        'art. 62: przegląd instalacji co 5 lat',
        'art. 62: a check of the installation every 5 years',
      ],
      ['art. 62a: co stoi w protokole', 'art. 62a: what the report holds'],
    ],
  },
  {
    id: 'energy',
    shelf: 'law',
    title: ['Prawo energetyczne, Dz.U. 2026 poz. 43', 'Energy law, Dz.U. 2026 item 43'],
    publisher: 'Dziennik Ustaw',
    url: `${SEJM}/2026/43/text.pdf`,
    code: 'PL',
    pages: 229,
    look: [
      ['art. 54: świadectwo kwalifikacyjne', 'art. 54: the qualification certificate'],
      ['art. 7: zgłoszenie mikroinstalacji', 'art. 7: notifying a micro-installation'],
    ],
  },
  {
    id: 'qualifications',
    shelf: 'law',
    title: [
      'Kwalifikacje przy urządzeniach i sieciach, Dz.U. 2022 poz. 1392',
      'Qualifications for power equipment, Dz.U. 2022 item 1392',
    ],
    publisher: 'Dziennik Ustaw',
    url: `${SEJM}/2022/1392/text.pdf`,
    code: 'PL',
    pages: 17,
    look: [
      ['§ 6: o co pyta komisja', '§ 6: what the commission asks about'],
      ['§ 5: do czego świadectwo nie jest potrzebne', '§ 5: what needs no certificate'],
    ],
  },
  {
    id: 'work',
    shelf: 'law',
    title: [
      'BHP przy urządzeniach energetycznych, Dz.U. 2021 poz. 1210',
      'Safety at work on power equipment, Dz.U. 2021 item 1210',
    ],
    publisher: 'Dziennik Ustaw',
    url: `${SEJM}/2021/1210/text.pdf`,
    code: 'PL',
    pages: 11,
    look: [['Kolejność czynności przed pracą', 'The order of steps before work']],
  },
  {
    id: 'exam-electrician',
    shelf: 'exam',
    title: ['Informator: elektryk (ELE.02)', 'Exam guide: electrician (ELE.02)'],
    publisher: 'CKE',
    url: `${CKE}/Elektryk.pdf`,
    code: 'PL',
    pages: 26,
    look: [['Wymagania i przykładowe zadania', 'Requirements and sample tasks']],
  },
  {
    id: 'exam-technician',
    shelf: 'exam',
    title: [
      'Informator: technik elektryk (ELE.02 i ELE.05)',
      'Exam guide: electrical technician (ELE.02 and ELE.05)',
    ],
    publisher: 'CKE',
    url: `${CKE}/Technik_elektryk.pdf`,
    code: 'PL',
    pages: 50,
    look: [
      ['od str. 6: ELE.02', 'from p. 6: ELE.02'],
      ['od str. 27: ELE.05', 'from p. 27: ELE.05'],
    ],
  },
  {
    id: 'exam-general',
    shelf: 'exam',
    title: ['Informator, część ogólna', 'Exam guide, the general part'],
    publisher: 'CKE',
    url: `${CKE}/Informatory_Cz%C4%99%C5%9B%C4%87%20og%C3%B3lna__Formu%C5%82a%202019_akt.28%20VIII%202025.pdf`,
    code: 'PL',
    pages: 28,
    look: [
      ['str. 11: 60 minut i 40 pytań', 'p. 11: 60 minutes and 40 questions'],
      ['str. 16: ile punktów wystarczy', 'p. 16: how many points are enough'],
    ],
  },
  {
    id: 'enea',
    shelf: 'grid',
    title: ['Złącza kablowe z licznikiem', 'Cable connection boxes with a meter'],
    publisher: 'ENEA Operator',
    url: 'https://www.operator.enea.pl/sites/operator/files/2025-06/Szafy%20kablowe%20oraz%20z%C5%82%C4%85cza%20kablowe%20nn%20z%20uk%C5%82adem%20pomiarowo%20-%20rozliczeniowym%20energii%20elektrycznej%20-%20obowi%C4%85zuje%20od%2001.02.2024.pdf',
    code: 'PL',
    pages: 32,
    photo: 'houseConnection',
    look: [
      ['str. 13: co stoi obok licznika', 'p. 13: what stands beside the meter'],
      ['str. 21: gotowe schematy', 'p. 21: ready diagrams'],
    ],
  },
  {
    id: 'energa',
    shelf: 'grid',
    title: ['Rozdzielnice szafowe i szafki pomiarowe', 'Cabinets and metering boxes'],
    publisher: 'ENERGA-OPERATOR',
    url: 'https://www.energa-operator.pl/upload/wysiwyg/dokumenty_do_pobrania/ogolne/standardy_techniczne/ST_Z01_Kablowe_rozdzielnice_szafowe_i_szafki_pomiarowe_nn.pdf',
    code: 'PL',
    pages: 41,
    photo: 'meterCupboard',
    look: [['str. 7: stopnie ochrony IP i IK', 'p. 7: protection codes IP and IK']],
  },
  {
    id: 'energa-form',
    shelf: 'grid',
    title: ['Zgłoszenie mikroinstalacji, formularz', 'The form to notify a micro-installation'],
    publisher: 'ENERGA-OPERATOR',
    url: 'https://www.energa-operator.pl/upload/wysiwyg/dokumenty_do_pobrania/uslugi/przylaczenie_do_sieci/kodeksy_sieciowe/Zgloszenie_dokument_instalacji.pdf',
    code: 'PL',
    pages: 6,
    look: [
      ['str. 3: oświadczenie instalatora', "p. 3: the installer's statement"],
      ['str. 5: lista załączników', 'p. 5: the list of attachments'],
    ],
  },
];

export interface Standard {
  number: string;
  code: 'PL' | 'EN';
  about: Both;
}
export const STANDARDS: Standard[] = [
  {
    number: 'PN-HD 60364-4-41:2017-09',
    code: 'PL',
    about: ['Ochrona przed porażeniem', 'Protection against electric shock'],
  },
  {
    number: 'PN-HD 60364-4-42:2011',
    code: 'PL',
    about: ['Ochrona przed skutkami ciepła', 'Protection against thermal effects'],
  },
  {
    number: 'PN-HD 60364-5-52:2011',
    code: 'PL',
    about: ['Przewody i sposób ich ułożenia', 'Cables and the way they are laid'],
  },
  {
    number: 'PN-HD 60364-6:2016-07',
    code: 'PL',
    about: ['Sprawdzanie instalacji', 'Verification of an installation'],
  },
  { number: 'PN-HD 60364-7-701:2025-02', code: 'EN', about: ['Łazienki', 'Bathrooms'] },
  { number: 'PN-HD 60364-7-712:2016-05', code: 'PL', about: ['Fotowoltaika', 'Photovoltaics'] },
  {
    number: 'PN-HD 60364-7-722:2019-01',
    code: 'PL',
    about: ['Zasilanie samochodów', 'Supply of electric cars'],
  },
  {
    number: 'PN-EN 60898-1:2019-02',
    code: 'PL',
    about: ['Wyłączniki nadprądowe do domu', 'Circuit breakers for homes'],
  },
  {
    number: 'PN-EN 61008-1:2013-05',
    code: 'EN',
    about: ['Różnicówki bez członu nadprądowego', 'RCDs without overcurrent protection'],
  },
  {
    number: 'PN-EN 62606:2014-05',
    code: 'EN',
    about: ['Detektory iskrzenia (AFDD)', 'Arc fault detection devices (AFDD)'],
  },
  { number: 'PN-EN ISO 7010:2020-07', code: 'PL', about: ['Znaki bezpieczeństwa', 'Safety signs'] },
];
export const CATALOGUE = 'https://wiedza.pkn.pl/wyszukiwarka-norm';

export interface Row {
  value: Both;
  name: Both;
  means: Both;
}
export const READ_WITH_US: Row[] = [
  {
    value: ['B16', 'B16'],
    name: ['charakterystyka i prąd znamionowy', 'curve and rated current'],
    means: [
      'Przez aparat może stale płynąć 16 A. Litera B mówi, że zwarcie wyłącza go od razu przy 3 do 5 razy większym prądzie, czyli od 48 do 80 A.',
      '16 A may flow through it all the time. The letter B says that a short circuit trips it at once at 3 to 5 times that, so 48 to 80 A.',
    ],
  },
  {
    value: ['6 kA', '6 kA'],
    name: ['zdolność zwarciowa', 'breaking capacity'],
    means: [
      'Największy prąd zwarcia, który aparat potrafi przerwać. W miejscu montażu nie może wystąpić większy.',
      'The largest short-circuit current it can break. No larger one may occur where it is fitted.',
    ],
  },
  {
    value: ['14 A przy 70°C', '14 A at 70°C'],
    name: ['prąd a temperatura', 'current against temperature'],
    means: [
      'W gorącej rozdzielnicy ten sam aparat wyłącza wcześniej. Na mrozie odwrotnie: przy -15°C przenosi 21,5 A.',
      'In a hot board the same device trips earlier. In frost it is the other way round: at -15°C it carries 21.5 A.',
    ],
  },
  {
    value: ['2,8 Nm', '2.8 Nm'],
    name: ['moment dokręcenia', 'tightening torque'],
    means: [
      'Tak mocno, i nie mocniej, dokręca się śrubę zacisku wkrętakiem dynamometrycznym. Luźny zacisk się grzeje.',
      'This is how tight, and no tighter, the screw goes with a torque screwdriver. A loose terminal heats up.',
    ],
  },
  {
    value: ['1 do 35 mm²', '1 to 35 mm²'],
    name: ['przekrój przewodu', 'conductor size'],
    means: [
      'Tyle zmieści zacisk. To nie znaczy, że do B16 pasuje każdy przewód z tego zakresu: przekrój dobiera się do obciążenia i ułożenia.',
      'This is what fits the terminal. It does not mean that every such wire suits a B16: the size is chosen for the load and the way of laying.',
    ],
  },
];
