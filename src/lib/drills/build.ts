/*
 * Tasks of choosing, ordering and reading: first steps, light, sockets and
 * the consumer unit with one and with three phases.
 */
import { type Drill, option as o } from './types.ts';

export const BUILD_DRILLS: Drill[] = [
  {
    id: 'read-lamp-diagram',
    path: 'start',
    kind: 'read',
    level: 1,
    minutes: 3,
    title: ['Odczytaj schemat lampy', 'Read the diagram of a lamp'],
    goal: [
      'Nazwij aparaty na schemacie i powiedz, którędy płynie prąd.',
      'Name the devices on a diagram and say which way the current flows.',
    ],
    scene: [
      'Dostajesz kartkę ze schematem obwodu lampy. Zanim weźmiesz narzędzia, musisz wiedzieć, co jest czym.',
      'You are handed a sheet with the diagram of a lamp circuit. Before you pick up a tool you have to know what is what.',
    ],
    hints: [
      [
        'Litera przed numerem mówi o rodzaju: X zaciski, F zabezpieczenie, S łącznik, E oświetlenie.',
        'The letter before the number tells the kind: X terminals, F protection, S switch, E lighting.',
      ],
      [
        'Zacznij od L zasilania i idź palcem po linii.',
        'Start at L of the supply and follow the line with a finger.',
      ],
      [
        'Przewód, którego nic nie przerywa i który dochodzi do obudowy, to PE.',
        'The conductor that nothing interrupts and that reaches the case is PE.',
      ],
    ],
    show: { lesson: 'lamp', view: 'schematic' },
    choices: [
      {
        ask: ['Czym jest F1?', 'What is F1?'],
        options: [
          o(
            'Wyłącznikiem nadprądowym',
            'A circuit breaker',
            'Tak. F to zabezpieczenie, a B10 to charakterystyka i prąd.',
            'Yes. F is protection and B10 its characteristic and rating.',
          ),
          o(
            'Łącznikiem światła',
            'A light switch',
            'Łącznik ma literę S i stoi bliżej lampy.',
            'A switch has the letter S and stands nearer the lamp.',
          ),
          o(
            'Zaciskami zasilania',
            'The supply terminals',
            'Zasilanie to X1, na początku schematu.',
            'The supply is X1, at the start of the diagram.',
          ),
        ],
      },
      {
        ask: ['Co się stanie, gdy otworzysz S1?', 'What happens when you open S1?'],
        options: [
          o(
            'Lampa zgaśnie i nie będzie na niej fazy',
            'The lamp goes out and has no line on it',
            'Tak. S1 przerywa L, więc za nim nie ma napięcia.',
            'Yes. S1 breaks L, so there is no voltage after it.',
          ),
          o(
            'Lampa zgaśnie, ale faza zostanie w oprawce',
            'The lamp goes out but the line stays in the holder',
            'Tak byłoby, gdyby łącznik stał w przewodzie N.',
            'That would be so if the switch stood in N.',
          ),
          o(
            'Wyłączy też F1',
            'F1 trips as well',
            'Wyłącznik reaguje na za duży prąd, a nie na położenie łącznika.',
            'A breaker reacts to too much current, not to the position of a switch.',
          ),
        ],
      },
      {
        ask: [
          'Który przewód omija F1 i S1 i dochodzi do lampy wprost?',
          'Which conductors pass F1 and S1 by and go straight to the lamp?',
        ],
        options: [
          o(
            'N i PE',
            'N and PE',
            'Tak. Przerywa się tylko fazę.',
            'Yes. Only the line is interrupted.',
          ),
          o('Tylko L', 'Only L', 'L przechodzi przez oba aparaty.', 'L goes through both devices.'),
          o(
            'Żaden',
            'None',
            'Spójrz jeszcze raz: od X1 wychodzą trzy linie, a przez F1 idzie jedna.',
            'Look again: three lines leave X1 and one goes through F1.',
          ),
        ],
      },
    ],
    why: [
      'Schemat pokazuje kolejność połączeń, nie położenie w pokoju. Czyta się go od zasilania do odbiornika.',
      'A diagram shows the order of connections, not places in a room. It is read from the supply to the load.',
    ],
    site: [
      'W dokumentacji te same oznaczenia stoją na planie, na opisie rozdzielnicy i na etykietach przewodów.',
      'In the papers of a building the same marks stand on the plan, on the schedule of the board and on the labels of the cables.',
    ],
    links: ['symbols', 'basics'],
  },
  {
    id: 'circuit-for-lighting',
    path: 'light',
    kind: 'choose',
    level: 1,
    minutes: 3,
    title: ['Dobierz obwód oświetlenia', 'Choose a lighting circuit'],
    goal: [
      'Dobierz wyłącznik i przewód do 14 punktów świetlnych.',
      'Choose the breaker and the cable for 14 lighting points.',
    ],
    scene: [
      'Mieszkanie ma 14 punktów świetlnych z żarówkami LED, razem około 250 W. Inwestor pyta, czy zrobić z tego jeden obwód.',
      'A flat has 14 lighting points with LED lamps, about 250 W together. The owner asks whether one circuit is enough.',
    ],
    hints: [
      ['Policz prąd: moc podziel przez 230 V.', 'Work out the current: divide the power by 230 V.'],
      [
        'Tu nie decyduje moc, tylko zwyczajowy przekrój i liczba punktów.',
        'Power does not decide here. The usual size and the number of points do.',
      ],
      [
        'Wyłącznik chroni przewód, więc jego prąd nie może być większy niż to, co przewód zniesie.',
        'The breaker protects the cable, so its rating must not exceed what the cable can carry.',
      ],
    ],
    choices: [
      {
        ask: ['Jaki przewód ułożysz?', 'Which cable will you lay?'],
        options: [
          o(
            'YDYżo 3 × 1,5 mm²',
            'YDYżo 3 × 1.5 mm²',
            'Tak. 1,5 mm² to typowy przekrój oświetlenia, a trzecia żyła to PE.',
            'Yes. 1.5 mm² is the usual size for lighting and the third core is PE.',
          ),
          o(
            'YDYp 2 × 1,5 mm²',
            'YDYp 2 × 1.5 mm²',
            'Brakuje żyły ochronnej. Metalowej oprawy nie będzie z czym połączyć.',
            'There is no protective core. A metal fitting would have nothing to be connected to.',
          ),
          o(
            'YDYżo 3 × 0,75 mm²',
            'YDYżo 3 × 0.75 mm²',
            'Za cienki do stałej instalacji: najmniej jest 1,5 mm² miedzi.',
            'Too thin for fixed wiring: 1.5 mm² of copper is the least.',
          ),
        ],
      },
      {
        ask: ['Jaki wyłącznik?', 'Which breaker?'],
        options: [
          o(
            'B10',
            'B10',
            'Tak. 250 W to niewiele ponad 1 A, a B10 dobrze chroni 1,5 mm².',
            'Yes. 250 W is little over 1 A and B10 protects 1.5 mm² well.',
          ),
          o(
            'B20',
            'B20',
            'Przewód 1,5 mm² mógłby się przegrzewać, zanim B20 zadziała.',
            'A 1.5 mm² cable could overheat before B20 acts.',
          ),
          o(
            'C16',
            'C16',
            'Za duży prąd i charakterystyka do odbiorników z rozruchem.',
            'Too high a rating, and a characteristic for loads with a starting current.',
          ),
        ],
      },
      {
        ask: ['Czy 14 punktów może być na jednym obwodzie?', 'May 14 points share one circuit?'],
        options: [
          o(
            'Tak, bo to nie więcej niż 20',
            'Yes, it is not more than 20',
            'Tak. Według N SEP-E-002 obwód oświetlenia ma do 20 punktów. Dwa obwody są wygodniejsze: przy wyłączeniu jednego zostaje światło.',
            'Yes. After N SEP-E-002 a lighting circuit has up to 20 points. Two are more convenient: when one trips there is light left.',
          ),
          o(
            'Nie, najwyżej 10',
            'No, 10 at most',
            'Dziesięć to granica dla gniazd ogólnego użytku, nie dla światła.',
            'Ten is the limit for general sockets, not for light.',
          ),
          o(
            'Tak, bez żadnej granicy',
            'Yes, without any limit',
            'Granicę podaje N SEP-E-002: 20 punktów świetlnych.',
            'N SEP-E-002 names a limit: 20 lighting points.',
          ),
        ],
      },
    ],
    why: [
      'Prąd obwodu to 250 / 230 = 1,1 A. O przekroju decyduje tu najmniejszy dopuszczalny, a wyłącznik dobiera się do przewodu.',
      'The current is 250 / 230 = 1.1 A. The smallest permitted size decides here, and the breaker is chosen to suit the cable.',
    ],
    site: [
      'W większych mieszkaniach robi się dwa obwody oświetlenia, żeby po wyłączeniu jednego nie szukać rozdzielnicy po ciemku.',
      'Larger flats get two lighting circuits, so that nobody looks for the board in the dark when one trips.',
    ],
    links: ['conductors', 'calculators', 'project'],
  },
  {
    id: 'circuit-for-kitchen',
    path: 'sockets',
    kind: 'choose',
    level: 2,
    minutes: 4,
    title: ['Obwody w kuchni', 'Circuits in a kitchen'],
    goal: [
      'Rozdziel gniazda, zmywarkę i płytę na obwody.',
      'Divide the sockets, the dishwasher and the hob into circuits.',
    ],
    scene: [
      'Kuchnia: cztery gniazda nad blatem, zmywarka 2,2 kW i płyta indukcyjna 7,2 kW. W starej instalacji wszystko było na jednym B16.',
      'A kitchen: four sockets above the worktop, a 2.2 kW dishwasher and a 7.2 kW induction hob. In the old wiring everything shared one B16.',
    ],
    hints: [
      [
        'B16 przy 230 V daje najwyżej 16 · 230 = 3680 W.',
        'B16 at 230 V gives at most 16 · 230 = 3680 W.',
      ],
      [
        'Czajnik i zmywarka naraz to już ponad 4 kW.',
        'A kettle and a dishwasher together are already over 4 kW.',
      ],
      ['Płytę 7,2 kW dzieli się na fazy.', 'A 7.2 kW hob is divided between phases.'],
    ],
    choices: [
      {
        ask: ['Ile obwodów zrobisz?', 'How many circuits will you make?'],
        options: [
          o(
            'Trzy: gniazda, zmywarka, płyta',
            'Three: sockets, dishwasher, hob',
            'Tak. Każdy mocny odbiornik ma swój przewód i swój wyłącznik.',
            'Yes. Each heavy load has its own cable and breaker.',
          ),
          o(
            'Jeden B32 na wszystko',
            'One B32 for everything',
            'B32 nie ochroni przewodu 2,5 mm² ani gniazd na 16 A.',
            'B32 protects neither a 2.5 mm² cable nor sockets rated 16 A.',
          ),
          o(
            'Dwa: płyta osobno, reszta razem',
            'Two: the hob alone, the rest together',
            'Czajnik ze zmywarką dają ponad 18 A i B16 będzie wyłączał.',
            'A kettle with the dishwasher takes over 18 A and B16 will keep tripping.',
          ),
        ],
      },
      {
        ask: [
          'Jak zasilisz płytę 7,2 kW przy trzech fazach w mieszkaniu?',
          'How will you feed the 7.2 kW hob in a flat with three phases?',
        ],
        options: [
          o(
            'Przewód 5 × 2,5 mm² i 3-biegunowy B16',
            '5 × 2.5 mm² and a three-pole B16',
            'Tak. Na fazę przypada najwyżej 16 A, a wyłącznik odcina wszystkie fazy razem.',
            'Yes. Each phase carries 16 A at most and the breaker cuts them all together.',
          ),
          o(
            'Przewód 3 × 2,5 mm² i B32',
            '3 × 2.5 mm² and B32',
            '7200 / 230 = 31 A. To za dużo dla 2,5 mm².',
            '7200 / 230 = 31 A. That is too much for 2.5 mm².',
          ),
          o(
            'Trzy osobne jednobiegunowe B16',
            'Three separate single-pole B16',
            'Po zadziałaniu jednego w płycie zostają dwie fazy. Odbiornik wielofazowy wyłącza się cały naraz.',
            'When one trips, two phases remain in the hob. A multi-phase load is switched off all at once.',
          ),
        ],
      },
      {
        ask: [
          'Które z tych obwodów chronisz wyłącznikiem różnicowoprądowym 30 mA?',
          'Which of these circuits get a 30 mA residual-current device?',
        ],
        options: [
          o(
            'Co najmniej gniazda, a najlepiej wszystkie',
            'At least the sockets, best all of them',
            'Tak. Dla gniazd do 20 A to wymaganie, zmywarka też ma wtyczkę.',
            'Yes. It is required for sockets up to 20 A, and the dishwasher has a plug too.',
          ),
          o(
            'Tylko płytę, bo ma największą moc',
            'Only the hob, it has the most power',
            'Różnicówka nie chroni przed mocą, tylko przed upływem przez człowieka.',
            'A residual-current device guards against leakage through a person, not against power.',
          ),
          o(
            'Żadnego, B16 wystarczy',
            'None, B16 is enough',
            'B16 nie zauważy 30 mA płynących przez człowieka.',
            'B16 does not notice 30 mA flowing through a person.',
          ),
        ],
      },
    ],
    why: [
      'Obwód to przewód z własnym zabezpieczeniem. Kiedy mocne odbiorniki mają osobne, żaden nie zabiera prądu drugiemu.',
      'A circuit is a cable with a protection of its own. When heavy loads have separate ones, none takes the current of another.',
    ],
    site: [
      'W kuchni łatwo o sześć przewodów przy jednej ścianie. Podpisz je od razu w puszce i w rozdzielnicy.',
      'A kitchen easily has six cables on one wall. Label them at once, in the box and at the board.',
    ],
    links: ['rooms#kitchen', 'project'],
  },
  {
    id: 'mount-a-socket',
    path: 'sockets',
    kind: 'order',
    level: 1,
    minutes: 3,
    title: ['Kolejność montażu gniazda', 'Mounting a socket in order'],
    goal: [
      'Ułóż czynności od wyłączenia obwodu do próby.',
      'Put the steps in order, from switching off to the test.',
    ],
    scene: [
      'W pokoju trzeba wymienić pęknięte gniazdo. Pomocnik wypisał czynności na kartce, ale nie po kolei.',
      'A cracked socket has to be replaced. A helper wrote the steps down, but not in order.',
    ],
    hints: [
      [
        'Najpierw to, co chroni Ciebie, potem to, co dotyczy przewodów.',
        'First what protects you, then what concerns the wires.',
      ],
      [
        'Brak napięcia sprawdza się po wyłączeniu, a przed dotknięciem żył.',
        'Absence of voltage is checked after switching off and before touching the cores.',
      ],
      [
        'Żyła ochronna idzie do zacisku jako pierwsza.',
        'The protective core goes into its terminal first.',
      ],
    ],
    order: {
      ask: ['Ustaw czynności w kolejności wykonania.', 'Put the steps in the order you do them.'],
      steps: [
        o(
          'Wyłącz obwód i zabezpiecz go przed włączeniem',
          'Switch the circuit off and secure it',
          'Bez tego ktoś może załączyć obwód, gdy masz ręce w puszce.',
          'Without it somebody may switch it on while your hands are in the box.',
        ),
        o(
          'Sprawdź brak napięcia wskaźnikiem dwubiegunowym',
          'Check with a two-pole tester that there is no voltage',
          'Dopiero pomiar mówi, że wyłączyłeś właściwy obwód.',
          'Only the measurement tells you that the right circuit is off.',
        ),
        o(
          'Wykręć stare gniazdo i obejrzyj żyły',
          'Remove the old socket and look at the cores',
          'Nadpalona izolacja oznacza, że żyłę trzeba skrócić.',
          'Scorched insulation means the core must be cut back.',
        ),
        o(
          'Podłącz PE, potem N i L',
          'Connect PE, then N and L',
          'Ochronna jest pierwsza i ma być najdłuższa: przy szarpnięciu wysunie się ostatnia.',
          'The protective core comes first and is the longest, so it pulls out last.',
        ),
        o(
          'Ułóż przewody i przykręć gniazdo',
          'Fold the wires in and fix the socket',
          'Żyły nie mogą być przygniecione mechanizmem.',
          'The cores must not be pinched by the mechanism.',
        ),
        o(
          'Załącz obwód, zmierz napięcia i wciśnij TEST',
          'Switch on, measure the voltages and press TEST',
          'L-N i L-PE około 230 V, N-PE bliskie zera.',
          'L to N and L to PE about 230 V, N to PE close to zero.',
        ),
      ],
    },
    why: [
      'Kolejność wynika z tego, co się stanie, gdy coś pójdzie źle. Sprawdzenie napięcia chroni przed pomyłką obwodu.',
      'The order follows from what happens when something goes wrong. Checking for voltage protects you from having switched off the wrong circuit.',
    ],
    site: [
      'Pracę w puszce wykonuje osoba z kwalifikacjami. Domownik kończy na wyłączeniu obwodu i wezwaniu elektryka.',
      'Work inside the box is for a qualified person. A resident stops at switching off and calling an electrician.',
    ],
    links: ['accessories#steps', 'measurements#before'],
  },
  {
    id: 'too-many-sockets',
    path: 'sockets',
    kind: 'choose',
    level: 2,
    minutes: 3,
    title: ['Popraw cudzy projekt gniazd', 'Correct somebody’s socket plan'],
    goal: [
      'Znajdź trzy błędy w opisie obwodu gniazd.',
      'Find three mistakes in the description of a socket circuit.',
    ],
    scene: [
      'W opisie stoi: „Gniazda całego mieszkania, 16 sztuk z łazienką, YDYżo 3 × 1,5 mm², B16, bez wyłącznika różnicowoprądowego”.',
      'The schedule says: “Sockets of the whole flat, 16 pieces including the bathroom, YDYżo 3 × 1.5 mm², B16, no residual-current device”.',
    ],
    hints: [
      [
        'Sprawdź po kolei: liczbę, miejsce, przekrój, ochronę.',
        'Check in turn: number, place, size, protection.',
      ],
      [
        'Obwód gniazd ogólnego użytku ma do 10 gniazd.',
        'A circuit of general sockets has up to 10 of them.',
      ],
      ['Dla B16 przewód do gniazd ma 2,5 mm².', 'With B16 a socket cable has 2.5 mm².'],
    ],
    choices: [
      {
        ask: ['Co zrobisz z 16 gniazdami?', 'What will you do with 16 sockets?'],
        options: [
          o(
            'Podzielę: pokoje na dwa obwody, łazienka osobno',
            'Split them: two circuits for the rooms, the bathroom apart',
            'Tak. Do 10 gniazd na obwód, a łazienka ma mieć własny.',
            'Yes. Up to 10 sockets per circuit, and the bathroom must have its own.',
          ),
          o(
            'Zostawię i zmienię wyłącznik na B25',
            'Leave them and change the breaker to B25',
            'B25 nie ochroni gniazd na 16 A ani cienkiego przewodu.',
            'B25 protects neither 16 A sockets nor a thin cable.',
          ),
          o(
            'Usunę gniazda z łazienki',
            'Remove the bathroom sockets',
            'Gniazdo poza strefami jest dozwolone i potrzebne, tylko na osobnym obwodzie.',
            'A socket outside the zones is allowed and useful, only on a circuit of its own.',
          ),
        ],
      },
      {
        ask: ['A przewód 1,5 mm² przy B16?', 'And the 1.5 mm² cable with B16?'],
        options: [
          o(
            'Wymienię na 2,5 mm²',
            'Change it to 2.5 mm²',
            'Tak. B16 może przez godzinę znosić 23 A, tyle musi wytrzymać też przewód.',
            'Yes. B16 may carry 23 A for up to an hour, and the cable has to stand it too.',
          ),
          o(
            'Zostawię, byle był krótki',
            'Leave it if it is short',
            'Długość wpływa na spadek napięcia, nie na nagrzewanie się żyły.',
            'Length changes the voltage drop, not how hot the core gets.',
          ),
          o(
            'Dołożę drugi przewód 1,5 mm² obok',
            'Lay a second 1.5 mm² cable beside it',
            'Żyły równoległe nie dzielą prądu równo, a po przerwaniu jednej druga się przegrzeje.',
            'Parallel cores do not share the current evenly, and when one breaks the other overheats.',
          ),
        ],
      },
      {
        ask: ['Czego jeszcze brakuje w tym opisie?', 'What else is missing?'],
        options: [
          o(
            'Wyłącznika różnicowoprądowego 30 mA',
            'A 30 mA residual-current device',
            'Tak. Wymagany dla gniazd do 20 A i wszystkich obwodów łazienki.',
            'Yes. Required for sockets up to 20 A and for every bathroom circuit.',
          ),
          o(
            'Drugiego wyłącznika B16 w szeregu',
            'A second B16 in series',
            'Dwa takie same wyłączniki w szeregu niczego nie dodają.',
            'Two identical breakers in series add nothing.',
          ),
          o(
            'Bezpiecznika w każdym gnieździe',
            'A fuse in each socket',
            'W polskich instalacjach się tego nie stosuje.',
            'Polish installations do not use them.',
          ),
        ],
      },
    ],
    why: [
      'Każdy z trzech błędów działa na co dzień bez objawów. Wychodzą dopiero przy przeciążeniu, zwarciu albo wilgoci.',
      'Each of the three mistakes shows no sign day to day. They come out with an overload, a short or damp.',
    ],
    site: [
      'Zanim dołożysz gniazdo do starego obwodu, policz, ile już na nim jest, i sprawdź przekrój w puszce.',
      'Before you add a socket to an old circuit, count what is already on it and check the size in the box.',
    ],
    links: ['conductors#capacity', 'project'],
  },
  {
    id: 'order-of-the-board',
    path: 'board1',
    kind: 'order',
    level: 1,
    minutes: 3,
    title: ['Kolejność aparatów w rozdzielnicy', 'The order of devices in the board'],
    goal: [
      'Ułóż aparaty od zasilania do gniazda.',
      'Order the devices from the supply to a socket.',
    ],
    scene: [
      'Na stole leżą aparaty do małej rozdzielnicy. Zaplanuj, co po czym stoi w torze prądu.',
      'The devices of a small board lie on the table. Plan which follows which on the way of the current.',
    ],
    hints: [
      ['Najpierw to, czym odetniesz wszystko.', 'First the one that cuts everything.'],
      [
        'Ogranicznik przepięć ma chronić także różnicówki.',
        'The surge device should protect the residual-current devices as well.',
      ],
      [
        'Różnicówka obejmuje grupę, wyłącznik nadprądowy jeden obwód.',
        'A residual-current device covers a group, a breaker one circuit.',
      ],
    ],
    order: {
      ask: ['Ustaw aparaty od strony zasilania.', 'Put the devices in order from the supply side.'],
      steps: [
        o(
          'Rozłącznik główny',
          'Main switch',
          'Odcina całe mieszkanie jednym ruchem.',
          'Cuts off the whole flat in one move.',
        ),
        o(
          'Ogranicznik przepięć',
          'Surge protective device',
          'Tuż za rozłącznikiem, żeby chronił wszystko dalej.',
          'Right after the switch, so it protects all that follows.',
        ),
        o(
          'Wyłącznik różnicowoprądowy',
          'Residual-current device',
          'Obejmuje grupę obwodów.',
          'Covers a group of circuits.',
        ),
        o(
          'Wyłącznik nadprądowy B16',
          'Circuit breaker B16',
          'Chroni przewód jednego obwodu.',
          'Protects the cable of one circuit.',
        ),
        o('Gniazdo', 'Socket', 'Koniec obwodu.', 'The end of the circuit.'),
      ],
    },
    why: [
      'Im bliżej zasilania, tym większa część instalacji zależy od aparatu. Usterka jednego gniazda ma wyłączyć tylko jego obwód.',
      'The nearer to the supply, the more depends on a device. A fault in one socket should switch off its own circuit only.',
    ],
    site: [
      'Na szynie aparaty stoją obok siebie, więc kolejność w torze prądu odczytasz tylko z przewodów i opisu.',
      'On the rail they stand side by side, so the order can be read only from the wires and the schedule.',
    ],
    links: ['consumer-unit#order', 'surge-protection#place'],
  },
  {
    id: 'three-wrong-things-in-a-board',
    path: 'board1',
    kind: 'choose',
    level: 2,
    minutes: 4,
    title: ['Popraw cudzą rozdzielnicę', 'Put somebody’s board right'],
    goal: [
      'Oceń trzy zdjęte z natury sytuacje i wybierz naprawę.',
      'Judge three situations from real work and choose the repair.',
    ],
    scene: [
      'Przejmujesz mieszkanie po poprzednim wykonawcy. Działa wszystko, ale różnicówki wyłączają się bez powodu.',
      'You take over a flat from another contractor. Everything works, but the residual-current devices trip for no reason.',
    ],
    hints: [
      [
        'Prąd każdego obwodu musi wrócić przez ten sam aparat, przez który wyszedł.',
        'The current of a circuit has to come back through the device it left by.',
      ],
      [
        'Sprawdź, na której szynie N kończy się niebieska żyła.',
        'Check on which N bar the blue core ends.',
      ],
      [
        'Za punktem rozdziału N i PE nie mogą się spotkać.',
        'After the split N and PE must not meet again.',
      ],
    ],
    choices: [
      {
        ask: [
          'Dwie różnicówki, dwie szyny N. Po włączeniu pralki opadają obie. Dlaczego?',
          'Two residual-current devices, two N bars. When the washing machine starts, both trip. Why?',
        ],
        options: [
          o(
            'N pralki jest na szynie drugiej grupy',
            'N of the washing machine sits on the other group’s bar',
            'Tak. Prąd wychodzi przez jeden aparat, wraca przez drugi i oba widzą różnicę.',
            'Yes. The current leaves through one device and returns through the other, so both see a difference.',
          ),
          o(
            'Pralka ma za dużą moc',
            'The machine is too powerful',
            'Za duża moc wyłączyłaby B16, nie różnicówki.',
            'Too much power would trip B16, not these devices.',
          ),
          o(
            'Różnicówki są za słabe, trzeba 100 mA',
            'The devices are too weak, 100 mA is needed',
            'Do ochrony ludzi stosuje się do 30 mA. Większa ukryłaby błąd.',
            'Up to 30 mA protects people. A larger one would hide the fault.',
          ),
        ],
      },
      {
        ask: [
          'Na szynie PE widać mostek do szyny N za różnicówką. Co robisz?',
          'There is a link from the PE bar to the N bar after the residual-current device. What do you do?',
        ],
        options: [
          o(
            'Usuwam mostek',
            'Remove the link',
            'Tak. N i PE rozdziela się raz, przed różnicówką.',
            'Yes. N and PE are split once, before the device.',
          ),
          o(
            'Zostawiam, PE jest pewniejsze',
            'Leave it, PE is safer that way',
            'Część prądu wraca przez PE i omija aparat, więc wyłącza bez powodu.',
            'Part of the current returns through PE past the device, so it trips for no reason.',
          ),
          o(
            'Dokładam drugi mostek',
            'Add a second link',
            'To pogłębi problem.',
            'That makes it worse.',
          ),
        ],
      },
      {
        ask: [
          'Obwód gniazd: YDYżo 3 × 2,5 mm² wpięty w B25. Co zmieniasz?',
          'Sockets: YDYżo 3 × 2.5 mm² on a B25. What do you change?',
        ],
        options: [
          o(
            'B25 na B16',
            'B25 for B16',
            'Tak. Gniazda i przewód są liczone na 16 A.',
            'Yes. The sockets and the cable are meant for 16 A.',
          ),
          o(
            'Nic, będzie rzadziej wyłączać',
            'Nothing, it trips less often',
            'Rzadziej wyłączy, ale gniazdo na 16 A będzie się grzało.',
            'It does trip less, and the 16 A socket gets hot.',
          ),
          o(
            'Przewód na 1,5 mm²',
            'The cable for 1.5 mm²',
            'Cieńszy przewód potrzebuje mniejszego wyłącznika, nie większego.',
            'A thinner cable needs a smaller breaker, not a larger one.',
          ),
        ],
      },
    ],
    why: [
      'Różnicówka porównuje prąd, który wyszedł, z tym, który wrócił. Każde ominięcie jej drugą drogą to dla niej upływ.',
      'The device compares the current that left with the one that came back. Any other way back looks like leakage.',
    ],
    site: [
      'Szyny N podpisuje się numerem różnicówki. To pięć minut pracy, a szukanie takiego błędu zajmuje pół dnia.',
      'N bars are labelled with the number of their device. It takes five minutes; finding this fault takes half a day.',
    ],
    links: ['consumer-unit#circuits', 'protection#rcd'],
  },
  {
    id: 'balance-the-phases',
    path: 'board3',
    kind: 'choose',
    level: 2,
    minutes: 4,
    title: ['Rozłóż obwody na trzy fazy', 'Balance the circuits over three phases'],
    goal: [
      'Podziel moc tak, żeby żadna faza nie była przeciążona.',
      'Divide the power so that no phase is overloaded.',
    ],
    scene: [
      'Mieszkanie ma zabezpieczenie przedlicznikowe 3 × 25 A. Obwody jednofazowe: piekarnik 3,5 kW, zmywarka 2,2 kW, pralka 2,2 kW, bojler 2 kW, gniazda około 2 kW, światło 0,3 kW.',
      'A flat has a main protection of 3 × 25 A. Single-phase circuits: oven 3.5 kW, dishwasher 2.2 kW, washing machine 2.2 kW, water heater 2 kW, sockets about 2 kW, light 0.3 kW.',
    ],
    hints: [
      [
        'Jedna faza przy 25 A daje 25 · 230 = 5750 W.',
        'One phase at 25 A gives 25 · 230 = 5750 W.',
      ],
      [
        'Suma to 12,2 kW, więc na fazę wypada około 4 kW.',
        'The total is 12.2 kW, so about 4 kW per phase.',
      ],
      [
        'Największy odbiornik postaw sam, resztę połącz parami.',
        'Let the largest load stand almost alone and pair the others.',
      ],
    ],
    choices: [
      {
        ask: ['Który podział wybierasz?', 'Which division do you choose?'],
        options: [
          o(
            'L1: piekarnik i światło, L2: zmywarka i bojler, L3: pralka i gniazda',
            'L1: oven and light, L2: dishwasher and heater, L3: washing machine and sockets',
            'Tak: 3,8 kW, 4,2 kW i 4,2 kW.',
            'Yes: 3.8 kW, 4.2 kW and 4.2 kW.',
          ),
          o(
            'L1: piekarnik, zmywarka, bojler, L2: pralka, gniazda, L3: światło',
            'L1: oven, dishwasher, heater, L2: washing machine, sockets, L3: light',
            'Na L1 wypada 7,7 kW, czyli 33 A. Zabezpieczenie 25 A wyłączy.',
            'L1 gets 7.7 kW, that is 33 A. The 25 A protection trips.',
          ),
          o(
            'Wszystko na L1, L2 i L3 jako zapas',
            'All on L1, with L2 and L3 spare',
            '12,2 kW na jednej fazie to 53 A.',
            '12.2 kW on one phase is 53 A.',
          ),
        ],
      },
      {
        ask: [
          'Co płynie w przewodzie N zasilania, gdy fazy są obciążone równo grzałkami?',
          'What flows in the supply’s N when the phases carry equal heaters?',
        ],
        options: [
          o(
            'Prawie nic',
            'Almost nothing',
            'Tak. Trzy równe prądy przesunięte o 120° znoszą się.',
            'Yes. Three equal currents 120° apart cancel out.',
          ),
          o(
            'Suma trzech prądów',
            'The sum of the three',
            'Tak byłoby przy jednej fazie. Tu prądy nie płyną w tej samej chwili.',
            'So it would be with one phase. Here the currents do not peak together.',
          ),
          o(
            'Tyle co w jednej fazie',
            'As much as in one phase',
            'Tyle płynie, gdy obciążona jest tylko jedna faza.',
            'That happens when only one phase is loaded.',
          ),
        ],
      },
    ],
    why: [
      'Zabezpieczenie przedlicznikowe pilnuje każdej fazy osobno. O tym, czy wyłączy, decyduje najbardziej obciążona.',
      'The main protection guards every phase separately. The most loaded one decides whether it trips.',
    ],
    site: [
      'Podział wpisuje się w opis rozdzielnicy. Przy każdej rozbudowie dokłada się obwód do fazy najmniej obciążonej.',
      'The division goes into the schedule of the board. A new circuit is added to the least loaded phase.',
    ],
    links: ['basics#phases', 'project'],
  },
  {
    id: 'lost-neutral',
    path: 'board3',
    kind: 'choose',
    level: 3,
    minutes: 4,
    title: ['Zerwane N w instalacji trójfazowej', 'A broken neutral with three phases'],
    goal: [
      'Wyjaśnij, skąd wzięło się 300 V w gnieździe.',
      'Explain where 300 V in a socket comes from.',
    ],
    scene: [
      'Sąsiad dzwoni: żarówki w kuchni świecą bardzo jasno, w pokoju ledwo się żarzą, a telewizor zadymił.',
      'A neighbour calls: the kitchen lamps are very bright, those in the living room barely glow, and the television has smoked.',
    ],
    hints: [
      [
        'Jasno i ciemno naraz: napięcia faz przestały być równe.',
        'Bright and dim at once: the phase voltages are no longer equal.',
      ],
      [
        'Bez N odbiorniki z dwóch faz łączą się w szereg na 400 V.',
        'Without N the loads of two phases stand in series on 400 V.',
      ],
      [
        'Większe napięcie dostaje ten o większej rezystancji, czyli mniejszej mocy.',
        'The higher voltage falls on the one with the greater resistance, that is the smaller power.',
      ],
    ],
    choices: [
      {
        ask: ['Co jest przyczyną?', 'What is the cause?'],
        options: [
          o(
            'Przerwa w przewodzie N przed podziałem na obwody',
            'A break in N before it divides into circuits',
            'Tak. Punkt wspólny odbiorników traci odniesienie i „pływa”.',
            'Yes. The common point of the loads loses its reference and drifts.',
          ),
          o(
            'Zwarcie w telewizorze',
            'A short in the television',
            'Zwarcie wyłączyłoby jeden wyłącznik. Telewizor jest tu ofiarą.',
            'A short would trip one breaker. The television is a victim here.',
          ),
          o(
            'Zamiana kolejności faz',
            'Phases swapped',
            'Kolejność faz zmienia kierunek silnika, nie napięcie w gnieździe.',
            'The order of phases turns a motor the other way and leaves socket voltages alone.',
          ),
        ],
      },
      {
        ask: ['Co robi domownik w pierwszej chwili?', 'What does a resident do first?'],
        options: [
          o(
            'Wyłącza rozłącznik główny i dzwoni po elektryka lub pogotowie energetyczne',
            'Switches the main switch off and calls an electrician or the network emergency line',
            'Tak. Każda minuta to kolejne spalone urządzenia.',
            'Yes. Every minute costs another appliance.',
          ),
          o(
            'Wyłącza tylko jasno świecące lampy',
            'Switches off only the bright lamps',
            'To zmieni podział napięć i może zaszkodzić reszcie.',
            'That shifts the voltages and may harm the rest.',
          ),
          o(
            'Wymienia żarówki',
            'Changes the lamps',
            'Nowe spalą się tak samo.',
            'New ones will burn out just the same.',
          ),
        ],
      },
      {
        ask: [
          'Dlaczego w torze N nie stawia się osobnego jednobiegunowego wyłącznika?',
          'Why is there no separate single-pole breaker in N?',
        ],
        options: [
          o(
            'Bo mógłby przerwać N, gdy fazy zostają załączone',
            'Because it could break N while the phases stay on',
            'Tak. To ta sama awaria, tylko zrobiona aparatem.',
            'Yes. It would be the same fault, made by a device.',
          ),
          o(
            'Bo w N nie płynie prąd',
            'Because no current flows in N',
            'Płynie, przy jednej fazie nawet cały.',
            'It does, and with one phase all of it.',
          ),
          o(
            'Bo N jest uziemiony',
            'Because N is earthed',
            'Uziemienie nie zmienia tego, co się dzieje po przerwie.',
            'Earthing does not change what happens after a break.',
          ),
        ],
      },
    ],
    why: [
      'Dwa odbiorniki w szeregu na 400 V dzielą napięcie według rezystancji. Mały, na przykład telewizor, dostaje większość.',
      'Two loads in series on 400 V share the voltage by resistance. The small one, a television for instance, gets most of it.',
    ],
    site: [
      'Zacisk N w rozdzielnicy dokręca się jako pierwszy i sprawdza przy każdym przeglądzie.',
      'The N terminal of the board is tightened first and checked at every inspection.',
    ],
    links: ['basics#phases', 'phase-lamps'],
  },
];
