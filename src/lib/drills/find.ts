/*
 * Cases for the tester: a circuit that looks right, a fault nobody can see and
 * a meter. Each fault is described once, with the reading that proves it, and
 * the cases pick their right and wrong answers from that list.
 * proof: What the meter shows when this is the fault.
 */
import type { Dial, HiddenFault } from '../meter.ts';
import type { Both, Drill } from './types.ts';

interface Fault {
  name: Both;
  proof: Both;
  site: Both;
}

const FAULTS = {
  neutral: {
    name: ['Przerwa w N', 'A break in N'],
    proof: [
      'Przy przerwie w N jest L-PE 230 V, a L-N mniej niż 230 V.',
      'With N broken L to PE is 230 V while L to N is less.',
    ],
    site: [
      'Najczęściej to żyła wysunięta z zacisku przy dokręcaniu gniazda. Szuka się jej w ostatnim miejscu, które działa.',
      'Usually a core slipped out of its terminal when the socket was fixed. Look in the last place that still works.',
    ],
  },
  earth: {
    name: ['Przerwa w PE', 'A break in PE'],
    proof: [
      'Przy przerwie w PE miernik ciągłości pokazuje OL, choć odbiornik działa.',
      'With PE broken the continuity test shows OL although the load works.',
    ],
    site: [
      'Tej usterki nie widać w działaniu, dlatego ciągłość PE mierzy się w każdym punkcie, także w oprawach.',
      'This fault never shows in use, so continuity of PE is measured at every point, fittings included.',
    ],
  },
  feed: {
    name: ['Przerwa w L przed łącznikiem', 'A break in L before the switch'],
    proof: [
      'Wtedy na wejściu łącznika nie ma 230 V względem N.',
      'Then the input of the switch has no 230 V to N.',
    ],
    site: [
      'Sprawdź złączkę w puszce nad łącznikiem. Żyła wciśnięta za płytko trzyma się miesiącami, aż puści.',
      'Check the connector in the box above the switch. A core pushed in too little holds for months and then lets go.',
    ],
  },
  switched: {
    name: ['Przerwa między łącznikiem a lampą', 'A break between the switch and the lamp'],
    proof: [
      'Wtedy 230 V jest na wyjściu łącznika, a na lampie go nie ma.',
      'Then the output of the switch has 230 V and the lamp has none.',
    ],
    site: [
      'Przewód do sufitu bywa przewiercony przy wieszaniu szafki. Miejsce wskaże trasa i punkt wiercenia.',
      'The cable to the ceiling is often drilled through when a cabinet is hung. Its route and the hole show the place.',
    ],
  },
  joint: {
    name: ['Złe, grzejące się połączenie', 'A bad joint that gets hot'],
    proof: [
      'Napięcie L-N spada wyraźnie pod obciążeniem, a ciągłość pokazuje omy zamiast ich setnych części.',
      'L to N drops clearly under load, and continuity shows ohms instead of hundredths of one.',
    ],
    site: [
      'Takie miejsce poznasz po zżółkłym plastiku. Kilka omów przy 8 A daje setki watów ciepła w jednym zacisku.',
      'You will know it by the yellowed plastic. A few ohms at 8 A make hundreds of watts in one terminal.',
    ],
  },
  leak: {
    name: ['Uszkodzona izolacja między L a PE', 'Damaged insulation between L and PE'],
    proof: [
      'Próba izolacji L-PE pokazuje wtedy mniej niż wymagany 1 MΩ.',
      'The insulation test from L to PE then shows less than the required 1 MΩ.',
    ],
    site: [
      'Winna bywa grzałka, wilgoć w puszce albo wkręt w przewodzie. Odłącz odbiornik i zmierz ponownie: wiesz, po której stronie szukać.',
      'A heating element, damp in a box or a screw in the cable. Disconnect the load and measure again: now you know which side to search.',
    ],
  },
  traveller: {
    name: [
      'Przerwa w jednym z przewodów między łącznikami',
      'A break in one conductor between the switches',
    ],
    proof: [
      'Lampa świeci wtedy tylko w jednym położeniu obu łączników, a jedna z żył korespondencyjnych daje OL.',
      'The lamp then lights in one position of both switches only, and one traveller gives OL.',
    ],
    site: [
      'Zmierz ciągłość między tymi samymi zaciskami obu łączników przy wyłączonym obwodzie.',
      'Measure continuity between the same terminals of both switches with the circuit off.',
    ],
  },
  bar: {
    name: [
      'Przerwa między różnicówką a szyną N',
      'A break between the residual-current device and the N bar',
    ],
    proof: [
      'Nie działa cała grupa, a między szyną N a wejściem N aparatu nie ma ciągłości.',
      'The whole group is dead, and there is no continuity from the N bar to the device.',
    ],
    site: [
      'Zaczynaj od tego, co wspólne dla wszystkich niedziałających obwodów.',
      'Start with what all the dead circuits have in common.',
    ],
  },
  loop: {
    name: ['Za duża impedancja pętli przez PE', 'Too high a loop impedance through PE'],
    proof: [
      'Pętla L-PE ma wtedy więcej niż 1,9 Ω dopuszczalne dla B16.',
      'The L to PE loop is then above the 1.9 Ω allowed for B16.',
    ],
    site: [
      'PE jest, ale na słabym styku. Przy zwarciu do obudowy popłynie za mały prąd i B16 nie zadziała od razu.',
      'PE is there, on a poor contact. In a fault to the case too little current flows and B16 does not act at once.',
    ],
  },
  slow: {
    name: ['Różnicówka wyłącza za późno', 'The residual-current device is too slow'],
    proof: [
      'Przy IΔn czas ma być do 300 ms, a przy próbie wychodzi więcej.',
      'At its rated residual current the time must be 300 ms at most, and the test shows more.',
    ],
    site: [
      'Taki aparat się wymienia. Przycisk TEST mógł działać, bo sprawdza tylko, czy mechanizm się rusza.',
      'Such a device is replaced. Its TEST button may well work, for it only proves that the mechanism moves.',
    ],
  },
  none: {
    name: ['Obwód jest sprawny', 'The circuit is sound'],
    proof: [
      'Sprawny obwód ma L-N i L-PE około 230 V, ciągłość PE poniżej 1 Ω i izolację powyżej 1 MΩ.',
      'A sound circuit has 230 V from L to N and L to PE, PE under 1 Ω and insulation over 1 MΩ.',
    ],
    site: [
      'Wynik dobry też się zapisuje: za pięć lat będzie z czym porównać.',
      'A good result is written down as well: in five years there will be something to compare with.',
    ],
  },
} satisfies Record<string, Fault>;
type FaultId = keyof typeof FAULTS;

type Row = [
  id: string,
  path: 'faults' | 'measure',
  level: 1 | 2 | 3,
  title: Both,
  scene: Both,
  lesson: string,
  on: string[],
  fault: HiddenFault,
  right: FaultId,
  wrong: [FaultId, FaultId, ...FaultId[]],
  hint: Both,
];

const V: Dial[] = ['volts', 'continuity'];
const ALL: Dial[] = ['volts', 'continuity', 'insulation', 'loop', 'rcd'];

const ROWS: Row[] = [
  [
    'dead-lamp',
    'faults',
    1,
    ['Lampa nie świeci', 'The lamp is dead'],
    [
      'Nowa żarówka, wyłącznik F1 załączony, łącznik S1 włączony, a w pokoju ciemno.',
      'A new bulb, breaker F1 on, switch S1 on, and the room stays dark.',
    ],
    'lamp',
    ['S1'],
    { cut: ['w4'] },
    'neutral',
    ['feed', 'switched'],
    [
      'Na lampie zmierz E1.L do E1.PE, a potem E1.L do E1.N.',
      'At the lamp measure E1.L to E1.PE, then E1.L to E1.N.',
    ],
  ],
  [
    'no-voltage-at-switch',
    'faults',
    1,
    ['Ciemno po remoncie', 'Dark after the decorating'],
    [
      'Po malowaniu ścian lampa przestała działać. Nikt nie przyznaje się do wiercenia.',
      'The lamp stopped working after the walls were painted. Nobody admits to drilling.',
    ],
    'lamp',
    ['S1'],
    { cut: ['w2'] },
    'feed',
    ['switched', 'neutral'],
    [
      'Idź za fazą: F1.2, S1.L, S1 ↓, E1.L, za każdym razem względem N.',
      'Follow the line: F1.2, S1.L, S1 ↓, E1.L, each time against N.',
    ],
  ],
  [
    'drilled-cable',
    'faults',
    1,
    ['Wiszące szafki i zgaszona lampa', 'New cabinets and a dead lamp'],
    [
      'Rano działało. Po południu powieszono szafki i lampa zgasła, wyłącznik nie opadł.',
      'It worked in the morning. Cabinets went up in the afternoon and the lamp died; the breaker stayed on.',
    ],
    'lamp',
    ['S1'],
    { cut: ['w3'] },
    'switched',
    ['feed', 'neutral'],
    [
      'Porównaj napięcie na wyjściu łącznika i na lampie.',
      'Compare the voltage at the output of the switch and at the lamp.',
    ],
  ],
  [
    'works-but-dangerous',
    'faults',
    2,
    ['Wszystko działa, a jednak', 'It all works, and yet'],
    [
      'Lampa w piwnicy ma metalową oprawę i świeci bez zarzutu. Przed odbiorem masz ją sprawdzić.',
      'The cellar lamp has a metal fitting and works perfectly. You check it before handover.',
    ],
    'lamp',
    ['S1'],
    { cut: ['w5'] },
    'earth',
    ['none', 'neutral'],
    [
      'Działanie lampy nic nie mówi o PE. Zmierz ciągłość X1.PE do E1.PE.',
      'A working lamp says nothing about PE. Measure continuity from X1.PE to E1.PE.',
    ],
  ],
  [
    'half-of-the-sockets',
    'faults',
    2,
    ['Działa tylko pierwsze gniazdo', 'Only the first socket works'],
    [
      'Trzy gniazda w szeregu na ścianie. W pierwszym czajnik grzeje, w drugim i trzecim nic.',
      'Three sockets along a wall. The kettle works in the first; the second and third are dead.',
    ],
    'socketRow',
    [],
    { cut: ['w6'] },
    'neutral',
    ['earth', 'joint'],
    ['Zmierz L-N i L-PE w drugim gnieździe.', 'Measure L to N and L to PE in the second socket.'],
  ],
  [
    'warm-socket',
    'faults',
    2,
    ['Ciepłe gniazdo', 'A warm socket'],
    [
      'Czajnik gotuje dwa razy dłużej niż dawniej, a ramka gniazda jest ciepła.',
      'The kettle takes twice as long as it used to, and the frame of the socket is warm.',
    ],
    'socket',
    [],
    { ohms: { w3: 8 } },
    'joint',
    ['none', 'neutral'],
    [
      'Zmierz L-N przy włączonym czajniku, a potem ciągłość żyły N.',
      'Measure L to N with the kettle on, then continuity of N.',
    ],
  ],
  [
    'stairs-half-working',
    'faults',
    2,
    ['Schody, które czasem działają', 'Stairs that sometimes work'],
    [
      'Lampa na schodach zapala się z dołu tylko wtedy, gdy górny łącznik stoi w jednym położeniu.',
      'The stair lamp lights from below only when the upper switch stands one way.',
    ],
    'twoWay',
    ['S1'],
    { cut: ['w4'] },
    'traveller',
    ['feed', 'neutral'],
    [
      'Zmierz ciągłość S1.1 do S2.1 i S1.2 do S2.2.',
      'Measure continuity from S1.1 to S2.1 and from S1.2 to S2.2.',
    ],
  ],
  [
    'both-circuits-dead',
    'faults',
    3,
    ['Dwa obwody naraz bez prądu', 'Two circuits dead at once'],
    [
      'Nie działa ani lampa, ani gniazdo. Żaden aparat nie opadł.',
      'Neither the lamp nor the socket works. No device has tripped.',
    ],
    'smallBoard',
    ['S1'],
    { cut: ['w7'] },
    'bar',
    ['feed', 'earth'],
    [
      'Co jest wspólne dla obu obwodów? Zmierz L-N na szynie N1.',
      'What do both circuits share? Measure from a line to the bar N1.',
    ],
  ],
  [
    'trips-when-damp',
    'measure',
    2,
    ['Grzejnik w łazience wyłącza różnicówkę', 'A bathroom heater trips the device'],
    [
      'Po kąpieli opada wyłącznik różnicowoprądowy. Zanim ktoś wymieni aparat, zmierz obwód.',
      'The residual-current device trips after a bath. Measure the circuit before anyone replaces the device.',
    ],
    'residual',
    [],
    { leak: { a: 'E1.L', b: 'E1.PE', ohms: 120000 } },
    'leak',
    ['slow', 'none'],
    [
      'Pokrętło na izolację, przewody na E1.L i E1.PE.',
      'Dial to insulation, leads on E1.L and E1.PE.',
    ],
  ],
  [
    'handover-of-a-socket',
    'measure',
    1,
    ['Odbiór gniazda', 'Handover of a socket'],
    [
      'Nowe gniazdo w pokoju. Zmierz je tak, jak do protokołu, i oceń.',
      'A new socket in a room. Measure it as for the report and judge it.',
    ],
    'residual',
    [],
    {},
    'none',
    ['earth', 'leak'],
    [
      'Przejdź wszystkie pięć położeń pokrętła na E1.L i E1.PE.',
      'Go through all five dial positions on E1.L and E1.PE.',
    ],
  ],
  [
    'weak-earth',
    'measure',
    3,
    ['Słaby styk w PE', 'A poor contact in PE'],
    [
      'Miernik ciągłości coś pokazuje, więc PE jest. Czy B16 wyłączy przy zwarciu do obudowy?',
      'The continuity test shows something, so PE is there. Will B16 act in a fault to the case?',
    ],
    'smallBoard',
    ['S1'],
    { ohms: { w15: 4 } },
    'loop',
    ['none', 'earth'],
    [
      'Zmierz pętlę XS1.L do XS1.PE i porównaj z 1,9 Ω.',
      'Measure the loop from XS1.L to XS1.PE and compare it with 1.9 Ω.',
    ],
  ],
  [
    'slow-device',
    'measure',
    3,
    ['Różnicówka z lat dziewięćdziesiątych', 'A device from the nineties'],
    [
      'Przycisk TEST działa. Właściciel uważa, że pomiar jest zbędny.',
      'The TEST button works. The owner thinks measuring is a waste of time.',
    ],
    'residual',
    [],
    { rcd: { ms: 480, ma: 27 } },
    'slow',
    ['leak', 'none'],
    ['Pokrętło na RCD, przewody na E1.L i E1.PE.', 'Dial to RCD, leads on E1.L and E1.PE.'],
  ],
];

export const FIND_DRILLS: Drill[] = ROWS.map(
  ([id, path, level, title, scene, lesson, on, fault, right, wrong, hint]) => {
    const answer = (key: FaultId, ok: boolean) => ({
      text: FAULTS[key].name as Both,
      say: [
        `${ok ? 'Tak.' : 'Nie tym razem.'} ${FAULTS[key].proof[0]}`,
        `${ok ? 'Yes.' : 'Not this time.'} ${FAULTS[key].proof[1]}`,
      ] as Both,
    });
    return {
      id,
      path,
      kind: path === 'faults' ? 'find' : 'measure',
      level,
      minutes: 3 + level,
      title,
      goal:
        path === 'faults'
          ? ['Znajdź usterkę miernikiem i ją nazwij.', 'Find the fault with the meter and name it.']
          : [
              'Zmierz obwód, porównaj z wymaganiem i wydaj ocenę.',
              'Measure the circuit, compare it with the requirement and judge it.',
            ],
      scene,
      hints: [
        [
          'Postaw przewody miernika na dwóch zaciskach i odczytaj wynik. Potem przesuń jeden z nich.',
          'Put the leads on two terminals and read the result. Then move one of them.',
        ],
        hint,
        [
          `Szukaj tego objawu: ${FAULTS[right].proof[0]}`,
          `Look for this sign: ${FAULTS[right].proof[1]}`,
        ],
      ],
      why: FAULTS[right].proof as Both,
      site: FAULTS[right].site as Both,
      links: path === 'faults' ? ['faults', 'meter'] : ['measurements#what', 'meter'],
      bench: { lesson, on, dials: path === 'faults' ? V : ALL, fault },
      choices: [
        {
          ask:
            path === 'faults'
              ? ['Gdzie jest usterka?', 'Where is the fault?']
              : ['Jaka jest Twoja ocena?', 'What is your verdict?'],
          options: [answer(right, true), ...wrong.map((key) => answer(key, false))],
        },
      ],
    };
  },
);
