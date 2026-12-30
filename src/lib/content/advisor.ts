/*
 * The fault advisor: from a symptom, through two or three questions, to the
 * likely cause. Each cause says what a resident can do and what an
 * electrician will look for, and never asks a resident to open anything.
 * Way: A question, or the id of a cause.
 * wayOf: The path of a link; `lesson:<id>` stands for a task.
 * urgency: now: cut the supply at once; soon: leave the circuit off or call; calm: nothing burns.
 */
import type { Both } from '../drills/types.ts';
import { taskPath, TASKS } from '../tasks.ts';
import type { SHOTS } from './photos.ts';

export type Urgency = 'now' | 'soon' | 'calm';
export interface Cause {
  name: Both;
  why: Both;
  you: Both;
  pro: Both;
  urgency: Urgency;
  links: string[];
}
export interface Ask {
  ask: Both;
  answers: { text: Both; to: Way }[];
}
export type Way = Ask | string;
export interface Symptom {
  id: string;
  name: Both;
  photo: keyof typeof SHOTS;
  start: Ask;
}

const cause = (
  urgency: Urgency,
  name: Both,
  why: Both,
  you: Both,
  pro: Both,
  ...links: string[]
): Cause => ({ urgency, name, why, you, pro, links });
const ask = (pl: string, en: string, ...answers: [pl: string, en: string, to: Way][]): Ask => ({
  ask: [pl, en],
  answers: answers.map(([a, b, to]) => ({ text: [a, b], to })),
});

export const CAUSES: Record<string, Cause> = {
  overload: cause(
    'calm',
    ['Przeciążony obwód', 'An overloaded circuit'],
    [
      'Na jednym obwodzie pracuje za dużo mocy naraz. Bimetal w wyłączniku nagrzewa się i po chwili zwalnia zamek.',
      'Too much power works on one circuit at once. The bimetal in the breaker heats up and lets go after a while.',
    ],
    [
      'Przenieś część urządzeń do gniazd innego obwodu. Policz moc: B16 daje razem 3680 W.',
      'Move some devices to sockets of another circuit. Add up the power: a B16 gives 3680 W in all.',
    ],
    [
      'Sprawdzi zaciski i wyłącznik, a w razie potrzeby poprowadzi osobny obwód. Większego wyłącznika nie założy.',
      'Checks the terminals and the breaker, and runs a separate circuit if needed. No larger breaker.',
    ],
    'calculators',
    'sockets-per-circuit',
  ),
  deviceShort: cause(
    'soon',
    ['Zwarcie w urządzeniu', 'A short in a device'],
    [
      'W jednym z podłączonych urządzeń faza dotyka N albo obudowy.',
      'In one of the connected devices the line touches N or the case.',
    ],
    [
      'Wyjmij wszystko z gniazd tego obwodu i załącz raz. Podłączaj po jednym. To, przy którym wyłączy, odłóż do naprawy.',
      'Unplug everything on the circuit and switch it on once. Plug devices in one by one. Put aside the one that trips it.',
    ],
    [
      'Zmierzy izolację urządzenia i jego przewodu.',
      'Measures the insulation of the device and its cord.',
    ],
    'faults',
    'course/board-build',
  ),
  wallShort: cause(
    'now',
    ['Zwarcie w instalacji', 'A short in the installation'],
    [
      'Wyłącza bez żadnych urządzeń, więc usterka jest w przewodzie, puszce, gnieździe albo oprawie.',
      'It trips with nothing plugged in, so the fault is in a cable, a box, a socket or a fitting.',
    ],
    [
      'Zostaw obwód wyłączony i nie próbuj go załączać. Przypomnij sobie ostatnie wiercenie i wbijanie gwoździ.',
      'Leave the circuit off and do not try again. Think of the last drilling and nailing.',
    ],
    [
      'Podzieli obwód na odcinki, zmierzy izolację każdego i otworzy tylko podejrzaną puszkę.',
      'Splits the circuit, measures the insulation of each part and opens only the suspected box.',
    ],
    'course/fault-finding',
    'measurements',
  ),
  wetDevice: cause(
    'soon',
    ['Upływ w urządzeniu', 'A leak in a device'],
    [
      'Najczęściej grzałka pralki, zmywarki, czajnika albo bojlera, w której puściła izolacja.',
      'Usually the heater of a washing machine, dishwasher, kettle or boiler whose insulation has failed.',
    ],
    [
      'Wyjmij z gniazd wszystko z tej grupy, zaczynając od urządzeń z wodą. Podłączaj po jednym, aż wyłączy.',
      'Unplug everything in the group, devices with water first. Plug them in one by one until it trips.',
    ],
    [
      'Zmierzy prąd upływu urządzenia i wymieni grzałkę albo przewód.',
      'Measures the leakage of the device and changes the heater or the cord.',
    ],
    'rcd-wiring',
    'protection',
  ),
  wetInstallation: cause(
    'now',
    ['Woda w instalacji', 'Water in the installation'],
    [
      'Wilgoć w puszce, gnieździe na zewnątrz albo oprawie daje prądowi drogę do ziemi.',
      'Damp in a box, an outdoor socket or a fitting gives the current a way to earth.',
    ],
    [
      'Zostaw obwód wyłączony. Nie dotykaj mokrego osprzętu. Zanotuj, czy padał deszcz albo coś zalało.',
      'Leave the circuit off. Touch no wet fittings. Note whether it rained or something was flooded.',
    ],
    [
      'Zmierzy izolację, osuszy albo wymieni osprzęt i poprawi dławnice.',
      'Measures the insulation, dries or replaces the fittings and corrects the glands.',
    ],
    'accessories',
    'measurements',
  ),
  manyLeaks: cause(
    'calm',
    ['Kilka małych upływów naraz', 'Several small leaks at once'],
    [
      'Zasilacze i filtry w elektronice oddają do PE po trochu. Razem dochodzą do progu, bo aparat 30 mA może wyłączyć już od połowy tej wartości.',
      'Power supplies and filters in electronics each pass a little to PE. Together they reach the threshold, as a 30 mA device may trip from half of that.',
    ],
    [
      'Zanotuj, ile urządzeń było włączonych. Sprawdź, czy bez części z nich wyłączanie ustaje.',
      'Note how many devices were on. See whether it stops without some of them.',
    ],
    [
      'Zmierzy sumę upływów i rozdzieli obwody na więcej grup.',
      'Measures the total leakage and splits the circuits into more groups.',
    ],
    'consumer-unit',
    'rcd-wiring',
  ),
  nMixed: cause(
    'soon',
    ['Zamienione przewody N dwóch grup', 'N conductors of two groups mixed'],
    [
      'Prąd wychodzi przez jedną różnicówkę, a wraca przez drugą. Obie widzą różnicę, choć izolacja jest dobra.',
      'The current leaves through one RCD and returns through the other. Both see a difference though the insulation is good.',
    ],
    [
      'Zanotuj, że opadają razem, i po czym. To ważna wskazówka.',
      'Note that they trip together and after what. It is a strong hint.',
    ],
    [
      'Odszuka przewód N na niewłaściwej szynie i przełoży go.',
      'Finds the N conductor on the wrong bar and moves it.',
    ],
    'lesson:strayNeutral',
    'consumer-unit',
  ),
  looseFeed: cause(
    'now',
    ['Wysunięta żyła między gniazdami', 'A core that slipped out between sockets'],
    [
      'Zasilanie idzie od gniazda do gniazda. Puściło w ostatnim działającym albo w pierwszym martwym.',
      'The supply goes from socket to socket. It failed in the last good one or the first dead one.',
    ],
    [
      'Wyłącz ten obwód. Luźny styk grzeje się, choć nic nie opada.',
      'Switch the circuit off. A loose contact heats up though nothing trips.',
    ],
    [
      'Otworzy dwa gniazda na granicy, skróci nadpaloną żyłę i osadzi ją na nowo.',
      'Opens the two sockets at the border, cuts back the burnt core and seats it again.',
    ],
    'course/fault-finding',
    'socket-wiring',
  ),
  groupOff: cause(
    'calm',
    ['Wyłączona grupa obwodów', 'A group of circuits is off'],
    ['Opadł aparat tej grupy albo tego obwodu.', 'The device of that group or circuit went down.'],
    [
      'Znajdź dźwignię, która stoi inaczej niż reszta. Załącz ją raz. Jeśli opada znowu, wróć do początku i wybierz „Coś wyłącza w rozdzielnicy”.',
      'Find the lever that stands differently from the rest. Switch it on once. If it trips again, go back and choose “Something trips in the board”.',
    ],
    ['Nie jest potrzebny, jeśli aparat trzyma.', 'Not needed if the device holds.'],
    'consumer-unit',
  ),
  outage: cause(
    'calm',
    ['Brak zasilania z sieci', 'No supply from the network'],
    [
      'Skoro w całej okolicy jest ciemno, usterka nie jest u Ciebie.',
      'If the whole neighbourhood is dark, the fault is not yours.',
    ],
    [
      'Zadzwoń na numer pogotowia energetycznego 991. Odłącz sprzęt, który nie lubi nagłego powrotu napięcia.',
      'Call the power emergency line, 991 in Poland. Unplug devices that dislike a sudden return of the supply.',
    ],
    ['Nie jest potrzebny.', 'Not needed.'],
    'energy-meter',
  ),
  mainTripped: cause(
    'soon',
    ['Zadziałało zabezpieczenie przed licznikiem', 'The protection before the meter acted'],
    [
      'Sąsiedzi mają prąd, a w Twojej rozdzielnicy nic nie opadło. Zabezpieczenie jest wyżej, pod plombą.',
      'The neighbours have power and nothing tripped in your board. The protection is further up, behind a seal.',
    ],
    [
      'Wyłącz mocne urządzenia. Zadzwoń na 991 albo do administracji budynku.',
      'Switch off the strong devices. Call 991 in Poland or the building manager.',
    ],
    [
      'Sprawdzi rozkład obciążenia na fazy, żeby to się nie powtórzyło.',
      'Checks how the load is spread over the phases, so that it does not happen again.',
    ],
    'energy-meter',
  ),
  phaseLost: cause(
    'soon',
    ['Brak jednej fazy', 'One phase is missing'],
    [
      'Część obwodów wisi na fazie, której nie ma. Silniki trójfazowe wtedy buczą i się grzeją.',
      'Some circuits hang on the phase that is gone. Three-phase motors then hum and heat up.',
    ],
    [
      'Odłącz urządzenia trójfazowe: płytę, pompę, piłę. Zapytaj sąsiadów i zadzwoń na 991.',
      'Disconnect three-phase devices: the hob, a pump, a saw. Ask the neighbours and call 991 in Poland.',
    ],
    [
      'Zmierzy napięcia na wejściu i sprawdzi rozłącznik oraz zaciski.',
      'Measures the voltages at the input and checks the main switch and the terminals.',
    ],
    'phase-lamps',
    'course/supply',
  ),
  brokenNeutral: cause(
    'now',
    ['Przerwany przewód N', 'A broken neutral'],
    [
      'W sieci trójfazowej pękł wspólny N. Na jednych obwodach napięcie spada, na innych rośnie znacznie ponad 230 V.',
      'The common N of a three-phase supply has broken. On some circuits the voltage falls, on others it climbs well above 230 V.',
    ],
    [
      'Natychmiast wyłącz rozłącznik główny. Zadzwoń na 991. Nie włączaj niczego, żeby sprawdzić.',
      'Open the main switch at once. Call 991 in Poland. Switch nothing on to test it.',
    ],
    [
      'Zmierzy napięcia i znajdzie przerwę w N przed rozdzielnicą albo w niej.',
      'Measures the voltages and finds the break of N before the board or in it.',
    ],
    'course/supply',
    'basics',
  ),
  loosePoint: cause(
    'now',
    ['Luźny styk', 'A loose contact'],
    [
      'Poluzowany zacisk raz przewodzi, raz nie, a przy obciążeniu mocno się grzeje. Żaden wyłącznik tego nie zauważy.',
      'A loosened terminal conducts on and off and gets hot under load. No breaker notices it.',
    ],
    ['Wyłącz ten obwód i nie używaj go.', 'Switch the circuit off and leave it.'],
    [
      'Znajdzie nadpalony zacisk, skróci żyłę i wymieni osprzęt.',
      'Finds the burnt terminal, cuts the core back and replaces the fitting.',
    ],
    'course/safe-work',
    'faults',
  ),
  badLamp: cause(
    'calm',
    ['Zużyta albo niepasująca lampa', 'A worn or unsuitable lamp'],
    [
      'Miga jedna lampa, a reszta świeci równo. Winny jest jej zasilacz albo ściemniacz, który jej nie lubi.',
      'One lamp flickers while the rest are steady. Its driver is to blame, or a dimmer that does not suit it.',
    ],
    [
      'Zamień lampę z inną. Przy ściemniaczu sprawdź na opakowaniu, czy lampa jest ściemnialna.',
      'Swap the lamp with another. With a dimmer, check on the box that the lamp can be dimmed.',
    ],
    ['Potrzebny dopiero, gdy miga też nowa lampa.', 'Needed only if a new lamp flickers too.'],
    'course/light',
  ),
  ledGlow: cause(
    'soon',
    ['Mały prąd przez zgaszoną lampę', 'A small current through a lamp that is off'],
    [
      'Podświetlenie łącznika albo długi przewód przepuszcza ułamek miliampera. Czasem jednak łącznik stoi w N zamiast w L.',
      'The light in the switch or a long cable passes a fraction of a milliampere. Sometimes though the switch stands in N instead of L.',
    ],
    [
      'Nie wymieniaj żarówki przy załączonym obwodzie. Zapisz, czy łącznik ma lampkę.',
      'Do not change the bulb with the circuit on. Note whether the switch has a light in it.',
    ],
    [
      'Sprawdzi, czy łącznik przerywa fazę, i dobierze sposób na resztę.',
      'Checks that the switch breaks the line and deals with the rest.',
    ],
    'faults',
    'lesson:neutral',
  ),
  twoWayWrong: cause(
    'calm',
    ['Pomylony zacisk P', 'Terminal P mixed up'],
    [
      'W układzie schodowym wspólny zacisk trafił w miejsce wyjścia. Lampa działa tylko w niektórych położeniach.',
      'In a two-way circuit the common terminal took the place of an output. The lamp works only in some positions.',
    ],
    [
      'Zapisz, w których położeniach świeci. Taki sam błąd możesz odtworzyć w zadaniu.',
      'Write down in which positions it is lit. You can repeat the same mistake in the task.',
    ],
    ['Przełoży jedną żyłę w jednym z łączników.', 'Moves one core in one of the switches.'],
    'lesson:twoWay',
    'two-way-switch-diagram',
  ),
  noEarth: cause(
    'now',
    ['Przerwany PE i uszkodzona izolacja', 'A broken PE and failed insulation'],
    [
      'Obudowa ma napięcie, a prąd nie ma którędy spłynąć. Dlatego nic nie wyłącza.',
      'The case is live and the current has no way out. That is why nothing trips.',
    ],
    [
      'Nie dotykaj urządzenia. Wyłącz obwód w rozdzielnicy, dopiero potem wyjmij wtyczkę.',
      'Do not touch the device. Switch the circuit off in the board and only then pull the plug.',
    ],
    [
      'Zmierzy ciągłość PE i izolację urządzenia.',
      'Measures the continuity of PE and the insulation of the device.',
    ],
    'lesson:falseEarth',
    'measurements',
  ),
  tapVoltage: cause(
    'now',
    ['Napięcie na rurach', 'Voltage on the pipes'],
    [
      'Mrowi od kranu albo kaloryfera, więc brakuje połączeń wyrównawczych, a gdzieś uszkodziła się izolacja, może nawet u sąsiada.',
      'A tap or a radiator tingles, so the equipotential bonding is missing and insulation has failed somewhere, perhaps at a neighbour’s.',
    ],
    [
      'Nie kąp się i nie dotykaj rur. Wyłącz rozłącznik główny i zawiadom administrację oraz elektryka.',
      'Do not bathe or touch the pipes. Open the main switch and tell the building manager and an electrician.',
    ],
    [
      'Zmierzy napięcia dotykowe i znajdzie źródło, a potem odtworzy połączenia wyrównawcze.',
      'Measures the touch voltages, finds the source and restores the bonding.',
    ],
    'rooms',
    'protection',
  ),
  meltdown: cause(
    'now',
    ['Przegrzany zacisk lub przewód', 'An overheated terminal or cable'],
    [
      'Izolacja już się nadtopiła. Od tego miejsca zaczynają się pożary.',
      'The insulation has already begun to melt. Fires start from such places.',
    ],
    [
      'Wyłącz obwód, a przy dymie rozłącznik główny. Gdy widać ogień, dzwoń na 112 i nie gaś wodą.',
      'Switch the circuit off, or the main switch if there is smoke. If you see fire call 112 and use no water.',
    ],
    [
      'Wymieni osprzęt i nadpalony odcinek, a potem sprawdzi resztę obwodu.',
      'Replaces the fitting and the burnt length, then checks the rest of the circuit.',
    ],
    'faults',
    'course/safe-work',
  ),
  plugLoad: cause(
    'soon',
    ['Zużyte gniazdo albo zbyt mocny odbiornik', 'A worn socket or too strong a load'],
    [
      'Wtyczka robi się ciepła, bo styki słabo trzymają. Listwa z grzejnikiem ma ten sam kłopot.',
      'The plug gets warm as the contacts hold poorly. A strip feeding a heater has the same trouble.',
    ],
    [
      'Przestań używać tego gniazda. Grzejnik i czajnik wpinaj prosto w ścianę, nigdy w listwę.',
      'Stop using that socket. Plug a heater and a kettle straight into the wall, never into a strip.',
    ],
    [
      'Wymieni gniazdo i obejrzy żyły w puszce.',
      'Replaces the socket and looks at the cores in the box.',
    ],
    'accessories',
    'rooms',
  ),
  spdRed: cause(
    'soon',
    ['Zużyty wkład ogranicznika przepięć', 'A spent surge cartridge'],
    [
      'Czerwone okienko oznacza, że wkład zadziałał za dużo razy i już nie chroni. Prąd w domu jest, ochrony nie ma.',
      'A red window says the cartridge has acted too often and no longer protects. There is power but no protection.',
    ],
    [
      'Zapisz markę i typ z obudowy. Przed burzą wyjmij z gniazd cenny sprzęt.',
      'Write down the make and type. Unplug valuable devices before a storm.',
    ],
    [
      'Wymieni wkład na taki sam, przy wyłączonym zasilaniu.',
      'Swaps in the same cartridge with the supply off.',
    ],
    'surge-protection',
  ),
  motorPhase: cause(
    'now',
    ['Silnik bez jednej fazy albo zablokowany', 'A motor short of a phase, or blocked'],
    [
      'Buczy i nie rusza. Prąd jest kilka razy większy niż zwykle, a uzwojenia grzeją się z każdą sekundą.',
      'It hums and does not start. The current is several times the usual and the windings heat up every second.',
    ],
    [
      'Wyłącz natychmiast. Sprawdź tylko to, czy nic nie blokuje wału, przy odłączonej wtyczce.',
      'Switch it off at once. Check only that nothing blocks the shaft, with the plug out.',
    ],
    [
      'Zmierzy trzy napięcia, uzwojenia i nastawę wyłącznika silnikowego.',
      'Measures the three voltages, the windings and the setting of the motor protection.',
    ],
    'course/control',
    'phase-lamps',
  ),
  wrongWay: cause(
    'calm',
    ['Zamieniona kolejność faz', 'The order of phases is swapped'],
    [
      'Silnik trójfazowy kręci się w przeciwną stronę, na przykład po wymianie wtyczki albo przyłącza.',
      'A three-phase motor turns the other way, for instance after a new plug or a new supply.',
    ],
    [
      'Wyłącz maszynę. Pompa albo sprężarka w złą stronę może się zniszczyć.',
      'Switch the machine off. A pump or a compressor can be ruined turning the wrong way.',
    ],
    [
      'Zamieni dwie fazy i sprawdzi kolejność miernikiem.',
      'Swaps two phases and checks their order with an instrument.',
    ],
    'lesson:reverse',
    'course/control',
  ),
  bellStuck: cause(
    'calm',
    ['Zacięty przycisk albo zła nastawa', 'A stuck button or a wrong setting'],
    [
      'Styk przycisku nie wraca i podaje impuls bez końca. Bywa też, że pokrętło czasu stoi na „ciągle”.',
      'The contact of a button does not return and gives an endless impulse. Or the time knob stands at “always on”.',
    ],
    [
      'Naciśnij każdy przycisk po kolei. Ten zacięty zwykle czuć pod palcem.',
      'Press each button in turn. The stuck one can usually be felt.',
    ],
    ['Wymieni przycisk i ustawi czas.', 'Replaces the button and sets the time.'],
    'course/control',
    'symbols/stair-timer',
  ),
};

const plugged = ask(
  'Wyjmij wszystko z gniazd tego obwodu i załącz raz. Co się dzieje?',
  'Unplug everything on that circuit and switch it on once. What happens?',
  ['Trzyma', 'It holds', 'deviceShort'],
  ['Opada od razu', 'It trips at once', 'wallShort'],
);

export const SYMPTOMS: Symptom[] = [
  {
    id: 'trips',
    name: ['Coś wyłącza w rozdzielnicy', 'Something trips in the board'],
    photo: 'mcbHager',
    start: ask(
      'Który aparat opada?',
      'Which device goes down?',
      [
        'Wąski, z literą i liczbą (B16)',
        'A narrow one with a letter and a number (B16)',
        ask(
          'Kiedy opada?',
          'When does it trip?',
          ['Od razu po załączeniu', 'As soon as it is switched on', plugged],
          ['Po kilku minutach pracy', 'After some minutes of work', 'overload'],
          ['Przy włączaniu jednego urządzenia', 'When one device is switched on', 'deviceShort'],
        ),
      ],
      [
        'Szeroki, z przyciskiem TEST',
        'A wide one with a TEST button',
        ask(
          'Co się dzieje, gdy wyjmiesz wszystkie wtyczki z tej grupy?',
          'What happens when you unplug everything in that group?',
          [
            'Trzyma, a opada przy jednym urządzeniu',
            'It holds and trips with one device',
            'wetDevice',
          ],
          [
            'Trzyma, a opada, gdy działa dużo rzeczy naraz',
            'It holds and trips when many things run',
            'manyLeaks',
          ],
          [
            'Opada nadal, zwłaszcza po deszczu',
            'It still trips, mostly after rain',
            'wetInstallation',
          ],
          [
            'Opada nadal, bez związku z pogodą',
            'It still trips, whatever the weather',
            'wallShort',
          ],
        ),
      ],
      ['Dwa szerokie naraz', 'Two wide ones together', 'nMixed'],
    ),
  },
  {
    id: 'no-power',
    name: ['Nie ma prądu', 'There is no power'],
    photo: 'meterCupboard',
    start: ask(
      'Gdzie go nie ma?',
      'Where is it missing?',
      [
        'W całym mieszkaniu',
        'In the whole flat',
        ask(
          'Czy sąsiedzi mają prąd?',
          'Do the neighbours have power?',
          ['Nie', 'No', 'outage'],
          ['Tak, a u mnie nic nie opadło', 'Yes, and nothing tripped in my board', 'mainTripped'],
          ['Tak, a u mnie coś opadło', 'Yes, and something tripped in my board', 'groupOff'],
        ),
      ],
      [
        'W kilku gniazdach',
        'In several sockets',
        ask(
          'Czy w rozdzielnicy coś opadło?',
          'Did anything trip in the board?',
          ['Tak', 'Yes', 'groupOff'],
          [
            'Nie, a reszta gniazd w pokoju działa',
            'No, and the other sockets in the room work',
            'looseFeed',
          ],
        ),
      ],
      [
        'Na części obwodów, a płyta grzeje słabo',
        'On some circuits, and the hob is weak',
        'phaseLost',
      ],
    ),
  },
  {
    id: 'light',
    name: ['Światło robi coś dziwnego', 'The light behaves oddly'],
    photo: 'lamp3',
    start: ask(
      'Co dokładnie robi?',
      'What does it do exactly?',
      [
        'Miga albo przygasa',
        'It flickers or dims',
        ask(
          'Ile lamp?',
          'How many lamps?',
          ['Jedna', 'One', 'badLamp'],
          ['Wszystkie na jednym obwodzie', 'All on one circuit', 'loosePoint'],
          [
            'W całym domu: jedne przygasają, inne świecą za jasno',
            'In the whole house: some dim, some too bright',
            'brokenNeutral',
          ],
        ),
      ],
      ['Żarzy się po wyłączeniu', 'It glows when off', 'ledGlow'],
      [
        'Działa tylko przy niektórych położeniach dwóch łączników',
        'It works only in some positions of two switches',
        'twoWayWrong',
      ],
      ['Na klatce nie gaśnie', 'On the stairs it never goes out', 'bellStuck'],
    ),
  },
  {
    id: 'tingle',
    name: ['Mrowi przy dotknięciu', 'It tingles when touched'],
    photo: 'heaterOil',
    start: ask(
      'Czego dotykasz?',
      'What do you touch?',
      ['Obudowy urządzenia', 'The case of a device', 'noEarth'],
      ['Kranu, wanny albo kaloryfera', 'A tap, a bath or a radiator', 'tapVoltage'],
    ),
  },
  {
    id: 'heat',
    name: ['Grzeje się, pachnie lub trzeszczy', 'It heats up, smells or crackles'],
    photo: 'plugBurnt',
    start: ask(
      'Co widać lub czuć?',
      'What can you see or smell?',
      ['Spaleniznę, dym albo brązowy ślad', 'Burning, smoke or a brown mark', 'meltdown'],
      ['Tylko ciepłą wtyczkę', 'Only a warm plug', 'plugLoad'],
      ['Trzaski w gnieździe albo łączniku', 'Crackling in a socket or a switch', 'loosePoint'],
    ),
  },
  {
    id: 'motor',
    name: ['Silnik nie chce pracować', 'A motor will not work'],
    photo: 'motorSaw',
    start: ask(
      'Co robi silnik?',
      'What does the motor do?',
      ['Buczy i nie rusza', 'It hums and does not start', 'motorPhase'],
      ['Kręci się w złą stronę', 'It turns the wrong way', 'wrongWay'],
      ['Pracuje, ale po chwili wyłącza', 'It runs and trips after a while', 'overload'],
    ),
  },
  {
    id: 'storm',
    name: ['Po burzy', 'After a storm'],
    photo: 'surge',
    start: ask(
      'Co się zmieniło?',
      'What has changed?',
      ['Czerwone okienko w rozdzielnicy', 'A red window in the board', 'spdRed'],
      ['Opadł szeroki aparat z TEST', 'The wide device with TEST went down', 'wetInstallation'],
      ['Nie ma prądu w okolicy', 'The neighbourhood is dark', 'outage'],
    ),
  },
];

export const causesOf = (way: Way): string[] =>
  typeof way === 'string' ? [way] : way.answers.flatMap(({ to }) => causesOf(to));

export const wayOf = (link: string): string => {
  if (!link.startsWith('lesson:')) return link;
  const task = TASKS.find(({ id }) => id === link.slice('lesson:'.length));
  if (!task) throw new Error(`No task ${link}`);
  return taskPath(task);
};
