/*
 * The safety page: the five steps before work, help after an electric shock,
 * a burning device, the signs with their ISO 7010 numbers in our own words, a
 * scale of current through the body, and photographs with something wrong.
 * HAZARDS: The questions are part of the question bank too.
 */
import type { Both, Choice } from '../drills/types.ts';
import { q } from './course/types.ts';
import type { SHOTS } from './photos.ts';
import type { SourceId } from './sources.ts';

export interface Item {
  title: Both;
  text: Both;
}
const item = (pl: string, en: string, textPl: string, textEn: string): Item => ({
  title: [pl, en],
  text: [textPl, textEn],
});

export const FIVE: Item[] = [
  item(
    'Wyłącz i zabezpiecz',
    'Switch off and secure',
    'Opuść dźwignię i załóż blokadę albo wyjmij wkładkę. Sama kartka nie zatrzyma dłoni.',
    'Lower the lever and fit a lock, or take the fuse out. A note alone stops no hand.',
  ),
  item(
    'Oznacz',
    'Mark the place',
    'Zostaw znak przy aparacie: kto pracuje i od kiedy.',
    'Leave a sign at the device: who is working and since when.',
  ),
  item(
    'Sprawdź brak napięcia',
    'Check that there is no voltage',
    'Wskaźnik dwubiegunowy, najpierw na czynnym gnieździe, potem tutaj, potem znów na czynnym.',
    'A two-pole tester: first on a live socket, then here, then on the live one again.',
  ),
  item(
    'Uziem, jeśli trzeba',
    'Earth it if needed',
    'Przy pracach, w których napięcie może wrócić z innej strony.',
    'For work where voltage may return from another side.',
  ),
  item(
    'Wyznacz miejsce pracy',
    'Mark out the work area',
    'Osłoń to, co obok zostało pod napięciem.',
    'Cover what stays live beside you.',
  ),
];

export const SHOCK: Item[] = [
  item(
    'Odłącz prąd',
    'Cut the power',
    'Wyłącznik, bezpiecznik albo wtyczka. Nie dotykaj człowieka, dopóki prąd płynie.',
    'The breaker, the fuse or the plug. Do not touch the person while current flows.',
  ),
  item(
    'Sprawdź oddech i dzwoń',
    'Check breathing and call',
    '112 albo 999. Powiedz, że to porażenie prądem.',
    '112, or 999 in Poland. Say that it is an electric shock.',
  ),
  item(
    'Nie oddycha: uciskaj',
    'Not breathing: press',
    '30 uciśnięć i 2 oddechy albo same uciśnięcia, 100 do 120 na minutę. Wyślij kogoś po defibrylator AED.',
    '30 compressions and 2 breaths, or compressions alone, 100 to 120 a minute. Send someone for a defibrillator.',
  ),
  item(
    'Oddycha: na bok',
    'Breathing: on the side',
    'Ułóż w pozycji bocznej, osłoń oparzenie i zostań do przyjazdu pomocy.',
    'Lay the person on the side, cover the burn and stay until help comes.',
  ),
  item(
    'Zawsze do szpitala',
    'Always to hospital',
    'Serce może stracić rytm później, a mały ślad na skórze nie mówi, co stało się w środku.',
    'The heart may lose its rhythm later, and a small mark on the skin does not show what happened inside.',
  ),
];

export const FIRE: { yes: Both[]; no: Both[] } = {
  yes: [
    ['Odłącz prąd, jeśli możesz to zrobić bezpiecznie.', 'Cut the power if you can do it safely.'],
    [
      'Gaś tylko mały ogień i z drogą ucieczki za plecami.',
      'Fight only a small fire, with a way out behind you.',
    ],
    [
      'Użyj gaśnicy proszkowej albo śniegowej. Na etykiecie szukaj zgody na urządzenia pod napięciem, zwykle do 1000 V z odległości 1 m.',
      'Use a powder or CO₂ extinguisher. Look on the label for approval on live devices, usually up to 1000 V from 1 m.',
    ],
    ['Celuj w podstawę ognia i dzwoń na 112.', 'Aim at the base of the fire and call 112.'],
  ],
  no: [
    ['Nie lej wody na urządzenie pod napięciem.', 'Never pour water on a live device.'],
    [
      'Nie gaś, gdy ogień może odciąć Ci wyjście. Zamknij drzwi i wyjdź.',
      'Do not fight a fire that may cut off your way out. Close the door and leave.',
    ],
    [
      'Nie licz na wyłączony dom, gdy na dachu są panele. Strona prądu stałego dalej może być pod napięciem.',
      'Do not trust a switched-off house with panels on the roof. The DC side may still be live.',
    ],
  ],
};

export interface Sign {
  id: string;
  means: Both;
  where: Both;
}
const sign = (id: string, pl: string, en: string, wherePl: string, whereEn: string): Sign => ({
  id,
  means: [pl, en],
  where: [wherePl, whereEn],
});
export const SIGNS: Sign[] = [
  sign(
    'W012',
    'Uwaga, napięcie',
    'Danger, electricity',
    'Na drzwiczkach rozdzielnicy i złącza',
    'On the door of a board or a service box',
  ),
  sign(
    'P031',
    'Nie zmieniaj położenia łącznika',
    'Do not move this switch',
    'Przy wyłączonym aparacie, gdy ktoś pracuje',
    'At a device switched off for work',
  ),
  sign(
    'M021',
    'Odłącz przed naprawą',
    'Disconnect before repair',
    'Na maszynie z wtyczką albo rozłącznikiem',
    'On a machine with a plug or an isolator',
  ),
  sign(
    'P011',
    'Nie gaś wodą',
    'No water on this fire',
    'Przy rozdzielnicach i w serwerowniach',
    'At boards and in server rooms',
  ),
  sign(
    'F001',
    'Gaśnica',
    'Fire extinguisher',
    'Nad miejscem, w którym wisi',
    'Above the place where it hangs',
  ),
  sign(
    'E003',
    'Pierwsza pomoc',
    'First aid',
    'Przy apteczce i punkcie medycznym',
    'At a first aid kit or room',
  ),
  sign(
    'E010',
    'Defibrylator AED',
    'Defibrillator, AED',
    'Na dworcu, w urzędzie, w sklepie',
    'At a station, an office, a shop',
  ),
  sign(
    'E004',
    'Telefon alarmowy',
    'Emergency telephone',
    'W tunelu, windzie i na peronie',
    'In a tunnel, a lift, on a platform',
  ),
];

export const SCALE: { mA: Both; share: number; text: Both }[] = [
  { mA: ['0,5 mA', '0.5 mA'], share: 8, text: ['zwykle tylko odczucie', 'usually only felt'] },
  {
    mA: ['10 mA', '10 mA'],
    share: 34,
    text: ['trudno puścić przewód', 'hard to let go of a wire'],
  },
  {
    mA: ['30 mA', '30 mA'],
    share: 58,
    text: [
      'próg różnicówki, która chroni ludzi',
      'the threshold of the device that protects people',
    ],
  },
  {
    mA: ['80 mA', '80 mA'],
    share: 84,
    text: [
      'w sekundę może dojść do migotania serca',
      'the heart may start to fibrillate within a second',
    ],
  },
];

export interface Hazard {
  id: string;
  photo: keyof typeof SHOTS;
  ask: Choice;
}
export const HAZARDS: Hazard[] = [
  {
    id: 'hazard/plug',
    photo: 'plugBurnt',
    ask: q(
      ['Co zniszczyło tę wtyczkę?', 'What ruined this plug?'],
      [
        'Słaby styk, który się grzał',
        'A poor contact that heated up',
        'Tak. Bolce są przypalone, a izolacja niebieskiej żyły stopiona. Żaden wyłącznik tego nie zauważył.',
        'Yes. The pins are scorched and the insulation of the blue core has melted. No breaker noticed.',
      ],
      [
        'Przepięcie podczas burzy',
        'A surge in a storm',
        'Przepięcie trwa ułamek sekundy i uszkadza elektronikę. Tu ciepło działało długo.',
        'A surge lasts a fraction of a second and hurts electronics. Here heat worked for a long time.',
      ],
      [
        'Brak przewodu ochronnego',
        'A missing protective conductor',
        'Żółto-zielona żyła jest na miejscu. Brak PE nie grzeje wtyczki.',
        'The green and yellow core is there. A missing PE does not heat a plug.',
      ],
    ),
  },
  {
    id: 'hazard/meter',
    photo: 'meterBurnt',
    ask: q(
      ['Znajdujesz taki licznik. Co robisz?', 'You find a meter like this. What do you do?'],
      [
        'Dzwonię na 991 i niczego nie dotykam',
        'I call the operator and touch nothing',
        'Tak. Zaciski fazowe się przepaliły, a licznik i to, co przed nim, należy do operatora.',
        'Yes. The line terminals have burnt, and the meter and all before it belong to the operator.',
      ],
      [
        'Dokręcam zaciski',
        'I tighten the terminals',
        'Są cały czas pod napięciem i pod plombą.',
        'They are live all the time and under a seal.',
      ],
      [
        'Wyłączam rozdzielnicę w mieszkaniu i dokręcam',
        'I switch the board off and tighten them',
        'Rozdzielnica jest za licznikiem. Przed nią napięcie zostaje.',
        'The board comes after the meter. Before it the voltage stays.',
      ],
    ),
  },
  {
    id: 'hazard/box',
    photo: 'boxGerman',
    ask: q(
      ['Co jest nie tak w tej puszce?', 'What is wrong in this box?'],
      [
        'Żyły skręcone i owinięte zamiast złączki',
        'Cores twisted and wrapped, with no connector',
        'Tak. Takie połączenie luzuje się i grzeje. Potrzebna jest złączka i miejsce na nią.',
        'Yes. Such a joint loosens and heats up. It needs a connector, and room for one.',
      ],
      [
        'Puszka jest okrągła',
        'The box is round',
        'Kształt nie ma znaczenia. Liczy się głębokość i liczba przewodów.',
        'The shape does not matter. The depth and the number of cables do.',
      ],
      [
        'Są w niej kostki śrubowe',
        'There are screw connectors in it',
        'Kostka jest dopuszczalna, jeśli jest dobrze dokręcona i osłonięta.',
        'A screw connector is allowed when it is tight and covered.',
      ],
    ),
  },
  {
    id: 'hazard/clamp',
    photo: 'poorContact',
    ask: q(
      ['Blaszka z zacisku poczerniała. Dlaczego?', 'The plate of a terminal has gone black. Why?'],
      [
        'Śruba była za słabo dokręcona',
        'The screw was not tight enough',
        'Tak. Mała powierzchnia styku ma duży opór, a prąd zamienia go w ciepło.',
        'Yes. A small contact area has a high resistance, and the current turns it into heat.',
      ],
      [
        'Wyłącznik był za mały',
        'The breaker was too small',
        'Mniejszy wyłącznik opada wcześniej, więc chroni lepiej.',
        'A smaller breaker trips earlier, so it protects better.',
      ],
      [
        'Napięcie było za niskie',
        'The voltage was too low',
        'O cieple w zacisku decyduje prąd i opór styku.',
        'Current and the resistance of the contact decide about the heat.',
      ],
    ),
  },
  {
    id: 'hazard/open-board',
    photo: 'boardSlovakia',
    ask: q(
      [
        'Osłona tej rozdzielnicy jest zdjęta. Co wolno Ci zrobić?',
        'The cover of this board is off. What may you do?',
      ],
      [
        'Zamknąć dostęp i wezwać elektryka',
        'Keep people away and call an electrician',
        'Tak. Gołe zaciski i szyna są w zasięgu dłoni, a część z nich ma napięcie także po opuszczeniu dźwigni.',
        'Yes. Bare terminals and the bar are within reach, and some stay live even with the levers down.',
      ],
      [
        'Załączyć opadły wyłącznik',
        'Switch on a tripped breaker',
        'Do dźwigni sięga się przez osłonę. Bez niej palce są tuż przy zaciskach.',
        'You reach a lever through the cover. Without it your fingers are next to the terminals.',
      ],
      [
        'Uporządkować przewody',
        'Tidy up the wires',
        'To praca pod napięciem, a do niej trzeba uprawnień i wyłączenia.',
        'That is work on live parts. It needs a qualification and the supply off.',
      ],
    ),
  },
  {
    id: 'hazard/strip',
    photo: 'powerStrip',
    ask: q(
      ['Czego nie wolno tu dołożyć?', 'What must not be added here?'],
      [
        'Grzejnika 2000 W',
        'A 2000 W heater',
        'Tak. Wszystkie gniazda listwy dzielą jeden przewód i jedną wtyczkę: najwyżej 16 A, czyli 3680 W na całość.',
        'Yes. All sockets of the strip share one cable and one plug: 16 A at most, so 3680 W for everything.',
      ],
      [
        'Ładowarki do telefonu',
        'A phone charger',
        'Ładowarka bierze kilkanaście watów i nie obciąża listwy.',
        'A charger takes a dozen watts or so and hardly loads the strip.',
      ],
      [
        'Lampki biurkowej',
        'A desk lamp',
        'Lampka LED to kilka watów. Kłopot robią urządzenia, które grzeją.',
        'An LED lamp takes a few watts. Devices that heat are the trouble.',
      ],
    ),
  },
];

export const SAFETY_SOURCES: SourceId[] = [
  'aid',
  'aidPatient',
  'rescue',
  'fire',
  'fireKinds',
  'fireLabel',
  'work',
  'body',
  'hagerBasics',
  'rcd30',
  'signs',
  'signsWork',
  'qualifications',
  'strip',
];
