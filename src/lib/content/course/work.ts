/*
 * The last stage of the course: safe work, measurements and finding
 * faults. The way into the trade closes it in trade.ts.
 */
import { both, type Module, q } from './types.ts';

export const WORK: Module[] = [
  {
    id: 'safe-work',
    stage: 'work',
    title: ['Zanim dotkniesz', 'Before you touch'],
    lead: [
      'Kolejność czynności, która ratuje życie, i przyrząd, któremu wolno zaufać.',
      'The order of steps that saves lives, and the instrument you may trust.',
    ],
    cover: 'continuity',
    steps: [
      {
        id: 'five',
        title: ['Pięć kroków, zawsze po kolei', 'Five steps, always in order'],
        text: [
          'Wyłącz i zabezpiecz przed włączeniem. Oznacz miejsce wyłączenia. Sprawdź brak napięcia. Uziem, jeśli wymaga tego praca. Oznacz strefę pracy. [^work] Żadnego kroku się nie pomija.',
          'Switch off and secure against switching on. Mark the place. Check that there is no voltage. Earth it if the work calls for it. Mark the area of work. [^work] No step is skipped.',
        ],
        show: { photo: 'mainSwitch3' },
        ask: q(
          [
            'Obwód jest wyłączony. Co robisz przed sprawdzeniem napięcia?',
            'The circuit is switched off. What comes before testing for voltage?',
          ],
          [
            'Zabezpieczam i oznaczam wyłączenie',
            'I secure and mark the switch',
            'Tak. Ktoś może właśnie szukać, czemu nie ma światła.',
            'Yes. Somebody may be on the way to find out why the light is off.',
          ],
          [
            'Odkręcam gniazdo',
            'I unscrew the socket',
            'Zaciski mogą być pod napięciem, bo wyłączono inny obwód.',
            'Its terminals may be live, as another circuit was switched off.',
          ],
          [
            'Nic, od razu pracuję',
            'Nothing, I start work',
            'Bez sprawdzenia nie wiesz, czy wyłączono właściwy obwód.',
            'Without the test you do not know that the right circuit is off.',
          ],
        ),
      },
      {
        id: 'tester',
        title: ['Dwa bieguny, nie jeden', 'Two poles, not one'],
        text: [
          'Brak napięcia potwierdza się wskaźnikiem dwubiegunowym. Próbnik w śrubokręcie nie świeci także wtedy, gdy stoisz na izolacji albo neonówka się zepsuła. Wskaźnik bezdotykowy służy do szukania trasy.',
          'A two-pole tester confirms that there is no voltage. A neon screwdriver also stays dark when you stand on insulation or when its lamp has failed. A non-contact tester is for finding a route.',
        ],
        show: { photo: 'clampMeter' },
        watch: [
          'Sprawdź wskaźnik na czynnym gnieździe przed pomiarem i po nim.',
          'Try the tester on a live socket before the check and after it.',
        ],
        ask: q(
          ['Po co sprawdzać wskaźnik po pomiarze?', 'Why try the tester after the check?'],
          [
            'Mógł się zepsuć w trakcie',
            'It may have failed meanwhile',
            'Tak. Zepsuty przyrząd pokazuje to samo co brak napięcia.',
            'Yes. A failed instrument shows the same as no voltage.',
          ],
          [
            'Żeby się nagrzał',
            'To warm it up',
            'Wskaźnik nie wymaga rozgrzewania.',
            'A tester needs no warming up.',
          ],
          [
            'Żeby go wyłączyć',
            'To switch it off',
            'Chodzi o pewność odczytu.',
            'It is about being sure of the reading.',
          ],
        ),
      },
      {
        id: 'who',
        title: ['Co wolno domownikowi', 'What a resident may do'],
        text: [
          'Obsługa urządzeń zgodnie z instrukcją, na przykład załączenie wyłącznika, nie wymaga uprawnień. Montaż, naprawy i pomiary wymagają świadectwa kwalifikacyjnego. [^qualifications] Jest ważne pięć lat. [^energy]',
          'Working devices as the manual says, such as switching a breaker on, needs no certificate. Installing, repairing and measuring does. [^qualifications] It is valid for five years. [^energy]',
        ],
        show: { photo: 'switchPl' },
        ask: q(
          ['Co możesz zrobić bez świadectwa?', 'What may you do without a certificate?'],
          [
            'Załączyć wyłącznik, który opadł',
            'Switch on a tripped breaker',
            'Tak. To zwykła obsługa.',
            'Yes. That is ordinary use.',
          ],
          [
            'Wymienić wyłącznik w rozdzielnicy',
            'Replace a breaker in the board',
            'To montaż, a część zacisków jest zawsze pod napięciem.',
            'That is installation work, and some terminals are always live.',
          ],
          [
            'Zmierzyć pętlę zwarcia',
            'Measure the fault loop',
            'Pomiary robi osoba z uprawnieniami.',
            'Measurements are for a qualified person.',
          ],
        ),
      },
      {
        id: 'stop',
        title: ['Kiedy wyłączyć natychmiast', 'When to switch off at once'],
        text: [
          'Ciepła albo zżółkła wtyczka, zapach spalenizny, trzaski, mrowienie przy dotknięciu obudowy, woda w instalacji. Każdy z tych znaków wystarcza, żeby odciąć obwód i nie włączać go do czasu sprawdzenia.',
          'A warm or yellowed plug, a burnt smell, crackling, a tingle from a metal case, water in the installation. Any one of these is enough to cut the circuit and leave it off until it is checked.',
        ],
        show: { photo: 'plugBurnt' },
        ask: q(
          [
            'Pralka lekko „kopie” przy dotyku. Co to znaczy?',
            'The washing machine tingles when touched. What does it mean?',
          ],
          [
            'Obudowa ma napięcie, a ochrona nie działa',
            'The case is live and the protection fails',
            'Tak. Wyłącz obwód i wezwij elektryka.',
            'Yes. Cut the circuit and call an electrician.',
          ],
          [
            'To ładunek z ubrania',
            'It is static from clothes',
            'Ładunek statyczny strzela raz, a nie mrowi za każdym razem.',
            'Static snaps once, it does not tingle every time.',
          ],
          [
            'Pralka jest stara i tak ma',
            'It is old and does that',
            'Żadne sprawne urządzenie tak nie robi.',
            'No sound device does that.',
          ],
        ),
      },
      {
        id: 'joint-heat',
        title: ['Najcichszy zabójca: luźny zacisk', 'The quiet one: a loose terminal'],
        text: [
          'Poluzowany styk ma ułamek oma. Przy 16 A i 0,1 Ω wydziela się na nim 25 W w miejscu wielkości paznokcia. Wyłącznik nie zareaguje, bo prąd jest normalny.',
          'A loose contact has a fraction of an ohm. At 16 A and 0.1 Ω it gives off 25 W in a spot the size of a fingernail. No breaker reacts, as the current is normal.',
        ],
        show: { photo: 'poorContact' },
        facts: [
          [both('25 W'), ['ciepło na styku 0,1 Ω przy 16 A', 'heat on a 0.1 Ω contact at 16 A']],
        ],
        ask: q(
          [
            'Dlaczego żaden aparat nie wyłączy przy luźnym zacisku?',
            'Why does no device trip on a loose terminal?',
          ],
          [
            'Bo prąd obciążenia jest zwyczajny',
            'The load current is ordinary',
            'Tak. Grzeje się samo miejsce styku, a prąd nie rośnie.',
            'Yes. Only the contact heats up, the current does not grow.',
          ],
          [
            'Bo aparaty są zepsute',
            'The devices are broken',
            'Są sprawne, ale mierzą prąd, a nie temperaturę zacisku.',
            'They are sound, but they measure current, not the heat of a terminal.',
          ],
          ['Bo brakuje PE', 'PE is missing', 'PE nie ma tu znaczenia.', 'PE does not matter here.'],
        ),
      },
    ],
    tasks: ['neutral', 'falseEarth'],
    tools: ['meter'],
    read: ['measurements', 'tools'],
  },
  {
    id: 'testing',
    stage: 'work',
    title: ['Pomiary', 'Measurements'],
    lead: [
      'Lampa świeci także przy przerwanym PE. Czy ochrona zadziała, powie dopiero miernik.',
      'A lamp is lit even with PE broken. Only an instrument can say whether the protection will act.',
    ],
    cover: 'multimeter',
    steps: [
      {
        id: 'continuity',
        title: ['Ciągłość PE', 'Continuity of PE'],
        text: [
          'Pierwszy pomiar odpowiada, czy przewód ochronny dochodzi do każdego punktu. Robi się go bez napięcia, prądem co najmniej 0,2 A ze źródła 4 do 24 V. [^measuring]',
          'The first test says whether the protective conductor reaches every point. It is done with the supply off, with at least 0.2 A from a source of 4 to 24 V. [^measuring]',
        ],
        show: { photo: 'continuity' },
        ask: q(
          [
            'Ciągłość do jednego gniazda wyszła nieskończona. Co to znaczy?',
            'Continuity to one socket reads infinite. What does it mean?',
          ],
          [
            'PE jest przerwany',
            'PE is broken',
            'Tak. Gniazdo może działać, ale nie chroni.',
            'Yes. The socket may work, but it does not protect.',
          ],
          [
            'PE jest bardzo dobry',
            'PE is very good',
            'Dobry przewód ma rezystancję bliską zera.',
            'A good conductor reads close to zero.',
          ],
          [
            'Gniazdo jest pod napięciem',
            'The socket is live',
            'Ten pomiar robi się przy wyłączonym zasilaniu.',
            'This test is done with the supply off.',
          ],
        ),
      },
      {
        id: 'insulation',
        title: ['Izolacja', 'Insulation'],
        text: [
          'Miernik podaje 500 V między żyły i sprawdza, ile prądu przecieka. Wynik ma być nie mniejszy niż 1 MΩ. [^measuring] Przed próbą odłącza się elektronikę i wyjmuje wkłady ograniczników przepięć.',
          'The instrument puts 500 V between the cores and sees how much leaks. The result has to be at least 1 MΩ. [^measuring] Electronics are unplugged first and the cartridges of surge devices taken out.',
        ],
        show: { photo: 'stripper' },
        facts: [
          [both('500 V'), ['napięcie próby', 'test voltage']],
          [both('1 MΩ'), ['najmniejszy dobry wynik', 'the least good result']],
        ],
        ask: q(
          ['Pomiar pokazał 0,05 MΩ. Co dalej?', 'The reading is 0.05 MΩ. What next?'],
          [
            'Szukam miejsca, gdzie izolacja przepuszcza',
            'I look for the place that leaks',
            'Tak. Dzieli się obwód na odcinki i mierzy każdy osobno.',
            'Yes. The circuit is split and each part measured alone.',
          ],
          [
            'Wynik jest dobry',
            'The result is good',
            '0,05 to dwadzieścia razy mniej niż 1.',
            '0.05 is twenty times less than 1.',
          ],
          [
            'Podnoszę napięcie próby do 2000 V',
            'I raise the test voltage to 2000 V',
            'Uszkodzisz izolację, która była jeszcze dobra.',
            'You would damage insulation that was still sound.',
          ],
        ),
      },
      {
        id: 'loop',
        title: ['Pętla zwarcia', 'The fault loop'],
        text: [
          'Pytanie brzmi: czy przy zwarciu popłynie dość prądu, żeby wyłącznik zadziałał od razu. Dla B16 trzeba 80 A, więc pętla może mieć najwyżej 230 / 80 = 2,9 Ω. Z zapasem na grzanie przewodów zostaje 1,9 Ω. [^measuring]',
          'The question is whether a short brings enough current to trip the breaker at once. A B16 needs 80 A, so the loop may have at most 230 / 80 = 2.9 Ω. With a margin for hot cables 1.9 Ω is left. [^measuring]',
        ],
        show: { figure: 'protection' },
        facts: [
          [
            ['1,9 Ω', '1.9 Ω'],
            ['granica dla B16, z zapasem', 'the limit for a B16, with margin'],
          ],
        ],
        ask: q(
          [
            'Pętla ma 2,4 Ω, wyłącznik to B16. Ocena?',
            'The loop has 2.4 Ω and the breaker is a B16. The verdict?',
          ],
          [
            'Za dużo',
            'Too much',
            'Tak. 2,4 mieści się w 2,9, ale nie w 1,9 z zapasem.',
            'Yes. 2.4 is under 2.9 but not under 1.9 with the margin.',
          ],
          [
            'Dobrze',
            'Good',
            'Mierzysz przewody zimne. Przy zwarciu się nagrzeją i prąd spadnie.',
            'You measure cold cables. In a short they heat up and the current falls.',
          ],
          [
            'Nie da się ocenić',
            'It cannot be judged',
            'Wystarczy znać wyłącznik i napięcie.',
            'The breaker and the voltage are all you need.',
          ],
        ),
      },
      {
        id: 'rcd-time',
        title: ['Różnicówka pod miernikiem', 'An RCD under the instrument'],
        text: [
          'Miernik wymusza prąd różnicowy i mierzy czas. Przy prądzie znamionowym aparat ma wyłączyć do 300 ms, a przy pięciokrotnym do 40 ms. [^rcdTimes] Przycisk TEST tego nie sprawdzi.',
          'The instrument forces a residual current and measures the time. At the rated current the device has 300 ms, at five times that 40 ms. [^rcdTimes] The TEST button does not check this.',
        ],
        show: { part: 'rcd2' },
        facts: [
          [both('300 ms'), ['przy 30 mA', 'at 30 mA']],
          [both('40 ms'), ['przy 150 mA', 'at 150 mA']],
        ],
        ask: q(
          [
            'TEST działa, a miernik pokazuje 500 ms przy 30 mA. Co z aparatem?',
            'TEST works, but the instrument shows 500 ms at 30 mA. What about the device?',
          ],
          [
            'Do wymiany',
            'Replace it',
            'Tak. Mechanizm działa, ale za wolno.',
            'Yes. The mechanism works, but too slowly.',
          ],
          [
            'Sprawny, bo TEST działa',
            'Sound, as TEST works',
            'TEST sprawdza tylko, czy w ogóle się rusza.',
            'TEST only checks that it moves at all.',
          ],
          [
            'Trzeba go nasmarować',
            'It needs oil',
            'Aparatów się nie otwiera ani nie smaruje.',
            'Devices are neither opened nor oiled.',
          ],
        ),
      },
      {
        id: 'report',
        title: ['Protokół i terminy', 'The report and its dates'],
        text: [
          'Instalacji w budynku mieszkalnym nie wolno używać bez pomiarów potwierdzonych protokołem. [^building] Potem powtarza się je co najmniej raz na pięć lat, razem z kontrolą budynku. [^construction]',
          'An installation in a residential building must not be used before measurements confirmed in a report. [^building] They are repeated at least every five years with the inspection of the building. [^construction]',
        ],
        show: { photo: 'controlCabinet' },
        ask: q(
          [
            'Kiedy jeszcze trzeba zmierzyć instalację?',
            'When else must an installation be measured?',
          ],
          [
            'Po przeróbce i po zalaniu',
            'After changes and after a flood',
            'Tak. Wszystko, co mogło uszkodzić izolację, wymaga sprawdzenia.',
            'Yes. Whatever may have harmed the insulation calls for a check.',
          ],
          [
            'Po wymianie żarówki',
            'After changing a bulb',
            'To zwykła obsługa.',
            'That is ordinary use.',
          ],
          [
            'Nigdy, protokół jest na zawsze',
            'Never, a report lasts for good',
            'Pięć lat to najdłuższa przerwa.',
            'Five years is the longest gap.',
          ],
        ),
      },
    ],
    tasks: ['residual', 'phaseCheck'],
    tools: ['meter', 'exam'],
    read: ['measurements'],
  },
  {
    id: 'fault-finding',
    stage: 'work',
    title: ['Szukanie usterek', 'Finding faults'],
    lead: [
      'Objaw, podejrzany, dowód. Ta kolejność oszczędza godziny.',
      'Symptom, suspect, proof. That order saves hours.',
    ],
    cover: 'plugOpen',
    steps: [
      {
        id: 'questions',
        title: ['Trzy pytania na początek', 'Three questions first'],
        text: [
          'Który aparat opadł, kiedy i co było wtedy włączone. Z odpowiedzi od razu widać, czy szukasz zwarcia, przeciążenia, czy upływu.',
          'Which device tripped, when, and what was switched on. The answers tell at once whether you are after a short, an overload or a leak.',
        ],
        show: { photo: 'mcbHager' },
        ask: q(
          [
            'Różnicówka opada tylko w deszczowe dni. Podejrzany?',
            'An RCD trips only on rainy days. The suspect?',
          ],
          [
            'Woda w obwodzie na zewnątrz',
            'Water in an outdoor circuit',
            'Tak. Zacznij od puszek i gniazd na elewacji.',
            'Yes. Start with the boxes and sockets outdoors.',
          ],
          [
            'Przeciążenie',
            'An overload',
            'Deszcz nie zwiększa poboru mocy.',
            'Rain does not raise the load.',
          ],
          [
            'Za krótki przewód',
            'Too short a cable',
            'Długość nie zależy od pogody.',
            'Length does not depend on the weather.',
          ],
        ),
      },
      {
        id: 'halves',
        title: ['Dziel obwód na pół', 'Split the circuit in half'],
        text: [
          'Zamiast sprawdzać punkt po punkcie, rozłącz obwód w połowie. Usterka jest po jednej stronie. Po trzech takich krokach z ośmiu miejsc zostaje jedno.',
          'Instead of checking point after point, open the circuit in the middle. The fault is on one side. After three such steps, one place is left of eight.',
        ],
        show: { scene: 'socketRow' },
        ask: q(
          [
            'Szesnaście puszek, jedna usterka. Ile podziałów na pół wystarczy?',
            'Sixteen boxes, one fault. How many halvings are enough?',
          ],
          ['4', '4', 'Tak. 16, 8, 4, 2, 1.', 'Yes. 16, 8, 4, 2, 1.'],
          [
            '8',
            '8',
            'To połowa sprawdzania po kolei. Dzielenie jest szybsze.',
            'That is half of going one by one. Halving is faster.',
          ],
          [
            '15',
            '15',
            'Tyle zajmie sprawdzanie po kolei w najgorszym razie.',
            'That is one by one in the worst case.',
          ],
        ),
      },
      {
        id: 'half-dead',
        title: ['Pół pokoju bez prądu', 'Half a room is dead'],
        text: [
          'Gdy działają dwa pierwsze gniazda, a reszta nie, szukaj w ostatnim działającym albo w pierwszym martwym. Najczęściej wysunęła się żyła, przez którą zasilanie idzie dalej.',
          'When the first two sockets work and the rest do not, look in the last good one or the first dead one. Usually the core that feeds the next ones has slipped out.',
        ],
        show: { photo: 'terminalBlock' },
        ask: q(
          [
            'Na martwym gnieździe próbnik świeci na obu stykach. Co jest przerwane?',
            'In a dead socket a neon tester glows on both contacts. What is broken?',
          ],
          [
            'N',
            'N',
            'Tak. Faza dochodzi przez włączone urządzenie na drugi styk.',
            'Yes. The line reaches the other contact through a device that is plugged in.',
          ],
          [
            'L',
            'L',
            'Bez fazy próbnik nie świeciłby nigdzie.',
            'With no line the tester would glow nowhere.',
          ],
          ['PE', 'PE', 'Bez PE gniazdo by działało.', 'Without PE the socket would work.'],
        ),
      },
      {
        id: 'hidden',
        title: ['Usterki bez objawów', 'Faults with no signs'],
        text: [
          'Łącznik w N, brak PE i za duży wyłącznik do cienkiego przewodu. Wszystko działa, a ochrona nie. Takie błędy znajdują tylko oględziny i pomiary.',
          'A switch in N, a missing PE and a breaker too large for its thin cable. Everything works except the protection. Only inspection and measurements find them.',
        ],
        show: { scene: 'neutral', on: ['S1'] },
        ask: q(
          [
            'Na obwodzie z 1,5 mm² ktoś założył B25. Jaki będzie objaw?',
            'Somebody fitted a B25 on a 1.5 mm² circuit. What is the sign?',
          ],
          [
            'Żaden, aż przewód się przegrzeje',
            'None, until the cable overheats',
            'Tak. Dlatego przy odbiorze porównuje się przekrój z wyłącznikiem.',
            'Yes. That is why size and breaker are compared at the handover.',
          ],
          [
            'Częste wyłączanie',
            'It trips often',
            'Większy wyłącznik wyłącza rzadziej.',
            'A larger breaker trips less often.',
          ],
          [
            'Migotanie światła',
            'Flickering light',
            'Migotanie to raczej luźny styk.',
            'Flicker rather means a loose contact.',
          ],
        ),
      },
      {
        id: 'dont',
        title: ['Trzy naprawy, które psują', 'Three repairs that make it worse'],
        text: [
          'Większy wyłącznik, bo stary opada. Usunięta różnicówka, bo przeszkadza. Drut w bezpieczniku. Każda z nich usuwa objaw i ochronę naraz, a usterka zostaje.',
          'A larger breaker because the old one trips. An RCD removed because it is a nuisance. A wire in a fuse. Each removes the symptom and the protection together, and the fault stays.',
        ],
        show: { photo: 'fuseLinks' },
        ask: q(
          [
            'Różnicówka przeszkadza lokatorowi. Co mu powiesz?',
            'A tenant is annoyed by the RCD. What do you say?',
          ],
          [
            'Trzeba znaleźć upływ, który ją wyłącza',
            'The leak that trips it has to be found',
            'Tak. Aparat robi dokładnie to, po co jest.',
            'Yes. The device does exactly what it is for.',
          ],
          [
            'Zamontuję 300 mA',
            'I will fit a 300 mA one',
            'Taki aparat nie chroni człowieka.',
            'Such a device does not protect a person.',
          ],
          [
            'Ominę ją jednym obwodem',
            'I will bypass it for one circuit',
            'Ten obwód zostanie bez ochrony.',
            'That circuit would be left unprotected.',
          ],
        ),
      },
    ],
    tasks: ['twoWayFault', 'strayNeutral', 'falseEarth'],
    tools: ['meter', 'glossary'],
    read: ['faults'],
  },
];
