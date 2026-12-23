/*
 * Guides that answer one question each, and the long text under the meter and
 * the exam. The same blocks, ids and sources as in the Polish file.
 */
import type { GuideTextId } from '../site.ts';
import type { Article } from './types.ts';

export const GUIDES_EN: Record<GuideTextId, Article> = {
  'socket-wiring': {
    lead: 'A Polish socket takes three cores: brown L on the left contact, blue N on the right one, green-yellow PE on the pin. Below is a diagram you can open and practise on.',
    blocks: [
      {
        views: 'socket',
        caption: 'A socket on a B16 circuit: the same wiring in pictures and as a diagram.',
      },
      { open: 'socket' },
      { h: 'Which core on which terminal', id: 'terminals' },
      {
        table: {
          caption: 'Terminals of a socket seen from the front, pin at the top',
          head: ['Terminal', 'Conductor', 'Colour of the core'],
          rows: [
            ['Pin', 'protective PE', 'green-yellow [^zpe]'],
            ['Left contact', 'line L [^measuring]', 'brown, black or grey [^zpe]'],
            ['Right contact', 'neutral N', 'blue [^zpe]'],
          ],
        },
      },
      {
        figure: 'socketFront',
        caption: 'A socket from the front: L left, N right, PE on the pin.',
      },
      { h: 'Order of connecting', id: 'steps' },
      {
        steps: [
          'Switch the circuit off, secure it against switching on and prove every core dead.',
          'Strip the cores to the length shown by the gauge on the mechanism.',
          'Connect PE first, then N, and L last. Pull at every core.',
          'Fold the cores into the box, screw the mechanism in and fit the frame.',
          'Switch the circuit on and measure it. You can practise that with [the meter on this site](meter).',
        ],
      },
      { h: 'An old installation: two cores and PEN', id: 'old' },
      {
        p: 'In a TN-C system one PEN conductor is protective and neutral at once. It goes to the pin first, and a bridge from the pin feeds contact N. [^measuring] The other way round a loose bridge removes the protection while the appliance goes on working, so nobody notices.',
      },
      {
        figure: 'socketTnc',
        caption: 'PEN enters at the pin, a bridge goes from the pin to contact N.',
      },
      { h: 'Several sockets on one cable', id: 'row' },
      {
        p: 'Sockets are joined in parallel: L to L, N to N, PE to PE. Each gets the full 230 V and the shared cable carries the sum of the currents. How many there can be is worked out in [sockets per circuit](sockets-per-circuit).',
      },
      { lesson: 'socketRow' },
      { h: 'Cable and protection', id: 'protection' },
      {
        list: [
          'Usually YDYżo 3x2.5 and a B16 breaker. A breaker may carry 1.45 of its rating for an hour, so 1.5 mm² is too thin for it. [^eti]',
          'General-use sockets up to 20 A are protected by a 30 mA residual-current device. [^rcdUse]',
          'In a bathroom the socket stands outside zones 0, 1 and 2. [^bathroom]',
        ],
      },
      {
        note: 'safety',
        text: 'Fitting a socket takes a qualification and a circuit that is off. This diagram is for learning, not for work on live parts.',
      },
      {
        faq: [
          {
            q: 'Is it dangerous to swap L and N in a socket?',
            a: 'The appliance will usually work, but its switch may break N in place of the line. Its inside then stays live although the appliance is off.',
          },
          {
            q: 'What if only two cores come out of the box?',
            a: 'It is probably a TN-C system. The pin gets PEN first, and a residual-current device is not used there. The best way out is a new circuit with three cores.',
          },
          {
            q: 'Can a socket be fed with 1.5 mm²?',
            a: 'Not with a B16 breaker. With 1.5 mm² the protection would have to be 10 A at most, and that trips with a kettle and an iron together.',
          },
        ],
      },
    ],
  },
  'two-way-switch-diagram': {
    lead: 'Two two-way switches and two conductors between them let you light the stairs at the bottom and put them out at the top. Below: the diagram, a working board and the three usual mistakes.',
    blocks: [
      {
        views: 'twoWay',
        caption: 'Two-way switching: the line on P of one switch, the lamp on P of the other.',
      },
      { open: 'twoWay' },
      { h: 'How to wire a two-way switch', id: 'steps' },
      {
        steps: [
          'Bring the line from the B10 breaker to terminal P of the first switch.',
          'Join terminals 1 and 2 of both switches with two conductors: 1 to 1 and 2 to 2. Swapping them does no harm.',
          'From terminal P of the second switch lead a core to L of the lamp.',
          'N and PE go straight to the lamp, past the switches.',
        ],
      },
      { h: 'Why it works', id: 'why' },
      {
        table: {
          caption: 'The lamp is lit when both switches point at the same conductor',
          head: ['Lower switch', 'Upper switch', 'Lamp'],
          rows: [
            ['contact 1', 'contact 1', 'lit'],
            ['contact 2', 'contact 1', 'dark'],
            ['contact 2', 'contact 2', 'lit'],
            ['contact 1', 'contact 2', 'dark'],
          ],
        },
      },
      {
        p: 'From any position one click of either switch leads to the opposite row of the table. That is why the position of the rocker says nothing about the light.',
      },
      { h: 'Usual mistakes', id: 'mistakes' },
      {
        list: [
          '**The line on terminal 1 in place of P.** The lamp works in one position of the other switch only. Practise [repairing such a light](lesson:twoWayFault).',
          '**N through the switch.** The light goes out, but the line stays in the fitting.',
          '**A one-way switch in place of a two-way one.** It has two terminals and three are needed.',
        ],
      },
      { h: 'Three places and more', id: 'more' },
      {
        p: 'An intermediate switch goes between the two two-way switches, one for each further place. From three places up an impulse relay with push buttons is often simpler: every button needs just two cores.',
      },
      { views: 'impulse', caption: 'Light from three places with an impulse relay.' },
      { lesson: 'impulse' },
      { lesson: 'intermediate' },
      {
        note: 'safety',
        text: 'Before a switch is undone the circuit has to be off and proved dead. In an old box a blue core is sometimes a line.',
      },
      {
        faq: [
          {
            q: 'How many cores run between two-way switches?',
            a: 'Two travellers. Added to them are the cores that pass that way anyhow: the line or the return to the lamp, N and PE. It depends on where the supply is.',
          },
          {
            q: 'Which cable is used for two-way switching?',
            a: 'A lighting circuit usually has 1.5 mm² and a B10 breaker. The travellers may be black and grey, as both are live at times.',
          },
          {
            q: 'Will a two-way switch work as an ordinary one?',
            a: 'Yes. Use terminal P and one of the other two, and leave the third free.',
          },
        ],
      },
    ],
  },
  'rcd-wiring': {
    lead: 'Both L and N of the same circuit have to pass the residual-current device, and behind it N may no longer meet another N or PE. The rest is the order of devices.',
    blocks: [
      {
        views: 'residual',
        caption: 'A residual-current device before a B16 breaker: L and N enter it together.',
      },
      { open: 'residual' },
      { h: 'Wiring step by step', id: 'steps' },
      {
        steps: [
          'Bring L and N from the main switch to the supply terminals of the device.',
          'Lead L from its output to the breakers of this group of circuits.',
          'Lead N from its output to a separate N bar, for this group only.',
          'PE passes the device by and goes straight from the PE bar.',
          'Press TEST, then measure the tripping time and current.',
        ],
      },
      { h: 'Why it trips at once', id: 'trips' },
      {
        table: {
          caption: 'Sign, cause and what to measure',
          head: ['When it trips', 'Usual cause', 'How to find it'],
          rows: [
            [
              'With any load switched on',
              'N of the circuit taken from before the device',
              'continuity between N of the circuit and the N bar before the device',
            ],
            [
              'When another group of circuits works',
              'N landed on the N bar of another group',
              'take N of the circuit off its bar and measure continuity to the next one',
            ],
            [
              'With one appliance',
              'damaged insulation inside the appliance',
              'insulation L to PE and N to PE, at least 1 MΩ [^measuring]',
            ],
            [
              'With no load at all',
              'N joined to PE behind the device, or a damp box',
              'insulation N to PE with the loads disconnected',
            ],
          ],
        },
      },
      { lesson: 'strayNeutral' },
      { h: 'Where it is required', id: 'where' },
      {
        list: [
          'General-use sockets up to 20 A: 30 mA. [^rcdUse]',
          'All bathroom circuits, the light included. [^rcdUse]',
          'In a TN-C system it is not used, because PEN is N and PE at once. [^measuring]',
        ],
      },
      { h: 'Which type and which current', id: 'type' },
      {
        p: 'People are protected by 30 mA. [^zpe] Type A also sees the pulsating current of appliances with electronics, so makers recommend it for homes. [^hager] The rated current, for example 25 or 40 A, says how much the device carries and not when it trips: breakers guard it against overload.',
      },
      { h: 'How to check it', id: 'test' },
      {
        list: [
          'The TEST button every six months, unless the rules say otherwise. [^abb] It checks the mechanism, not the time.',
          'The meter: tripping current from 0.5 to 1 IΔn, that is 15 to 30 mA, and a time of up to 300 ms. At five times the current up to 40 ms. [^rcdTimes]',
          'Both measurements can be tried with [the meter on this site](meter), also on a device that is too slow.',
        ],
      },
      {
        note: 'safety',
        text: 'Work in a consumer unit takes a qualification. There is always voltage before the main switch.',
      },
      {
        faq: [
          {
            q: 'Does a residual-current device replace a breaker?',
            a: 'No. It does not react to overload or to a short of L to N. Breakers therefore stand behind it, one for each circuit. A device with an overcurrent part does both.',
          },
          {
            q: 'Does it work without earthing?',
            a: 'It acts when current runs to earth through a person. With a PE conductor it trips earlier, at the moment of the fault, before anyone touches the case.',
          },
          {
            q: 'How many circuits can share one device?',
            a: 'Few enough that one fault does not darken the whole home. Split sockets and light into two groups at least and check that the sum of the currents fits the rating of the device.',
          },
        ],
      },
    ],
  },
  'consumer-unit-diagram': {
    lead: 'From the supply: main switch, surge device, residual-current devices, breakers, and the N and PE bars. Each of these diagrams can be opened here and changed.',
    blocks: [
      {
        views: 'smallBoard',
        caption: 'A single-phase consumer unit with a light and a socket circuit.',
      },
      { open: 'smallBoard' },
      { h: 'Order of the devices', id: 'order' },
      {
        steps: [
          '**The main switch** cuts L and N.',
          '**The surge device** right behind it, before the residual-current devices. [^rst]',
          '**Residual-current devices**, one for a group of circuits, each with its own N bar.',
          '**Circuit breakers**, one for each circuit.',
          '**The N and PE bars** at the bottom or at the side, with a list of circuits.',
        ],
      },
      {
        views: 'spdBoard',
        caption: 'The surge device behind the main switch, PE with a 6 mm² wire.',
      },
      { h: 'Example: a two-room flat', id: 'example' },
      {
        table: {
          caption: 'The division into circuits that the project tool proposes for such a flat',
          head: ['Circuit', 'Breaker', 'Cable'],
          rows: [
            ['Lighting', 'B10', '3x1.5'],
            ['Sockets in the rooms', 'B16', '3x2.5'],
            ['Sockets in the kitchen', 'B16', '3x2.5'],
            ['Sockets in the bathroom', 'B16', '3x2.5'],
            ['Washing machine, oven, dishwasher', 'B16, one each', '3x2.5'],
            ['Three-phase hob', 'B16, three phases', '5x2.5'],
          ],
        },
      },
      {
        p: 'Separate circuits for lighting, sockets, bathroom, kitchen and appliances with their own protection are required by the regulation. [^building] Draw your own plan in the [flat project](project): the tool works out the circuits, adds 30 mA residual-current devices, shows the consumer unit in 3D and prints the labels for its door.',
      },
      { h: 'How many modules to buy', id: 'modules' },
      {
        p: 'One module is 18 mm wide. [^eti] The main switch, the surge device and a residual-current device take 2 each, a breaker takes 1. For two residual-current devices and six circuits that is 2 + 2 + 4 + 6 = 14 modules. With room for more circuits you need an enclosure for 24.',
      },
      { h: 'A three-phase consumer unit', id: 'three' },
      {
        views: 'threePhases',
        caption: 'Three sockets, each on another phase, behind one 4P device.',
      },
      {
        p: 'Circuits are shared among L1, L2 and L3 so that the phases carry about the same. The common N then carries only the difference of the currents. If it breaks, the voltages of the phases drift apart and damage appliances, so its terminal is tightened with special care.',
      },
      { lesson: 'threePhases' },
      {
        note: 'safety',
        text: 'The covers of a consumer unit are not taken off without a qualification. The supply terminals of the main switch are live even when the home is dark.',
      },
      {
        faq: [
          {
            q: 'Does the residual-current device stand before or behind the breakers?',
            a: 'One device for a group stands before them. Only a device that protects a single circuit stands behind its breaker.',
          },
          {
            q: 'Why are separate N bars needed?',
            a: 'The device compares the current that leaves with the one that returns. If N returns through the bar of another group, both devices see a difference and both trip, although the insulation is good.',
          },
          {
            q: 'What should be labelled in a consumer unit?',
            a: 'Every breaker: the number of the circuit, the place and the purpose. The flat project prints the labels.',
          },
        ],
      },
    ],
  },
  'sockets-per-circuit': {
    lead: 'Up to ten general-use sockets on one circuit, says the Polish SEP standard. Whether the breaker holds depends on the power of the appliances, not on the number of sockets.',
    blocks: [
      { h: 'The exact number', id: 'number' },
      {
        table: {
          caption: 'Recommendations of N SEP-E-002 [^boardGuide]',
          head: ['Circuit', 'Points at most', 'Usual protection'],
          rows: [
            ['General-use sockets', '10 sockets', 'B16, 2.5 mm² cable'],
            ['Lighting', '20 points', 'B10, 1.5 mm² cable'],
          ],
        },
      },
      {
        p: 'The regulation gives no number of sockets. It says which circuits have to be separate: lighting, general sockets, bathroom sockets, kitchen sockets and appliances with their own protection. [^building]',
      },
      { h: 'Count the power, not the sockets', id: 'power' },
      {
        formula: '16 A · 230 V = 3680 W',
        where: 'That is all a B16 circuit can give at one time, however many sockets it has.',
      },
      {
        table: {
          caption:
            'Current of some appliances at 230 V, with an example of power from the rating plate',
          head: ['Appliance', 'Power', 'Current'],
          rows: [
            ['Television', '120 W', '0.5 A'],
            ['Laptop', '65 W', '0.3 A'],
            ['Vacuum cleaner', '800 W', '3.5 A'],
            ['Washing machine', '2000 W', '8.7 A'],
            ['Kettle', '2200 W', '9.6 A'],
            ['Oven', '3000 W', '13 A'],
          ],
        },
      },
      {
        p: 'A kettle and a washing machine together make 18.3 A. B16 will not trip at once, since it may carry 1.13 In for an hour and longer. [^eti] The cable warms up meanwhile. On the bench you can see [a circuit with two kettles](lesson:overload).',
      },
      { views: 'socketRow', caption: 'Three sockets in a row on one B16 circuit.' },
      { open: 'socketRow' },
      { h: 'Where a separate circuit helps', id: 'own' },
      {
        list: [
          'The hob: always its own.',
          'Washing machine, dishwasher and oven: best one each, as each takes several amperes for an hour.',
          'Bathroom and kitchen: apart from the rooms. [^building]',
          'The fridge: apart, so that a fault in another socket does not thaw the food.',
        ],
      },
      {
        p: 'The [project tool](project) divides your own flat into circuits. It also warns when a circuit has more than 10 sockets or when the power is above the breaker.',
      },
      {
        note: 'limit',
        text: 'These are the recommendation of a standard and a calculation of power. The final division is set by a designer for the building in question.',
      },
      {
        faq: [
          {
            q: 'Does a double socket change the sum?',
            a: 'It changes the number of plugs, not the limit of power. The whole B16 circuit still has 3680 W, whatever number of sockets it flows through.',
          },
          {
            q: 'Can one circuit have 20 sockets?',
            a: 'The breaker limits the current, but one fault then takes out half the flat and is harder to find. The SEP standard recommends 10 at most.',
          },
          {
            q: 'Can B20 be fitted in place of B16?',
            a: 'Not with 2.5 mm² in an insulated wall: such a cable carries 18.5 A, which is less than 20 A.',
          },
        ],
      },
    ],
  },
  'cable-size-calculator': {
    lead: 'Light 1.5 mm², sockets 2.5 mm², larger loads by calculation. Give the power, the length and the way of laying, and the calculator picks the size and the breaker.',
    blocks: [
      { calc: 'section' },
      { h: 'Table of current capacity', id: 'table' },
      {
        table: {
          caption: 'Amperes that copper in PVC carries at 30 °C, two loaded cores [^elpar]',
          head: ['Size', 'In an insulated wall', 'In conduit on a wall', 'Cable on a wall'],
          rows: [
            ['1.5 mm²', '14 A', '16.5 A', '19.5 A'],
            ['2.5 mm²', '18.5 A', '23 A', '27 A'],
            ['4 mm²', '25 A', '30 A', '36 A'],
            ['6 mm²', '32 A', '38 A', '46 A'],
            ['10 mm²', '43 A', '52 A', '63 A'],
          ],
        },
      },
      { h: 'Three conditions', id: 'rules' },
      {
        formula: 'IB ≤ In ≤ Iz',
        where:
          'The current of the appliances IB is not above the breaker In, and that is not above the capacity of the cable Iz. [^elpar]',
      },
      {
        list: [
          'Voltage drop up to 3% from the meter to the load. [^elpar]',
          'A fault loop small enough for the breaker to act at once: up to 1.9 Ω for B16. [^measuring]',
          'The smallest size in a fixed installation is 1.5 mm² of copper. [^elpar]',
        ],
      },
      { h: 'Example: a 3 kW oven, 18 m from the board', id: 'example' },
      {
        steps: [
          'Current: 3000 / 230 = 13 A.',
          'Breaker: the next one up is 13 A or 16 A, we take B16.',
          'Capacity: 2.5 mm² in an insulated wall carries 18.5 A, more than 16 A.',
          'Drop: 200 · 3000 · 18 / (56 · 2.5 · 230²) = 1.5%, less than 3%.',
          'Result: YDYżo 3x2.5 and B16.',
        ],
      },
      { lesson: 'overload' },
      {
        p: 'For a whole flat the [project](project) does this: it takes the lengths from the plan and checks the size for every circuit. Colours and marks of the cores are in the chapter [Conductors](conductors).',
      },
      {
        note: 'limit',
        text: 'The calculator leaves out bundled cables and cables in the ground. Several cables side by side carry less.',
      },
      {
        faq: [
          {
            q: 'Which cable for sockets and which for light?',
            a: 'For sockets 3x2.5 mm² with a B16 breaker, for lighting 3x1.5 mm² with B10. Longer runs are also checked for voltage drop.',
          },
          {
            q: 'Which cable for an induction hob?',
            a: 'It depends on the power and the connection. A 7.2 kW hob on two phases takes about 16 A from each, on one phase more than 31 A. The data is on the rating plate and in the manual of the hob.',
          },
          {
            q: 'Can a thicker cable do harm?',
            a: 'Not electrically. It is harder to fold into a box, and the terminal of the socket has to accept it: the largest size is stamped on the mechanism.',
          },
        ],
      },
    ],
  },
  meter: {
    lead: 'Five measurements made before an installation is handed over, on a circuit with a hidden fault or without one. You measure, fill in the report and judge.',
    blocks: [
      { h: 'What a good result means', id: 'limits' },
      {
        table: {
          caption: 'The requirements used in the report on this page',
          head: ['Measurement', 'Good result', 'Where the number comes from'],
          rows: [
            ['Voltage L to N', '207 to 253 V', '230 V with a deviation of ±10% [^grid]'],
            [
              'Continuity of PE',
              '1 Ω at most',
              'a threshold chosen for this site, since a few metres of copper have hundredths of an ohm',
            ],
            ['Insulation', 'at least 1 MΩ', 'at a test voltage of 500 V [^measuring]'],
            [
              'Fault loop',
              '1.9 Ω at most for B16, 3.06 Ω for B10',
              '2/3 · 230 V divided by five times the rating of the breaker [^measuring]',
            ],
            [
              'Residual-current device',
              '15 to 30 mA and within 300 ms',
              'from 0.5 to 1 IΔn for a 30 mA device [^rcdTimes]',
            ],
          ],
        },
      },
      { h: 'Order of measurements', id: 'order' },
      {
        steps: [
          'Inspection: colours of the cores, tight terminals, covers in one piece.',
          'Continuity of protective conductors, without voltage.',
          'Insulation resistance, without voltage and with the loads disconnected.',
          'The fault loop, with voltage on.',
          'The residual-current device: current and time.',
          'A check of operation and of the voltages in the sockets.',
        ],
      },
      {
        p: 'What needs no voltage comes first. A loop test with a broken PE puts voltage on the cases, so continuity is checked before it.',
      },
      { h: 'What the simulation does not show', id: 'not' },
      {
        list: [
          'The resistance of the test leads themselves and setting it to zero.',
          'The capacitance of long cables, which makes the insulation reading settle after a while.',
          'The effect of temperature and damp on the result.',
        ],
      },
      {
        note: 'safety',
        text: 'Real measurements are made by a person with a qualification certificate, who signs the report. A good result on this page says nothing about your installation.',
      },
      {
        faq: [
          {
            q: 'Is an ordinary multimeter enough for handover tests?',
            a: 'No. Insulation is measured with 500 V, and the loop and the residual-current device with tests of their own. An installation tester does that.',
          },
          {
            q: 'Why does the lamp work with PE broken?',
            a: 'A lamp needs only L and N. A missing PE shows in the continuity test, or when the case becomes live.',
          },
          {
            q: 'What is written down when the result is bad?',
            a: 'The value measured, the requirement and a negative verdict. The installation is not put into use until the fault is removed and measured again.',
          },
        ],
      },
    ],
  },
  exam: {
    lead: 'Three sheets shaped like the practical part of the Polish ELE.02 exam: documentation, wiring on a board, an assessment card and points for each criterion. The tasks are our own, not from the official sheets.',
    blocks: [
      { h: 'What the practical part looks like', id: 'shape' },
      {
        list: [
          'The task takes 180 minutes, with 10 minutes before the start for reading the sheet. [^examSheet]',
          'Four results are assessed: mounted elements, electrical connections, operation of the installation and the assessment card, and also the course of the work. [^examSheet]',
          'The card has yes or no questions, among them the action of the TEST button and the absence of shorts, and room for PE continuity readings with a conclusion. [^examSheet]',
          'The exact description of the exam and a sample task are in the guide of the examination board CKE. [^examGuide]',
        ],
      },
      { h: 'How points are counted here', id: 'points' },
      {
        table: {
          caption: 'Criteria of this page, 100 points in all',
          head: ['Result', 'Points', 'What counts'],
          rows: [
            [
              'Electrical connections',
              '40',
              'every check of the circuit on the sheet, in equal parts',
            ],
            ['Safety', '20', 'PE on the cases and no dangers on the board'],
            ['Assessment card', '30', 'answers that agree with what you really wired'],
            ['Course of work', '10', 'the circuit ready in time, with no short on the way'],
          ],
        },
      },
      {
        p: 'This division is ours and not the marking scheme of the board. It is there to show what is missing and does not predict the result of the exam.',
      },
      { h: 'A plan for 180 minutes', id: 'plan' },
      {
        steps: [
          'Read the sheet twice and mark the sizes and the ratings of the protection.',
          'Lay the devices out on the board and only then screw them down.',
          'Wire the power paths first, then the control. Check after every circuit.',
          'Measure continuity of PE and look for shorts before you report that you are ready.',
          'After switching on check the operation and fill in the card. Leave at least 20 minutes for it.',
        ],
      },
      { h: 'What to practise first', id: 'practice' },
      {
        list: [
          'Two-way and two-gang switching on the [lighting path](lessons#light).',
          'A contactor with a holding contact: [start and stop](lesson:selfHold), then [forward and reverse](lesson:reverse).',
          'A consumer unit with a residual-current device: [small consumer unit](lesson:smallBoard).',
          'Measurements and their verdict: [the meter](meter).',
        ],
      },
      {
        note: 'limit',
        text: 'Mounting on a board, cutting and finishing cables is learned only in a workshop. Here you check the diagram, the order and the verdict.',
      },
      {
        faq: [
          {
            q: 'Are these official ELE.02 exam tasks?',
            a: 'No. We made the sheets ourselves after the shape of the practical part. The official ones are published by the examination boards; the link is among the sources.',
          },
          {
            q: 'How does a sheet differ from an ordinary task here?',
            a: 'There are no hints and no checklist while you work. The result and a review of the mistakes come only after you hand the work in.',
          },
          {
            q: 'Is the time the same as at the exam?',
            a: 'Shorter: 40 to 60 minutes, because there is no mechanical mounting. You can switch the clock off.',
          },
        ],
      },
    ],
  },
};
