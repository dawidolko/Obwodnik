/*
 * The stage beyond sockets: devices for special jobs, three-phase motors,
 * solar panels and car charging. Numbers of a single model say so.
 */
import { type Module, q } from './types.ts';

export const MORE: Module[] = [
  {
    id: 'special-devices',
    stage: 'more',
    title: ['Aparaty do zadań specjalnych', 'Devices for special jobs'],
    lead: [
      'Różnicówka do pralki, detektor iskrzenia i wyłącznik, który zna swój silnik.',
      'An RCD for the washing machine, an arc detector and a breaker that knows its motor.',
    ],
    cover: 'rcdAbb',
    steps: [
      {
        id: 'rcd-types',
        title: ['Cztery litery na różnicówce', 'Four letters on an RCD'],
        text: [
          'Typ AC widzi tylko prąd przemienny. A widzi też pulsujący, F także mieszany do 1 kHz, a B nawet gładki prąd stały. [^hagerBasics] Każda następna litera umie wszystko, co poprzednia.',
          'Type AC sees alternating current only. A sees pulsating current too, F mixed up to 1 kHz as well, and B even smooth direct current. [^hagerBasics] Each letter can do all that the one before can.',
        ],
        show: { figure: 'rcdTypes' },
        ask: q(
          [
            'Pralka z falownikiem daje prąd mieszany. Który typ go zauważy?',
            'A washing machine with an inverter gives a mixed current. Which type notices it?',
          ],
          [
            'F',
            'F',
            'Tak. B też by zauważył, ale jest dużo droższy.',
            'Yes. B would notice it too, but costs much more.',
          ],
          [
            'AC',
            'AC',
            'AC widzi tylko zwykły prąd przemienny.',
            'AC sees plain alternating current only.',
          ],
          [
            'Żaden',
            'None',
            'F i B są zrobione właśnie do takich urządzeń.',
            'F and B are made for exactly such devices.',
          ],
        ),
      },
      {
        id: 'type-a',
        title: ['Typ A to dziś punkt wyjścia', 'Type A is the starting point today'],
        text: [
          'Prawie każde urządzenie ma w środku elektronikę, więc upływ rzadko jest czystą sinusoidą. Typ A radzi sobie też ze składową stałą do 6 mA. W wielu krajach typu AC już nie wolno zakładać. [^hagerBasics]',
          'Nearly every device has electronics inside, so a leak is rarely a clean sine. Type A also copes with a DC part of up to 6 mA. Many countries no longer allow type AC. [^hagerBasics]',
        ],
        show: { photo: 'rcdAbb' },
        ask: q(
          [
            'Co może zrobić prąd stały z różnicówką typu AC?',
            'What can direct current do to a type AC RCD?',
          ],
          [
            'Aparat może nie zadziałać, gdy trzeba',
            'It may fail to trip when needed',
            'Tak. Prąd stały nasyca rdzeń i czujnik ślepnie.',
            'Yes. Direct current saturates the core and the sensor goes blind.',
          ],
          [
            'Wyłączy szybciej',
            'It will trip faster',
            'Czujnik reaguje na zmianę, a prąd stały się nie zmienia.',
            'The sensor reacts to change, and direct current does not change.',
          ],
          [
            'Nic, to ten sam prąd',
            'Nothing, it is the same current',
            'Rdzeń przenosi tylko prąd, który się zmienia.',
            'The core passes on only a current that changes.',
          ],
        ),
      },
      {
        id: 'arc',
        title: ['Łuk, którego nikt nie widzi', 'The arc nobody sees'],
        text: [
          'W nadłamanej żyle przeskakuje iskra. Prąd nie ucieka do ziemi i nie rośnie, więc milczą i różnicówka, i wyłącznik nadprądowy. [^arc] Taki łuk słyszy dopiero detektor iskrzenia, AFDD.',
          'A spark jumps inside a cracked core. No current leaks to earth and none is too high, so both the RCD and the circuit breaker stay silent. [^arc] Only an arc fault detection device, an AFDD, hears it.',
        ],
        show: { photo: 'poorContact' },
        ask: q(
          [
            'Czemu wyłącznik nadprądowy nie reaguje na łuk w jednej żyle?',
            'Why does a circuit breaker ignore an arc in one core?',
          ],
          [
            'Prąd jest mniejszy niż bez łuku',
            'The current is smaller than without the arc',
            'Tak. Łuk stoi w szeregu z odbiornikiem jak dodatkowy opór.',
            'Yes. The arc stands in series with the load like an extra resistor.',
          ],
          [
            'Bo łuk trwa za długo',
            'Because the arc lasts too long',
            'Czas nie pomoże, gdy prąd jest za mały.',
            'Time does not help when the current is too small.',
          ],
          [
            'Bo łuk płynie przez N',
            'Because the arc flows in N',
            'Prąd w L i N jest ten sam, chodzi o jego wielkość.',
            'L and N carry the same current. Its size is what matters.',
          ],
        ),
      },
      {
        id: 'afdd-when',
        title: ['Kiedy AFDD ma sens', 'When an AFDD makes sense'],
        text: [
          'Lista obowiązkowego wyposażenia instalacji nie wymienia AFDD. [^building] To dodatek tam, gdzie pożar byłby szczególnie groźny: drewniany dom, sypialnia, stare przewody za meblami.',
          'The list of required equipment of an installation does not name AFDDs. [^building] It is an extra where a fire would be worst: a timber house, a bedroom, old cables behind furniture.',
        ],
        show: { photo: 'boardSlovakia' },
        ask: q(
          [
            'Masz AFDD na obwodzie sypialni. Czy różnicówka jest jeszcze potrzebna?',
            'There is an AFDD on the bedroom circuit. Is an RCD still needed?',
          ],
          [
            'Tak, każdy pilnuje czegoś innego',
            'Yes, each guards something else',
            'Tak. AFDD szuka iskrzenia, różnicówka upływu.',
            'Yes. The AFDD looks for arcing, the RCD for leakage.',
          ],
          [
            'Nie, AFDD ją zastępuje',
            'No, the AFDD replaces it',
            'Detektor iskrzenia nie chroni przed porażeniem.',
            'An arc detector does not protect from electric shock.',
          ],
          [
            'Nie w sypialni',
            'Not in a bedroom',
            'Gniazda do 20 A chroni różnicówka w każdym pokoju.',
            'An RCD protects sockets up to 20 A in every room.',
          ],
        ),
      },
      {
        id: 'motor-switch',
        title: ['Wyłącznik, który zna silnik', 'A breaker that knows the motor'],
        text: [
          'Na wyłączniku silnikowym ustawiasz pokrętłem prąd z tabliczki. Człon zwarciowy działa dopiero powyżej 11-krotności nastawy, więc rozruch go nie wyzwala. Zanik jednej fazy też kończy się wyłączeniem. [^motorSwitch]',
          'On a motor protection switch a dial takes the current from the nameplate. Its short-circuit release acts only above 11 times the setting, so a start does not trip it. Losing a phase trips it too. [^motorSwitch]',
        ],
        show: { photo: 'motor' },
        ask: q(
          [
            'Tabliczka silnika podaje 3,4 A. Na ile ustawiasz pokrętło?',
            'The nameplate says 3.4 A. Where do you set the dial?',
          ],
          [
            '3,4 A',
            '3.4 A',
            'Tak. Nastawa to prąd znamionowy silnika.',
            'Yes. The setting is the rated current of the motor.',
          ],
          [
            '37 A, z zapasem na rozruch',
            '37 A, with room for the start',
            'Rozruch przepuszcza osobny człon, zapasu nie trzeba.',
            'A separate release lets the start through, no margin is needed.',
          ],
          [
            'Na najmniejszą wartość',
            'The lowest value',
            'Silnik wyłączałby się przy zwykłej pracy.',
            'The motor would trip in ordinary work.',
          ],
        ),
      },
      {
        id: 'contactor-inside',
        title: ['Stycznik od środka', 'Inside a contactor'],
        text: [
          'Cewka przyciąga zworę, a zwora zamyka styki główne. Sprężyna otwiera je, gdy cewka traci prąd. Styki się zużywają: przykładowy stycznik 25 A przy silniku wolno obciążyć tylko do 8,5 A. [^contactorSheet]',
          'The coil pulls the armature and the armature closes the main contacts. A spring opens them when the coil loses current. Contacts wear out: a sample 25 A contactor may carry only 8.5 A of a motor. [^contactorSheet]',
        ],
        show: { photo: 'contactorParts' },
        ask: q(
          [
            'Czemu przy silniku stycznik wytrzymuje mniej niż przy grzałce?',
            'Why may a contactor carry less of a motor than of a heater?',
          ],
          [
            'Prąd rozruchu jest dużo większy od znamionowego',
            'The starting current is far above the rated one',
            'Tak. Styki zamykają się na prąd kilka razy większy.',
            'Yes. The contacts close onto a current several times larger.',
          ],
          [
            'Silnik ma wyższe napięcie',
            'A motor has a higher voltage',
            'Napięcie jest to samo, różni się prąd w chwili załączenia.',
            'The voltage is the same. The current at switching on differs.',
          ],
          [
            'Bo silnik się kręci',
            'Because a motor turns',
            'Dla styków liczy się prąd, a nie ruch.',
            'Contacts care about current, not about motion.',
          ],
        ),
      },
    ],
    tasks: ['contactor', 'residual'],
    tools: ['rcd-wiring', 'documents'],
    read: ['protection'],
  },
  {
    id: 'motors',
    stage: 'more',
    title: ['Silnik trójfazowy', 'The three-phase motor'],
    lead: [
      'Sześć zacisków, trzy blaszki i rozruch, który nie gasi światła u sąsiada.',
      'Six terminals, three links and a start that does not dim the neighbour’s lights.',
    ],
    cover: 'motor',
    steps: [
      {
        id: 'board',
        title: ['Sześć zacisków w dwóch rzędach', 'Six terminals in two rows'],
        text: [
          'Silnik ma trzy uzwojenia, czyli sześć końców. Na tabliczce dolny rząd to U1, V1, W1 i tam wchodzi zasilanie. Górny to W2, U2, V2, celowo przesunięty. [^sew]',
          'A motor has three windings, so six ends. On the board the lower row is U1, V1, W1, where the supply enters. The upper one is W2, U2, V2, shifted on purpose. [^sew]',
        ],
        show: { figure: 'starDelta' },
        ask: q(
          ['Po co górny rząd jest przesunięty?', 'Why is the upper row shifted?'],
          [
            'Żeby zwory były proste i jednakowe',
            'So that the links are straight and alike',
            'Tak. Te same trzy blaszki robią gwiazdę albo trójkąt.',
            'Yes. The same three plates make a star or a delta.',
          ],
          [
            'Żeby nie pomylić faz',
            'So that phases are not mixed up',
            'Kolejność faz zależy od dolnego rzędu.',
            'The order of phases depends on the lower row.',
          ],
          [
            'To błąd producenta',
            'It is a mistake of the maker',
            'Tak jest w każdym takim silniku.',
            'Every such motor is like this.',
          ],
        ),
      },
      {
        id: 'star-delta',
        title: ['Gwiazda czy trójkąt', 'Star or delta'],
        text: [
          'Tabliczka podaje dwa napięcia, na przykład 230/400 V. Trójkąt jest na niższe, gwiazda na wyższe. [^sew] W polskiej sieci 400 V taki silnik łączysz w gwiazdę. Silnik 400/690 V w trójkąt.',
          'The nameplate gives two voltages, for instance 230/400 V. Delta is for the lower one, star for the higher. [^sew] On a 400 V network such a motor goes in star. A 400/690 V motor goes in delta.',
        ],
        show: { figure: 'nameplate' },
        watch: [
          'Wiążący jest schemat dołączony do silnika, nie rysunek z internetu.',
          'The diagram supplied with the motor counts, not a drawing from the internet.',
        ],
        ask: q(
          [
            'Silnik 230/400 V połączony w trójkąt na sieci 400 V. Co się stanie?',
            'A 230/400 V motor is joined in delta on a 400 V network. What happens?',
          ],
          [
            'Uzwojenia dostaną za dużo i się spalą',
            'The windings get too much and burn out',
            'Tak. Każde dostaje 400 V zamiast 230 V.',
            'Yes. Each gets 400 V in place of 230 V.',
          ],
          [
            'Będzie słabszy',
            'It will be weaker',
            'Słabszy byłby przy za niskim napięciu.',
            'It would be weaker with too low a voltage.',
          ],
          [
            'Nic, trójkąt jest uniwersalny',
            'Nothing, delta suits everything',
            'Połączenie musi pasować do napięcia z tabliczki.',
            'The connection has to match the nameplate.',
          ],
        ),
      },
      {
        id: 'start',
        title: ['Rozruch na jednej trzeciej', 'A start at one third'],
        text: [
          'Duży silnik rusza w gwieździe, a po rozpędzeniu przechodzi w trójkąt. Prąd i moment są wtedy trzy razy mniejsze. [^starDelta] Sieć to lubi, ale ciężka maszyna może nie ruszyć.',
          'A large motor starts in star and changes to delta when it is up to speed. Current and torque are then three times smaller. [^starDelta] The network likes it, but a heavy machine may not start.',
        ],
        show: { figure: 'starStart' },
        ask: q(
          [
            'Sprężarka rusza pod pełnym ciśnieniem. Czy gwiazda-trójkąt to dobry wybór?',
            'A compressor starts against full pressure. Is star-delta a good choice?',
          ],
          [
            'Nie, moment jest za mały',
            'No, the torque is too small',
            'Tak. Moment też spada do jednej trzeciej.',
            'Right. The torque falls to one third as well.',
          ],
          [
            'Tak, bo prąd jest mniejszy',
            'Yes, as the current is smaller',
            'Mniejszy prąd to też mniejszy moment.',
            'A smaller current also means less torque.',
          ],
          [
            'Bez znaczenia',
            'It makes no difference',
            'Przy ciężkim rozruchu to najważniejsza sprawa.',
            'For a heavy start it matters most.',
          ],
        ),
      },
      {
        id: 'which-motor',
        title: ['Nie każdy silnik się nadaje', 'Not every motor qualifies'],
        text: [
          'Do rozruchu gwiazda-trójkąt silnik musi pracować w trójkącie na napięciu sieci, czyli mieć na tabliczce 400/690 V. Zwory z tabliczki się wyjmuje, a łączy je układ trzech styczników.',
          'For a star-delta start a motor has to work in delta on the network voltage, so its nameplate says 400/690 V. The links come out of the board and three contactors do their job.',
        ],
        show: { photo: 'contactorPl' },
        ask: q(
          [
            'Na tabliczce jest 230/400 V. Czy zrobisz rozruch gwiazda-trójkąt w sieci 400 V?',
            'The nameplate says 230/400 V. Can you use a star-delta start on 400 V?',
          ],
          [
            'Nie, w trójkącie by się spalił',
            'No, in delta it would burn out',
            'Tak. Ten silnik na 400 V pracuje tylko w gwieździe.',
            'Right. On 400 V this motor works in star only.',
          ],
          [
            'Tak, zawsze',
            'Yes, always',
            'Najpierw sprawdź, na jakie napięcie jest trójkąt.',
            'First check which voltage delta is for.',
          ],
          [
            'Tak, ale odwrotnie',
            'Yes, but the other way round',
            'Rozruch w trójkącie dałby największy prąd z możliwych.',
            'A start in delta would give the largest current possible.',
          ],
        ),
      },
      {
        id: 'relay',
        title: ['Skąd się bierze 0,58', 'Where 0.58 comes from'],
        text: [
          'Przekaźnik cieplny wpięty w szereg z uzwojeniami widzi tylko prąd jednego uzwojenia. Dlatego nastawia się go na 0,58 prądu z tabliczki. [^starDelta] To 1 podzielone przez pierwiastek z trzech.',
          'A thermal relay in series with the windings sees the current of one winding only. So it is set to 0.58 of the nameplate current. [^starDelta] That is 1 divided by the square root of three.',
        ],
        show: { figure: 'relayPlace' },
        ask: q(
          [
            'Prąd z tabliczki to 20 A. Ile ustawisz na takim przekaźniku?',
            'The nameplate current is 20 A. What do you set on such a relay?',
          ],
          ['11,6 A', '11.6 A', 'Tak. 20 razy 0,58.', 'Yes. 20 times 0.58.'],
          [
            '20 A',
            '20 A',
            'Tyle płynie w przewodach zasilających, nie w uzwojeniu.',
            'That is the current of the supply wires, not of a winding.',
          ],
          [
            '34,6 A',
            '34.6 A',
            'To mnożenie przez pierwiastek z trzech zamiast dzielenia.',
            'That multiplies by the square root of three in place of dividing.',
          ],
        ),
      },
      {
        id: 'direction',
        title: ['Kierunek obrotów', 'The direction of rotation'],
        text: [
          'Kręci się w złą stronę? Zamień miejscami dwie dowolne fazy. Zrób to przed podłączeniem pompy albo sprężarki, bo niektóre maszyny psują się przy obrotach wstecz.',
          'Does it turn the wrong way? Swap any two phases. Do it before a pump or a compressor is attached, as some machines break when they run backwards.',
        ],
        show: { scene: 'reverse' },
        ask: q(
          [
            'Zamieniono L1 z L2, a potem jeszcze L2 z L3. Co z kierunkiem?',
            'L1 was swapped with L2 and then L2 with L3. What about the direction?',
          ],
          [
            'Jest taki jak na początku',
            'The same as at the start',
            'Tak. Druga zamiana cofa pierwszą.',
            'Yes. The second swap undoes the first.',
          ],
          [
            'Odwrotny',
            'Reversed',
            'Odwraca pojedyncza zamiana, a były dwie.',
            'One swap reverses it, and there were two.',
          ],
          [
            'Silnik nie ruszy',
            'The motor will not start',
            'Wszystkie trzy fazy nadal są, więc ruszy.',
            'All three phases are still there, so it starts.',
          ],
        ),
      },
    ],
    tasks: ['starOrDelta', 'starDeltaStart', 'reverse', 'contactor'],
    tools: ['fault-finder', 'documents'],
    read: ['phase-lamps'],
  },
  {
    id: 'solar',
    stage: 'more',
    title: ['Panele na dachu', 'Solar panels'],
    lead: [
      'Skąd płynie prąd, co trzeba zgłosić i czemu dach zostaje pod napięciem.',
      'Where the current flows, what has to be notified and why the roof stays live.',
    ],
    cover: 'solarRoof',
    steps: [
      {
        id: 'chain',
        title: ['Od światła do gniazdka', 'From light to the socket'],
        text: [
          'Panele dają prąd stały. Falownik zamienia go na przemienny i dopasowuje do sieci. Dalej są zabezpieczenia w rozdzielnicy i licznik, który liczy w obie strony.',
          'Panels give direct current. The inverter turns it into alternating current and matches it to the grid. Then come protection in the board and a meter that counts both ways.',
        ],
        show: { figure: 'solarChain' },
        ask: q(
          [
            'Świeci słońce, a w domu nikt niczego nie używa. Gdzie idzie energia?',
            'The sun shines and nobody uses anything at home. Where does the energy go?',
          ],
          [
            'Przez licznik do sieci',
            'Through the meter to the grid',
            'Tak. Dlatego licznik musi liczyć w obie strony.',
            'Yes. That is why the meter has to count both ways.',
          ],
          [
            'Zostaje w falowniku',
            'It stays in the inverter',
            'Falownik niczego nie magazynuje.',
            'An inverter stores nothing.',
          ],
          [
            'Panele się wyłączają',
            'The panels switch off',
            'Panele pracują, dopóki falownik ma gdzie oddać prąd.',
            'Panels work as long as the inverter can pass current on.',
          ],
        ),
      },
      {
        id: 'live-roof',
        title: ['Dachu nie da się wyłączyć', 'A roof cannot be switched off'],
        text: [
          'Na panelach jest napięcie zawsze, gdy pada na nie światło. [^fronius] Wyłącznik główny domu tego nie zmienia: przewody prądu stałego nadal są groźne. [^fireLabel]',
          'Panels have voltage whenever light falls on them. [^fronius] The main switch of the house does not change that: the DC cables stay dangerous. [^fireLabel]',
        ],
        show: { photo: 'solarWork' },
        ask: q(
          [
            'Wyłączono zasilanie domu. Co nadal jest pod napięciem?',
            'The supply of the house is off. What is still live?',
          ],
          [
            'Przewody od paneli do wyłącznika DC',
            'The cables from the panels to the DC switch',
            'Tak. Straż pożarna musi o tym wiedzieć.',
            'Yes. The fire service has to know it.',
          ],
          [
            'Nic',
            'Nothing',
            'W dzień panele nadal dają napięcie.',
            'By day the panels still give voltage.',
          ],
          [
            'Tylko gniazda w kuchni',
            'Only the kitchen sockets',
            'Gniazda straciły zasilanie razem z domem.',
            'The sockets lost their supply with the house.',
          ],
        ),
      },
      {
        id: 'dc-switch',
        title: ['Wyłącznik dla strażaków', 'A switch for firefighters'],
        text: [
          'Od grudnia 2026 przepisy chcą, żeby awaryjny wyłącznik w 30 sekund obniżył napięcie prądu stałego poniżej 30 V albo odciął je wewnątrz budynku. [^building]',
          'Since December 2026 the Polish rules want an emergency switch to bring the DC voltage below 30 V within 30 seconds, or to cut it off inside the building. [^building]',
        ],
        show: { photo: 'solarBox' },
        facts: [
          [
            ['30 V', '30 V'],
            ['najwyższe napięcie po wyłączeniu', 'highest voltage after switching off'],
          ],
          [
            ['30 s', '30 s'],
            ['czas na obniżenie', 'time to bring it down'],
          ],
        ],
        ask: q(
          ['Po co 30 V, skoro zero byłoby pewniejsze?', 'Why 30 V, when zero would be surer?'],
          [
            'Panel w świetle nigdy nie da zera',
            'A panel in light never gives zero',
            'Tak. Da się tylko obniżyć napięcie do niegroźnego.',
            'Yes. The voltage can only be brought down to a harmless one.',
          ],
          [
            'Tyle potrzebuje falownik',
            'The inverter needs it',
            'Falownik ma być wtedy wyłączony.',
            'The inverter is meant to be off then.',
          ],
          [
            'Żeby świeciła lampka',
            'To keep a lamp lit',
            'Chodzi o bezpieczeństwo ludzi przy budynku.',
            'It is about the safety of people at the building.',
          ],
        ),
      },
      {
        id: 'inverter-place',
        title: ['Gdzie powiesić falownik', 'Where the inverter hangs'],
        text: [
          'Na zewnątrz albo w pomieszczeniu, w którym nikt nie przebywa na stałe. W takim pomieszczeniu ma być czujka dymu. [^building] Falownik się grzeje i szumi, więc sypialnia odpada z kilku powodów.',
          'Outdoors, or in a room where nobody stays for long. Such a room needs a smoke detector. [^building] An inverter gets warm and hums, so a bedroom is out for several reasons.',
        ],
        show: { figure: 'inverterPlace' },
        ask: q(
          [
            'Inwestor chce falownik w garderobie przy sypialni. Co sprawdzasz?',
            'The owner wants the inverter in a dressing room. What do you check?',
          ],
          [
            'Czy pomieszczenie jest na pobyt ludzi i czy ma czujkę',
            'Whether people stay there and whether it has a detector',
            'Tak. Do tego producent podaje wolne miejsce wokół obudowy.',
            'Yes. The maker also states the free space around the case.',
          ],
          [
            'Tylko długość przewodu',
            'Only the length of the cable',
            'Długość też się liczy, ale miejsce jest w przepisach.',
            'The length matters too, but the place is in the rules.',
          ],
          [
            'Kolor obudowy',
            'The colour of the case',
            'Od koloru bezpieczeństwo nie zależy.',
            'Safety does not depend on the colour.',
          ],
        ),
      },
      {
        id: 'notify',
        title: ['Zgłoszenie do operatora', 'Telling the operator'],
        text: [
          'Instalacja do 50 kW to mikroinstalacja. [^renewables] Gdy jej moc nie przekracza mocy przyłączeniowej domu, wystarczy zgłoszenie. Operator ma 30 dni i sam płaci za licznik. [^energyLaw]',
          'Up to 50 kW counts as a micro-installation. [^renewables] If its power stays within the connection capacity of the house, a notification is enough. The operator has 30 days and pays for the meter. [^energyLaw]',
        ],
        show: { photo: 'meterModern' },
        facts: [
          [
            ['50 kW', '50 kW'],
            ['granica mikroinstalacji', 'limit of a micro-installation'],
          ],
          [
            ['30 dni', '30 days'],
            ['ma operator', 'for the operator'],
          ],
        ],
        ask: q(
          [
            'Dom ma 12 kW mocy przyłączeniowej, a panele 15 kW. Co teraz?',
            'The house has 12 kW of connection capacity and the panels 15 kW. What now?',
          ],
          [
            'Zgłoszenie nie wystarczy, potrzebna umowa o przyłączenie',
            'A notification is not enough, a connection agreement is needed',
            'Tak. Moc paneli przekracza moc przyłączeniową.',
            'Yes. The panels exceed the connection capacity.',
          ],
          [
            'Wystarczy zgłoszenie',
            'A notification is enough',
            'Wystarcza tylko do mocy przyłączeniowej.',
            'It is enough only up to the connection capacity.',
          ],
          [
            'Nic nie trzeba',
            'Nothing is needed',
            'Operator musi wiedzieć o każdym źródle w sieci.',
            'The operator has to know of every source on the network.',
          ],
        ),
      },
      {
        id: 'fire-expert',
        title: ['Powyżej 6,5 kW', 'Above 6.5 kW'],
        text: [
          'Projekt uzgadnia się wtedy z rzeczoznawcą do spraw pożarowych, a o zakończeniu prac zawiadamia straż. [^buildingLaw] Dołącza się plan dla ekip ratowniczych: gdzie panele, gdzie przewody, gdzie wyłącznik.',
          'A fire protection expert then has to agree the design, and the fire service is told when the work is done. [^buildingLaw] A plan for rescue crews goes with it: panels, cables, the switch.',
        ],
        show: { photo: 'solarRoof' },
        ask: q(
          [
            'Instalacja ma 5 kW. Czy trzeba uzgodnienia z rzeczoznawcą?',
            'The installation has 5 kW. Does an expert have to agree it?',
          ],
          [
            'Nie, granica to 6,5 kW',
            'No, the limit is 6.5 kW',
            'Tak. Zgłoszenie do operatora zostaje.',
            'Right. The notification to the operator still stands.',
          ],
          [
            'Tak, zawsze',
            'Yes, always',
            'Obowiązek zaczyna się powyżej 6,5 kW.',
            'The duty begins above 6.5 kW.',
          ],
          [
            'Tylko na bloku',
            'Only on a block of flats',
            'Granicą jest moc, a nie rodzaj budynku.',
            'Power is the limit, not the kind of building.',
          ],
        ),
      },
      {
        id: 'which-rcd',
        title: ['Która różnicówka do falownika', 'Which RCD for the inverter'],
        text: [
          'Tu nie ma jednej odpowiedzi. Producent jednego falownika pisze, że zwykle wystarczy typ A i co najmniej 100 mA. [^fronius] Gdy falownik nie oddziela prądu stałego od sieci, producent aparatów wskazuje typ B. [^hagerBasics]',
          'There is no single answer. The maker of one inverter says type A of at least 100 mA is usually enough. [^fronius] When an inverter does not separate DC from the grid, a switchgear maker points to type B. [^hagerBasics]',
        ],
        show: { figure: 'rcdTypes' },
        ask: q(
          [
            'Skąd wziąć pewną odpowiedź dla konkretnego falownika?',
            'Where does the sure answer for a given inverter come from?',
          ],
          [
            'Z jego instrukcji',
            'From its manual',
            'Tak. Producent podaje typ i prąd różnicowy.',
            'Yes. The maker states the type and the residual current.',
          ],
          [
            'Z forum',
            'From a forum',
            'Tam piszą o innych modelach niż Twój.',
            'People there write about models other than yours.',
          ],
          [
            'Zawsze typ AC',
            'Always type AC',
            'AC nie widzi prądu stałego, który może tu wystąpić.',
            'AC does not see the direct current that may occur here.',
          ],
        ),
      },
    ],
    tasks: ['parallel', 'spdBoard'],
    tools: ['documents', 'calculators'],
    read: ['surge-protection', 'energy-meter'],
  },
  {
    id: 'car-charging',
    stage: 'more',
    title: ['Ładowarka do samochodu', 'Charging a car'],
    lead: [
      'Największy odbiornik w domu: moc, osobny obwód i różnicówka.',
      'The largest load in the house, working all night.',
    ],
    cover: 'evInlet',
    steps: [
      {
        id: 'power',
        title: ['Ile kilowatów z ilu faz', 'How many kilowatts from how many phases'],
        text: [
          'Przy 16 A jedna faza daje 3,7 kW, a trzy 11 kW. Przy 32 A jest to 7,4 kW i 22 kW. [^charger] Samochód bierze tyle, ile pozwala jego własna ładowarka pokładowa.',
          'At 16 A one phase gives 3.7 kW and three give 11 kW. At 32 A it is 7.4 kW and 22 kW. [^charger] The car takes as much as its own on-board charger allows.',
        ],
        show: { photo: 'evCharging' },
        facts: [
          [
            ['11 kW', '11 kW'],
            ['trzy fazy po 16 A', 'three phases of 16 A'],
          ],
          [
            ['22 kW', '22 kW'],
            ['trzy fazy po 32 A', 'three phases of 32 A'],
          ],
        ],
        ask: q(
          [
            'Ładowarka ma 22 kW, a auto przyjmuje 11 kW. Z jaką mocą się ładuje?',
            'The charger has 22 kW and the car accepts 11 kW. How fast does it charge?',
          ],
          ['11 kW', '11 kW', 'Tak. Decyduje słabsze ogniwo.', 'Yes. The weaker link decides.'],
          [
            '22 kW',
            '22 kW',
            'Ładowarka na ścianie nie zmusi auta do więcej.',
            'A wall charger cannot force more into the car.',
          ],
          ['33 kW', '33 kW', 'Mocy się tu nie dodaje.', 'The powers are not added here.'],
        ),
      },
      {
        id: 'capacity',
        title: ['Najpierw moc przyłączeniowa', 'First the connection capacity'],
        text: [
          'Ładowarka 11 kW to tyle, co pięć czajników przez całą noc. Dodaj do niej płytę, piekarnik i pompę ciepła i porównaj z umową. Wiele ładowarek umie zmniejszyć moc, gdy dom bierze więcej.',
          'An 11 kW charger equals five kettles all night long. Add the hob, the oven and a heat pump, and compare with the contract. Many chargers can cut their power when the house takes more.',
        ],
        show: { photo: 'meterCupboard' },
        ask: q(
          [
            'Umowa na 12 kW, ładowarka 11 kW, wieczorem płyta i piekarnik. Co się stanie?',
            'A 12 kW contract, an 11 kW charger, and the hob and oven in the evening. What happens?',
          ],
          [
            'Wyłączy zabezpieczenie przed licznikiem',
            'The protection before the meter trips',
            'Tak. Pomoże sterowanie mocą albo większa umowa.',
            'Yes. Power control or a larger contract helps.',
          ],
          [
            'Auto naładuje się wolniej samo z siebie',
            'The car slows down by itself',
            'Tylko gdy ładowarka mierzy pobór domu.',
            'Only if the charger measures what the house takes.',
          ],
          [
            'Nic',
            'Nothing',
            'Suma mocy przekracza umowę o kilka kilowatów.',
            'The sum exceeds the contract by several kilowatts.',
          ],
        ),
      },
      {
        id: 'own-circuit',
        title: ['Osobny obwód, bez dyskusji', 'A circuit of its own'],
        text: [
          'Ładowarkę zasila się z wydzielonego, zabezpieczonego obwodu. [^chargerGuide] Producent jednego modelu podaje 5 x 2,5 mm² dla 11 kW i 5 x 6 mm² dla 22 kW. [^chargerCable] Długa trasa wymaga własnego rachunku.',
          'A charger is fed from a dedicated, protected circuit. [^chargerGuide] The maker of one model gives 5 x 2.5 mm² for 11 kW and 5 x 6 mm² for 22 kW. [^chargerCable] A long route needs its own calculation.',
        ],
        show: { figure: 'carCharger' },
        ask: q(
          [
            'Do garażu jest 45 m. Czy przykład producenta wystarczy?',
            'The garage is 45 m away. Is the example of the maker enough?',
          ],
          [
            'Nie, trzeba policzyć spadek napięcia',
            'No, the voltage drop has to be calculated',
            'Tak. Długi przewód może wymagać większego przekroju.',
            'Yes. A long cable may need a larger size.',
          ],
          [
            'Tak, producent wie najlepiej',
            'Yes, the maker knows best',
            'Producent nie zna długości Twojej trasy.',
            'The maker does not know the length of your route.',
          ],
          [
            'Wystarczy przedłużacz',
            'An extension lead will do',
            'Ładowarka na stałe nie może wisieć na przedłużaczu.',
            'A fixed charger must not hang on an extension lead.',
          ],
        ),
      },
      {
        id: 'six-ma',
        title: ['Sześć miliamperów prądu stałego', 'Six milliamperes of direct current'],
        text: [
          'Akumulator może wpuścić do sieci prąd stały, który oślepia różnicówkę typu A. Dlatego ta ładowarka sama wykrywa 6 mA, a w rozdzielnicy i tak chce różnicówki 30 mA co najmniej typu A. [^charger]',
          'A battery may let direct current into the network, and that blinds a type A RCD. So this charger detects 6 mA itself and still wants a 30 mA RCD of at least type A in the board. [^charger]',
        ],
        show: { figure: 'rcdTypes' },
        ask: q(
          [
            'Ładowarka nie ma wykrywania 6 mA. Jaka różnicówka?',
            'A charger has no 6 mA detection. Which RCD?',
          ],
          [
            'Typ B',
            'Type B',
            'Tak. Tylko ona widzi gładki prąd stały.',
            'Yes. Only that one sees smooth direct current.',
          ],
          [
            'Typ AC',
            'Type AC',
            'AC jest na prąd stały najbardziej ślepa.',
            'AC is the blindest to direct current.',
          ],
          [
            'Żadna',
            'None',
            'Gniazdo do auta stoi zwykle na dworze, ochrona jest konieczna.',
            'The car stands mostly outdoors, protection is a must.',
          ],
        ),
      },
      {
        id: 'plugs',
        title: ['Dwa wtyki, dwa prądy', 'Two plugs, two currents'],
        text: [
          'Typ 2 ma siedem styków i podaje prąd przemienny z domowej ładowarki. Combo 2 dokłada dwa grube styki prądu stałego. Takich używają szybkie stacje, które omijają ładowarkę w aucie.',
          'Type 2 has seven contacts and gives alternating current from a home charger. Combo 2 adds two thick DC contacts. Fast stations use those and go past the charger in the car.',
        ],
        show: { photo: 'evPlugs' },
        ask: q(
          [
            'Czemu szybkie stacje ładują prądem stałym?',
            'Why do fast stations charge with direct current?',
          ],
          [
            'Prostownik jest w stacji, nie w aucie',
            'The rectifier is in the station, not in the car',
            'Tak. Duży prostownik nie zmieściłby się w samochodzie.',
            'Yes. A large rectifier would not fit in a car.',
          ],
          [
            'Bo prąd stały jest szybszy',
            'Because direct current is faster',
            'O tempie decyduje moc, a nie rodzaj prądu.',
            'Power sets the pace, not the kind of current.',
          ],
          [
            'Bo jest tańszy',
            'Because it is cheaper',
            'Takie stacje są dużo droższe od domowych.',
            'Such stations cost far more than home ones.',
          ],
        ),
      },
      {
        id: 'station',
        title: ['Punkt czy stacja', 'A point or a station'],
        text: [
          'Ładowarka tylko do własnego auta nie wymaga badania UDT. Gdy ma więcej niż 3,7 kW i korzystają z niej inni, nawet za darmo, urząd traktuje ją jak stację i bada. [^chargerGuide]',
          'A charger for your own car only needs no test by the Polish inspection office, UDT. Above 3.7 kW and used by others, even for free, it counts as a station and is tested. [^chargerGuide]',
        ],
        show: { photo: 'evStation' },
        ask: q(
          [
            'Pensjonat udostępnia gościom ładowarkę 11 kW za darmo. Co z UDT?',
            'A guest house lets guests use an 11 kW charger for free. What about UDT?',
          ],
          [
            'Trzeba ją zgłosić do badania',
            'It has to be tested',
            'Tak. Liczy się to, kto korzysta, a nie czy płaci.',
            'Yes. What counts is who uses it, not whether they pay.',
          ],
          [
            'Nie, bo jest za darmo',
            'No, as it is free',
            'Opłata nie ma tu znaczenia.',
            'Payment does not matter here.',
          ],
          [
            'Nie, bo to nie stacja paliw',
            'No, as it is not a petrol station',
            'Próg to 3,7 kW i udostępnianie innym.',
            'The threshold is 3.7 kW and use by others.',
          ],
        ),
      },
    ],
    tasks: ['threePhases', 'overload'],
    tools: ['cable-size-calculator', 'documents'],
    read: ['conductors'],
  },
];
