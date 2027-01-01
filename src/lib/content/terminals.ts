/*
 * What every terminal is called and which wire belongs in it, for the 3D
 * models, the pages of the parts and the bench. The first text is the name,
 * the second says what to connect. Marks printed on the devices come from the
 * catalogue; here they get words.
 * terminalTexts: The words of one language only, for the bench.
 */
import type { PartType } from '../sim/index.ts';
import type { Lang } from '../site.ts';

export type TerminalWords = readonly [name: string, connects: string];
type Both = Record<Lang, TerminalWords>;

const both = (pl: TerminalWords, en: TerminalWords): Both => ({ pl, en });

const PHASE_IN = (n: string) =>
  both(
    [`Wejście fazy L${n}`, `Przewód fazowy L${n} od strony zasilania`],
    [`Line L${n} in`, `Line conductor L${n} from the supply side`],
  );
const PHASE_OUT = (n: string) =>
  both(
    [`Wyjście fazy L${n}`, `Przewód L${n} do obwodu za aparatem`],
    [`Line L${n} out`, `Conductor L${n} to the circuit after the device`],
  );
const LINE_IN = both(
  ['Wejście fazy', 'Przewód fazowy L od strony zasilania'],
  ['Line in', 'Line conductor L from the supply side'],
);
const LINE_OUT = both(
  ['Wyjście fazy', 'Przewód fazowy do chronionego obwodu'],
  ['Line out', 'Line conductor to the protected circuit'],
);
const N_IN = both(
  ['Wejście neutralnego', 'Niebieski N od strony zasilania'],
  ['Neutral in', 'Blue N from the supply side'],
);
const N_OUT = both(
  ['Wyjście neutralnego', 'Niebieski N do szyny N tego obwodu'],
  ['Neutral out', 'Blue N to the neutral bar of this group'],
);
const EARTH = both(
  ['Uziemienie', 'Żółto-zielony przewód ochronny PE'],
  ['Earth', 'Green and yellow protective conductor PE'],
);
const NEUTRAL = both(
  ['Neutralny', 'Niebieski przewód N, bez łącznika po drodze'],
  ['Neutral', 'Blue conductor N, with no switch on the way'],
);
const LINE = both(
  ['Faza', 'Brązowy, czarny lub szary przewód L z zabezpieczenia'],
  ['Line', 'Brown, black or grey conductor L from the breaker'],
);
const TO_LAMP = both(
  ['Wyjście na lampę', 'Przewód fazowy, który idzie do lampy'],
  ['To the lamp', 'The line conductor that goes on to the lamp'],
);
const SWITCHED = both(
  ['Faza z łącznika', 'Przewód od łącznika, pod napięciem tylko po załączeniu'],
  ['Switched line', 'The wire from the switch, live only when it is on'],
);
const COIL = (n: 1 | 2) =>
  n === 1
    ? both(
        ['Cewka, faza', 'Przewód z przycisku lub łącznika, który steruje aparatem'],
        ['Coil, line', 'The wire from the button or switch that controls the device'],
      )
    : both(
        ['Cewka, neutralny', 'Niebieski N zamyka obwód cewki'],
        ['Coil, neutral', 'Blue N closes the circuit of the coil'],
      );
const BAR = (kind: 'N' | 'PE') => (n: number) =>
  kind === 'N'
    ? both(
        [`Zacisk ${n} szyny N`, 'Jeden niebieski przewód N pod jedną śrubę'],
        [`Neutral bar, way ${n}`, 'One blue N conductor under one screw'],
      )
    : both(
        [`Zacisk ${n} szyny PE`, 'Jeden żółto-zielony przewód pod jedną śrubę'],
        [`Earth bar, way ${n}`, 'One green and yellow conductor under one screw'],
      );
const CLAMP = (n: number) =>
  both(
    [
      `Otwór ${n}`,
      'Każdy przewód tego samego połączenia, odizolowany na długość podaną na złączce',
    ],
    [`Way ${n}`, 'Any wire of the same joint, stripped to the length printed on it'],
  );
const BOARD_LEG = (n: 1 | 2) =>
  both(
    [`Wyprowadzenie ${n}`, 'Kierunek nie ma znaczenia'],
    [`Lead ${n}`, 'Either way round works'],
  );
const PLUS = both(
  ['Plus', 'Przewód od dodatniego bieguna baterii'],
  ['Positive', 'The wire from the positive pole of the battery'],
);
const MINUS = both(
  ['Minus', 'Przewód do ujemnego bieguna baterii'],
  ['Negative', 'The wire to the negative pole of the battery'],
);
const ways = (count: number, make: (n: number) => Both) =>
  Object.fromEntries(Array.from({ length: count }, (_, i) => [String(i + 1), make(i + 1)]));

const THREE_POLE = {
  i1: PHASE_IN('1'),
  i2: PHASE_IN('2'),
  i3: PHASE_IN('3'),
  o1: PHASE_OUT('1'),
  o2: PHASE_OUT('2'),
  o3: PHASE_OUT('3'),
};
const TWO_POLE = { li: LINE_IN, ni: N_IN, lo: LINE_OUT, no: N_OUT };

export const TERMINALS: Record<PartType, Record<string, Both>> = {
  supply1: {
    L: both(
      ['Faza', 'Brązowy, czarny lub szary, idzie do rozłącznika lub wyłącznika'],
      ['Line', 'Brown, black or grey, goes to the main switch or a breaker'],
    ),
    N: NEUTRAL,
    PE: EARTH,
  },
  supply3: {
    ...Object.fromEntries(
      ['1', '2', '3'].map((n) => [
        `L${n}`,
        both(
          [`Faza L${n}`, `400 V do każdej z pozostałych faz, 230 V do N`],
          [`Line L${n}`, `400 V to each of the other lines, 230 V to N`],
        ),
      ]),
    ),
    N: NEUTRAL,
    PE: EARTH,
  },
  isolator: TWO_POLE,
  mcb: { i1: LINE_IN, o1: LINE_OUT },
  mcb3: THREE_POLE,
  motorSwitch: THREE_POLE,
  fuse: { i1: LINE_IN, o1: LINE_OUT },
  rcd2: TWO_POLE,
  rcd4: { ...THREE_POLE, ni: N_IN, no: N_OUT },
  meter: {
    li: both(
      ['Wejście fazy', 'Przewód fazowy za zabezpieczeniem przedlicznikowym'],
      ['Line in', 'The line conductor after the pre-meter protection'],
    ),
    ni: both(
      ['Wejście neutralnego', 'Niebieski N od strony zasilania'],
      ['Neutral in', 'Blue N from the supply side'],
    ),
    lo: both(
      ['Wyjście fazy', 'Przewód fazowy do rozłącznika głównego w rozdzielnicy'],
      ['Line out', 'The line conductor to the main switch of the consumer unit'],
    ),
    no: both(
      ['Wyjście neutralnego', 'Niebieski N do rozdzielnicy'],
      ['Neutral out', 'Blue N to the consumer unit'],
    ),
  },
  spd: {
    L: both(
      ['Faza', 'Krótki przewód od wyjścia rozłącznika głównego'],
      ['Line', 'A short wire from the outgoing side of the main switch'],
    ),
    N: both(
      ['Neutralny', 'Krótki niebieski przewód od wyjścia rozłącznika głównego'],
      ['Neutral', 'A short blue wire from the outgoing side of the main switch'],
    ),
    PE: both(
      ['Uziemienie', 'Najkrótszą prostą drogą do szyny PE połączonej z główną szyną uziemiającą'],
      ['Earth', 'The shortest straight way to the PE bar joined to the main earthing bar'],
    ),
  },
  phaseLamps: {
    ...Object.fromEntries(
      ['1', '2', '3'].map((n) => [
        `L${n}`,
        both(
          [`Faza L${n}`, `Przewód L${n} przez własne zabezpieczenie do 6 A`],
          [`Line L${n}`, `Conductor L${n} through its own protection of up to 6 A`],
        ),
      ]),
    ),
    N: NEUTRAL,
  },
  busN: ways(6, BAR('N')),
  busPE: ways(6, BAR('PE')),
  rail: {},
  joint: ways(8, CLAMP),
  switch1: { L: LINE, '1': TO_LAMP },
  switch2: {
    L: LINE,
    '1': both(
      ['Pierwsza grupa', 'Przewód do pierwszej grupy żarówek'],
      ['First group', 'The wire to the first group of lamps'],
    ),
    '2': both(
      ['Druga grupa', 'Przewód do drugiej grupy żarówek'],
      ['Second group', 'The wire to the second group of lamps'],
    ),
  },
  switchTwoWay: {
    P: both(
      ['Zacisk wspólny', 'Faza z zabezpieczenia albo przewód do lampy'],
      ['Common', 'The line from the breaker, or the wire to the lamp'],
    ),
    '1': both(
      ['Korespondencja 1', 'Przewód do zacisku drugiego łącznika'],
      ['Strapper 1', 'The wire to the other switch'],
    ),
    '2': both(
      ['Korespondencja 2', 'Drugi przewód do drugiego łącznika'],
      ['Strapper 2', 'The second wire to the other switch'],
    ),
  },
  switchInter: {
    '1': both(
      ['Para pierwsza, wejście', 'Korespondencja od pierwszego łącznika schodowego'],
      ['First pair, in', 'A strapper from the first two-way switch'],
    ),
    '2': both(
      ['Para pierwsza, wejście', 'Druga korespondencja od pierwszego łącznika'],
      ['First pair, in', 'The other strapper from the first switch'],
    ),
    '3': both(
      ['Para druga, wyjście', 'Korespondencja do następnego łącznika'],
      ['Second pair, out', 'A strapper to the next switch'],
    ),
    '4': both(
      ['Para druga, wyjście', 'Druga korespondencja do następnego łącznika'],
      ['Second pair, out', 'The other strapper to the next switch'],
    ),
  },
  push: {
    '1': both(
      ['Wejście', 'Przewód, który przycisk ma zwierać na chwilę'],
      ['In', 'The wire that the button joins for a moment'],
    ),
    '2': both(
      ['Wyjście', 'Przewód do dzwonka, cewki lub automatu'],
      ['Out', 'The wire to the bell, a coil or a timer'],
    ),
  },
  dimmer: { L: LINE, '1': TO_LAMP },
  motion: {
    L: LINE,
    N: both(
      ['Neutralny', 'Niebieski N, bo elektronika czujnika też go potrzebuje'],
      ['Neutral', 'Blue N, because the electronics need it too'],
    ),
    O: TO_LAMP,
  },
  socket: { L: LINE, PE: EARTH, N: NEUTRAL },
  lamp: { L: SWITCHED, PE: EARTH, N: NEUTRAL },
  chandelier: {
    L1: both(
      ['Faza grupy 1', 'Przewód z zacisku 1 łącznika świecznikowego'],
      ['Line, group 1', 'The wire from terminal 1 of the double switch'],
    ),
    L2: both(
      ['Faza grupy 2', 'Przewód z zacisku 2 łącznika świecznikowego'],
      ['Line, group 2', 'The wire from terminal 2 of the double switch'],
    ),
    PE: EARTH,
    N: NEUTRAL,
  },
  heater: { L: LINE, PE: EARTH, N: NEUTRAL },
  motor: {
    ...Object.fromEntries(
      (
        [
          ['U', '1'],
          ['V', '2'],
          ['W', '3'],
        ] as const
      ).map(([mark, n]) => [
        mark,
        both(
          [`Uzwojenie ${mark}`, `Faza L${n} ze stycznika. Zamiana dwóch faz odwraca obroty`],
          [`Winding ${mark}`, `Line L${n} from the contactor. Swapping two reverses it`],
        ),
      ]),
    ),
    PE: EARTH,
  },
  motor6: {
    ...Object.fromEntries(
      (
        [
          ['U', '1', 'W2'],
          ['V', '2', 'U2'],
          ['W', '3', 'V2'],
        ] as const
      ).flatMap(([mark, n, partner]) => [
        [
          `${mark}1`,
          both(
            [
              `Początek uzwojenia ${mark}`,
              `Tu wchodzi faza L${n}. W trójkącie łączy się z ${partner}`,
            ],
            [
              `Start of winding ${mark}`,
              `Line L${n} enters here. In delta it is joined to ${partner}`,
            ],
          ),
        ],
        [
          `${mark}2`,
          both(
            [`Koniec uzwojenia ${mark}`, 'W gwieździe trzy końce W2, U2 i V2 są zwarte razem'],
            [`End of winding ${mark}`, 'In star the three ends W2, U2 and V2 are joined together'],
          ),
        ],
      ]),
    ),
    PE: EARTH,
  },
  relay: {
    A1: COIL(1),
    A2: COIL(2),
    '11': both(
      ['Styk wspólny', 'Przewód, który przekaźnik ma przełączać'],
      ['Common contact', 'The wire that the relay has to switch'],
    ),
    '12': both(
      ['Styk rozwierny', 'Połączony z 11, gdy cewka nie ma napięcia'],
      ['Normally closed', 'Joined to 11 while the coil has no voltage'],
    ),
    '14': both(
      ['Styk zwierny', 'Połączony z 11, gdy cewka ma napięcie'],
      ['Normally open', 'Joined to 11 while the coil has voltage'],
    ),
  },
  stepRelay: {
    A1: both(
      ['Cewka, impuls', 'Przewód od przycisków, wszystkie połączone równolegle'],
      ['Coil, pulse', 'The wire from the buttons, all of them in parallel'],
    ),
    A2: COIL(2),
    '1': both(
      ['Styk, zasilanie', 'Przewód fazowy z wyłącznika nadprądowego'],
      ['Contact, supply', 'The line conductor from the circuit breaker'],
    ),
    '2': TO_LAMP,
  },
  stairTimer: {
    L: LINE,
    N: NEUTRAL,
    S: both(
      ['Przyciski', 'Przewód od przycisków na klatce, wszystkie równolegle'],
      ['Push buttons', 'The wire from the buttons, all in parallel'],
    ),
    O: TO_LAMP,
  },
  contactor: {
    A1: COIL(1),
    A2: COIL(2),
    '1': PHASE_IN('1'),
    '3': PHASE_IN('2'),
    '5': PHASE_IN('3'),
    '2': PHASE_OUT('1'),
    '4': PHASE_OUT('2'),
    '6': PHASE_OUT('3'),
    '13': both(
      ['Styk pomocniczy', 'Przewód z przycisku START'],
      ['Auxiliary contact', 'The wire from the START button'],
    ),
    '14': both(
      ['Styk pomocniczy', 'Przewód do cewki A1, podtrzymuje załączenie'],
      ['Auxiliary contact', 'The wire to coil A1, it keeps the contactor in'],
    ),
    '21': both(
      ['Styk rozwierny', 'Przewód z przycisku drugiego kierunku'],
      ['Break contact', 'The wire from the button of the other direction'],
    ),
    '22': both(
      ['Styk rozwierny', 'Przewód do cewki drugiego stycznika, blokuje go'],
      ['Break contact', 'The wire to the coil of the other contactor, it locks it out'],
    ),
  },
  bellTransformer: {
    L: LINE,
    N: NEUTRAL,
    s1: both(
      ['Wyjście 8 V', 'Przewód do dzwonka przez przycisk'],
      ['8 V output', 'The wire to the bell through the push button'],
    ),
    s2: both(
      ['Wyjście 8 V', 'Drugi przewód, prosto do dzwonka'],
      ['8 V output', 'The other wire, straight to the bell'],
    ),
  },
  bell: {
    '1': both(
      ['Zacisk 1', 'Przewód z transformatora przez przycisk'],
      ['Terminal 1', 'The wire from the transformer through the button'],
    ),
    '2': both(
      ['Zacisk 2', 'Drugi przewód prosto z transformatora'],
      ['Terminal 2', 'The other wire straight from the transformer'],
    ),
  },
  battery: {
    '+': both(
      ['Biegun dodatni', 'Stąd prąd wychodzi do układu'],
      ['Positive pole', 'The current leaves for the circuit here'],
    ),
    '-': both(
      ['Biegun ujemny', 'Tu prąd wraca z układu'],
      ['Negative pole', 'The current comes back from the circuit here'],
    ),
  },
  resistor: { '1': BOARD_LEG(1), '2': BOARD_LEG(2) },
  led: {
    '+': both(
      ['Anoda, dłuższa nóżka', 'Od strony plusa, zawsze przez rezystor'],
      ['Anode, the longer leg', 'Towards the positive side, always through a resistor'],
    ),
    '-': both(
      ['Katoda, krótsza nóżka', 'Od strony minusa'],
      ['Cathode, the shorter leg', 'Towards the negative side'],
    ),
  },
  button: { '1': BOARD_LEG(1), '2': BOARD_LEG(2) },
  buzzer: { '+': PLUS, '-': MINUS },
};

export const terminalWords = (lang: Lang, type: PartType, id: string): TerminalWords =>
  TERMINALS[type][id]![lang];

export const terminalTexts = (lang: Lang) =>
  Object.fromEntries(
    Object.entries(TERMINALS).map(([type, ends]) => [
      type,
      Object.fromEntries(Object.entries(ends).map(([id, words]) => [id, words[lang]])),
    ]),
  ) as Record<PartType, Record<string, TerminalWords>>;
