/*
 * Tasks about control circuits, home automation, protection and the exam,
 * written in short rows: a pair of texts for everything, the right answer of
 * each question first.
 */
import type { Both, Choice, Drill, DrillKind, Option, PathId } from './types.ts';

type Answer = [pl: string, en: string, sayPl: string, sayEn: string];
const option = ([pl, en, sayPl, sayEn]: Answer): Option => ({
  text: [pl, en],
  say: [sayPl, sayEn],
});
const q = (ask: Both, right: Answer, ...wrong: Answer[]): Choice => ({
  ask,
  options: [option(right), ...wrong.map(option)],
});

type Row = {
  id: string;
  path: PathId;
  level: 1 | 2 | 3;
  t: Both;
  goal: Both;
  scene: Both;
  hints: [Both, Both, Both];
  why: Both;
  site: Both;
  links: string[];
  ask?: Choice[];
  steps?: Answer[];
  show?: Drill['show'];
};

const ORDER: Both = ['Ustaw w kolejności.', 'Put these in order.'];

const ROWS: Row[] = [
  {
    id: 'reversing-interlock',
    path: 'control',
    level: 3,
    t: ['Silnik w obie strony i blokada', 'A motor both ways and its interlock'],
    goal: [
      'Zaplanuj nawrót silnika tak, żeby nie zrobić zwarcia.',
      'Plan the reversing of a motor so that it cannot short the supply.',
    ],
    scene: [
      'Brama ma silnik trójfazowy, przycisk „w lewo” i „w prawo”. Pracują dwa styczniki, K1 i K2.',
      'A gate has a three-phase motor and buttons for left and right. Two contactors work it, K1 and K2.',
    ],
    hints: [
      ['Kierunek zmienia się przez zamianę dwóch faz.', 'Swapping two phases turns the direction.'],
      [
        'Pomyśl, co jest na zaciskach, gdy oba styczniki są zwarte.',
        'Think what the terminals carry when both contactors are closed.',
      ],
      [
        'Styk NC jest zwarty, dopóki jego stycznik odpoczywa.',
        'An NC contact is closed while its contactor rests.',
      ],
    ],
    ask: [
      q(
        ['Co zmienia K2 względem K1?', 'What does K2 change against K1?'],
        [
          'Zamienia miejscami dwie fazy',
          'It swaps two phases',
          'Tak. L1 i L3 zamienione, L2 bez zmian.',
          'Yes. L1 and L3 swapped, L2 as it was.',
        ],
        [
          'Przesuwa wszystkie trzy fazy o jedną',
          'It shifts all three phases by one',
          'Po przesunięciu o jedną kolejność jest ta sama i silnik kręci się tak samo.',
          'After a shift by one the order is the same and so is the direction.',
        ],
        [
          'Zamienia fazę z N',
          'It swaps a phase with N',
          'Silnik trójfazowy straciłby fazę.',
          'The motor would lose a phase.',
        ],
      ),
      q(
        ['Gdzie wpinasz styk NC stycznika K2?', 'Where does the NC contact of K2 go?'],
        [
          'W szereg z cewką K1',
          'In series with the coil of K1',
          'Tak. Dopóki K2 pracuje, K1 nie może zaskoczyć. Odwrotnie tak samo.',
          'Yes. While K2 works, K1 cannot pull in, and the other way round.',
        ],
        [
          'Równolegle do przycisku K1',
          'Across the button of K1',
          'Zwarty styk załączyłby K1 bez naciskania.',
          'A closed contact would start K1 with no button pressed.',
        ],
        [
          'W szereg z cewką K2',
          'In series with the coil of K2',
          'K2 sam by się rozłączał i zaskakiwał, aż do klekotania.',
          'K2 would switch itself off and on and chatter.',
        ],
      ),
      q(
        ['Co się dzieje, gdy oba zaskoczą naraz?', 'What happens if both pull in together?'],
        [
          'Zwarcie dwóch faz',
          'A short between two phases',
          'Tak. Dlatego obok blokady stykami stosuje się też mechaniczną.',
          'Yes. That is why a mechanical interlock is used beside the contacts.',
        ],
        [
          'Silnik stoi, nic więcej',
          'The motor stands still, no more',
          'Zamienione fazy spotykają się na zaciskach. Popłynie prąd zwarcia.',
          'The swapped phases meet at the terminals and a short-circuit current flows.',
        ],
      ),
    ],
    why: [
      'Blokada nie poprawia działania, tylko usuwa jedyny stan, w którym układ sam się niszczy.',
      'The interlock does not improve the work. It removes the one state in which the circuit destroys itself.',
    ],
    site: [
      'Styczniki nawrotne kupuje się w parze z wkładką blokady mechanicznej między nimi.',
      'Reversing contactors are bought as a pair with a mechanical interlock between them.',
    ],
    links: ['symbols/contactor', 'glossary'],
  },
  {
    id: 'star-delta-order',
    path: 'control',
    level: 3,
    t: ['Rozruch gwiazda-trójkąt po kolei', 'Star-delta starting in order'],
    goal: ['Ułóż przebieg rozruchu dużego silnika.', 'Put the starting of a large motor in order.'],
    scene: [
      'Wentylator 11 kW przy rozruchu wprost gasi światła w hali. Układ ma trzy styczniki i przekaźnik czasowy.',
      'An 11 kW fan started directly dims the lights of the hall. The starter has three contactors and a timer.',
    ],
    hints: [
      [
        'W gwieździe uzwojenie dostaje 230 V zamiast 400 V.',
        'In star a winding gets 230 V instead of 400 V.',
      ],
      [
        'Styczniki gwiazdy i trójkąta nie mogą być zwarte razem.',
        'The star and delta contactors must never be closed together.',
      ],
      [
        'Najpierw rozłącza się gwiazdę, potem załącza trójkąt.',
        'Star opens first, then delta closes.',
      ],
    ],
    steps: [
      [
        'Załącza się stycznik gwiazdy',
        'The star contactor closes',
        'Łączy końce uzwojeń, zanim przyjdzie napięcie.',
        'It joins the ends of the windings before voltage arrives.',
      ],
      [
        'Załącza się stycznik sieciowy',
        'The line contactor closes',
        'Silnik rusza z prądem trzy razy mniejszym niż w trójkącie.',
        'The motor starts with a third of the delta current.',
      ],
      [
        'Silnik się rozpędza, biegnie czas przekaźnika',
        'The motor gathers speed while the timer runs',
        'Przełączenie za wcześnie da duży skok prądu.',
        'Changing over too early gives a jump of current.',
      ],
      [
        'Rozłącza się stycznik gwiazdy',
        'The star contactor opens',
        'Musi puścić, zanim zaskoczy trójkąt.',
        'It has to let go before delta closes.',
      ],
      [
        'Załącza się stycznik trójkąta',
        'The delta contactor closes',
        'Silnik pracuje z pełnym napięciem na uzwojeniu.',
        'The motor runs with full voltage on each winding.',
      ],
    ],
    why: [
      'Napięcie na uzwojeniu spada √3 razy, a z nim prąd uzwojenia. W przewodzie zasilającym daje to razem trzy razy mniej.',
      'The voltage on a winding falls by √3 and so does its current. In the supply line that makes three times less.',
    ],
    site: [
      'Sprawdź tabliczkę: silnik musi mieć uzwojenia na 400 V w trójkącie, czyli oznaczenie 400/690 V.',
      'Check the plate: the windings must take 400 V in delta, marked 400/690 V.',
    ],
    links: ['symbols/motor', 'basics#phases'],
  },
  {
    id: 'thermal-relay',
    path: 'control',
    level: 2,
    t: ['Nastaw przekaźnik termiczny', 'Set the thermal relay'],
    goal: [
      'Dobierz ochronę silnika przed przeciążeniem.',
      'Choose the overload protection of a motor.',
    ],
    scene: [
      'Silnik pompy ma na tabliczce 1,5 kW, 400 V, 3,4 A. Zabezpieczeniem jest C10, a silnik już raz się spalił.',
      'The plate of a pump motor says 1.5 kW, 400 V, 3.4 A. It is protected by C10 and has already burnt out once.',
    ],
    hints: [
      ['C10 chroni przewód, nie silnik.', 'C10 protects the cable, not the motor.'],
      [
        'Ile prądu może płynąć, zanim C10 cokolwiek zauważy?',
        'How much current may flow before C10 notices anything?',
      ],
      ['Nastawa ma odpowiadać tabliczce.', 'The setting should match the plate.'],
    ],
    ask: [
      q(
        ['Na ile nastawisz przekaźnik?', 'What will you set it to?'],
        [
          '3,4 A, jak na tabliczce',
          '3.4 A, as on the plate',
          'Tak. Przeciążony silnik zostanie odłączony, zdrowy może pracować bez przerwy.',
          'Yes. An overloaded motor is cut off and a sound one can run without a break.',
        ],
        [
          '10 A, jak wyłącznik',
          '10 A, like the breaker',
          'Przy zatartej pompie popłynie na przykład 7 A i silnik się spali.',
          'With a jammed pump, say, 7 A flows and the motor burns.',
        ],
        [
          '6,8 A, z zapasem',
          '6.8 A, to be safe',
          'Dwukrotny prąd to czterokrotne ciepło w uzwojeniu.',
          'Twice the current is four times the heat in the winding.',
        ],
      ),
      q(
        ['Gdzie wpinasz jego styk 95-96?', 'Where does its contact 95-96 go?'],
        [
          'W szereg z cewką stycznika',
          'In series with the coil of the contactor',
          'Tak. Przekaźnik otwiera obwód cewki, a stycznik odłącza silnik.',
          'Yes. The relay opens the coil circuit and the contactor cuts the motor.',
        ],
        [
          'W szereg z jedną fazą silnika',
          'In series with one phase of the motor',
          'Styk pomocniczy nie jest do prądu silnika, a przerwa w jednej fazie zostawi dwie.',
          'An auxiliary contact is not made for motor current, and it would leave two phases on.',
        ],
        [
          'Równolegle do przycisku start',
          'Across the start button',
          'Zwarty styk uruchamiałby silnik sam.',
          'A closed contact would start the motor by itself.',
        ],
      ),
    ],
    why: [
      'Wyłącznik nadprądowy chroni przed zwarciem, przekaźnik termiczny przed długim, niedużym przeciążeniem. Potrzebne są oba.',
      'The breaker guards against a short, the thermal relay against a long small overload. Both are needed.',
    ],
    site: [
      'Po zadziałaniu szuka się przyczyny: zatarte łożysko, zapchana pompa, brak fazy. Podnoszenie nastawy tylko odkłada awarię.',
      'After it acts, look for the cause: a jammed bearing, a blocked pump, a lost phase. Raising the setting only delays the damage.',
    ],
    links: ['symbols/motor', 'protection#mcb'],
  },
  {
    id: 'two-stop-buttons',
    path: 'control',
    level: 2,
    t: ['Sterowanie z dwóch miejsc', 'Control from two places'],
    goal: [
      'Dołącz drugi komplet przycisków start i stop.',
      'Add a second pair of start and stop buttons.',
    ],
    scene: [
      'Taśmociąg ma pulpit na jednym końcu. Obsługa chce uruchamiać i zatrzymywać go z obu stron.',
      'A conveyor has a panel at one end. The operators want to start and stop it from both.',
    ],
    hints: [
      ['Stop ma działać zawsze, z każdego miejsca.', 'Stop has to work always, from each place.'],
      ['Styki stop są zwarte w spoczynku.', 'Stop contacts are closed at rest.'],
      [
        'Przerwany przewód do stopu powinien zatrzymać maszynę.',
        'A broken wire to a stop should halt the machine.',
      ],
    ],
    ask: [
      q(
        ['Jak łączysz przyciski stop (NC)?', 'How do you join the stop buttons (NC)?'],
        [
          'Szeregowo',
          'In series',
          'Tak. Każdy z nich przerywa obwód, urwany przewód też.',
          'Yes. Each breaks the circuit, and so does a broken wire.',
        ],
        [
          'Równolegle',
          'In parallel',
          'Wtedy trzeba by nacisnąć oba naraz.',
          'Then both would have to be pressed at once.',
        ],
      ),
      q(
        ['A przyciski start (NO)?', 'And the start buttons (NO)?'],
        [
          'Równolegle',
          'In parallel',
          'Tak. Wystarczy dowolny, razem ze stykiem podtrzymania 13-14.',
          'Yes. Either will do, along with the holding contact 13-14.',
        ],
        [
          'Szeregowo',
          'In series',
          'Start wymagałby dwóch osób na dwóch końcach.',
          'Starting would take two people at both ends.',
        ],
      ),
    ],
    why: [
      'Stop jest NC, bo usterka ma prowadzić do zatrzymania, a nie do utraty możliwości zatrzymania.',
      'Stop is NC because a fault should lead to a halt, not to losing the way to halt.',
    ],
    site: [
      'Przycisk stopu awaryjnego jest czymś więcej: ma zatrzask i podlega osobnym wymaganiom.',
      'An emergency stop is more than that: it latches and has requirements of its own.',
    ],
    links: ['symbols/contactor', 'lessons'],
  },
  {
    id: 'impulse-or-two-way',
    path: 'home',
    level: 2,
    t: ['Pięć miejsc, jedno światło', 'Five places, one light'],
    goal: [
      'Wybierz sposób sterowania światłem w długim korytarzu.',
      'Choose how to control the light of a long corridor.',
    ],
    scene: [
      'Korytarz ma pięcioro drzwi i przy każdych ma być włącznik. Ściany są jeszcze otwarte.',
      'A corridor has five doors and each needs a switch. The walls are still open.',
    ],
    hints: [
      ['Policz przewody w układzie krzyżowym.', 'Count the cores of an intermediate circuit.'],
      [
        'Przekaźnik bistabilny zmienia stan po każdym impulsie.',
        'An impulse relay changes state with each pulse.',
      ],
      ['Do przycisków wystarczą dwie żyły.', 'Buttons need just two cores.'],
    ],
    ask: [
      q(
        ['Co proponujesz?', 'What do you propose?'],
        [
          'Przekaźnik bistabilny i pięć przycisków równolegle',
          'An impulse relay and five buttons in parallel',
          'Tak. Mniej żył, a szósty przycisk dołożysz bez przeróbek.',
          'Yes. Fewer cores, and a sixth button can be added without changes.',
        ],
        [
          'Pięć łączników jednobiegunowych',
          'Five one-way switches',
          'Połączone równolegle: jeden włączony i reszta nie zgasi światła.',
          'In parallel: with one on the others cannot switch the light off.',
        ],
        [
          'Dwa schodowe i trzy krzyżowe',
          'Two two-way and three intermediate',
          'Działa, ale to trzy żyły między każdą parą puszek i drogi osprzęt.',
          'It works, but takes three cores between every pair of boxes and costly switches.',
        ],
      ),
      q(
        ['Jakie przyciski kupisz?', 'Which buttons will you buy?'],
        [
          'Zwierne, bez blokady',
          'Momentary, normally open',
          'Tak. Mają dać krótki impuls.',
          'Yes. They should give a short pulse.',
        ],
        [
          'Zwykłe łączniki',
          'Ordinary switches',
          'Zostałyby zwarte i cewka byłaby stale pod napięciem.',
          'They would stay closed and keep the coil energised.',
        ],
      ),
    ],
    why: [
      'Styk przekaźnika przełącza prąd lampy, a przyciski tylko krótko zasilają cewkę.',
      'The contact of the relay switches the lamp current; the buttons only feed the coil for a moment.',
    ],
    site: [
      'Jeśli przyciski mają podświetlenie, sprawdź w karcie przekaźnika, ile lampek dopuszcza. Za dużo prądu uniemożliwi mu powrót.',
      'If the buttons are lit, check in the data sheet how many lamps the relay allows. Too much current and it will not release.',
    ],
    links: ['symbols/step-relay', 'lessons/light-from-three-places-with-an-impulse-relay'],
  },
  {
    id: 'twilight-switch',
    path: 'home',
    level: 1,
    t: ['Wyłącznik zmierzchowy przy bramie', 'A twilight switch at the gate'],
    goal: ['Podłącz i ustaw czujnik zmierzchu.', 'Connect and place a twilight sensor.'],
    scene: [
      'Lampa przy bramie ma świecić od zmierzchu do rana. Po montażu miga co kilka sekund.',
      'The lamp at the gate should burn from dusk to dawn. After mounting it flashes every few seconds.',
    ],
    hints: [
      [
        'Miganie to pętla: światło, czujnik, ciemność, czujnik.',
        'Flashing is a loop: light, sensor, dark, sensor.',
      ],
      ['Co widzi czujnik, gdy lampa się zapali?', 'What does the sensor see when the lamp lights?'],
      ['Czujnik sam też potrzebuje zasilania.', 'The sensor needs a supply of its own.'],
    ],
    ask: [
      q(
        ['Dlaczego lampa miga?', 'Why does it flash?'],
        [
          'Czujnik widzi światło własnej lampy',
          'The sensor sees its own lamp',
          'Tak. Trzeba go odsunąć albo osłonić.',
          'Yes. Move it away or shade it.',
        ],
        [
          'Za duża moc lampy',
          'The lamp is too powerful',
          'To spaliłoby styk, a nie dało rytmicznego migania.',
          'That would burn the contact rather than make it flash in rhythm.',
        ],
        [
          'Zamienione L i N',
          'L and N swapped',
          'Czujnik działałby, choć faza zostałaby na lampie.',
          'It would work, though the line would stay on the lamp.',
        ],
      ),
      q(
        [
          'Które żyły dochodzą do czujnika z trzema zaciskami?',
          'Which cores go to a sensor with three terminals?',
        ],
        [
          'L, N i faza do lampy',
          'L, N and the line to the lamp',
          'Tak. N zasila jego elektronikę.',
          'Yes. N feeds its electronics.',
        ],
        [
          'L, PE i N',
          'L, PE and N',
          'Nie zostaje nic, czym zasiliłby lampę.',
          'Nothing is left to feed the lamp.',
        ],
      ),
    ],
    why: [
      'Czujnik to łącznik sterowany światłem. Stoi w fazie jak każdy inny, a N ma tylko dla siebie.',
      'The sensor is a switch worked by light. It stands in the line like any other and has N only for itself.',
    ],
    site: [
      'Montuje się go od północy lub wschodu, z dala od okien i lamp.',
      'It is mounted facing north or east, away from windows and lamps.',
    ],
    links: ['symbols/motion', 'lessons/motion-light'],
  },
  {
    id: 'blinds',
    path: 'home',
    level: 2,
    t: ['Roleta: góra, dół i nigdy razem', 'A blind: up, down, never both'],
    goal: ['Podłącz silnik rolety z czterema żyłami.', 'Connect a blind motor with four cores.'],
    scene: [
      'Z napędu rolety wychodzą cztery żyły: niebieska, brązowa, czarna i żółto-zielona. W puszce jest zwykły łącznik świecznikowy.',
      'Four cores leave the drive: blue, brown, black and green-yellow. The box holds an ordinary two-gang switch.',
    ],
    hints: [
      ['Brązowa i czarna to dwa kierunki.', 'Brown and black are the two directions.'],
      ['Co się stanie, gdy obie dostaną fazę?', 'What if both get the line?'],
      ['Łącznik żaluzjowy ma blokadę.', 'A blind switch has an interlock.'],
    ],
    ask: [
      q(
        ['Dlaczego świecznikowy się nie nadaje?', 'Why is the two-gang switch unsuitable?'],
        [
          'Pozwala włączyć oba kierunki naraz',
          'It allows both directions at once',
          'Tak. To może zniszczyć napęd.',
          'Yes. That may destroy the drive.',
        ],
        [
          'Ma za mały prąd',
          'Its rating is too low',
          'Napęd rolety bierze mniej niż 1 A. Prąd nie jest problemem.',
          'A blind takes less than 1 A. Current is not the matter.',
        ],
        [
          'Nie ma zacisku PE',
          'It has no PE terminal',
          'PE idzie do silnika złączką obok, łącznik go nie potrzebuje.',
          'PE goes to the motor by a connector; the switch does not need it.',
        ],
      ),
      q(
        [
          'Kilka napędów i jeden łącznik. Czy wolno je po prostu połączyć równolegle?',
          'Several drives and one switch. May you simply join them in parallel?',
        ],
        [
          'Nie, chyba że producent na to pozwala',
          'No, unless the maker allows it',
          'Tak. Przez uzwojenia jednego napędu prąd wraca do drugiego, więc stosuje się przekaźniki.',
          'Yes. Current returns through one drive’s windings into the other, so relays are used.',
        ],
        [
          'Tak, zawsze',
          'Yes, always',
          'Napęd z wyłączonym krańcem dostanie napięcie z drugiego.',
          'A drive stopped at its limit would get voltage from the other.',
        ],
      ),
    ],
    why: [
      'Napęd ma dwa uzwojenia i kondensator między nimi. Faza na obu naraz nie wyznacza kierunku i grzeje silnik.',
      'The drive has two windings with a capacitor between them. A line on both gives no direction and heats the motor.',
    ],
    site: [
      'Do rolety prowadzi się przewód 4 × 1,5 mm² i głęboką puszkę na późniejszy sterownik.',
      'A blind gets a 4 × 1.5 mm² cable and a deep box for a later controller.',
    ],
    links: ['symbols/switch2', 'accessories#box'],
  },
  {
    id: 'bell-and-entry-phone',
    path: 'home',
    level: 1,
    t: ['Dzwonek i domofon obok 230 V', 'Bell and entry phone beside 230 V'],
    goal: [
      'Poprowadź przewody małego napięcia bezpiecznie.',
      'Route the low-voltage wires safely.',
    ],
    scene: [
      'Pomocnik chce wciągnąć przewód dzwonka 8 V do tej samej rurki, w której idzie YDYżo do gniazd.',
      'A helper wants to pull the 8 V bell wire into the conduit that carries the socket cable.',
    ],
    hints: [
      ['Co się stanie, gdy izolacje się przetrą?', 'What if the insulation wears through?'],
      ['Przycisku dzwonka dotyka gość na klatce.', 'A visitor touches the bell push.'],
      [
        'Oddziela je transformator, po co go omijać?',
        'A transformer separates them; why go round it?',
      ],
    ],
    ask: [
      q(
        ['Co odpowiesz?', 'What do you say?'],
        [
          'Osobna rurka i osobna puszka',
          'A separate conduit and a separate box',
          'Tak. Uszkodzenie nie przeniesie 230 V na przycisk.',
          'Yes. Damage cannot carry 230 V to the push.',
        ],
        [
          'Można, 8 V nikomu nie szkodzi',
          'Fine, 8 V hurts nobody',
          'Problemem nie jest 8 V, tylko 230 V, które może się na nim pojawić.',
          'The trouble is not 8 V but the 230 V that may appear on it.',
        ],
      ),
      q(
        ['Gdzie stoi transformator dzwonkowy?', 'Where does the bell transformer go?'],
        [
          'W rozdzielnicy, za własnym zabezpieczeniem',
          'In the board, behind its own protection',
          'Tak. Na zewnątrz wychodzi już tylko 8 V.',
          'Yes. Only 8 V leaves the board.',
        ],
        [
          'W puszce za przyciskiem',
          'In the box behind the push',
          'Wtedy 230 V dochodzi aż na klatkę schodową.',
          'Then 230 V goes all the way to the stairwell.',
        ],
      ),
    ],
    why: [
      'Małe napięcie jest bezpieczne tylko tak długo, jak długo nic nie łączy go z siecią.',
      'Low voltage is safe only while nothing joins it to the mains.',
    ],
    site: [
      'Przewód do domofonu często ma też żyły sygnałowe. Z dala od 230 V mniej w nich brzęczy.',
      'An entry phone cable often carries audio as well. Away from 230 V it hums less.',
    ],
    links: ['symbols/bell-transformer', 'lessons/doorbell'],
  },
  {
    id: 'surge-device-leads',
    path: 'safety',
    level: 2,
    t: ['Ogranicznik przepięć i długie przewody', 'A surge device on long leads'],
    goal: [
      'Popraw montaż ogranicznika, który niczego nie chroni.',
      'Put right a surge device that protects nothing.',
    ],
    scene: [
      'Ogranicznik typu 2 stoi na końcu szyny, za różnicówkami. Do szyny PE idzie od niego pętla 1,2 m.',
      'A type 2 device stands at the end of the rail, after the residual-current devices. A 1.2 m loop leads to the PE bar.',
    ],
    hints: [
      [
        'Prąd udaru jest szybki, więc liczy się długość, nie tylko przekrój.',
        'Surge current is fast, so length matters, not only size.',
      ],
      ['Zalecenie to do 0,5 m razem.', 'The advice is up to 0.5 m in all.'],
      [
        'Co chroni różnicówkę przed przepięciem?',
        'What protects the residual-current device from a surge?',
      ],
    ],
    ask: [
      q(
        ['Gdzie przestawisz ogranicznik?', 'Where will you move it?'],
        [
          'Tuż za rozłącznik główny, przed różnicówki',
          'Right after the main switch, before the residual-current devices',
          'Tak. Chroni wtedy całą rozdzielnicę i nie wywołuje zbędnych wyłączeń.',
          'Yes. It then protects the whole board and causes no needless trips.',
        ],
        [
          'Zostanie na końcu',
          'It stays at the end',
          'Przepięcie przejdzie wtedy przez wszystkie aparaty.',
          'The surge then passes all the devices.',
        ],
      ),
      q(
        ['Co z przewodem 1,2 m?', 'And the 1.2 m lead?'],
        [
          'Skrócę do najwyżej 0,5 m',
          'Shorten it to 0.5 m at most',
          'Tak. Na długim przewodzie odkłada się dodatkowe napięcie, które dostają urządzenia.',
          'Yes. A long lead adds voltage of its own that the appliances receive.',
        ],
        [
          'Wystarczy grubszy',
          'A thicker one is enough',
          'Przekrój prawie nie zmienia indukcyjności. Trzeba go skrócić.',
          'Size hardly changes the inductance. It has to be shorter.',
        ],
        [
          'Zwinę go w pętlę',
          'Coil it up',
          'Zwinięty ma jeszcze większą indukcyjność.',
          'Coiled, it has even more inductance.',
        ],
      ),
    ],
    why: [
      'Napięcie na przewodzie dodaje się do napięcia ogranicznika. Metr przewodu potrafi zepsuć ochronę dobrego aparatu.',
      'The voltage along the lead adds to that of the device. A metre of wire can spoil the protection of a good one.',
    ],
    site: [
      'Szynę PE umieszcza się przy ograniczniku, a nie na dole obudowy.',
      'The PE bar is placed beside the device rather than at the bottom of the box.',
    ],
    links: ['surge-protection#leads', 'symbols/spd'],
  },
  {
    id: 'selectivity',
    path: 'safety',
    level: 3,
    t: ['Kto ma wyłączyć pierwszy', 'Who should trip first'],
    goal: [
      'Oceń, czy zabezpieczenia są selektywne.',
      'Judge whether the protections are selective.',
    ],
    scene: [
      'Zwarcie w czajniku wyłącza B16 i razem z nim zabezpieczenie B25 przed licznikiem. Trzeba dzwonić po gospodarza domu.',
      'A short in a kettle trips B16 and with it the B25 before the meter. The caretaker has to be called each time.',
    ],
    hints: [
      [
        'Porównaj prądy, przy których działają elektromagnesy.',
        'Compare the currents at which the electromagnets act.',
      ],
      ['B25 działa natychmiast od 75 do 125 A.', 'B25 acts at once from 75 to 125 A.'],
      ['Zwarcie daje setki amperów.', 'A short gives hundreds of amperes.'],
    ],
    ask: [
      q(
        ['Dlaczego opadają oba?', 'Why do both trip?'],
        [
          'Prąd zwarcia przekracza próg obu',
          'The current is above the threshold of both',
          'Tak. Przy 400 A oba elektromagnesy działają w tej samej chwili.',
          'Yes. At 400 A both electromagnets act at the same moment.',
        ],
        [
          'B25 jest uszkodzony',
          'The B25 is faulty',
          'Zachowuje się zgodnie z charakterystyką.',
          'It behaves as its characteristic says.',
        ],
      ),
      q(
        ['Co może to poprawić?', 'What can improve it?'],
        [
          'Para dobrana z tabel selektywności producenta, na przykład bezpiecznik gG przed B16',
          'A pair from the maker’s selectivity tables, for example a gG fuse before B16',
          'Tak. O selektywności decyduje sprawdzona para, nie sama różnica prądów.',
          'Yes. A tested pair decides about selectivity, not the ratings alone.',
        ],
        [
          'Zamiana B16 na B20',
          'Changing B16 for B20',
          'Zbliży progi, a przewód straci ochronę.',
          'That brings the thresholds closer and leaves the cable unprotected.',
        ],
      ),
    ],
    why: [
      'Przepisy wymagają selektywności zabezpieczeń. W dwóch wyłącznikach szeregowo prąd jest ten sam, więc o kolejności decydują charakterystyki.',
      'The regulation requires selective protection. In two breakers in series the current is the same, so their characteristics decide the order.',
    ],
    site: [
      'Zabezpieczenie przedlicznikowe jest zaplombowane. Zmianę uzgadnia się z operatorem sieci.',
      'The protection before the meter is sealed. A change has to be agreed with the network operator.',
    ],
    links: ['consumer-unit#selectivity', 'energy-meter#premeter'],
  },
  {
    id: 'from-tnc-to-tncs',
    path: 'safety',
    level: 3,
    t: ['Stary blok: z TN-C do TN-C-S', 'An old block: from TN-C to TN-C-S'],
    goal: ['Ułóż prace przy rozdziale przewodu PEN.', 'Put the work on splitting PEN in order.'],
    scene: [
      'Do mieszkania dochodzą dwie żyły aluminiowe. Właściciel chce różnicówki i gniazda z bolcem.',
      'Two aluminium cores reach the flat. The owner wants residual-current devices and earthed sockets.',
    ],
    hints: [
      ['PEN trafia najpierw na szynę PE.', 'PEN goes to the PE bar first.'],
      ['Mostek PE-N jest jeden, w punkcie podziału.', 'There is one PE to N link, at the split.'],
      [
        'Rozdziela się tam, gdzie PEN ma dość duży przekrój: 10 mm² Cu albo 16 mm² Al.',
        'It is split where PEN is large enough: 10 mm² Cu or 16 mm² Al.',
      ],
    ],
    steps: [
      [
        'Ustal, gdzie PEN ma wymagany przekrój',
        'Find where PEN has the required size',
        'Zwykle to rozdzielnica główna budynku, nie mieszkanie.',
        'Usually the main board of the building, not the flat.',
      ],
      [
        'Wprowadź PEN na szynę PE',
        'Bring PEN to the PE bar',
        'Ochrona ma pierwszeństwo przed działaniem.',
        'Protection comes before function.',
      ],
      [
        'Połącz szynę PE z uziomem',
        'Connect the PE bar to the earth electrode',
        'Uziemia się sam punkt podziału.',
        'The very point of the split is earthed.',
      ],
      [
        'Zrób mostek z szyny PE do szyny N',
        'Link the PE bar to the N bar',
        'Od tego miejsca N i PE idą osobno.',
        'From here N and PE run apart.',
      ],
      [
        'Ułóż nowe obwody z osobnym N i PE',
        'Lay new circuits with separate N and PE',
        'Dopiero one mogą iść przez różnicówkę.',
        'Only these can go through a residual-current device.',
      ],
      [
        'Zmierz ciągłość, pętlę i różnicówki',
        'Measure continuity, loops and residual-current devices',
        'Bez pomiarów instalacji nie wolno użytkować.',
        'Without measurements the installation must not be used.',
      ],
    ],
    why: [
      'Gdyby PEN trafił najpierw na szynę N, przerwany mostek zostawiłby obudowy bez ochrony, a wszystko dalej by działało.',
      'If PEN went to the N bar first, a broken link would leave the cases unprotected while everything went on working.',
    ],
    site: [
      'W bloku to decyzja zarządcy: pion wymienia się dla całej klatki, nie dla jednego mieszkania.',
      'In a block this is the manager’s decision: the riser is replaced for the whole staircase.',
    ],
    links: ['protection#earthing', 'conductors'],
  },
  {
    id: 'bathroom-zones-check',
    path: 'safety',
    level: 2,
    t: ['Co wolno w łazience', 'What is allowed in a bathroom'],
    goal: ['Zdecyduj o trzech punktach przy wannie.', 'Decide about three points near a bath.'],
    scene: [
      'Inwestor zaznaczył na ścianie: gniazdo 40 cm od wanny, lampę nad wanną na wysokości 2 m i gniazdo pralki 90 cm od wanny.',
      'The owner marked on the wall: a socket 40 cm from the bath, a lamp above it at 2 m and a washing machine socket 90 cm away.',
    ],
    hints: [
      [
        'Strefa 1 to obszar nad wanną do 225 cm.',
        'Zone 1 is the space above the bath up to 225 cm.',
      ],
      ['Strefa 2 to następne 60 cm.', 'Zone 2 is the next 60 cm.'],
      ['Gniazda 230 V stoją poza strefami.', '230 V sockets stand outside the zones.'],
    ],
    ask: [
      q(
        ['Gniazdo 40 cm od wanny?', 'The socket 40 cm from the bath?'],
        [
          'Nie, to strefa 2',
          'No, that is zone 2',
          'Tak. Trzeba je odsunąć ponad 60 cm.',
          'Right. It has to move beyond 60 cm.',
        ],
        [
          'Tak, jeśli ma klapkę',
          'Yes, with a flap',
          'Klapka nie zmienia strefy.',
          'A flap does not change the zone.',
        ],
      ),
      q(
        ['Lampa na 2 m nad wanną?', 'The lamp at 2 m above the bath?'],
        [
          'Tak, jeśli ma co najmniej IPX4 i nadaje się do strefy 1',
          'Yes, if it has at least IPX4 and suits zone 1',
          'Tak. Najbezpieczniej wybrać oprawę na napięcie do 12 V.',
          'Right. The safest choice is a fitting for up to 12 V.',
        ],
        [
          'Tak, dowolna',
          'Yes, any',
          'Zwykła oprawka nie jest osłonięta przed bryzgami.',
          'An ordinary holder has no protection against splashes.',
        ],
      ),
      q(
        ['Gniazdo pralki 90 cm od wanny?', 'The washing machine socket at 90 cm?'],
        [
          'Tak, z różnicówką 30 mA',
          'Yes, behind a 30 mA device',
          'Tak. Jest poza strefą 2, a każdy obwód łazienki ma taką ochronę.',
          'Right. It is outside zone 2 and every bathroom circuit has this protection.',
        ],
        [
          'Nie, w łazience nie ma gniazd',
          'No, bathrooms have no sockets',
          'Mogą być, poza strefami.',
          'They may, outside the zones.',
        ],
      ),
    ],
    why: [
      'Strefy opisują, gdzie sięga woda i mokra ręka. Im bliżej wanny, tym mniej urządzeń.',
      'The zones describe where water and a wet hand reach. The nearer the bath, the fewer devices.',
    ],
    site: [
      'Zmierz odległości po położeniu płytek, a nie z projektu wanny. Kilka centymetrów robi różnicę.',
      'Measure after the tiles are on, not from the drawing of the bath. A few centimetres matter.',
    ],
    links: ['rooms#bathroom', 'project'],
  },
  {
    id: 'before-you-touch',
    path: 'exam',
    level: 1,
    t: ['Zanim dotkniesz przewodu', 'Before you touch a wire'],
    goal: [
      'Ułóż pięć czynności przed pracą przy instalacji.',
      'Put the five steps before work in order.',
    ],
    scene: [
      'Pytanie, które na egzaminie wraca w każdej postaci: co robisz, zanim zaczniesz.',
      'A question that returns at the exam in every form: what do you do before you start.',
    ],
    hints: [
      ['Najpierw brak zasilania.', 'First, no supply.'],
      [
        'Tabliczka jest dla innych, wskaźnik dla Ciebie.',
        'The notice is for others, the tester for you.',
      ],
      ['Strefę oznacza się na końcu.', 'The work area is marked last.'],
    ],
    steps: [
      [
        'Wyłącz i zabezpiecz przed załączeniem',
        'Switch off and secure',
        'Kłódka albo wyjęta wkładka.',
        'A padlock or a removed fuse.',
      ],
      [
        'Wywieś tabliczkę „Nie załączać”',
        'Hang the “Do not switch on” notice',
        'Ktoś już idzie sprawdzić, czemu nie ma światła.',
        'Somebody is already on the way to see why it is dark.',
      ],
      [
        'Sprawdź brak napięcia',
        'Check that there is no voltage',
        'Sprawdzonym wskaźnikiem, na każdej żyle.',
        'With a proven tester, on every core.',
      ],
      [
        'Uziem, jeśli wymaga tego technologia',
        'Earth, if the work requires it',
        'Chroni przed napięciem, które wróci z sieci.',
        'It guards against voltage coming back from the network.',
      ],
      [
        'Oznacz strefę pracy',
        'Mark the work area',
        'Dopiero teraz zaczyna się praca.',
        'Only now does the work begin.',
      ],
    ],
    why: [
      'Kolejność podaje rozporządzenie o bezpieczeństwie przy urządzeniach energetycznych.',
      'The order comes from the regulation on safety at power equipment.',
    ],
    site: [
      'Na egzaminie zgłaszasz gotowość i dopiero po zgodzie załączasz napięcie.',
      'At the exam you report that you are ready and switch on only with permission.',
    ],
    links: ['measurements#before', 'exam'],
  },
  {
    id: 'judge-the-report',
    path: 'exam',
    level: 3,
    t: ['Oceń protokół z pomiarów', 'Judge a report of measurements'],
    goal: ['Wskaż wyniki, które nie przechodzą.', 'Point out the results that do not pass.'],
    scene: [
      'Protokół obwodu B16 z różnicówką 30 mA: ciągłość PE 0,3 Ω, izolacja 0,7 MΩ, pętla 1,2 Ω, różnicówka 24 mA i 31 ms.',
      'A report for a B16 circuit with a 30 mA device: PE 0.3 Ω, insulation 0.7 MΩ, loop 1.2 Ω, residual-current device 24 mA and 31 ms.',
    ],
    hints: [
      ['Izolacja: co najmniej 1 MΩ.', 'Insulation: at least 1 MΩ.'],
      ['Pętla dla B16: do 1,9 Ω.', 'Loop for B16: up to 1.9 Ω.'],
      [
        'Różnicówka 30 mA: od 15 do 30 mA i do 300 ms.',
        'A 30 mA device: 15 to 30 mA and up to 300 ms.',
      ],
    ],
    ask: [
      q(
        ['Który wynik nie przechodzi?', 'Which result fails?'],
        [
          'Izolacja 0,7 MΩ',
          'Insulation 0.7 MΩ',
          'Tak. Wymagane jest co najmniej 1 MΩ.',
          'Yes. At least 1 MΩ is required.',
        ],
        ['Pętla 1,2 Ω', 'Loop 1.2 Ω', 'Mieści się w 1,9 Ω dla B16.', 'It is within 1.9 Ω for B16.'],
        [
          'Różnicówka 24 mA',
          'The device at 24 mA',
          'Mieści się między 15 a 30 mA.',
          'It lies between 15 and 30 mA.',
        ],
      ),
      q(
        ['Co robisz dalej?', 'What next?'],
        [
          'Odłączam odbiorniki i mierzę ponownie',
          'Disconnect the loads and measure again',
          'Tak. Elektronika w urządzeniach zaniża wynik i nie znosi 500 V.',
          'Yes. Electronics lower the result and do not stand 500 V.',
        ],
        [
          'Wpisuję 1,0 MΩ, to prawie tyle samo',
          'Write 1.0 MΩ, it is nearly that',
          'To poświadczenie nieprawdy, a usterka zostaje.',
          'That is a false record, and the fault remains.',
        ],
        [
          'Wymieniam różnicówkę',
          'Replace the residual-current device',
          'Jej wyniki są dobre.',
          'Its results are good.',
        ],
      ),
    ],
    why: [
      'Protokół ma trzy części: co zmierzono, z czym porównano i jaka jest ocena. Sama liczba nic nie znaczy.',
      'A report has three parts: what was measured, against what, and the verdict. A bare number means nothing.',
    ],
    site: [
      'Zapisz też warunki: typ miernika, datę ostatniej kontroli i pogodę przy pomiarach uziemienia.',
      'Record the conditions too: the meter, its last check and the weather for earth measurements.',
    ],
    links: ['measurements#what', 'meter', 'exam'],
  },
];

export const KNOW_DRILLS: Drill[] = ROWS.map(({ t, ask, steps, ...row }) => ({
  ...row,
  kind: (steps ? 'order' : row.show ? 'read' : 'choose') as DrillKind,
  minutes: 2 + row.level,
  title: t,
  ...(ask ? { choices: ask } : {}),
  ...(steps ? { order: { ask: ORDER, steps: steps.map(option) } } : {}),
}));
