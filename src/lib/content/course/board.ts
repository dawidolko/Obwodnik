/*
 * The third stage of the course: the devices that protect people and cables,
 * the consumer unit and motor control.
 */
import { both, type Module, q } from './types.ts';

export const BOARD: Module[] = [
  {
    id: 'protective-devices',
    stage: 'board',
    title: ['Aparaty, które chronią', 'The devices that protect'],
    lead: [
      'Każdy z nich widzi co innego. Zobaczysz, co wyłącza przy zwarciu, co przy porażeniu, a czego nie zauważy nic.',
      'Each of them sees something else. You will learn what trips on a short, what on a shock, and what nothing notices.',
    ],
    cover: 'rcdEti',
    steps: [
      {
        id: 'two-releases',
        title: ['Wyłącznik nadprądowy ma dwa czujniki', 'A circuit breaker has two sensors'],
        text: [
          'Pasek bimetalu wygina się od ciepła i wyłącza przy przeciążeniu, po sekundach albo minutach. Elektromagnes szarpie zamek przy zwarciu, w setnych częściach sekundy.',
          'A bimetal strip bends with heat and trips on an overload, after seconds or minutes. A coil pulls the latch on a short, within hundredths of a second.',
        ],
        show: { photo: 'mcbBimetal' },
        ask: q(
          [
            'Wyłącznik opada po dziesięciu minutach prasowania. Który czujnik zadziałał?',
            'A breaker trips after ten minutes of ironing. Which sensor acted?',
          ],
          [
            'Bimetal',
            'The bimetal',
            'Tak. To przeciążenie: prąd niewiele większy od znamionowego.',
            'Yes. It is an overload: a current a little above the rating.',
          ],
          [
            'Elektromagnes',
            'The coil',
            'Elektromagnes nie czeka dziesięciu minut.',
            'The coil does not wait ten minutes.',
          ],
          [
            'Przycisk TEST',
            'The TEST button',
            'TEST ma wyłącznik różnicowoprądowy.',
            'TEST belongs to a residual-current device.',
          ],
        ),
      },
      {
        id: 'curves',
        title: ['Litera przed liczbą', 'The letter before the number'],
        text: [
          'B działa natychmiast od 3 do 5 razy prądu znamionowego, C od 5 do 10, a D od 10 do 20. [^eti] Do gniazd i światła w domu bierze się B, a do silników C.',
          'B trips at once from 3 to 5 times the rated current, C from 5 to 10 and D from 10 to 20. [^eti] Homes use B for sockets and light, and C for motors.',
        ],
        show: { figure: 'curves' },
        ask: q(
          [
            'Od jakiego prądu B16 na pewno wyłącza natychmiast?',
            'From what current does a B16 surely trip at once?',
          ],
          ['80 A', '80 A', 'Tak. 5 razy 16 A.', 'Yes. 5 times 16 A.'],
          [
            '16 A',
            '16 A',
            'Przy 16 A ma pracować bez końca.',
            'At 16 A it has to work without end.',
          ],
          ['160 A', '160 A', 'To granica charakterystyki C.', 'That is the limit of curve C.'],
        ),
      },
      {
        id: 'rcd',
        title: ['Różnicówka porównuje dwa prądy', 'An RCD compares two currents'],
        text: [
          'L i N przechodzą przez jeden rdzeń. Ile wypłynęło, tyle ma wrócić. Gdy brakuje 30 mA, bo prąd uciekł przez człowieka albo mokrą grzałkę, aparat musi wyłączyć.',
          'L and N pass through one core. What went out has to come back. When 30 mA is missing, because it left through a person or a wet heater, the device has to trip.',
        ],
        show: { photo: 'rcdEaton' },
        facts: [
          [both('30 mA'), ['ochrona ludzi', 'protects people']],
          [both('500 mA'), ['ochrona przeciwpożarowa, najwyżej', 'fire protection, at most']],
        ],
        ask: q(
          [
            'Przez L płynie 5,00 A, przez N wraca 4,96 A. Co zrobi aparat 30 mA?',
            '5.00 A leaves through L and 4.96 A returns through N. What does a 30 mA device do?',
          ],
          ['Wyłączy', 'It trips', 'Tak. Brakuje 40 mA.', 'Yes. 40 mA is missing.'],
          [
            'Nic, 5 A to mało',
            'Nothing, 5 A is little',
            'On nie patrzy na wielkość prądu, tylko na różnicę.',
            'It does not look at the size, only at the difference.',
          ],
          [
            'Wyłączy przy 30 A',
            'It trips at 30 A',
            '30 mA to tysiąc razy mniej niż 30 A.',
            '30 mA is a thousand times less than 30 A.',
          ],
        ),
      },
      {
        id: 'blind',
        title: ['Czego różnicówka nie widzi', 'What an RCD cannot see'],
        text: [
          'Człowiek, który trzyma naraz L i N, jest dla niej zwykłym odbiornikiem: prąd wypływa i wraca. Nie zauważy też zwarcia L z N ani przeciążenia. Dlatego obok zawsze stoi wyłącznik nadprądowy.',
          'A person holding L and N at once is an ordinary load to it: the current leaves and comes back. It does not notice a short between L and N or an overload either. That is why a circuit breaker always stands beside it.',
        ],
        show: { scene: 'residual' },
        watch: [
          'Naciśnij TEST co pół roku, jeśli producent nie mówi inaczej. [^abb]',
          'Press TEST every half a year unless the maker says otherwise. [^abb]',
        ],
        ask: q(
          ['Która sytuacja nie wyłączy różnicówki?', 'Which situation leaves an RCD on?'],
          [
            'Dotknięcie naraz L i N',
            'Touching L and N at once',
            'Tak. Różnicy prądów nie ma.',
            'Yes. The currents do not differ.',
          ],
          [
            'Dotknięcie L i kaloryfera',
            'Touching L and a radiator',
            'Prąd ucieka do ziemi, więc aparat wyłączy.',
            'The current escapes to earth, so it trips.',
          ],
          [
            'Woda w gnieździe z PE',
            'Water in a socket with PE',
            'Prąd ucieka do PE, więc aparat wyłączy.',
            'The current escapes to PE, so it trips.',
          ],
        ),
      },
      {
        id: 'earth',
        title: ['PE: droga dla prądu zwarcia', 'PE: a way for the fault current'],
        text: [
          'PE łączy metalowe obudowy z uziemionym punktem sieci. Gdy faza dotknie obudowy, robi się zwarcie i zasilanie ma zniknąć w 0,4 s w układzie TN, a w 0,2 s w układzie TT. [^networks]',
          'PE joins metal cases to the earthed point of the supply. When the line touches a case it becomes a short, and the supply has to go within 0.4 s in a TN system and 0.2 s in TT. [^networks]',
        ],
        show: { photo: 'barsPe' },
        facts: [
          [
            ['0,4 s', '0.4 s'],
            ['wyłączenie w układzie TN', 'disconnection in TN'],
          ],
          [
            ['0,2 s', '0.2 s'],
            ['wyłączenie w układzie TT', 'disconnection in TT'],
          ],
        ],
        ask: q(
          [
            'Co wyłącza obwód, gdy faza dotknie uziemionej obudowy?',
            'What cuts the circuit when the line touches an earthed case?',
          ],
          [
            'Prąd zwarcia przez PE',
            'The fault current through PE',
            'Tak. Im mniejsza rezystancja tej drogi, tym szybciej.',
            'Yes. The lower the resistance of that way, the sooner.',
          ],
          [
            'Samo uziemienie',
            'The earthing itself',
            'Uziemienie nie ma styków. Daje tylko drogę dla prądu.',
            'Earthing has no contacts. It only gives the current a way.',
          ],
          [
            'Licznik',
            'The meter',
            'Licznik mierzy, niczego nie odcina.',
            'A meter measures and cuts nothing.',
          ],
        ),
      },
      {
        id: 'systems',
        title: ['TN-C, TN-S, TT', 'TN-C, TN-S, TT'],
        text: [
          'W TN-C jeden przewód PEN jest ochronny i neutralny. W TN-S N i PE biegną osobno. W TN-C-S PEN dzieli się raz, w złączu albo rozdzielnicy, i dalej N z PE nie mogą się spotkać. [^networks]',
          'In TN-C one PEN conductor is both protective and neutral. In TN-S N and PE run apart. In TN-C-S the PEN splits once, in the connection box or the main board, and beyond that N and PE must not meet again. [^networks]',
        ],
        show: { figure: 'earthing' },
        watch: [
          'Różnicówki nie stosuje się w układzie TN-C. [^measuring] Najpierw trzeba rozdzielić PEN.',
          'An RCD is not used in a TN-C system. [^measuring] The PEN has to be split first.',
        ],
        ask: q(
          [
            'Ktoś połączył N z PE w gnieździe za różnicówką. Co się dzieje?',
            'Somebody joined N and PE in a socket behind an RCD. What happens?',
          ],
          [
            'Różnicówka wyłącza bez uszkodzenia',
            'The RCD trips with no fault',
            'Tak. Część prądu wraca przez PE i nie zgadza się bilans.',
            'Yes. Part of the current returns through PE and the sums differ.',
          ],
          [
            'Nic',
            'Nothing',
            'Prąd rozdziela się między N i PE, a aparat to widzi.',
            'The current splits between N and PE, and the device sees it.',
          ],
          [
            'Rośnie napięcie w gnieździe',
            'The voltage in the socket rises',
            'Napięcie zostaje to samo.',
            'The voltage stays the same.',
          ],
        ),
      },
      {
        id: 'surge',
        title: ['Ogranicznik przepięć', 'A surge protective device'],
        text: [
          'Gdy napięcie skoczy po burzy, ogranicznik na mikrosekundy zwiera L i N z PE. Działa dobrze tylko z krótkimi przewodami: oba odcinki razem do 0,5 m. [^dehn] Czerwone okienko oznacza wymianę wkładu.',
          'When the voltage jumps after a storm, the device joins L and N to PE for microseconds. It works well only with short leads: both together up to 0.5 m. [^dehn] A red window means a new cartridge.',
        ],
        show: { photo: 'surge' },
        ask: q(
          [
            'Dlaczego nie zwija się zapasu przewodu przy ograniczniku?',
            'Why is no spare lead coiled at a surge device?',
          ],
          [
            'Na każdym metrze powstaje dodatkowe napięcie',
            'Each metre adds voltage',
            'Tak. Długi przewód psuje ochronę, choć aparat jest sprawny.',
            'Yes. A long lead spoils the protection though the device is sound.',
          ],
          [
            'Bo brakuje miejsca',
            'There is no room',
            'Miejsca może być dużo, a zapas i tak szkodzi.',
            'There may be plenty and the spare still does harm.',
          ],
          [
            'Bo przewód się nagrzeje',
            'The lead heats up',
            'Udar trwa mikrosekundy, nie zdąży go nagrzać.',
            'A surge lasts microseconds, too short to heat it.',
          ],
        ),
      },
    ],
    tasks: ['residual', 'falseEarth', 'strayNeutral', 'spdBoard'],
    tools: ['rcd-wiring', 'bench'],
    read: ['protection', 'surge-protection'],
  },
  {
    id: 'board-build',
    stage: 'board',
    title: ['Rozdzielnica', 'The consumer unit'],
    lead: [
      'Kolejność aparatów, szyny i grupy obwodów. Na końcu przeczytasz rozdzielnicę we własnym domu.',
      'The order of devices, the bars and the groups of circuits. By the end you can read the one in your own home.',
    ],
    cover: 'railBoard',
    steps: [
      {
        id: 'order',
        title: ['Czytaj od zasilania', 'Read it from the supply'],
        text: [
          'Rozłącznik główny, za nim ogranicznik przepięć, wyłączniki różnicowoprądowe, a na końcu nadprądowe, po jednym na obwód. [^rst] Za rozłącznikiem można odciąć wszystko, przed nim napięcie jest zawsze.',
          'The main switch, then the surge device, the RCDs and last the circuit breakers, one per circuit. [^rst] Everything behind the main switch can be cut off, everything before it is always live.',
        ],
        show: { scene: 'smallBoard', on: ['S1'] },
        ask: q(
          [
            'Wyłączasz rozłącznik główny. Co w rozdzielnicy jest nadal pod napięciem?',
            'You open the main switch. What in the board is still live?',
          ],
          [
            'Jego zaciski od strony zasilania',
            'Its supply terminals',
            'Tak. Dlatego osłon nie zdejmuje się bez uprawnień.',
            'Yes. That is why the covers are not for everybody.',
          ],
          [
            'Nic',
            'Nothing',
            'Zasilanie z licznika dochodzi do rozłącznika cały czas.',
            'The supply from the meter reaches the switch all the time.',
          ],
          ['Szyna PE', 'The PE bar', 'PE jest połączona z ziemią.', 'PE is joined to earth.'],
        ),
      },
      {
        id: 'rail',
        title: ['Szyna i moduły', 'The rail and its modules'],
        text: [
          'Aparaty zatrzaskuje się na szynie TH 35. Szerokość liczy się w modułach, a jeden ma 18 mm. [^eti] Policz moduły wszystkich aparatów i zostaw wolne miejsce na kolejne obwody.',
          'Devices snap onto a TH 35 rail. Width is counted in modules, and one is 18 mm. [^eti] Count the modules of all devices and leave room for later circuits.',
        ],
        show: { photo: 'railEmpty' },
        facts: [
          [both('18 mm'), ['jeden moduł', 'one module']],
          [both('35 mm'), ['wysokość szyny', 'height of the rail']],
        ],
        ask: q(
          [
            'Ile miejsca zajmie trójbiegunowy wyłącznik nadprądowy?',
            'How much room does a three-pole breaker take?',
          ],
          [
            '3 moduły, 54 mm',
            '3 modules, 54 mm',
            'Tak. Po jednym na każdy biegun.',
            'Yes. One for each pole.',
          ],
          ['1 moduł', '1 module', 'Tyle zajmuje jednobiegunowy.', 'That is a single-pole one.'],
          ['35 mm', '35 mm', 'To wysokość szyny.', 'That is the height of the rail.'],
        ),
      },
      {
        id: 'bars',
        title: ['Szyny N i PE', 'The N and PE bars'],
        text: [
          'Niebieska zbiera przewody N, żółto-zielona ochronne. Każda grupa za własną różnicówką ma własną szynę N. Wystarczy jeden N włożony do cudzej grupy, żeby wyłączały oba aparaty.',
          'The blue one collects the N conductors, the green-yellow one the protective ones. Each group behind its own RCD has an N bar of its own. One N in the wrong group is enough to trip both devices.',
        ],
        show: { photo: 'barsNPe' },
        ask: q(
          [
            'Dwie różnicówki opadają razem, choć izolacja jest dobra. Co sprawdzić?',
            'Two RCDs trip together though the insulation is good. What do you check?',
          ],
          [
            'Czy N nie trafił na szynę innej grupy',
            'Whether an N sits in the other group',
            'Tak. Prąd wychodzi przez jeden aparat, a wraca przez drugi.',
            'Yes. The current leaves through one device and returns through the other.',
          ],
          [
            'Czy licznik działa',
            'Whether the meter works',
            'Licznik nie ma wpływu na różnicówki.',
            'The meter has no effect on RCDs.',
          ],
          [
            'Czy żarówki są nowe',
            'Whether the bulbs are new',
            'Nowe czy stare, prąd ma wrócić tą samą drogą.',
            'New or old, the current has to return the same way.',
          ],
        ),
      },
      {
        id: 'groups',
        title: ['Ile obwodów i ile grup', 'How many circuits and groups'],
        text: [
          'Osobne obwody mają mieć: światło, gniazda ogólne, gniazda w łazience, urządzenia w kuchni i wszystko, co wymaga własnego zabezpieczenia. [^building] Podziel je na grupy, żeby upływ w pralce nie gasił światła.',
          'Light, general sockets, bathroom sockets, kitchen appliances and anything with its own protection need separate circuits. [^building] Split them into groups, so that a leak in the washing machine does not put out the light.',
        ],
        show: { photo: 'rcdAbb' },
        ask: q(
          [
            'Masz jedną różnicówkę na całe mieszkanie. Co jest wadą?',
            'One RCD serves the whole flat. What is the drawback?',
          ],
          [
            'Jedna usterka wyłącza wszystko',
            'One fault cuts off everything',
            'Tak. Gaśnie światło, a lodówka się rozmraża.',
            'Yes. The light goes out and the fridge thaws.',
          ],
          [
            'Gniazda mają mniejsze napięcie',
            'The sockets have a lower voltage',
            'Napięcie jest takie samo.',
            'The voltage is the same.',
          ],
          [
            'Licznik liczy podwójnie',
            'The meter counts twice',
            'Różnicówka nie zmienia pomiaru energii.',
            'An RCD does not change the metering.',
          ],
        ),
      },
      {
        id: 'selectivity',
        title: ['Ma opaść najbliższy', 'The nearest one should trip'],
        text: [
          'Przy zwarciu w gnieździe ma wyłączyć B16 tego gniazda, a nie zabezpieczenie przed licznikiem. Przepisy tego wymagają. [^building] Dwa wyłączniki o zbliżonych prądach działają przy dużym zwarciu razem, więc dobór sprawdza się w tabelach producenta.',
          'On a short in a socket its own B16 should trip, not the protection before the meter. The regulations require it. [^building] Two breakers of similar ratings act together on a large short, so the choice is checked in the maker’s tables.',
        ],
        show: { photo: 'mcbAbb' },
        ask: q(
          [
            'Po zwarciu w gnieździe gaśnie całe mieszkanie, a B16 stoi. Czego brakuje?',
            'A short in a socket darkens the whole flat while its B16 stays on. What is missing?',
          ],
          [
            'Selektywności',
            'Selectivity',
            'Tak. Zadziałało zabezpieczenie bliżej zasilania.',
            'Yes. The protection nearer the supply acted.',
          ],
          [
            'Uziemienia',
            'Earthing',
            'Uziemienie nie decyduje, który aparat zadziała pierwszy.',
            'Earthing does not decide which device acts first.',
          ],
          [
            'Mocy',
            'Power',
            'Zwarcie to nie brak mocy, tylko brak kolejności działania.',
            'A short is no lack of power, but a lack of order.',
          ],
        ),
      },
      {
        id: 'after-trip',
        title: ['Coś wyłączyło. Co teraz', 'Something tripped. What now'],
        text: [
          'Zobacz, który aparat opadł. Wyjmij wszystko z gniazd tego obwodu i załącz raz. Jeśli trzyma, podłączaj urządzenia po kolei. Jeśli wyłącza bez urządzeń, zostaw i wezwij elektryka.',
          'See which device went down. Unplug everything on that circuit and switch it on once. If it holds, plug devices in one by one. If it trips with nothing plugged in, leave it and call an electrician.',
        ],
        show: { photo: 'boardSlovakia' },
        watch: [
          'Dźwigni nie blokuje się i nie trzyma palcem. Aparat i tak wyłączy, a Ty stoisz tuż obok.',
          'Never block the lever or hold it with a finger. The device trips anyway, with you right beside it.',
        ],
        ask: q(
          [
            'Bez żadnych urządzeń wyłącznik opada od razu. Co robisz?',
            'With nothing plugged in the breaker trips at once. What do you do?',
          ],
          [
            'Zostawiam wyłączony i dzwonię po elektryka',
            'I leave it off and call an electrician',
            'Tak. Usterka jest w ścianie albo w osprzęcie.',
            'Yes. The fault is in the wall or in the fittings.',
          ],
          [
            'Próbuję, aż się utrzyma',
            'I keep trying until it holds',
            'Każda próba to kolejne zwarcie w tym samym miejscu.',
            'Every try is another short in the same place.',
          ],
          [
            'Zakładam większy',
            'I fit a larger one',
            'Zwarcia to nie usunie, a przewód straci ochronę.',
            'The short stays and the cable loses its protection.',
          ],
        ),
      },
    ],
    tasks: ['smallBoard', 'spdBoard', 'strayNeutral'],
    tools: ['consumer-unit-diagram', 'project'],
    read: ['consumer-unit', 'phase-lamps'],
  },
  {
    id: 'control',
    stage: 'board',
    title: ['Silniki i sterowanie', 'Motors and control'],
    lead: [
      'Stycznik, podtrzymanie i zmiana kierunku. Tu zaczyna się praca w warsztacie i na hali.',
      'A contactor, a holding contact and a change of direction. This is where work in a workshop begins.',
    ],
    cover: 'contactorPl',
    steps: [
      {
        id: 'contactor',
        title: ['Mały prąd włącza duży', 'A small current switches a large one'],
        text: [
          'Cewka stycznika bierze niewielki prąd i przyciąga styki, przez które płynie prąd silnika. Przycisk pracuje więc w lekkim obwodzie sterowania, a ciężki obwód główny nie dochodzi do Twojej ręki.',
          'The coil of a contactor takes little current and pulls in the contacts that carry the motor. The button works in a light control circuit, and the heavy main circuit never comes near your hand.',
        ],
        show: { scene: 'contactor', on: ['S1'] },
        ask: q(
          ['Zaciski A1 i A2 to…', 'Terminals A1 and A2 are…'],
          [
            'Cewka',
            'The coil',
            'Tak. Główne tory mają numery 1 do 6 albo oznaczenia L i T.',
            'Yes. The main ways are numbered 1 to 6 or marked L and T.',
          ],
          [
            'Styki główne',
            'The main contacts',
            'Styki główne to 1/L1 do 6/T3.',
            'The main contacts are 1/L1 to 6/T3.',
          ],
          [
            'Uziemienie',
            'The earth',
            'PE ma osobny zacisk na silniku i obudowie.',
            'PE has terminals of its own on the motor and the case.',
          ],
        ),
      },
      {
        id: 'hold',
        title: ['Podtrzymanie', 'The holding contact'],
        text: [
          'Styk pomocniczy NO stycznika łączy się równolegle z przyciskiem START. Po puszczeniu przycisku stycznik trzyma się sam. STOP to styk NC w szeregu: przerywa cewkę i układ odpada.',
          'An auxiliary NO contact of the contactor stands in parallel with START. When you let go, the contactor holds itself. STOP is an NC contact in series: it breaks the coil and everything drops out.',
        ],
        show: { scene: 'selfHold' },
        watch: [
          'Po zaniku zasilania silnik nie ruszy sam. To zaleta, a nie wada.',
          'After a power cut the motor does not start by itself. That is a virtue, not a flaw.',
        ],
        ask: q(
          ['Dlaczego STOP jest stykiem NC?', 'Why is STOP an NC contact?'],
          [
            'Bo urwany przewód też zatrzyma maszynę',
            'A broken wire then stops the machine too',
            'Tak. Uszkodzenie daje stan bezpieczny.',
            'Yes. A fault leads to the safe state.',
          ],
          [
            'Bo styki NC są tańsze',
            'NC contacts are cheaper',
            'Cena nie ma tu nic do rzeczy.',
            'Price has nothing to do with it.',
          ],
          [
            'Bo tak łatwiej go wcisnąć',
            'It is easier to press',
            'Siła nacisku jest taka sama.',
            'The force is the same.',
          ],
        ),
      },
      {
        id: 'reverse',
        title: ['W lewo i w prawo', 'Left and right'],
        text: [
          'Kierunek silnika trójfazowego zmienia zamiana dwóch faz. Robią to dwa styczniki. Gdyby zaskoczyły naraz, zwarłyby dwie fazy, więc styk NC każdego blokuje cewkę drugiego.',
          'Swapping two phases turns a three-phase motor the other way. Two contactors do it. Pulled in together they would short two phases, so an NC contact of each blocks the coil of the other.',
        ],
        show: { scene: 'reverse' },
        ask: q(
          [
            'Zamieniasz L1 z L2, a potem jeszcze L2 z L3. Jak kręci się silnik?',
            'You swap L1 with L2 and then L2 with L3. Which way does the motor turn?',
          ],
          [
            'Tak jak na początku',
            'As at the start',
            'Tak. Dwie zamiany przywracają kolejność faz.',
            'Yes. Two swaps restore the order of phases.',
          ],
          [
            'W przeciwną stronę',
            'The other way',
            'Tak byłoby po jednej zamianie.',
            'That is after a single swap.',
          ],
          [
            'Nie ruszy',
            'It does not start',
            'Trzy fazy nadal są na miejscu.',
            'All three phases are still there.',
          ],
        ),
      },
      {
        id: 'missing-phase',
        title: ['Silnik na dwóch fazach', 'A motor on two phases'],
        text: [
          'Gdy zniknie jedna faza, silnik buczy, słabnie i się przegrzewa, a wyłącznik nadprądowy może tego długo nie zauważyć. Chroni przed tym wyłącznik silnikowy, nastawiony na prąd z tabliczki, albo przekaźnik kontroli faz.',
          'When one phase goes, a motor hums, weakens and overheats, and a circuit breaker may miss it for a long time. A motor protection switch set to the current on the plate, or a phase monitoring relay, guards against it.',
        ],
        show: { photo: 'motor' },
        ask: q(
          [
            'Na jaki prąd nastawia się wyłącznik silnikowy?',
            'What current is a motor protection switch set to?',
          ],
          [
            'Prąd znamionowy z tabliczki silnika',
            'The rated current on the motor plate',
            'Tak. Dla sposobu połączenia, w którym silnik pracuje.',
            'Yes. For the way the motor is connected.',
          ],
          [
            'Prąd rozruchu',
            'The starting current',
            'Nie zadziałałby wtedy przy przeciążeniu.',
            'It would then miss an overload.',
          ],
          [
            'Prąd wyłącznika głównego',
            'The rating of the main switch',
            'Silnik i sieć to dwie różne rzeczy.',
            'The motor and the supply are two different things.',
          ],
        ),
      },
      {
        id: 'timer',
        title: ['Czas w obwodzie', 'Time in a circuit'],
        text: [
          'Automat schodowy załącza światło po naciśnięciu i sam je gasi. Przyciski w całej klatce są połączone równolegle, a czas ustawia się pokrętłem na aparacie.',
          'A staircase timer switches the light on at a press and off by itself. The buttons along the stairs are in parallel, and a knob on the device sets the time.',
        ],
        show: { photo: 'stairTimer' },
        ask: q(
          [
            'Światło na klatce świeci bez przerwy. Co jest najbardziej prawdopodobne?',
            'The staircase light never goes out. What is most likely?',
          ],
          [
            'Zacięty przycisk',
            'A stuck button',
            'Tak. Jeden zwarty przycisk podaje impuls bez końca.',
            'Yes. One closed button gives an endless impulse.',
          ],
          [
            'Przepalona żarówka',
            'A blown bulb',
            'Wtedy światła by nie było.',
            'Then there would be no light.',
          ],
          [
            'Za mały przekrój',
            'Too small a cable',
            'Przekrój nie decyduje o czasie świecenia.',
            'The size does not decide how long it is lit.',
          ],
        ),
      },
    ],
    tasks: ['contactor', 'selfHold', 'reverse', 'threePhases', 'stairs'],
    tools: ['bench', 'symbols'],
    read: ['phase-lamps'],
  },
];
