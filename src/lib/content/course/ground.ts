/*
 * The first stage of the course: what flows in a circuit, how the supply
 * reaches a flat and what a cable can take.
 */
import { both, type Module, q } from './types.ts';

export const GROUND: Module[] = [
  {
    id: 'current',
    stage: 'ground',
    title: ['Prąd w obiegu', 'Current in a loop'],
    lead: [
      'Bateria, dioda i trzy wzory. Po tym module policzysz prąd czajnika i zrozumiesz, czym jest zwarcie.',
      'A battery, a LED and three formulas. After this module you can work out the current of a kettle and know what a short is.',
    ],
    cover: 'leds3',
    steps: [
      {
        id: 'loop',
        title: ['Droga tam i z powrotem', 'There and back'],
        text: [
          'Prąd płynie tylko wtedy, gdy ma zamkniętą drogę: ze źródła, przez odbiornik i z powrotem do źródła. Przerwa w jednym miejscu zatrzymuje go wszędzie naraz.',
          'A current flows only along a closed way: from the source, through the load and back to the source. One break anywhere stops it everywhere at once.',
        ],
        show: { scene: 'led', on: ['S1'] },
        watch: [
          'Przerwa zatrzymuje prąd, ale nie usuwa napięcia. Przed przerwą nadal ono jest.',
          'A break stops the current but does not remove the voltage. It is still there before the break.',
        ],
        ask: q(
          [
            'Lampa nie świeci, bo pękł przewód powrotny. Co jest na jej zacisku od strony zasilania?',
            'A lamp is dark because the return wire broke. What is there on its supply terminal?',
          ],
          [
            'Nadal napięcie',
            'Still the voltage',
            'Tak. Prąd nie płynie, ale do przerwy dochodzi pełne napięcie.',
            'Yes. No current flows, but the full voltage reaches the break.',
          ],
          [
            'Nic, skoro nie świeci',
            'Nothing, as it is dark',
            'Ciemna lampa mówi tylko, że nie płynie prąd. O napięciu nie mówi nic.',
            'A dark lamp only says that no current flows. It says nothing about the voltage.',
          ],
          [
            'Połowa napięcia',
            'Half the voltage',
            'Napięcie dzieli się dopiero, gdy płynie prąd. Tu obwód jest przerwany.',
            'A voltage is shared only when a current flows. Here the loop is open.',
          ],
        ),
      },
      {
        id: 'volts-amps',
        title: [
          'Napięcie i prąd to dwie różne rzeczy',
          'Voltage and current are two different things',
        ],
        text: [
          '**Napięcie** to różnica między dwoma punktami, jak różnica poziomów wody. **Prąd** to ilość ładunku, która płynie jednym przewodem. Woltomierz przykłada się do dwóch punktów, amperomierz obejmuje jedną drogę.',
          '**Voltage** is a difference between two points, like a difference of water levels. **Current** is how much charge flows along one wire. A voltmeter touches two points, an ammeter stands in one way.',
        ],
        show: { photo: 'multimeter' },
        facts: [
          [both('9 V'), ['bateria do ćwiczeń', 'a battery to practise with']],
          [both('230 V'), ['gniazdo w domu', 'a socket at home']],
        ],
        ask: q(
          [
            'Gdzie przykładasz sondy, żeby zmierzyć napięcie?',
            'Where do the probes go to measure a voltage?',
          ],
          [
            'W dwóch różnych punktach',
            'On two different points',
            'Tak. Napięcie zawsze jest między czymś a czymś: L i N, L i PE.',
            'Yes. A voltage is always between two things: L and N, L and PE.',
          ],
          [
            'Obie w tym samym punkcie',
            'Both on the same point',
            'Między punktem a nim samym różnicy nie ma, więc zobaczysz zero.',
            'There is no difference between a point and itself, so you would read zero.',
          ],
          [
            'W przecięty przewód',
            'Into a cut wire',
            'Tak wpina się amperomierz, a nie woltomierz.',
            'That is how an ammeter is connected, not a voltmeter.',
          ],
        ),
      },
      {
        id: 'ohm',
        title: ['Prawo Ohma w praktyce', 'Ohm’s law at work'],
        text: [
          'Prąd to napięcie podzielone przez rezystancję: **I = U / R**. Rezystor przy diodzie jest po to, żeby zatrzymać nadmiar prądu. Bez niego dioda na baterii 9 V przepala się od razu.',
          'Current is voltage divided by resistance: **I = U / R**. The resistor beside a LED is there to hold back the current. Without it a LED on a 9 V battery burns out at once.',
        ],
        show: { photo: 'resistor330' },
        facts: [
          [
            ['330 Ω', '330 Ω'],
            ['rezystor przy diodzie', 'the resistor beside the LED'],
          ],
          [
            ['27 mA', '27 mA'],
            ['9 V / 330 Ω, sam rezystor', '9 V / 330 Ω, the resistor alone'],
          ],
        ],
        ask: q(
          [
            'Co zrobi prąd, gdy rezystancja spadnie dwa razy?',
            'What does the current do when the resistance halves?',
          ],
          [
            'Wzrośnie dwa razy',
            'It doubles',
            'Tak. Przy tym samym napięciu połowa rezystancji to dwa razy większy prąd.',
            'Yes. At the same voltage, half the resistance means twice the current.',
          ],
          [
            'Spadnie dwa razy',
            'It halves',
            'R stoi w mianowniku, więc mniejsze R daje większe I.',
            'R is below the line, so a smaller R gives a larger I.',
          ],
          [
            'Nie zmieni się',
            'It stays the same',
            'Nie zmienia się napięcie źródła. Prąd zależy od R.',
            'It is the voltage of the source that stays. The current depends on R.',
          ],
        ),
      },
      {
        id: 'power',
        title: ['Moc, czyli ile urządzenie bierze', 'Power: how much a device takes'],
        text: [
          'Moc to napięcie razy prąd: **P = U · I**. Z tabliczki na czajniku odczytasz moc, a prąd obliczysz sam: moc podziel przez 230 V.',
          'Power is voltage times current: **P = U · I**. The plate of a kettle gives its power, and you work out the current yourself: divide the power by 230 V.',
        ],
        show: { photo: 'heaterConvector' },
        facts: [
          [both('2200 W'), ['czajnik', 'a kettle']],
          [
            ['9,6 A', '9.6 A'],
            ['prąd tego czajnika', 'the current of that kettle'],
          ],
          [
            ['0,26 A', '0.26 A'],
            ['żarówka 60 W', 'a 60 W bulb'],
          ],
        ],
        ask: q(
          [
            'Grzejnik ma 1150 W. Jaki prąd pobiera?',
            'A heater takes 1150 W. What current is that?',
          ],
          ['5 A', '5 A', 'Tak. 1150 W / 230 V = 5 A.', 'Yes. 1150 W / 230 V = 5 A.'],
          [
            '11,5 A',
            '11.5 A',
            'To byłoby przy 100 V. Dziel przez 230 V.',
            'That would be at 100 V. Divide by 230 V.',
          ],
          [
            '0,2 A',
            '0.2 A',
            'Odwrócone dzielenie. Moc podziel przez napięcie, a nie odwrotnie.',
            'The division is upside down. Divide power by voltage.',
          ],
        ),
      },
      {
        id: 'energy',
        title: ['Za co płacisz', 'What you pay for'],
        text: [
          'Rachunek liczy energię, czyli moc razy czas. Kilowatogodzina to 1000 W przez godzinę: pół godziny czajnika 2000 W albo cztery doby lampy LED 10 W.',
          'The bill counts energy, power times time. A kilowatt-hour is 1000 W for one hour: half an hour of a 2000 W kettle, or a little over four days of a 10 W LED lamp.',
        ],
        show: { photo: 'meterModern' },
        facts: [
          [
            ['1,27 zł', '1.27 PLN'],
            [
              'cena 1 kWh w domu, pierwsze półrocze 2026 [^eurostat]',
              'price of 1 kWh at home, first half of 2026 [^eurostat]',
            ],
          ],
        ],
        ask: q(
          ['Co zużyje więcej energii?', 'What uses more energy?'],
          [
            'Lampa 10 W przez 300 godzin',
            'A 10 W lamp for 300 hours',
            'Tak. To 3 kWh. Mała moc przez długi czas też się liczy.',
            'Yes. That is 3 kWh. A small power over a long time counts too.',
          ],
          [
            'Czajnik 2000 W przez godzinę',
            'A 2000 W kettle for one hour',
            'To 2 kWh, mniej niż lampa.',
            'That is 2 kWh, less than the lamp.',
          ],
          [
            'Tyle samo',
            'The same',
            'Policz: 10 · 300 = 3000 Wh, a 2000 · 1 = 2000 Wh.',
            'Work it out: 10 · 300 = 3000 Wh and 2000 · 1 = 2000 Wh.',
          ],
        ),
      },
      {
        id: 'parallel',
        title: [
          'Dlaczego w domu wszystko jest równolegle',
          'Why everything at home is in parallel',
        ],
        text: [
          'Równolegle każdy odbiornik dostaje całe napięcie i działa niezależnie. W szeregu dzieliłyby się napięciem, a jeden zepsuty gasiłby resztę. Dlatego lampy i gniazda łączy się równolegle, a ich prądy się dodają.',
          'In parallel each load gets the whole voltage and works on its own. In series they would share it, and one broken lamp would put out the rest. So lamps and sockets are joined in parallel and their currents add up.',
        ],
        show: { scene: 'parallel', on: ['S1'] },
        ask: q(
          [
            'Do jednego obwodu wpinasz drugi grzejnik 5 A. Jaki prąd płynie przez wyłącznik?',
            'You plug a second 5 A heater into the same circuit. What current passes the breaker?',
          ],
          [
            '10 A',
            '10 A',
            'Tak. Prądy odbiorników połączonych równolegle się dodają.',
            'Yes. The currents of loads in parallel add up.',
          ],
          [
            '5 A',
            '5 A',
            'Tyle płynie przez jeden grzejnik. Wyłącznik niesie prąd obu.',
            'That is one heater. The breaker carries both.',
          ],
          [
            '2,5 A',
            '2.5 A',
            'Tak byłoby w szeregu, gdzie grzejniki dzielą się napięciem.',
            'That would be in series, where the heaters share the voltage.',
          ],
        ),
      },
      {
        id: 'short',
        title: ['Zwarcie', 'A short circuit'],
        text: [
          'Gdy L dotknie N bez odbiornika po drodze, rezystancja spada do ułamka oma. Prąd rośnie z kilku amperów do setek i w chwilę grzeje przewody. Elektromagnes w wyłączniku ma to przerwać w setnych częściach sekundy.',
          'When L touches N with no load between them, the resistance falls to a fraction of an ohm. The current grows from a few amperes to hundreds and heats the wires at once. The coil in the breaker has to stop it within hundredths of a second.',
        ],
        show: { photo: 'mcbCoil' },
        facts: [
          [
            ['230 A', '230 A'],
            ['przy 1 Ω w całej pętli', 'with 1 Ω in the whole loop'],
          ],
        ],
        ask: q(
          ['Dlaczego przy zwarciu prąd jest tak duży?', 'Why is the current of a short so large?'],
          [
            'Bo w obwodzie zostaje sama mała rezystancja przewodów',
            'Only the small resistance of the wires is left',
            'Tak. Dzielisz 230 V przez ułamek oma.',
            'Yes. You divide 230 V by a fraction of an ohm.',
          ],
          [
            'Bo rośnie napięcie w sieci',
            'The voltage of the supply rises',
            'Napięcie przy zwarciu raczej spada. Zmienia się rezystancja.',
            'During a short the voltage rather falls. It is the resistance that changes.',
          ],
          [
            'Bo wyłącznik dokłada prądu',
            'The breaker adds current',
            'Wyłącznik niczego nie dokłada, tylko przerywa obwód.',
            'A breaker adds nothing. It only opens the circuit.',
          ],
        ),
      },
    ],
    tasks: ['led', 'parallel'],
    tools: ['bench', 'calculators'],
    read: ['basics'],
  },
  {
    id: 'supply',
    stage: 'ground',
    title: ['Skąd prąd w mieszkaniu', 'How the supply reaches a flat'],
    lead: [
      'Od skrzynki na ścianie budynku, przez licznik, do rozdzielnicy. Zobaczysz, co jest operatora, a co Twoje.',
      'From the box on the wall, through the meter, to the consumer unit. You will see what belongs to the operator and what is yours.',
    ],
    cover: 'houseConnection',
    steps: [
      {
        id: 'ac',
        title: ['Prąd, który zmienia kierunek', 'A current that changes direction'],
        text: [
          'W gnieździe jest prąd przemienny: 50 pełnych okresów na sekundę, czyli sto zmian kierunku. Napięcie nie musi być równe 230 V. Przez 95 % tygodnia ma się mieścić w ±10 %. [^grid]',
          'A socket gives alternating current: 50 full cycles a second, so a hundred changes of direction. The voltage need not be exactly 230 V. For 95 % of a week it has to stay within ±10 %. [^grid]',
        ],
        show: { figure: 'waves' },
        facts: [
          [both('50 Hz'), ['częstotliwość', 'frequency']],
          [
            ['207 do 253 V', '207 to 253 V'],
            ['dopuszczalny zakres', 'the permitted range'],
          ],
        ],
        ask: q(
          [
            'Miernik w gnieździe pokazuje 241 V. Co to znaczy?',
            'A meter in a socket shows 241 V. What does it mean?',
          ],
          [
            'Mieści się w normie',
            'It is within the limits',
            'Tak. Dopuszczalne jest do 253 V.',
            'Yes. Up to 253 V is permitted.',
          ],
          [
            'To awaria',
            'It is a fault',
            'Za wysokie byłoby dopiero powyżej 253 V.',
            'Only above 253 V would it be too high.',
          ],
          [
            'Miernik jest zepsuty',
            'The meter is broken',
            'Taki odczyt jest zwyczajny.',
            'Such a reading is ordinary.',
          ],
        ),
      },
      {
        id: 'phases',
        title: ['Jedna faza albo trzy', 'One phase or three'],
        text: [
          'Do domu dochodzi jeden przewód fazowy albo trzy. Między fazą i N jest 230 V, między dwiema fazami 400 V. [^grid] Trzy fazy zasilają silniki i mocne płyty, a zwykłe obwody rozkłada się między nie po równo.',
          'One line conductor reaches a home, or three. There are 230 V between a line and N, and 400 V between two lines. [^grid] Three phases feed motors and strong hobs, and ordinary circuits are spread evenly over them.',
        ],
        show: { part: 'supply3' },
        facts: [
          [both('230 V'), ['L i N', 'L and N']],
          [both('400 V'), ['L1 i L2', 'L1 and L2']],
        ],
        ask: q(
          ['Ile woltów jest między L1 i L3?', 'How many volts are there between L1 and L3?'],
          [
            '400 V',
            '400 V',
            'Tak. Między dowolnymi dwiema fazami.',
            'Yes. Between any two phases.',
          ],
          [
            '460 V',
            '460 V',
            'Fazy są przesunięte, więc napięć nie dodaje się wprost.',
            'The phases are shifted, so the voltages do not simply add.',
          ],
          [
            '230 V',
            '230 V',
            'To napięcie między fazą i N.',
            'That is the voltage between a line and N.',
          ],
        ),
      },
      {
        id: 'connection',
        title: ['Złącze budynku', 'The connection box'],
        text: [
          'Tu kończy się sieć operatora. W skrzynce są bezpieczniki, które odłączają cały budynek. Przepisy każą umieścić ją w miejscu dostępnym dla obsługi i zabezpieczyć przed osobami postronnymi. [^building]',
          'This is where the operator’s network ends. The box holds the fuses that cut off the whole building. The regulations want it reachable for the staff and closed to everybody else. [^building]',
        ],
        show: { photo: 'houseConnection' },
        ask: q(
          ['Kto może otworzyć złącze budynku?', 'Who may open the connection box?'],
          [
            'Obsługa z uprawnieniami',
            'Qualified staff',
            'Tak. Bezpieczniki w środku są stale pod napięciem.',
            'Yes. The fuses inside are always live.',
          ],
          [
            'Każdy mieszkaniec',
            'Any resident',
            'Skrzynka ma być właśnie przed tym zabezpieczona.',
            'The box is closed exactly to prevent that.',
          ],
          [
            'Nikt, jest zalana na stałe',
            'Nobody, it is sealed for good',
            'Musi być dostępna dla obsługi, choćby po to, żeby odłączyć budynek.',
            'Staff must reach it, if only to cut off the building.',
          ],
        ),
      },
      {
        id: 'premeter',
        title: ['Zabezpieczenie przed licznikiem', 'The protection before the meter'],
        text: [
          'Ogranicza moc, którą możesz pobrać, i jest zaplombowane. Gdy ono opada, a wyłączniki w mieszkaniu stoją, zwykle na jednej fazie pracowało naraz za dużo urządzeń.',
          'It limits the power you can take and it is sealed. When it trips while the breakers in the flat stay on, too many devices usually worked on one phase.',
        ],
        show: { photo: 'meterCupboard' },
        facts: [
          [
            ['5,75 kW', '5.75 kW'],
            ['jedna faza, 25 A', 'one phase, 25 A'],
          ],
          [
            ['około 17 kW', 'about 17 kW'],
            ['trzy fazy, 25 A', 'three phases, 25 A'],
          ],
        ],
        ask: q(
          ['Potrzebujesz większej mocy. Co robisz?', 'You need more power. What do you do?'],
          [
            'Składam wniosek do operatora',
            'I apply to the operator',
            'Tak. Wymiana i zaplombowanie to jego zadanie.',
            'Yes. Changing and sealing it is the operator’s job.',
          ],
          [
            'Wymieniam wkładkę na większą',
            'I fit a larger fuse',
            'Plomby nie wolno zerwać, a przewód do mieszkania może tego nie znieść.',
            'The seal must not be broken and the cable to the flat may not take it.',
          ],
          [
            'Zwieram zaciski drutem',
            'I bridge the terminals',
            'Przewód zostaje wtedy bez ochrony. Tak zaczyna się pożar.',
            'The cable is then left without protection. That is how fires start.',
          ],
        ),
      },
      {
        id: 'meter',
        title: ['Licznik da się sprawdzić samemu', 'You can test the meter yourself'],
        text: [
          'Dioda opisana „1000 imp/kWh” mignie tysiąc razy na każdą kilowatogodzinę. Jedno mignięcie co 3,6 sekundy oznacza pobór 1000 W. Włącz sam czajnik i policz mignięcia przez minutę.',
          'A LED marked “1000 imp/kWh” blinks a thousand times for each kilowatt-hour. One blink every 3.6 seconds means 1000 W. Switch on the kettle alone and count the blinks for a minute.',
        ],
        show: { photo: 'meterFloor' },
        ask: q(
          [
            'Przy 1000 imp/kWh dioda miga co 1,8 s. Jaka moc płynie?',
            'At 1000 imp/kWh the LED blinks every 1.8 s. What power is that?',
          ],
          [
            '2000 W',
            '2000 W',
            'Tak. Dwa razy częściej niż przy 1000 W.',
            'Yes. Twice as often as at 1000 W.',
          ],
          [
            '500 W',
            '500 W',
            'Częstsze mignięcia to większa moc, nie mniejsza.',
            'More blinks mean more power, not less.',
          ],
          [
            '1800 W',
            '1800 W',
            'Czas to nie moc. 3600 / 1,8 = 2000.',
            'Time is not power. 3600 / 1.8 = 2000.',
          ],
        ),
      },
      {
        id: 'broken-n',
        title: ['Groźna przerwa w N', 'The dangerous break of N'],
        text: [
          'Gdy w sieci trójfazowej pęknie wspólny przewód N, napięcia przestają być równe. Na słabiej obciążonej fazie rośnie znacznie ponad 230 V i niszczy sprzęt. Objaw: jedne lampy przygasają, a inne świecą za jasno.',
          'When the common N of a three-phase supply breaks, the voltages stop being equal. On the phase with less load it climbs well above 230 V and destroys devices. The sign: some lamps go dim while others are too bright.',
        ],
        show: { photo: 'meterBurnt' },
        watch: [
          'Taki objaw to powód, żeby od razu wyłączyć rozłącznik główny i zadzwonić do operatora lub elektryka.',
          'With such a sign, open the main switch at once and call the operator or an electrician.',
        ],
        ask: q(
          [
            'Część lamp świeci za jasno, część przygasa. Co robisz najpierw?',
            'Some lamps are too bright and some dim. What comes first?',
          ],
          [
            'Wyłączam rozłącznik główny',
            'I open the main switch',
            'Tak. Każda minuta z takim napięciem niszczy urządzenia.',
            'Yes. Every minute at such a voltage destroys devices.',
          ],
          [
            'Wymieniam żarówki',
            'I change the bulbs',
            'Żarówki tylko pokazują, że napięcia się rozjechały.',
            'The bulbs only show that the voltages have drifted apart.',
          ],
          [
            'Włączam więcej urządzeń',
            'I switch on more devices',
            'Pogorszysz nierówność i zniszczysz kolejne.',
            'You would make the imbalance worse and lose more of them.',
          ],
        ),
      },
    ],
    tasks: ['lamp', 'contactor'],
    tools: ['calculators', 'symbols'],
    read: ['energy-meter', 'basics'],
  },
  {
    id: 'wires',
    stage: 'ground',
    title: ['Przewody', 'Cables and cores'],
    lead: [
      'Kolory, napisy na powłoce, przekrój i łączenie. Po tym module rozszyfrujesz „YDYżo 3x2,5”.',
      'Colours, the print on the sheath, size and joints. After this module you can read “YDYżo 3x2,5”.',
    ],
    cover: 'cableColours',
    steps: [
      {
        id: 'colours',
        title: ['Trzy kolory, trzy role', 'Three colours, three roles'],
        text: [
          'Brązowy, czarny i szary to przewody fazowe. Niebieski to N, a żółto-zielony to ochronny PE i nic innego. [^zpe] Barwy PE nie używa się do żadnego innego celu.',
          'Brown, black and grey are line conductors. Blue is N, and green-yellow is the protective PE and nothing else. [^zpe] The colours of PE serve no other purpose.',
        ],
        show: { photo: 'cableColours' },
        watch: [
          'W starych budynkach kolory bywają przypadkowe. O tym, czy wolno dotknąć, decyduje pomiar, a nie kolor.',
          'In old buildings the colours can be random. A measurement says whether you may touch, never a colour.',
        ],
        ask: q(
          [
            'W puszce starego domu jest niebieska żyła. Co to jest?',
            'There is a blue core in a box of an old house. What is it?',
          ],
          [
            'Trzeba sprawdzić miernikiem',
            'It has to be measured',
            'Tak. Bywa przedłużeniem fazy od łącznika.',
            'Yes. It can be the line coming back from a switch.',
          ],
          [
            'Na pewno N',
            'N for certain',
            'W nowej instalacji tak, w starej to tylko domysł.',
            'In a new installation, yes. In an old one that is only a guess.',
          ],
          [
            'Na pewno PE',
            'PE for certain',
            'PE jest żółto-zielony. Niebieski to zwykle N.',
            'PE is green-yellow. Blue is usually N.',
          ],
        ),
      },
      {
        id: 'marking',
        title: ['Co jest napisane na powłoce', 'What the sheath says'],
        text: [
          'YDYżo 3x2,5 czyta się po kawałku. **Y** to izolacja i powłoka z PVC, **D** żyła z jednego drutu, **żo** oznacza, że w środku jest żyła żółto-zielona. [^zpe] Na końcu: trzy żyły po 2,5 mm².',
          'YDYżo 3x2,5 is read piece by piece. **Y** is insulation and sheath of PVC, **D** a solid core, **żo** says there is a green-yellow core inside. [^zpe] At the end: three cores of 2.5 mm² each.',
        ],
        show: { figure: 'cable' },
        ask: q(
          [
            'Na przewodzie jest LY zamiast DY. Czym się różni?',
            'A wire says LY instead of DY. What is the difference?',
          ],
          [
            'Żyła jest linką z wielu drucików',
            'The core is stranded',
            'Tak. L to linka, D to drut.',
            'Yes. L stands for stranded, D for solid.',
          ],
          [
            'Jest dłuższy',
            'It is longer',
            'Długości się w symbolu nie podaje.',
            'The symbol does not give the length.',
          ],
          [
            'Nadaje się do ziemi',
            'It may go into the ground',
            'Do ziemi służą kable w osobnej powłoce, na przykład YKY.',
            'Cables with a sheath of their own go into the ground, for example YKY.',
          ],
        ),
      },
      {
        id: 'capacity',
        title: ['Ile prądu wytrzyma', 'How much current it takes'],
        text: [
          'Granicą jest ciepło: izolacja PVC wytrzymuje 70 °C. Ta sama żyła 2,5 mm² na ścianie zniesie 27 A, a w ścianie z wełną 18,5 A, bo ciepło nie ma gdzie uciec. [^elpar]',
          'Heat is the limit: PVC insulation takes 70 °C. The same 2.5 mm² core takes 27 A on a wall and 18.5 A inside an insulated wall, as the heat cannot get out. [^elpar]',
        ],
        show: { part: 'joint' },
        facts: [
          [both('27 A'), ['2,5 mm² na ścianie', '2.5 mm² on a wall']],
          [
            ['18,5 A', '18.5 A'],
            ['2,5 mm² w ociepleniu', '2.5 mm² in insulation'],
          ],
          [both('14 A'), ['1,5 mm² w ociepleniu', '1.5 mm² in insulation']],
        ],
        ask: q(
          [
            'Ten sam przewód przekładasz ze ściany do wełny mineralnej. Co się zmienia?',
            'You move the same cable from the wall into mineral wool. What changes?',
          ],
          [
            'Wytrzyma mniejszy prąd',
            'It takes less current',
            'Tak. Gorzej oddaje ciepło, więc szybciej osiąga 70 °C.',
            'Yes. It loses heat more slowly and reaches 70 °C sooner.',
          ],
          [
            'Wytrzyma większy prąd',
            'It takes more current',
            'Ocieplenie zatrzymuje ciepło, więc jest odwrotnie.',
            'Insulation keeps the heat in, so it is the other way round.',
          ],
          [
            'Nic, liczy się tylko przekrój',
            'Nothing, only the size counts',
            'Sposób ułożenia zmienia wynik prawie o jedną trzecią.',
            'The way it is laid changes the result by almost a third.',
          ],
        ),
      },
      {
        id: 'chain',
        title: ['Trzy prądy w jednym szeregu', 'Three currents in one row'],
        text: [
          'Prąd odbiorników ma być mniejszy od prądu wyłącznika, a ten mniejszy od wytrzymałości przewodu: **IB ≤ In ≤ Iz**. [^elpar] Wyłącznik stoi pośrodku, bo to on pilnuje przewodu.',
          'The current of the loads stays below that of the breaker, and that one below what the cable takes: **IB ≤ In ≤ Iz**. [^elpar] The breaker stands in the middle, as it guards the cable.',
        ],
        show: { scene: 'overload' },
        watch: [
          'Wyłącznik „ciągle opada”, więc wstawiasz większy? Wtedy grzeje się ściana, a nie wyłącznik.',
          'The breaker “keeps tripping”, so you fit a larger one? Then the wall heats up, not the breaker.',
        ],
        ask: q(
          [
            'Obwód ma 1,5 mm² w ociepleniu (14 A). Jaki wyłącznik jest dobry?',
            'A circuit has 1.5 mm² in insulation (14 A). Which breaker fits?',
          ],
          [
            'B10',
            'B10',
            'Tak. 10 A jest mniejsze od 14 A i zostaje zapas.',
            'Yes. 10 A is below 14 A, with room to spare.',
          ],
          [
            'B16',
            'B16',
            '16 A jest większe od 14 A. Przewód grzałby się bez wyłączenia.',
            '16 A is above 14 A. The cable would heat up with no trip.',
          ],
          [
            'B25',
            'B25',
            'Prawie dwa razy za dużo dla tego przewodu.',
            'Almost twice too much for this cable.',
          ],
        ),
      },
      {
        id: 'drop',
        title: ['Długi przewód zabiera napięcie', 'A long cable takes some of the voltage'],
        text: [
          'Na żyłach też zostaje trochę napięcia, tym więcej, im są dłuższe i cieńsze. N SEP-E-002 zaleca najwyżej 3 % od licznika do odbiornika. [^elpar] Przy garażu na końcu działki to spadek, a nie nagrzewanie, decyduje o przekroju.',
          'Some voltage stays on the cores too, more on long and thin ones. N SEP-E-002 recommends at most 3 % from the meter to the load. [^elpar] For a garage at the end of a plot the drop, not the heat, decides the size.',
        ],
        show: { figure: 'trench' },
        facts: [[both('3 %'), ['zalecany najwyższy spadek', 'the largest recommended drop']]],
        ask: q(
          ['Spadek wyszedł 5 %. Co pomaga?', 'The drop comes out at 5 %. What helps?'],
          [
            'Grubsze żyły',
            'Thicker cores',
            'Tak. Dwa razy większy przekrój to dwa razy mniejszy spadek.',
            'Yes. Twice the size means half the drop.',
          ],
          [
            'Większy wyłącznik',
            'A larger breaker',
            'Wyłącznik nie zmienia rezystancji przewodu.',
            'A breaker does not change the resistance of a cable.',
          ],
          [
            'Przewód w innym kolorze',
            'Another colour of cable',
            'Kolor mówi o roli żyły, nie o rezystancji.',
            'A colour tells the role of a core, not its resistance.',
          ],
        ),
      },
      {
        id: 'joints',
        title: ['Złączka zamiast skręcania', 'A connector, not a twist'],
        text: [
          'Żyły łączy się złączką w puszce, do której jest dostęp. Odizoluj na długość z obudowy, wciśnij do oporu, pociągnij każdą żyłę. Skręcone druty pod taśmą z czasem się luzują i grzeją.',
          'Cores are joined with a connector in a box that can be reached. Strip to the length printed on it, push in fully, pull each core. Twisted wires under tape work loose in time and heat up.',
        ],
        show: { photo: 'wago3' },
        watch: [
          'Puszki nie wolno zatynkować ani zakryć na stałe.',
          'A box must never be plastered over or covered for good.',
        ],
        ask: q(
          ['Po co pociągnąć każdą żyłę po wciśnięciu?', 'Why pull each core after pushing it in?'],
          [
            'Żeby sprawdzić, czy trzyma',
            'To check that it holds',
            'Tak. Słaby styk ma większą rezystancję i grzeje się pod obciążeniem.',
            'Yes. A poor contact has more resistance and heats up under load.',
          ],
          [
            'Żeby ją wyprostować',
            'To straighten it',
            'Prostowanie robi się przed włożeniem.',
            'Straightening comes before.',
          ],
          [
            'Żeby była dłuższa',
            'To make it longer',
            'Miedzi się nie rozciąga. Zapas zostawia się przy cięciu.',
            'Copper is not stretched. Leave some length when you cut.',
          ],
        ),
      },
      {
        id: 'routes',
        title: ['Gdzie w ścianie jest przewód', 'Where the cable runs in a wall'],
        text: [
          'Trasy idą prosto, równolegle do krawędzi ścian i stropu. [^building] Dlatego nie wierć pionowo nad i pod gniazdem, pionowo przy łączniku ani w poziomie na wysokości puszek.',
          'Routes run straight, parallel to the edges of walls and ceilings. [^building] So never drill straight above or below a socket, straight above a switch or level with the boxes.',
        ],
        show: { photo: 'boxGerman' },
        facts: [
          [
            both('5 mm'),
            ['najcieńsza warstwa tynku nad przewodem', 'the least plaster over a cable'],
          ],
        ],
        ask: q(
          [
            'Wieszasz półkę. Które miejsce jest najbardziej ryzykowne?',
            'You are putting up a shelf. Which place is the riskiest?',
          ],
          [
            'Prosto nad gniazdem',
            'Straight above a socket',
            'Tak. Przewód najczęściej schodzi do gniazda pionowo.',
            'Yes. The cable usually comes down to a socket vertically.',
          ],
          [
            'Na środku ściany bez osprzętu',
            'The middle of a bare wall',
            'Tu ryzyko jest mniejsze, ale wykrywacz i tak się przyda.',
            'The risk is lower here, though a detector still helps.',
          ],
          [
            'Wszędzie takie samo',
            'All the same',
            'Trasy mają reguły, więc ryzyko nie jest równe.',
            'Routes follow rules, so the risk is not equal.',
          ],
        ),
      },
    ],
    tasks: ['longRun', 'twoLamps', 'overload'],
    tools: ['calculators', 'cable-size-calculator'],
    read: ['conductors', 'underground-cables'],
  },
];
