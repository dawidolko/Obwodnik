/*
 * The eight chapters in English. The Polish file has the same chapters with
 * the same sequence of blocks; a unit test compares the two. The rules named
 * here are the Polish ones, which the text says where it matters.
 */
import type { ArticleId } from '../site.ts';
import type { Article } from './types.ts';

export const ARTICLES_EN: Record<ArticleId, Article> = {
  basics: {
    lead: 'Four quantities are enough to understand every circuit at home: voltage, current, resistance and power. The rest follows from them.',
    blocks: [
      { h: 'A circuit has to close', id: 'circuit' },
      {
        p: 'Current flows only when it has a complete way: from the source, through a load and back. Break it anywhere and it stops everywhere. That is all a light switch does.',
      },
      { lesson: 'led' },
      { h: 'Voltage, current, resistance', id: 'ohm' },
      {
        list: [
          '**Voltage U**, in volts (V): the difference between two points that pushes current. Voltage alone does nothing while the circuit is open.',
          '**Current I**, in amperes (A): how much charge flows in a second. It is current that heats cables and trips breakers.',
          '**Resistance R**, in ohms (Ω): how much a load or a cable resists.',
        ],
      },
      {
        formula: 'I = U / R',
        where: 'A 60 W lamp has about 882 Ω, so at 230 V the current is 230 / 882 = 0.26 A.',
      },
      {
        p: 'The formula shows what a **short circuit** is: when only the wire is left instead of a lamp, R falls to a fraction of an ohm and the current grows to hundreds of amperes.',
      },
      { h: 'Power and energy', id: 'power' },
      {
        formula: 'P = U · I · cos φ',
        where: 'For a kettle and a heater cos φ = 1. A 2200 W kettle draws 2200 / 230 = 9.6 A.',
      },
      {
        p: 'Power says how quickly a device uses energy, and energy is power multiplied by time. One kilowatt-hour is 1000 W for an hour. Work out the cost in the [calculator](calculators#cost).',
      },
      { h: 'Alternating current, 50 Hz', id: 'ac' },
      {
        p: 'In a socket the direction of the current changes a hundred times a second, because there are 50 full cycles. The nominal voltage is 230 V. The network may differ from it: for 95% of the week it should stay within ±10%, and the frequency for 99.5% of the week within ±1%. [^grid]',
      },
      {
        figure: 'waves',
        caption: 'Three phases are three identical waves shifted by a third of a cycle.',
      },
      { h: 'One phase and three phases', id: 'phases' },
      {
        p: 'One line conductor or three reach a house. There are 230 V between a line and neutral, and 400 V between two lines. [^grid] Where does that number come from? 230 · √3 gives 398, rounded to 400.',
      },
      {
        p: 'Three phases let you spread the load and run motors and powerful cookers. When all three carry the same load, the current in the neutral almost cancels out.',
      },
      { lesson: 'contactor' },
      { h: 'Series and parallel', id: 'parallel' },
      {
        p: 'In series, loads share the voltage and one current flows through all of them. In parallel each gets the full voltage and the currents add up. Lamps and sockets at home are in parallel.',
      },
      { lesson: 'parallel' },
      {
        note: 'safety',
        text: 'A 9 V battery on a table forgives mistakes, the 230 V mains does not. Practise everything about the mains here, on the screen.',
      },
    ],
  },
  conductors: {
    lead: 'The colour says what a conductor is for, the size how much current it can carry. Both have to be right along the whole route.',
    blocks: [
      { h: 'Conductor colours', id: 'colours' },
      { figure: 'cable', caption: 'A three-core cable: line, neutral and protective conductor.' },
      {
        table: {
          caption: 'Conductor colours in Poland, alternating current [^zpe]',
          head: ['Conductor', 'Mark', 'Colour'],
          rows: [
            ['Line, one phase', 'L', 'brown, black or grey'],
            ['Lines, three phases', 'L1, L2, L3', 'brown, black, grey'],
            ['Neutral', 'N', 'blue'],
            ['Protective earth', 'PE', 'green and yellow'],
            ['Combined protective and neutral', 'PEN', 'green and yellow with a blue end'],
          ],
        },
      },
      {
        note: 'safety',
        text: 'In older buildings the colours may be different or accidental. A colour is a hint; whether a conductor is safe is decided by checking that there is no voltage.',
      },
      { h: 'What YDYżo 3x2.5 means', id: 'marking' },
      {
        list: [
          '**Y** at the start and in the middle: core insulation and sheath made of PVC. [^zpe]',
          '**D**: a core made of one solid wire. **L** means a stranded core of many thin wires. [^zpe]',
          '**żo**: there is a green and yellow core inside. [^zpe]',
          '**3x2.5**: three cores of 2.5 mm² each.',
        ],
      },
      { h: 'How much current a cable can carry', id: 'capacity' },
      {
        p: 'A cable warms up and the heat has to go somewhere. That is why the same copper carries less inside an insulated wall than on its surface.',
      },
      {
        table: {
          caption:
            'Continuous current in amperes: copper, PVC, two loaded cores, 30 °C around [^elpar]',
          head: ['Size', 'In an insulated wall', 'In a conduit on a wall', 'Cable on a wall'],
          rows: [
            ['1.5 mm²', '14', '16.5', '19.5'],
            ['2.5 mm²', '18.5', '23', '27'],
            ['4 mm²', '25', '30', '36'],
            ['6 mm²', '32', '38', '46'],
            ['10 mm²', '43', '52', '63'],
          ],
        },
      },
      {
        p: 'At 40 °C these values are multiplied by 0.87, at 50 °C by 0.71. [^elpar] Cables laid side by side warm each other and carry even less.',
      },
      {
        formula: 'IB ≤ In ≤ Iz',
        where:
          'Load current IB, breaker rating In, cable capacity Iz: always in this order. [^elpar]',
      },
      { lesson: 'overload' },
      { h: 'The smallest size, and copper', id: 'smallest' },
      {
        p: 'In a fixed installation a copper conductor is at least 1.5 mm². [^elpar] In Poland cores up to and including 10 mm² have to be copper. [^building]',
      },
      { h: 'Voltage drop', id: 'drop' },
      {
        p: 'A long cable keeps part of the voltage for itself. The Polish SEP standard N SEP-E-002 recommends at most 3% from the meter to the load and 4% in total from the service connection. [^elpar] Work out your case in the [calculator](calculators#drop).',
      },
      { h: 'Where cables run', id: 'routes' },
      {
        p: 'Routes follow straight lines parallel to the edges of walls and ceilings. [^building] That tells you where not to drill: above and below every switch and socket, and at the height of the boxes. A cable laid in plaster needs at least 5 mm of plaster over it. [^building]',
      },
      { h: 'Joining conductors', id: 'joining' },
      {
        p: 'Cores are joined in boxes, fittings and the consumer unit, with connectors made for their size. Twisting wires and wrapping them in tape is not a joint: it heats up and works loose. A box has to stay accessible.',
      },
      { lesson: 'twoLamps' },
    ],
  },
  protection: {
    lead: 'Three kinds of protection watch three different things: the cable, the person and the equipment. None of them replaces the others.',
    blocks: [
      { figure: 'protection', caption: 'Each device looks at something else.' },
      { h: 'Circuit breaker', id: 'mcb' },
      {
        p: 'It has two mechanisms inside. An electromagnet reacts to a short circuit in a fraction of a second. A bimetal strip bends slowly with heat and reacts to an overload.',
      },
      {
        figure: 'curves',
        caption:
          'The current at which the electromagnet acts, as a multiple of the rated current. [^eti]',
      },
      {
        list: [
          '**B**, 3 to 5 times In: lighting and sockets at home.',
          '**C**, 5 to 10 times In: loads with a higher starting current, such as motors.',
          '**D**, 10 to 20 times In: heavy starting, such as transformers.',
        ],
      },
      {
        p: 'A breaker is in no hurry with a small overload. It may carry 1.13 In for an hour and longer, and at 1.45 In it has to trip within an hour. [^eti] That is why cables are chosen with a margin rather than to the limit.',
      },
      { lesson: 'lamp' },
      { h: 'Fuse', id: 'fuse' },
      {
        p: 'Older and simpler: a thin wire melts when the current is too high. Afterwards the fuse link is replaced with an identical one. Repairing it with a piece of wire removes the only protection of the circuit.',
      },
      { h: 'Residual-current device', id: 'rcd' },
      {
        p: 'It compares the current going out with the current coming back. If the difference reaches a threshold, some current is flowing another way, for example through a person or a damp heater, and the device switches off.',
      },
      {
        list: [
          'People are protected by a residual current of **at most 30 mA**; for fire protection it is at most 500 mA. [^zpe]',
          'It is required for general-purpose sockets up to 20 A and for every circuit in a bathroom. [^rcdUse]',
          '**Type AC** sees alternating current only. **Type A** also sees the pulsating current that electronic appliances produce, which is why makers recommend it for homes. [^hager]',
          'The TEST button checks the mechanism itself. ABB recommends pressing it every six months unless local rules say otherwise. [^abb]',
        ],
      },
      {
        note: 'limit',
        text: 'A residual-current device does not see a person who touches L and N at once: the current goes out and comes back, so there is no difference. It does not notice an L to N short or an overload either.',
      },
      { lesson: 'residual' },
      { h: 'Protective conductor', id: 'earth' },
      {
        p: 'PE joins metal cases to earth. When the line touches a case, current flows through PE like in a short circuit and the breaker cuts the circuit off. Without PE the case stays live and waits.',
      },
      {
        p: 'Time counts. In final circuits up to 32 A at 230 V the supply has to disappear within 0.4 s in a TN system and within 0.2 s in a TT system. [^networks]',
      },
      { h: 'Earthing systems', id: 'earthing' },
      {
        figure: 'earthing',
        caption:
          'The first letter describes the earthing of the source, the second the cases at the consumer.',
      },
      {
        list: [
          '**TN-C**: one PEN conductor does both jobs. You will meet it in old buildings. A residual-current device cannot be used properly in it. [^networks]',
          '**TN-S**: N and PE separate along the whole length.',
          '**TN-C-S**: PEN reaches the building and is split there into N and PE. The splitting point is earthed, and from there on the two must not meet again. [^networks]',
          '**TT**: the consumer has an earth electrode of their own, independent of the network earth.',
        ],
      },
      {
        p: 'A PEN conductor is at least 10 mm² of copper or 16 mm² of aluminium, and no switch may be put in it. [^networks] In new Polish circuits N and PE are always separate. [^building]',
      },
      { h: 'Surge protection', id: 'surge' },
      {
        p: 'A surge protective device leads short voltage peaks to earth, for example after lightning strikes a line. Polish rules require one in a building installation. [^building] The simulation does not have it.',
      },
    ],
  },
  'consumer-unit': {
    lead: 'A consumer unit looks intimidating but reads like a table of contents: the whole at the top, single circuits below.',
    blocks: [
      { h: 'The order of devices', id: 'order' },
      {
        steps: [
          '**Main switch-disconnector** cuts the whole flat with one movement.',
          '**Surge protective device** watches for voltage peaks.',
          '**Residual-current devices**, usually several, each for a group of circuits.',
          '**Circuit breakers**, one for each circuit.',
          '**N and PE bars** collect the returning and the protective conductors.',
        ],
      },
      {
        scene: 'smallBoard',
        caption:
          'A small consumer unit from one of the tasks: a disconnector, a residual-current device and two circuits. The light is on.',
      },
      { lesson: 'smallBoard' },
      { h: 'Why there are so many circuits', id: 'circuits' },
      {
        p: 'In a Polish flat separate circuits are required for lighting, general-purpose sockets, bathroom sockets, sockets for kitchen appliances, and loads that need protection of their own. [^building]',
      },
      {
        p: 'Several residual-current devices instead of one are a convenience: a leak in the washing machine does not switch off the light and the fridge. Each such group then has its own N bar. Mixing up the N conductors of two groups is a common reason for trips without a visible cause.',
      },
      { h: 'Selectivity', id: 'selectivity' },
      {
        p: 'On a short circuit the device nearest to the fault should act, not the main one. Polish rules ask for this principle directly. [^building] In practice the ratings and characteristics of successive devices are matched to each other.',
      },
      { h: 'Modules and the rail', id: 'modules' },
      {
        p: 'Devices clip onto a TH 35 rail. One module is 18 mm wide, the width of a single-pole breaker. [^eti] A consumer unit is chosen with spare modules for future circuits.',
      },
      { h: 'When something trips', id: 'tripped' },
      {
        steps: [
          'See which device dropped and read the label of its circuit.',
          'Unplug everything on that circuit.',
          'Switch on once. If it holds, plug things in one by one: the culprit will show itself.',
          'If it trips again with nothing plugged in, the fault is in the installation. Leave it off and call an electrician.',
        ],
      },
      {
        note: 'safety',
        text: 'The part of a resident ends here. The covers of a consumer unit stay on unless you are qualified: before the main switch there is always voltage, even when the house is dark.',
      },
    ],
  },
  rooms: {
    lead: 'Every room asks the installation a different question: the kitchen about power, the bathroom about water, the child’s room about small fingers.',
    blocks: [
      {
        figure: 'plan',
        caption: 'A schematic plan: sockets, switches and lamps marked with symbols.',
      },
      { h: 'Hall', id: 'hall' },
      {
        list: [
          'The consumer unit usually hangs here. Access to it should stay free, without a fixed wardrobe in front of its door.',
          'In Poland a flat in a multi-family building must have a doorbell, with its push 0.8 to 1.2 m above the floor. [^building]',
          'A long corridor is the place for [two-way switching](lesson:twoWay) or a [motion sensor](lesson:motion).',
        ],
      },
      { lesson: 'bell' },
      { h: 'Kitchen', id: 'kitchen' },
      {
        list: [
          'Sockets for kitchen appliances have a separate circuit. [^building] A kettle, an oven and a dishwasher together easily exceed 16 A.',
          'An induction hob and a powerful oven usually get protection of their own, often three-phase.',
          'Sockets are planned away from the sink and the burners, so that no appliance cable hangs over them.',
        ],
      },
      { lesson: 'overload' },
      { h: 'Bathroom', id: 'bathroom' },
      { figure: 'bathroom', caption: 'Zones around a bath, side view.' },
      {
        list: [
          '**Zone 0**: inside the bath or the shower tray.',
          '**Zone 1**: above them, up to 225 cm from the floor. [^bathroomSizes]',
          '**Zone 2**: a strip of 60 cm beyond zone 1, up to the same height. [^bathroomSizes]',
          'In zones 1 and 2 equipment has a protection degree of at least IPX4, and 230 V sockets stay outside the zones. [^bathroom]',
          'A shower without a tray has no zone 2, but its zone 1 reaches 120 cm. [^bathroom]',
        ],
      },
      {
        p: 'Every bathroom circuit is protected by a residual-current device of at most 30 mA. [^rcdUse] Bathroom sockets have a separate circuit. [^building] Metal pipes and radiators are joined to the protective conductor by equipotential bonding. [^building]',
      },
      { h: 'Living room', id: 'living' },
      {
        list: [
          'The most sockets in the home and the most extension leads. It is better to plan two more sockets than to feed everything from one lead.',
          'An extension lead does not raise what the circuit can carry. Two strong heaters in one lead are a recipe for an overheated plug.',
          'A ceiling light with two groups of bulbs is served by a [two-gang switch](lesson:twoGang).',
        ],
      },
      { h: 'Child’s room', id: 'child' },
      {
        list: [
          'Sockets with shutters: they open only when both pins go in together.',
          'A night lamp and a charger need a socket by the bed, so that no cable lies across the floor.',
          'A 30 mA residual-current device for these sockets is a requirement, not an extra. [^rcdUse]',
        ],
      },
      {
        note: 'limit',
        text: 'These are the most important rules, not a design. Exact distances and the choice of equipment come from the PN-HD 60364 series of standards and from the design of the installation.',
      },
    ],
  },
  measurements: {
    lead: 'An installation that works is not necessarily safe. Only measurements show the difference.',
    blocks: [
      { h: 'Before anybody touches a conductor', id: 'before' },
      {
        p: 'Polish rules give the order of steps before work on switched-off equipment. [^work] Skipping steps is the shortest way to an accident.',
      },
      {
        steps: [
          'Switch the supply off and secure it against being switched on again.',
          'Mark the place of disconnection, so that nobody switches it on in good faith.',
          'Check that there is no voltage, on every conductor.',
          'Earth it, if the way of working requires that.',
          'Mark the work area.',
        ],
      },
      { h: 'Who may do it', id: 'who' },
      {
        p: 'In Poland installing, repairing and measuring require a qualification certificate. [^qualifications] The certificate is valid for five years. [^energy] Merely operating household devices as their manual says, for example switching a breaker on, does not require one. [^qualifications]',
      },
      { h: 'When measurements are made', id: 'when' },
      {
        list: [
          '**Before use**: an installation in a residential building may not be used without measurements and an acceptance confirmed by a report. [^building]',
          '**Periodically**: at least once every five years, together with the inspection of the building. [^construction]',
          '**After changes** and after every event that may have damaged the insulation, such as flooding.',
        ],
      },
      { h: 'What is measured', id: 'what' },
      {
        table: {
          caption: 'Basic measurements in an installation up to 500 V [^measuring]',
          head: ['Measurement', 'What it asks', 'Condition'],
          rows: [
            [
              'PE continuity',
              'Does the protective conductor reach every point',
              'tested with at least 0.2 A from a 4 to 24 V source',
            ],
            [
              'Insulation resistance',
              'Does current escape between the cores',
              'at least 1 MΩ at a test voltage of 500 V',
            ],
            ['Fault loop', 'Will the breaker be quick enough on a short', 'Zs ≤ 2/3 · Uo / Ia'],
            [
              'Residual-current device',
              'Does it trip at the right current and fast enough',
              'with a meter, the TEST button is not enough',
            ],
          ],
        },
      },
      { h: 'The fault loop in numbers', id: 'loop' },
      {
        p: 'A B16 breaker is certain to act at once at 5 · 16 = 80 A. [^eti] For that much to flow at 230 V, the whole loop may have at most 230 / 80 = 2.9 Ω.',
      },
      {
        formula: 'Zs ≤ 2/3 · 230 / 80 = 1.9 Ω',
        where:
          'The margin of one third is there because cables are measured cold and heat up during a short. [^measuring]',
      },
      {
        note: 'safety',
        text: 'Some measurements are made with the voltage on. They are a job for a person qualified for measurements, with a checked meter.',
      },
    ],
  },
  faults: {
    lead: 'Most faults give themselves away: by what tripped, when it did and what was plugged in.',
    blocks: [
      { h: 'Symptom, cause, next step', id: 'table' },
      {
        table: {
          caption: 'The most common symptoms at home',
          head: ['What happens', 'Likely cause', 'What you can do'],
          rows: [
            [
              'A circuit breaker drops at once',
              'a short in an appliance or a cable',
              'unplug the appliances; if it still drops, call an electrician',
            ],
            [
              'It drops after a few minutes',
              'overload: too much power on one circuit',
              'move some appliances to sockets of another circuit',
            ],
            [
              'The residual-current device drops',
              'a leak: a damp appliance, a damaged heating element, a cable',
              'unplug appliances one by one, starting with those that use water',
            ],
            [
              'Some of the sockets are dead',
              'a loose joint in the first of them or in a box',
              'do not use the circuit, call an electrician',
            ],
            [
              'A lamp works only in some switch positions',
              'terminal P mixed up in two-way switching',
              'see it in the [task](lesson:twoWay), leave the repair to a professional',
            ],
            [
              'A switched-off LED lamp glows faintly',
              'a small current through the switch light, or line at the lamp',
              'have somebody check which conductor the switch breaks',
            ],
          ],
        },
      },
      { h: 'When to switch off at once', id: 'now' },
      {
        list: [
          'A socket or a plug is warm, has turned yellow or smells burnt.',
          'You hear crackling or see sparks that were not there before.',
          'You feel tingling when you touch the case of an appliance or a tap.',
          'Water got into the installation.',
        ],
      },
      {
        note: 'safety',
        text: 'In these cases switch off the circuit or the whole supply at the consumer unit, and leave it off until a qualified person has found the cause.',
      },
      { h: 'Three mistakes that work', id: 'hidden' },
      {
        p: 'The worst faults show no symptoms, because everything shines. Only an inspection and measurements reveal them.',
      },
      {
        list: [
          '**A switch in the N conductor**: the lamp goes out, but its holder is live.',
          '**No PE**: the kettle heats just as well, but nothing switches off when it fails.',
          '**A breaker too large for a thin cable**: nothing drops, the wall heats up instead.',
        ],
      },
      { lesson: 'neutral' },
      { h: 'What not to do', id: 'dont' },
      {
        list: [
          'Do not fit a larger breaker because the present one drops. It protects the cable, and the cable has not changed.',
          'Do not remove a residual-current device because it is a nuisance. Look for the leak.',
          'Do not join PE to N in a socket because a conductor is missing. That brings voltage to the cases.',
        ],
      },
    ],
  },
  tools: {
    lead: 'A good tool does one thing reliably. Below is a basic set, and what should not be in it.',
    blocks: [
      { h: 'Checking for voltage', id: 'voltage' },
      {
        list: [
          '**Two-pole voltage tester**: two probes, shows the voltage between two points. This is what confirms that there is no voltage.',
          '**Neon screwdriver**: lets you know about a line, but stays dark for other reasons too, for example when you stand on good insulation. It is not fit for confirming that something is safe.',
          '**Contactless tester**: useful for finding a cable route, not for deciding whether you may touch.',
        ],
      },
      {
        note: 'safety',
        text: 'A tester is checked before and after use at a point that is certainly live. A broken tester that shows nothing looks exactly like no voltage.',
      },
      { h: 'Measuring', id: 'meters' },
      {
        list: [
          '**Multimeter**: voltage, resistance, continuity. Good for battery circuits and for appliances disconnected from the mains.',
          '**Clamp meter**: measures current without disconnecting a cable, by closing around one core.',
          '**Installation tester**: fault loop, insulation, residual-current devices. Reports are made with it. See [measurements](measurements).',
        ],
      },
      { h: 'Working with cable', id: 'wire' },
      {
        list: [
          '**Wire stripper** takes the insulation off without cutting into the copper. A nicked wire breaks at the first bend.',
          '**Crimping tool and ferrules** for stranded cores: without a ferrule the strands spread under the screw.',
          '**Connectors** matched to the size and the kind of core, because not every connector accepts both solid and stranded wire.',
          '**Insulated screwdrivers**, covered down to the tip and marked by their maker for live work up to 1000 V. That is a margin for a mistake, not permission to work live.',
        ],
      },
      { h: 'For learning at a table', id: 'learning' },
      {
        p: 'A 9 V battery, a breadboard, a few LEDs, 330 and 470 Ω resistors, a button and a buzzer are enough to build the first tasks for real. Read the resistor values [from their bands](calculators#resistor).',
      },
      { lesson: 'parallel' },
      { h: 'What the set does not need', id: 'not' },
      {
        list: [
          'Insulating tape as a way of joining conductors.',
          'Wire for repairing fuse links.',
          'A test lamp made from a holder and two wires.',
        ],
      },
    ],
  },
};
