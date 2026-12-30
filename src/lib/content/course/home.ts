/*
 * The second stage of the course: light, sockets and what each room asks for.
 */
import { both, type Module, q } from './types.ts';

export const HOME: Module[] = [
  {
    id: 'light',
    stage: 'home',
    title: ['Światło', 'Lighting'],
    lead: [
      'Od jednego łącznika po schody z trzema miejscami sterowania. Każdy układ możesz od razu połączyć.',
      'From one switch to stairs worked from three places. You can wire every circuit at once.',
    ],
    cover: 'switchMulti',
    steps: [
      {
        id: 'switch-in-l',
        title: ['Łącznik przerywa fazę', 'A switch breaks the line'],
        text: [
          'Faza idzie do łącznika, z łącznika do lampy, a N prosto do lampy. Gdyby łącznik stał w N, lampa też by gasła, ale oprawka zostałaby pod napięciem.',
          'The line goes to the switch and from the switch to the lamp, while N goes straight to the lamp. With the switch in N the lamp would go out as well, but its holder would stay live.',
        ],
        show: { scene: 'lamp', on: ['S1'] },
        watch: [
          'Taka pomyłka działa latami. Wychodzi dopiero przy wymianie żarówki.',
          'Such a mistake works for years. It shows only when somebody changes the bulb.',
        ],
        ask: q(
          [
            'Lampa zgaszona, a na oprawce jest 230 V względem PE. Co jest źle?',
            'The lamp is off, yet its holder has 230 V to PE. What is wrong?',
          ],
          [
            'Łącznik jest w przewodzie N',
            'The switch is in N',
            'Tak. Faza dochodzi do oprawki bez przerwy.',
            'Yes. The line reaches the holder all the time.',
          ],
          [
            'Żarówka jest przepalona',
            'The bulb is blown',
            'Przepalona żarówka nie podaje fazy na zgaszoną oprawkę.',
            'A blown bulb does not feed the line to a switched-off holder.',
          ],
          [
            'Tak ma być',
            'That is how it should be',
            'Po wyłączeniu łącznika oprawka ma być odcięta od fazy.',
            'With the switch off, the holder must be cut from the line.',
          ],
        ),
      },
      {
        id: 'two-gang',
        title: ['Jedna ramka, dwa światła', 'One frame, two lights'],
        text: [
          'Łącznik podwójny ma jeden zacisk fazowy i dwa wyjścia. Do żyrandola idą wtedy dwie żyły fazowe z łącznika, wspólny N i PE, czyli cztery żyły w suficie.',
          'A two-gang switch has one line terminal and two outputs. The chandelier then gets two switched lines, a common N and PE: four cores in the ceiling.',
        ],
        show: { photo: 'switchDouble' },
        ask: q(
          [
            'Ile żył wchodzi do dwusekcyjnego żyrandola z PE?',
            'How many cores enter a two-section chandelier with PE?',
          ],
          [
            '4',
            '4',
            'Tak. L z pierwszego klawisza, L z drugiego, N i PE.',
            'Yes. L from each key, N and PE.',
          ],
          ['3', '3', 'Trzy wystarczą do jednej sekcji.', 'Three are enough for a single section.'],
          [
            '6',
            '6',
            'N i PE są wspólne, nie podwaja się ich.',
            'N and PE are shared, not doubled.',
          ],
        ),
      },
      {
        id: 'two-way',
        title: ['Dwa miejsca, jedna lampa', 'Two places, one lamp'],
        text: [
          'Łącznik schodowy nie ma pozycji „wyłączony”. Przełącza wspólny zacisk P między dwiema żyłami, które biegną do drugiego łącznika. Lampa świeci, gdy oba wskazują tę samą żyłę.',
          'A two-way switch has no “off” position. It moves its common terminal P between two cores that run to the other switch. The lamp is lit when both point to the same core.',
        ],
        show: { scene: 'twoWay', on: ['S1', 'S2'] },
        watch: [
          'Najczęstsza pomyłka to P zamieniony z wyjściem. Lampa działa wtedy tylko w niektórych położeniach.',
          'The usual mistake is P swapped with an output. The lamp then works only in some positions.',
        ],
        ask: q(
          [
            'Dokąd idzie faza zasilania w układzie schodowym?',
            'Where does the supply line go in a two-way circuit?',
          ],
          [
            'Na zacisk P pierwszego łącznika',
            'To P of the first switch',
            'Tak. Z P drugiego łącznika wychodzi żyła do lampy.',
            'Yes. P of the second switch feeds the lamp.',
          ],
          [
            'Na dowolny zacisk',
            'To any terminal',
            'Zaciski nie są równe. Tylko P jest wspólny.',
            'The terminals are not equal. Only P is common.',
          ],
          [
            'Od razu do lampy',
            'Straight to the lamp',
            'Lampa świeciłaby bez przerwy.',
            'The lamp would be lit all the time.',
          ],
        ),
      },
      {
        id: 'intermediate',
        title: ['Trzecie i każde następne miejsce', 'A third place and every one after it'],
        text: [
          'Między dwa łączniki schodowe wstawia się krzyżowy. Ma cztery zaciski i zamienia obie żyły miejscami. Każde kolejne miejsce sterowania to jeszcze jeden krzyżowy w tym samym ciągu.',
          'An intermediate switch goes between the two two-way switches. It has four terminals and swaps the two cores. Each further place is one more intermediate switch in the same run.',
        ],
        show: { scene: 'intermediate', on: ['S1', 'S2'] },
        ask: q(
          [
            'Pięć miejsc sterowania jedną lampą. Jakie łączniki?',
            'Five places for one lamp. Which switches?',
          ],
          [
            '2 schodowe i 3 krzyżowe',
            '2 two-way and 3 intermediate',
            'Tak. Schodowe stoją zawsze na końcach.',
            'Yes. The two-way ones always stand at the ends.',
          ],
          [
            '5 schodowych',
            '5 two-way',
            'Schodowy ma tylko jedno wejście i dwa wyjścia, więc w środku nie wystarczy.',
            'A two-way switch has one input and two outputs, not enough in the middle.',
          ],
          [
            '1 schodowy i 4 krzyżowe',
            '1 two-way and 4 intermediate',
            'Bez schodowego na drugim końcu dwie żyły nie zejdą się w jedną.',
            'With no two-way switch at the far end the two cores never join.',
          ],
        ),
      },
      {
        id: 'relay',
        title: ['Przyciski zamiast łączników', 'Buttons instead of switches'],
        text: [
          'Przy wielu miejscach łatwiej dać zwykłe przyciski i przekaźnik bistabilny w rozdzielnicy. Każde naciśnięcie zmienia stan lampy. Wszystkie przyciski łączy się równolegle, dwiema żyłami.',
          'With many places it is easier to use plain push buttons and a latching relay in the consumer unit. Each press changes the lamp. All buttons are in parallel, on two cores.',
        ],
        show: { scene: 'impulse' },
        ask: q(
          [
            'Chcesz dodać szósty przycisk. Co się zmienia w układzie?',
            'You want a sixth button. What changes?',
          ],
          [
            'Dokładam go równolegle do pozostałych',
            'It goes in parallel with the others',
            'Tak. To główna zaleta przekaźnika bistabilnego.',
            'Yes. That is the main gain of a latching relay.',
          ],
          [
            'Wymieniam przekaźnik',
            'The relay is replaced',
            'Przekaźnik nie liczy przycisków, widzi tylko impuls.',
            'The relay does not count buttons, it sees an impulse.',
          ],
          [
            'Dokładam łącznik krzyżowy',
            'I add an intermediate switch',
            'To sposób dla łączników, nie dla przycisków.',
            'That is the way with switches, not with buttons.',
          ],
        ),
      },
      {
        id: 'motion',
        title: ['Czujnik ruchu', 'A motion sensor'],
        text: [
          'Czujnik potrzebuje stałego zasilania, więc oprócz fazy dostaje też N. Trzeci zacisk podaje fazę na lampę. Dlatego do puszki po zwykłym łączniku czasem brakuje jednej żyły.',
          'A sensor needs a constant supply, so it takes N besides the line. A third terminal feeds the lamp. That is why the box of a plain switch is sometimes one core short.',
        ],
        show: { scene: 'motion' },
        ask: q(
          [
            'W puszce po łączniku są tylko dwie żyły: L i do lampy. Czego brakuje czujnikowi?',
            'The switch box holds two cores: L and the one to the lamp. What does the sensor lack?',
          ],
          [
            'N',
            'N',
            'Tak. Bez N elektronika czujnika nie ma zasilania.',
            'Yes. Without N its electronics have no supply.',
          ],
          [
            'Drugiej fazy',
            'A second line',
            'Czujnik pracuje na jednej fazie.',
            'It works on one phase.',
          ],
          [
            'Niczego',
            'Nothing',
            'Są też czujniki dwuprzewodowe, ale zwykły potrzebuje N.',
            'Two-wire sensors exist, but an ordinary one needs N.',
          ],
        ),
      },
      {
        id: 'dimmer',
        title: ['Ściemniacz i LED', 'A dimmer and LED lamps'],
        text: [
          'Nie każda lampa LED daje się ściemniać. Szukaj na opakowaniu słowa „ściemnialna” i sprawdź u producenta ściemniacza, z jaką mocą LED pracuje. Zła para miga albo brzęczy.',
          'Not every LED lamp can be dimmed. Look for “dimmable” on the box and check in the dimmer’s data which LED power it takes. A bad pair flickers or hums.',
        ],
        show: { photo: 'dimmer' },
        ask: q(
          [
            'Po wymianie żarówek na LED światło miga przy małej jasności. Od czego zaczniesz?',
            'After a change to LED lamps the light flickers when dimmed low. Where do you start?',
          ],
          [
            'Sprawdzam, czy lampy są ściemnialne i pasują do ściemniacza',
            'I check that the lamps are dimmable and fit the dimmer',
            'Tak. LED bierze małą moc, a stare ściemniacze mają moc minimalną.',
            'Yes. LED lamps draw little and old dimmers have a minimum load.',
          ],
          [
            'Wymieniam wyłącznik na większy',
            'I fit a larger breaker',
            'Migotanie nie ma nic wspólnego z zabezpieczeniem.',
            'Flicker has nothing to do with the breaker.',
          ],
          [
            'Zamieniam L z N',
            'I swap L and N',
            'Migać będzie dalej, a oprawka zostanie pod napięciem.',
            'It would still flicker, and the holder would stay live.',
          ],
        ),
      },
    ],
    tasks: ['lamp', 'twoGang', 'twoWay', 'intermediate', 'impulse', 'motion'],
    tools: ['two-way-switch-diagram', 'bench'],
    read: ['accessories'],
  },
  {
    id: 'outlets',
    stage: 'home',
    title: ['Gniazda', 'Sockets'],
    lead: [
      'Bolec, kolejność żył, puszka i szczelność. Oraz pytanie, ile gniazd mieści się na jednym obwodzie.',
      'The earth pin, the order of cores, the box and the sealing. And how many sockets fit on one circuit.',
    ],
    cover: 'socketE',
    steps: [
      {
        id: 'pin',
        title: ['Po co jest bolec', 'What the pin is for'],
        text: [
          'Bolec łączy metalową obudowę urządzenia z PE, zanim wtyczka dotknie L i N. Gdy w środku faza dotknie obudowy, prąd popłynie przez PE i wyłącznik odetnie obwód.',
          'The pin joins the metal case of a device to PE before the plug reaches L and N. If the line touches the case inside, the current goes through PE and the breaker cuts the circuit.',
        ],
        show: { photo: 'socketE' },
        ask: q(
          [
            'Czajnik działa, a bolec w gnieździe nie jest nigdzie podłączony. Co to zmienia?',
            'The kettle works, but the pin of the socket is connected to nothing. What does it change?',
          ],
          [
            'Przy uszkodzeniu obudowa zostanie pod napięciem',
            'After a fault the case stays live',
            'Tak. Nic nie wyłączy zasilania, dopóki ktoś nie dotknie obudowy.',
            'Yes. Nothing cuts the supply until somebody touches the case.',
          ],
          [
            'Nic, skoro działa',
            'Nothing, as it works',
            'PE nie bierze udziału w zwykłej pracy. Jego brak widać dopiero w wypadku.',
            'PE takes no part in normal work. Its absence shows only in an accident.',
          ],
          [
            'Czajnik wolniej grzeje',
            'The kettle heats more slowly',
            'Moc zależy od L i N, nie od PE.',
            'Power depends on L and N, not on PE.',
          ],
        ),
      },
      {
        id: 'order',
        title: ['Najpierw PE, na końcu L', 'PE first, L last'],
        text: [
          'Przy montażu żółto-zieloną żyłę podłącza się jako pierwszą i zostawia trochę dłuższą. Gdyby coś szarpnęło mechanizmem, wypadnie ostatnia. Fazę daje się na lewy styk, patrząc od przodu z bolcem u góry. [^measuring]',
          'When fitting a socket the green-yellow core goes first and stays a little longer. If something pulls at the mechanism, it comes off last. The line goes to the left contact, seen from the front with the pin on top. [^measuring]',
        ],
        show: { figure: 'socketFront' },
        ask: q(
          ['Dlaczego żyła PE ma być najdłuższa?', 'Why should the PE core be the longest?'],
          [
            'Żeby przy szarpnięciu puściła ostatnia',
            'So that it lets go last when pulled',
            'Tak. Ochrona ma działać dłużej niż zasilanie.',
            'Yes. Protection has to outlast the supply.',
          ],
          [
            'Bo płynie nią największy prąd',
            'It carries the most current',
            'W zwykłej pracy nie płynie nią nic.',
            'In normal work it carries none.',
          ],
          [
            'Żeby było ładniej',
            'It looks better',
            'Wygląd nie ma tu znaczenia.',
            'Looks do not matter here.',
          ],
        ),
      },
      {
        id: 'old-tnc',
        title: ['Stare mieszkanie z dwiema żyłami', 'An old flat with two cores'],
        text: [
          'W starych budynkach do gniazda dochodzi tylko faza i PEN, który jest naraz ochronny i neutralny. PEN wchodzi najpierw na bolec, a dopiero z bolca mostkiem na N. [^measuring] Odwrotna kolejność grozi napięciem na obudowie.',
          'In old buildings only the line and a PEN reach the socket, protective and neutral in one. The PEN goes to the pin first and a link from the pin feeds N. [^measuring] The other order can put a voltage on the case.',
        ],
        show: { figure: 'socketTnc' },
        watch: [
          'W instalacji z trzema żyłami mostka między PE i N robić nie wolno.',
          'In an installation with three cores there must be no link between PE and N.',
        ],
        ask: q(
          [
            'W starym gnieździe pęka mostek między bolcem i N. Co się stanie przy dobrej kolejności?',
            'In an old socket the link between pin and N breaks. What happens with the right order?',
          ],
          [
            'Gniazdo przestaje działać, a bolec chroni dalej',
            'The socket goes dead and the pin still protects',
            'Tak. Po to PEN wchodzi najpierw na bolec.',
            'Yes. That is why the PEN goes to the pin first.',
          ],
          [
            'Na obudowie pojawia się faza',
            'The line appears on the case',
            'Tak jest przy odwrotnej kolejności.',
            'That happens with the other order.',
          ],
          [
            'Opada wyłącznik',
            'The breaker trips',
            'Przerwa zmniejsza prąd, a nie zwiększa.',
            'A break lowers the current, it does not raise it.',
          ],
        ),
      },
      {
        id: 'box',
        title: ['Puszka: 60 mm i głębokość', 'The box: 60 mm and its depth'],
        text: [
          'Standard 60 mm to rozstaw wkrętów mocujących gniazdo. Płytka puszka ma około 41 mm i mieści sam mechanizm, głęboka 61 mm także złączki. [^boxes] Pod ściemniacz albo czujnik bierz głęboką.',
          'The 60 mm standard is the distance of the fixing screws. A shallow box of about 41 mm holds the mechanism alone, a deep one of 61 mm the connectors too. [^boxes] Take a deep one for a dimmer or a sensor.',
        ],
        show: { figure: 'mounting' },
        ask: q(
          [
            'Krawędź puszki wystaje przed tynk. Co robisz?',
            'The edge of the box sticks out of the plaster. What now?',
          ],
          [
            'Przycinam ją równo z tynkiem',
            'I trim it level with the plaster',
            'Tak. Za głęboką ratuje pierścień dystansowy, wystającą się przycina.',
            'Yes. A spacer ring helps a box that is too deep, a protruding one is trimmed.',
          ],
          [
            'Zostawiam, ramka zakryje',
            'I leave it, the frame hides it',
            'Ramka będzie odstawać od ściany, a mechanizm się ruszać.',
            'The frame would stand off the wall and the socket would move.',
          ],
          [
            'Wbijam ją młotkiem',
            'I drive it in with a hammer',
            'Popękany tynk nie utrzyma puszki.',
            'Cracked plaster will not hold a box.',
          ],
        ),
      },
      {
        id: 'sealed',
        title: ['Co znaczy IP44', 'What IP44 means'],
        text: [
          'Pierwsza cyfra mówi o ciałach stałych, druga o wodzie. IP44 nie wpuści nic grubszego niż 1 mm i zniesie bryzgi z każdej strony. IP55 wytrzyma też strumień wody. [^elbud]',
          'The first digit is about solid bodies, the second about water. IP44 lets in nothing thicker than 1 mm and takes splashes from every side. IP55 also takes a jet of water. [^elbud]',
        ],
        show: { photo: 'damp' },
        watch: [
          'Za luźna dławnica psuje całą szczelność. Woda wejdzie po przewodzie.',
          'A gland that is too loose ruins the sealing. Water comes in along the cable.',
        ],
        ask: q(
          [
            'Przewód do gniazda na elewacji. Z której strony go wprowadzić?',
            'A cable to a socket outdoors. From which side should it enter?',
          ],
          [
            'Od dołu',
            'From below',
            'Tak. Woda spłynie po przewodzie poza obudowę.',
            'Yes. Water runs down the cable and off the case.',
          ],
          [
            'Od góry',
            'From above',
            'Woda spłynie po przewodzie wprost do środka.',
            'Water would run along the cable straight inside.',
          ],
          [
            'Bez różnicy',
            'It makes no difference',
            'Różnica jest przy pierwszym deszczu.',
            'The first rain shows the difference.',
          ],
        ),
      },
      {
        id: 'how-many',
        title: ['Ile gniazd na jednym obwodzie', 'How many sockets on one circuit'],
        text: [
          'N SEP-E-002 podaje do 10 gniazd na obwód. [^boardGuide] Liczba gniazd to jednak nie wszystko: B16 daje 3680 W na całość, więc czajnik i piekarnik na jednym obwodzie to już za dużo.',
          'N SEP-E-002 gives up to 10 sockets per circuit. [^boardGuide] The number is not everything though: a B16 gives 3680 W for all of them, so a kettle and an oven on one circuit are already too much.',
        ],
        show: { scene: 'socketRow' },
        facts: [
          [both('10'), ['gniazd na obwód, najwyżej', 'sockets per circuit, at most']],
          [both('3680 W'), ['moc jednego B16', 'the power of one B16']],
        ],
        ask: q(
          [
            'Czajnik 2200 W i piekarnik 2500 W działają naraz na B16. Co się stanie?',
            'A 2200 W kettle and a 2500 W oven run together on a B16. What happens?',
          ],
          [
            'Wyłącznik opadnie po jakimś czasie',
            'The breaker trips after a while',
            'Tak. 4700 W to 20,4 A, czyli przeciążenie, a nie zwarcie.',
            'Yes. 4700 W is 20.4 A, an overload and not a short.',
          ],
          [
            'Opadnie natychmiast',
            'It trips at once',
            'Natychmiast działa dopiero od 48 do 80 A.',
            'It trips at once only from 48 to 80 A.',
          ],
          [
            'Nic',
            'Nothing',
            '20,4 A to więcej niż 16 A, więc bimetal się nagrzewa.',
            '20.4 A is above 16 A, so the bimetal heats up.',
          ],
        ),
      },
    ],
    tasks: ['socket', 'socketRow', 'switchedSocket', 'falseEarth'],
    tools: ['socket-wiring', 'sockets-per-circuit'],
    read: ['accessories'],
  },
  {
    id: 'home-rooms',
    stage: 'home',
    title: ['Pokój po pokoju', 'Room by room'],
    lead: [
      'Kuchnia, łazienka, pokój dziecka i ogród. Każde z tych miejsc psuje instalację w inny sposób.',
      'Kitchen, bathroom, child’s room and garden. Each of them is hard on an installation in its own way.',
    ],
    cover: 'switchSocket',
    steps: [
      {
        id: 'kitchen',
        title: ['Kuchnia: policz moc', 'Kitchen: count the power'],
        text: [
          'Urządzenia kuchenne mają mieć własny obwód gniazd. [^building] Płyta indukcyjna dostaje osobny, zwykle z dwiema albo trzema fazami, bo jedna faza przy B16 daje tylko 3680 W.',
          'Kitchen appliances need a socket circuit of their own. [^building] An induction hob gets a separate one, usually with two or three phases, as one phase on a B16 gives only 3680 W.',
        ],
        show: { figure: 'plan' },
        ask: q(
          ['Gdzie dasz gniazda nad blatem?', 'Where do the sockets over the worktop go?'],
          [
            'Z boku zlewu i płyty',
            'Beside the sink and the hob',
            'Tak. Kabel czajnika nie wisi wtedy nad wodą ani palnikiem.',
            'Yes. The kettle’s cord then hangs over neither water nor burner.',
          ],
          [
            'Nad płytą, bo tam jest miejsce',
            'Over the hob, where there is room',
            'Para, tłuszcz i gorąco niszczą osprzęt i przewody.',
            'Steam, grease and heat ruin fittings and cords.',
          ],
          [
            'Nad zlewem',
            'Over the sink',
            'Woda i gniazdo to złe sąsiedztwo.',
            'Water and a socket are bad neighbours.',
          ],
        ),
      },
      {
        id: 'zones',
        title: ['Łazienka: strefy', 'Bathroom: the zones'],
        text: [
          'Strefa 0 to wnętrze wanny, 1 jest nad nią do 225 cm, a 2 to pas 60 cm obok. [^bathroomSizes] Gniazda 230 V stoją poza strefami, a sprzęt w strefach 1 i 2 ma co najmniej IPX4. [^bathroom]',
          'Zone 0 is the inside of the bath, zone 1 is above it up to 225 cm and zone 2 is a strip of 60 cm beside it. [^bathroomSizes] 230 V sockets stay outside the zones, and devices in zones 1 and 2 have at least IPX4. [^bathroom]',
        ],
        show: { figure: 'bathroom' },
        facts: [
          [both('225 cm'), ['wysokość stref 1 i 2', 'height of zones 1 and 2']],
          [both('60 cm'), ['szerokość strefy 2', 'width of zone 2']],
          [both('30 mA'), ['wyłącznik dla całej łazienki', 'RCD for the whole bathroom']],
        ],
        ask: q(
          [
            'Gniazdo do suszarki 40 cm od krawędzi wanny. Czy można?',
            'A hair dryer socket 40 cm from the edge of the bath. Is it allowed?',
          ],
          [
            'Nie, to strefa 2',
            'No, that is zone 2',
            'Tak. Gniazdo 230 V musi być dalej niż 60 cm.',
            'Yes. A 230 V socket has to be further than 60 cm.',
          ],
          [
            'Tak, jeśli ma IP44',
            'Yes, with IP44',
            'Szczelność nie wystarcza, gniazd w strefie być nie może.',
            'Sealing is not enough: no sockets in a zone.',
          ],
          [
            'Tak, jeśli jest wysoko',
            'Yes, if it is high up',
            'Strefa 2 sięga 225 cm.',
            'Zone 2 reaches 225 cm.',
          ],
        ),
      },
      {
        id: 'child',
        title: ['Pokój dziecka: przesłony', 'Child’s room: shutters'],
        text: [
          'Gniazdo z przesłonami otwiera się dopiero, gdy oba bolce wtyczki wchodzą razem. Kredka włożona w jeden otwór nie dosięgnie styku. Do tego obwód ma mieć wyłącznik 30 mA. [^rcdUse]',
          'A shuttered socket opens only when both pins of a plug go in together. A crayon in one hole does not reach the contact. The circuit also needs a 30 mA device. [^rcdUse]',
        ],
        show: { part: 'socket' },
        ask: q(
          [
            'Czy przesłony zastępują wyłącznik różnicowoprądowy?',
            'Do shutters replace a residual-current device?',
          ],
          [
            'Nie, to dwie różne ochrony',
            'No, these are two different protections',
            'Tak. Przesłona utrudnia dotknięcie, a wyłącznik działa, gdy ktoś już dotknął.',
            'Yes. A shutter makes touching harder, the device acts once somebody has touched.',
          ],
          [
            'Tak',
            'Yes',
            'Przesłona nie pomoże przy uszkodzonej lampce albo kablu.',
            'A shutter does nothing for a damaged lamp or cord.',
          ],
          [
            'Tak, w mieszkaniu',
            'Yes, in a flat',
            'Dla gniazd do 20 A ochrona 30 mA jest wymagana także w mieszkaniu.',
            'For sockets up to 20 A the 30 mA protection is required in a flat too.',
          ],
        ),
      },
      {
        id: 'living',
        title: ['Salon: gniazda zamiast listew', 'Living room: sockets, not strips'],
        text: [
          'Telewizor, dekoder, konsola, router i głośniki to pięć wtyczek w jednym miejscu. Zaplanuj je w ścianie. Lampę stojącą wygodnie zasilić z gniazda załączanego łącznikiem przy drzwiach. [^legrand]',
          'A TV, a decoder, a console, a router and speakers are five plugs in one place. Plan them in the wall. A standing lamp is handy on a socket worked by the switch at the door. [^legrand]',
        ],
        show: { photo: 'lamp6' },
        ask: q(
          [
            'Gniazdo działa tylko przy włączonym łączniku. Czy to usterka?',
            'A socket works only with a switch on. Is it a fault?',
          ],
          [
            'Nie musi być, takie gniazda się robi',
            'Not necessarily, such sockets are made',
            'Tak. Warto je opisać, żeby nikt nie wpiął tam lodówki.',
            'Yes. Label it, so nobody plugs a fridge in there.',
          ],
          [
            'Tak, zawsze',
            'Yes, always',
            'Gniazdo sterowane łącznikiem to zwyczajne rozwiązanie.',
            'A switched socket is an ordinary solution.',
          ],
          [
            'Tak, brakuje PE',
            'Yes, PE is missing',
            'Brak PE nie wyłącza gniazda.',
            'A missing PE does not switch a socket off.',
          ],
        ),
      },
      {
        id: 'garden',
        title: ['Ogród: kabel na 70 cm', 'Garden: the cable at 70 cm'],
        text: [
          'Kabel do garażu leży na 70 cm, w dwóch warstwach piasku po 10 cm. Nad nim, 25 do 35 cm wyżej, idzie niebieska folia. [^cables] Folia nie chroni przed łopatą, tylko ostrzega.',
          'A cable to a garage lies at 70 cm between two layers of sand, 10 cm each. A blue tape runs 25 to 35 cm above it. [^cables] The tape does not stop a spade, it warns.',
        ],
        show: { figure: 'trench' },
        watch: [
          'Do ziemi idzie kabel, na przykład YKY. Przewód YDY się do tego nie nadaje.',
          'A cable such as YKY goes into the ground. A YDY wire is not made for it.',
        ],
        ask: q(
          [
            'Kopiesz i trafiasz na czerwoną folię. Co to znaczy?',
            'You dig and find a red tape. What does it mean?',
          ],
          [
            'Pod spodem jest kabel powyżej 1 kV',
            'A cable above 1 kV lies below',
            'Tak. Przerwij kopanie i zadzwoń do operatora sieci.',
            'Yes. Stop digging and call the network operator.',
          ],
          [
            'To kabel oświetlenia ogrodu',
            'It is a garden light cable',
            'Kabel do 1 kV ma folię niebieską.',
            'A cable up to 1 kV has a blue tape.',
          ],
          [
            'To rura z wodą',
            'It is a water pipe',
            'Czerwona folia oznacza kabel powyżej 1 kV.',
            'Red tape stands for a cable above 1 kV.',
          ],
        ),
      },
    ],
    tasks: ['bell', 'switchedSocket', 'stairs'],
    tools: ['project', 'sockets-per-circuit'],
    read: ['rooms', 'underground-cables'],
  },
];
