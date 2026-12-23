/*
 * The chapters in English. The Polish file has the same chapters with
 * the same sequence of blocks; a unit test compares the two. The rules named
 * here are the Polish ones, which the text says where it matters.
 */
import type { ArticleId } from '../site.ts';
import type { Article } from './types.ts';

export const ARTICLES_EN: Record<ArticleId, Article> = {
  basics: {
    lead: 'Voltage, current, resistance and power. These four numbers describe a lamp, a kettle and a short in a socket.',
    blocks: [
      { h: 'A circuit has to close', id: 'circuit' },
      {
        p: 'Current leaves terminal L, passes the load and returns through N. A gap anywhere stops it in the whole circuit but does not take the voltage away: the line is still live up to the gap. That is why a light switch goes into L and not into N.',
      },
      { lesson: 'led' },
      { h: 'Voltage, current, resistance', id: 'ohm' },
      {
        list: [
          '**Voltage U**, in volts (V): the difference of potential between two points. It is always measured between two things: L and N, L and PE.',
          '**Current I**, in amperes (A): the flow in one conductor. It heats the cores and it trips the breakers.',
          '**Resistance R**, in ohms (Ω): of a load, a core or a contact. A loose screw has a fraction of an ohm and already heats up at 16 A.',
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
        p: 'Energy is power times time. A kilowatt-hour is 1000 W for an hour: half an hour of a 2000 W kettle or four days of a 10 W LED lamp. Work out the cost in the [calculator](calculators#cost).',
      },
      { h: 'Alternating current, 50 Hz', id: 'ac' },
      {
        p: 'There are 50 full cycles in a second, so the current changes direction a hundred times. The nominal voltage is 230 V and may differ by ±10% for 95% of the week, that is from 207 to 253 V. The frequency should stay within ±1% for 99.5% of the week. [^grid]',
      },
      {
        figure: 'waves',
        caption: 'Three phases are three identical waves shifted by a third of a cycle.',
      },
      { h: 'One phase and three phases', id: 'phases' },
      {
        p: 'One line conductor or three reach a house. There are 230 V between a line and N, and 400 V between two lines. [^grid] The second number follows from the first: 230 · √3 = 398 V, rounded to 400 V.',
      },
      {
        p: 'Three phases feed motors and large hobs, and single-phase circuits are spread evenly over them. With equal loads the currents in N cancel out. A broken N in a three-phase supply is a danger to equipment: on the line with the smaller load the voltage then rises far above 230 V.',
      },
      { lesson: 'contactor' },
      { h: 'Series and parallel', id: 'parallel' },
      {
        p: 'In series, loads share the voltage and one current flows through all of them. In parallel each gets the full voltage and the currents add up. Lamps and sockets at home are in parallel.',
      },
      { lesson: 'parallel' },
      {
        note: 'safety',
        text: 'On a table practise with a 9 V battery. Wire 230 V circuits on the screen only.',
      },
    ],
  },
  conductors: {
    lead: 'The colour of a core says what it is for, its size how much current it can carry, and the way it is laid how much of that is left.',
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
        text: 'In older buildings the colours may be different or accidental. A blue core may there carry the line on from a switch. Before touching, check every core for voltage, whatever its colour.',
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
        p: 'The limit is the temperature of the insulation: 70 °C for PVC. The same 2.5 mm² core carries 27 A on a wall and 18.5 A inside an insulated one, because the heat cannot get out.',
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
        p: 'At 40 °C these values are multiplied by 0.87, at 50 °C by 0.71. [^elpar] Bunched cables warm each other, so they carry even less.',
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
        p: 'Some voltage is lost in the cores, more of it the longer and thinner the cable. The Polish SEP standard N SEP-E-002 recommends at most 3% from the meter to the load and 4% in total from the service connection. [^elpar] Work out your case in the [calculator](calculators#drop).',
      },
      { h: 'Where cables run', id: 'routes' },
      {
        p: 'Routes follow straight lines parallel to the edges of walls and ceilings. [^building] That tells you where not to drill: straight above and below every socket and switch, and level with the boxes. A cable laid in plaster needs at least 5 mm of plaster over it. [^building]',
      },
      { h: 'Joining conductors', id: 'joining' },
      {
        p: 'Cores are joined in boxes, fittings and the consumer unit with an [installation connector](symbols/joint) that has as many ways as there are cores. The order: strip to the length shown on the case, push in to the stop, pull every core. Twisted wires under tape work loose and heat up. A box must not be plastered over.',
      },
      { symbols: ['joint', 'supply1', 'supply3'] },
      { lesson: 'twoLamps' },
      {
        p: 'A cable to a garage, a gate or a summer house runs in the ground. Its depth, the sand and the tape are described in [Cables in the ground](underground-cables).',
      },
    ],
  },
  protection: {
    lead: 'A circuit breaker protects the cable, a residual-current device the person, a surge device the equipment. You need all three and a sound PE conductor.',
    blocks: [
      {
        figure: 'protection',
        caption: 'What each of the three devices measures and what it protects.',
      },
      { h: 'Circuit breaker', id: 'mcb' },
      {
        p: 'It has two releases. An electromagnet acts on a short, within hundredths of a second. A bimetal strip is heated by the current, bends and frees the latch on an overload, after seconds or minutes.',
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
        p: 'A small overload lasts long. It may carry 1.13 In for an hour and longer, and at 1.45 In it has to trip within an hour. [^eti] For B16 that is 18 A with no trip and 23 A for an hour. The cable has to stand it, so B16 goes with 2.5 mm² and not with 1.5 mm².',
      },
      { lesson: 'lamp' },
      { h: 'Fuse', id: 'fuse' },
      {
        p: 'The element in the link melts with the current of a short. A gG link protects against overload too. Afterwards a new one of the same rating and characteristic goes in, never one mended with wire. At home fuses remain mostly in the service connection and before the meter.',
      },
      { h: 'Residual-current device', id: 'rcd' },
      {
        p: 'L and N pass through one core. While both currents are equal, their fields cancel out. When some current escapes through a person or a damp heating element, a signal appears in the winding on the core and the device trips.',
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
        p: 'PE joins metal cases to the earthed point of the network. When the line touches a case, a short-circuit current flows through PE and the breaker cuts the circuit off. Without PE nothing trips and the case has 230 V to earth.',
      },
      {
        p: 'The supply has to go before a shock can do harm. In final circuits up to 32 A at 230 V the supply has to disappear within 0.4 s in a TN system and within 0.2 s in a TT system. [^networks]',
      },
      { h: 'Earthing systems', id: 'earthing' },
      {
        figure: 'earthing',
        caption:
          'T in front: the source is earthed. The second letter: the cases are joined to the network (N) or to an earth electrode of their own (T). In TN-C-S the earth sits right at the point where PEN is split.',
      },
      {
        list: [
          '**TN-C**: one PEN conductor is protective and neutral at once. You will meet it in old buildings. There the pin of a socket gets PEN first, and N a bridge from the pin. [^measuring] No residual-current device is used in it. [^measuring]',
          '**TN-S**: N and PE separate along the whole length.',
          '**TN-C-S**: PEN reaches the service connection or the main board and is split there into N and PE. The splitting point itself is earthed: PEN enters the PE bar, and from that bar run the conductor to the earth electrode and a bridge to the N bar. After this point N and PE must not meet again. [^networks]',
          '**TT**: the consumer has an earth electrode of their own, independent of the network earth.',
        ],
      },
      {
        p: 'A PEN conductor is at least 10 mm² of copper or 16 mm² of aluminium, and no switch may be put in it. [^networks] In new Polish circuits N and PE are always separate. [^building]',
      },
      { symbols: ['mcb', 'fuse', 'rcd2', 'isolator'] },
      { h: 'Surge protection', id: 'surge' },
      {
        p: 'A surge device joins L and N to PE for a moment when the voltage jumps after lightning or switching in the network. Polish rules require one in a building installation. [^building] Which type, where, and how short its leads have to be is in [Surge protection](surge-protection).',
      },
    ],
  },
  'surge-protection': {
    lead: 'A surge device works only if it is of the right type, stands close to where the supply enters and has a short way to earth.',
    blocks: [
      { h: 'Where a surge comes from', id: 'source' },
      {
        p: 'Lightning striking a line or the ground near a building and switching in the network give a voltage peak of up to a few kilovolts that lasts microseconds. Cable insulation usually stands it, the electronics of a television or a boiler control do not. Polish regulations require surge protection in the electrical installation of a building. [^building]',
      },
      { h: 'Types 1, 2 and 3', id: 'types' },
      {
        figure: 'spdPlaces',
        caption:
          'The shape of the surge a device is tested with, and the place where it is mounted.',
      },
      {
        list: [
          '**Type 1** stands part of the lightning current and is tested with Iimp 10/350 µs. It is needed when the building has a lightning protection system or is fed by an overhead line. PN-HD 60364-5-534 then asks for at least 12.5 kA per pole. [^rst]',
          '**Type 2** cuts induced and switching surges and is tested with In 8/20 µs. In the main board it is enough when there is no lightning protection system and the building is fed by a cable in the ground. It is also used in boards on further floors. [^rst]',
          '**Type 3** protects one appliance and stands right beside it, in a socket or a strip. Alone it is not enough, as it can carry little.',
          'The names “class B”, “class C” and “B+C” are colloquial. On the device look for T1, T2 or T1+T2. [^rst]',
        ],
      },
      { symbols: ['spd'] },
      { h: 'Its place in the consumer unit', id: 'place' },
      {
        p: 'The order from the supply: main switch, surge device, phase monitoring, residual-current devices, circuit breakers. [^rst] The switch comes first so that a cartridge can be replaced with no voltage. Before the meter a surge device may be mounted only with the consent of the operator. Stoen Operator in Warsaw allows only spark-gap devices there, in the sealed part of the board. [^stoen]',
      },
      {
        p: 'The number of poles depends on the earthing system. A three-phase TN-C installation needs three modules and TN-S four, as a separate N has to be protected too. [^rst]',
      },
      { h: 'Short leads', id: 'leads' },
      {
        figure: 'spdLeads',
        caption:
          'What counts is the lead from the line plus the lead to the PE bar. The V connection removes the first one.',
      },
      {
        p: 'The surge current rises so fast that every metre of wire adds its own voltage. An example from a Phoenix Contact guide: 2 m of wire at 10 kA add about 2.5 kV to what the device itself lets through. [^phoenix] So both leads together should be up to 0.5 m, and never more than 1 m. [^dehn]',
      },
      {
        list: [
          'The conductor to the main earthing bar: **16 mm²** of copper for type 1, **6 mm²** for type 2. [^rst]',
          'Straight, with no loop and no spare length coiled in the board.',
          'In the V connection the line conductors enter the terminal of the device and leave from it. The terminal then carries the whole current of the installation, so check its rating.',
        ],
      },
      { h: 'Back-up protection', id: 'backup' },
      {
        p: 'The maker states the largest protection that may stand before the device, for example 160 A gG on a branch and 80 A gG in the V connection. [^phoenix] A separate fuse before the surge device is needed only if the protection in the supply is larger than that. In a house with 25, 32 or 63 A it is usually left out, because it lengthens the way of the surge and makes the protection worse. [^rst]',
      },
      { h: 'Checking it', id: 'check' },
      {
        steps: [
          'Once a year and after a heavy storm look at the windows of the cartridges. Red means replacement.',
          'Fit the same cartridge: the same type, voltage and maker.',
          'Take the cartridges out before an insulation test and put them back after it.',
        ],
      },
      {
        note: 'limit',
        text: 'A surge device does not replace a lightning protection system and does not protect against a voltage that stays too high, for example after N breaks. On the bench it does not conduct, as the simulation does not calculate surges.',
      },
    ],
  },
  'energy-meter': {
    lead: 'The meter and the protection before it are on the side of the network operator and under seal. Your installation starts after the meter.',
    blocks: [
      { h: 'The way from the network to a flat', id: 'way' },
      {
        figure: 'meterChain',
        caption:
          'From the service connection to the consumer unit. The yellow mark is a place sealed by the operator.',
      },
      {
        steps: [
          '**Service connection** with fuses. The building is disconnected from the network here. Polish regulations want it within reach of the staff and closed to strangers. [^building]',
          '**Pre-meter protection** limits the power drawn and protects the cable to the flat.',
          '**Meter** counts the energy in kilowatt-hours.',
          '**Supply line of the flat** leads on to its consumer unit.',
        ],
      },
      { h: 'Where the meter hangs', id: 'place' },
      {
        p: 'In a Polish block of flats the meter has to be outside the flat, in a cabinet that can be locked. In every building it must be easy to reach and guarded against damage and unauthorised persons. [^building] A detached house usually has it in a cabinet in the fence.',
      },
      { symbols: ['meter', 'fuse', 'isolator'] },
      { h: 'Pre-meter protection', id: 'premeter' },
      {
        list: [
          'The kind, place and rating of the main protection are set in the connection terms. [^grid]',
          'The rating follows from the connected power. One line at 25 A is 230 · 25 = 5.75 kW, three lines at 25 A about 17 kW.',
          'It should be selective with the protection after the meter and with the one in the service connection. [^stoen]',
          'The operator seals it or closes it in a sealed case. [^stoen]',
        ],
      },
      {
        p: 'When the pre-meter protection drops while the breakers in the flat stay on, too many appliances were usually running at once on one line. It helps to spread the circuits over the lines. A larger protection needs an application to the operator for more power.',
      },
      { h: 'Reading and testing the meter', id: 'read' },
      {
        list: [
          'An electronic meter shows the date and the state of each tariff zone in turn. The guide of the operator says which code means what.',
          'A light marked, for example, 1000 imp/kWh blinks a thousand times for every kilowatt-hour. One blink every 3.6 s means a load of 1000 W.',
          'A test: switch on only a 2000 W kettle and count the blinks for a minute. At 1000 imp/kWh there should be about 33.',
        ],
      },
      { h: 'A submeter', id: 'submeter' },
      {
        p: 'A meter of your own on the rail after the main switch shows the use of a garage, a heat pump or a rented room. The line and N pass through it, PE goes past. It does not serve for settling accounts with the operator.',
      },
      {
        note: 'safety',
        text: 'Never break a seal yourself. Any work that touches a seal of the operator needs their consent first. Terminals before the main switch are always live.',
      },
    ],
  },
  'consumer-unit': {
    lead: 'Read it from the supply to the circuits: the main switch, the surge device, the residual-current devices, and after them one breaker for each circuit.',
    blocks: [
      { h: 'The order of devices', id: 'order' },
      {
        steps: [
          '**Main switch-disconnector** cuts L and N of the whole flat. Its supply side stays live.',
          '**Surge protective device** right after it, with the shortest possible wire to the PE bar. [^rst] [Phase lamps](phase-lamps) can follow it.',
          '**Residual-current devices**, one for each group of circuits, each with its own N bar.',
          '**Circuit breakers**, one for each circuit.',
          '**N and PE bars** gather the blue and the green and yellow conductors of the circuits.',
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
        p: 'With a single residual-current device a leak in the washing machine also puts out the light and the fridge. So the circuits are split into groups, each with its own device and its own N bar. When an N conductor lands on the bar of another group, both devices trip although the insulation is good.',
      },
      { h: 'Selectivity', id: 'selectivity' },
      {
        p: 'On a short in a socket the B16 of that socket should drop, not the pre-meter protection. Polish rules ask for this directly. [^building] Two breakers of similar ratings are not selective: with a large fault current the magnets of both act together. The tables of the maker give a sure choice.',
      },
      { h: 'Modules and the rail', id: 'modules' },
      {
        p: 'Devices clip onto a TH 35 rail. One module is 18 mm wide, the width of a single-pole breaker. [^eti] Count the modules of all devices and leave free space for further circuits.',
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
        text: 'A resident does nothing more after that. The covers of a consumer unit stay on unless you are qualified: before the main switch there is always voltage, even when the house is dark.',
      },
    ],
  },
  'phase-lamps': {
    lead: 'Three small lamps on the rail tell you whether all three lines reach the consumer unit. They take one module and save searching in the dark.',
    blocks: [
      { h: 'What they show', id: 'show' },
      {
        list: [
          '**Three are on**: L1, L2 and L3 reach the consumer unit.',
          '**One is off**: that line is missing. Some circuits work, and a three-phase motor hums and heats up. Disconnect it at once.',
          '**None is on**: no supply, the main switch is off, or the protection of the lamps has tripped.',
        ],
      },
      { h: 'Connection', id: 'wiring' },
      {
        figure: 'phaseLamps',
        caption:
          'The lamps take three lines from after the main switch through small protection of their own.',
      },
      {
        steps: [
          'Turn the main switch off, secure it and check that its outgoing side is dead.',
          'Clip the lamp unit onto the rail beside the switch.',
          'Join L1, L2 and L3 in the order printed on the case, and N to the N bar before the residual-current devices.',
          'Turn the supply on: all three should shine.',
        ],
      },
      {
        p: 'In its manual for the LK-713K, F&F asks for separate protection of up to 6 A when the protection before the lamps is 25 A or more. That model draws 1.7 mA at 3 × 230 V and takes conductors of up to 2.5 mm². [^fif] The reason is simple: the thin wire to the lamps needs protection matched to itself and not to the whole consumer unit.',
      },
      { symbols: ['phaseLamps', 'mcb3'] },
      { h: 'What they cannot show', id: 'limits' },
      {
        list: [
          'The phase sequence. With L1 and L2 swapped they shine just the same.',
          'A break in the N of a circuit after the lamps, or a break in PE.',
          'The value of the voltage. That takes a voltmeter on the rail, or a voltage monitoring relay that disconnects a motor by itself when a line is lost.',
        ],
      },
      {
        note: 'safety',
        text: 'A dark lamp does not prove that there is no voltage. It may have failed. Before touching, check every core with a two-pole tester.',
      },
    ],
  },
  rooms: {
    lead: 'In a kitchen power and separate circuits matter, in a bathroom the zones and 30 mA, in a child’s room the shutters of the sockets.',
    blocks: [
      {
        figure: 'plan',
        caption: 'A plan with installation symbols. Each of them is in the key below the drawing.',
      },
      { symbols: ['socket', 'switch1', 'switchTwoWay', 'push', 'lamp', 'mcb'] },
      { h: 'Hall', id: 'hall' },
      {
        list: [
          'The consumer unit usually hangs here. Do not build a wardrobe in front of it: the levers have to be within reach at once.',
          'In Poland a flat in a multi-family building must have a doorbell, with its push 0.8 to 1.2 m above the floor. [^building]',
          'A long corridor is the place for [two-way switching](lesson:twoWay) or a [motion sensor](lesson:motion).',
        ],
      },
      { lesson: 'bell' },
      { h: 'Kitchen', id: 'kitchen' },
      {
        list: [
          'Sockets for kitchen appliances have a separate circuit. [^building] A kettle, an oven and a dishwasher together easily exceed 16 A.',
          'An induction hob gets a circuit of its own, usually on two or three lines, as one line with B16 gives only 3680 W.',
          'Sockets over the worktop go beside the sink and the hob, not above them, so that the cable of a kettle hangs neither over water nor over a burner.',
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
          'Behind the television plan a socket for each device instead of one extension strip: a television, a decoder, a console, a router and speakers already make five plugs.',
          'A floor lamp is best fed from a socket controlled by a switch at the door. That is [allowed](symbols/socket).',
          'A ceiling light with two groups of bulbs is served by a [two-gang switch](lesson:twoGang).',
        ],
      },
      { h: 'Child’s room', id: 'child' },
      {
        list: [
          'Sockets with shutters: the holes open only when both pins of a plug go in together.',
          'A night lamp and a charger need a socket by the bed, so that no cable lies across the floor.',
          'A 30 mA residual-current device for these sockets is a requirement, not an extra. [^rcdUse]',
        ],
      },
      {
        note: 'limit',
        text: 'These are selected rules. The layout and the choice of accessories are set by the design, after the PN-HD 60364 series of standards.',
      },
    ],
  },
  accessories: {
    lead: 'The same switch is sold for a box in the wall and for screwing onto the surface. The box, the fixing and the sealing are what differs.',
    blocks: [
      { h: 'Flush and surface-mounted', id: 'kinds' },
      {
        figure: 'mounting',
        caption:
          'A flush accessory hides in a box, a surface one has a case of its own on the wall.',
      },
      {
        table: {
          caption: 'Which to choose',
          head: ['Feature', 'Flush', 'Surface'],
          rows: [
            ['Where', 'rooms, kitchen, hall', 'garage, cellar, workshop, outside wall'],
            [
              'Cable',
              'under plaster or in a hollow wall',
              'in clips, conduit or trunking on the wall',
            ],
            ['Box', 'separate, Ø 60 mm', 'not needed, the case is the box'],
            ['Sealing', 'usually IP20', 'often IP44 or more'],
            [
              'Fitting after a renovation',
              'the wall has to be cut',
              'no cutting, the cable stays visible',
            ],
          ],
        },
      },
      { h: 'The flush box', id: 'box' },
      {
        list: [
          'The 60 mm standard is the distance between the screws that hold a socket or a switch. [^boxes]',
          'Common depths in shops are about 41 mm (shallow), 61 mm (deep) and 81 mm (extra deep). A shallow one holds the mechanism alone, a deep one the connectors as well. [^boxes]',
          'A dimmer, a sensor and a control module need more room. Give them a deep box.',
          'The rim of the box should be level with the plaster. A box set too deep is saved by a spacer ring, one that sticks out has to be cut back. [^boxes]',
          'Plasterboard needs a box of its own, with claws that grip the board from behind. [^elbud]',
        ],
      },
      { h: 'Fitting a socket step by step', id: 'steps' },
      {
        steps: [
          'Switch the circuit off, secure it and check every core for voltage.',
          'Leave enough core in the box to pull the mechanism out in front of the wall.',
          'Strip to the length of the gauge on the mechanism. Connect PE first, then N, and L last.',
          'Pull every core. No bare copper may stick out of a terminal.',
          'Fold the cores into the depth of the box, push the mechanism in, level it and fix it with the screws of the box. Keep the spreading claws for boxes with no screws.',
          'Fit the frame, switch the circuit on and measure: L–N, L–PE, N–PE. PE continuity comes last.',
        ],
      },
      { h: 'Surface-mounted accessories', id: 'surface' },
      {
        list: [
          'Bring the cable in from below. Water then runs down it past the case and not inside.',
          'The gland has to fit the diameter of the cable. A loose one does not seal, so IP44 stays on paper only. [^elbud]',
          'Plug the openings you do not use.',
          'Outdoors a socket also needs a lid and a place sheltered from rain.',
        ],
      },
      { h: 'What IP44 means', id: 'ip' },
      {
        p: 'The first 4: nothing thicker than 1 mm gets inside. The second 4: the case stands splashes from every side. IP55 already stands a jet of water. [^elbud] In a bathroom sealing alone is not enough, as 230 V sockets have to be outside the zones. [^bathroom]',
      },
      { symbols: ['switch1', 'switch2', 'switchTwoWay', 'switchInter', 'dimmer', 'socket'] },
      { lesson: 'socket' },
    ],
  },
  'underground-cables': {
    lead: 'A cable to a garage, a gate or a summer house lies 70 cm deep, in sand and under blue tape. The Polish standard N SEP-E-004 describes it.',
    blocks: [
      { h: 'The trench in section', id: 'trench' },
      {
        figure: 'trench',
        caption:
          'A trench to scale for a cable up to 1 kV outside farmland, after N SEP-E-004. [^cables]',
      },
      { h: 'Depth', id: 'depth' },
      {
        table: {
          caption:
            'The smallest depth of a cable up to 1 kV, from the surface of the ground to the top of the cable',
          head: ['Where', 'Depth', 'Source'],
          rows: [
            ['Garden, lawn', '70 cm', 'N SEP-E-004 [^cables]'],
            ['Under a pavement: supply of lighting and signals', '50 cm', 'N SEP-E-004 [^cables]'],
            ['Field, forest, wooded land', '100 cm', 'standard of Enea Operator [^enea]'],
          ],
        },
      },
      {
        p: 'A cable may lie less deep only where the depth cannot be kept, for example at the entry to a building or on the way round a pipe. On that stretch it has to lie in a protective duct. [^enea]',
      },
      { h: 'The order of work', id: 'steps' },
      {
        steps: [
          'Check on a map and with the owners of networks what already lies in the ground. Dig by hand near crossings.',
          'Dig the trench and take stones and rubble off its bottom.',
          'Pour in **10 cm of sand**. In sandy ground a cable may lie straight on the bottom. [^cables]',
          'Lay the cable loosely, in a slight wave, with no pull and no sharp bends.',
          'Cover it with another **10 cm of sand** and tamp it. [^cables]',
          'Add native soil and lay **blue tape 25 to 35 cm above the cable**, along the whole route. [^cables]',
          'Put markers on the cable every 10 m, at joints and at crossings. [^cables]',
          'Before filling in, take photographs and measure the route from fixed points. Test the insulation of the cable too.',
        ],
      },
      { h: 'The tape', id: 'tape' },
      {
        p: 'Blue means a cable up to 1 kV, red above 1 kV. [^cables] The tape has to be wider than the cables under it: Enea wants it to stick out by at least 5 cm on each side. [^enea] It does not stop a spade, it warns that a cable is below.',
      },
      { h: 'Distances', id: 'distances' },
      {
        table: {
          caption:
            'The smallest distances of a cable up to 1 kV in the ground after N SEP-E-004 [^enea]',
          head: ['From what', 'At a crossing, vertical', 'Side by side, horizontal'],
          rows: [
            ['Another cable up to 1 kV', '15 cm', '5 cm'],
            ['Water, sewage or heating pipe', '25 cm + pipe diameter', '25 cm + pipe diameter'],
            ['Wall of a building, foundation', 'no crossing', '50 cm'],
            ['Tank of gas or fuel', 'no crossing', '200 cm'],
          ],
        },
      },
      {
        p: 'Smaller gaps are possible in a duct and after an agreement with the owner of the other service. A gas pipe has a controlled zone of its own, so ask the network owner. [^enea]',
      },
      { h: 'Which cable', id: 'cable' },
      {
        list: [
          'The ground takes a cable with a sheath made for it, for example the Polish YKY 0.6/1 kV. YDY wiring cable is not fit for that.',
          'Choose the size from the capacity and from the voltage drop. Over 40 m to a garage the drop decides more often; work it out in the [calculator](calculators#drop).',
          'A circuit to a garden or a garage with sockets gets a 30 mA residual-current device. [^rcdUse]',
          'Take the cable through a wall in a duct that slopes outwards, and seal it.',
        ],
      },
      {
        note: 'limit',
        text: 'We quote N SEP-E-004 after papers of a cable maker and of a network operator, as the standard itself is sold. The tables of the operator refer to its 2004 edition, so check them in the current edition before any work.',
      },
    ],
  },
  measurements: {
    lead: 'A lamp shines with a broken PE too. Whether the protection will act is seen only in the report of the measurements.',
    blocks: [
      { h: 'Before anybody touches a conductor', id: 'before' },
      {
        p: 'Polish rules give the order of steps before work on switched-off equipment. [^work] The steps are not reordered and not skipped.',
      },
      {
        steps: [
          'Switch the supply off and secure it against being switched on again.',
          'Mark the place of disconnection with a “Do not switch on” sign, because someone is already looking for the reason of the dark.',
          'Check every core for voltage, with a tester tried a moment earlier on a live socket.',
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
        text: 'Some measurements are made with the voltage on. They are made by a person whose certificate covers measurements, with a sound and checked meter.',
      },
    ],
  },
  faults: {
    lead: 'Start with three questions: which device dropped, when, and what was switched on at the time.',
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
              'A socket works only while a switch is on',
              'a socket fed through a switch, which is allowed, for example for a floor lamp',
              'this is not a fault: label the socket, and try [such a circuit](lesson:switchedSocket) yourself',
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
        p: 'These faults show no symptoms. Only an inspection and measurements find them.',
      },
      {
        list: [
          '**A switch in the N conductor**: the lamp goes out, but its holder is live.',
          '**No PE**: the kettle heats just as well, but nothing switches off when it fails.',
          '**A breaker too large for a thin cable**: nothing drops, and the insulation in the wall ages and crumbles.',
        ],
      },
      { lesson: 'neutral' },
      { h: 'What not to do', id: 'dont' },
      {
        list: [
          'Do not fit a larger breaker because the present one drops. It protects the cable, and the cable has not changed.',
          'Do not remove a residual-current device because it is a nuisance. Look for the leak.',
          'Do not join PE to N in a socket of a three-wire installation (TN-S). The exception is an old installation with a PEN conductor: there the pin and N have to be joined, but PEN enters the protective terminal first and N gets a bridge. [^measuring]',
        ],
      },
    ],
  },
  tools: {
    lead: 'A two-pole voltage tester, a multimeter, a wire stripper, a crimping tool and screwdrivers for 1000 V. And three things that should not be in the box.',
    blocks: [
      { h: 'Checking for voltage', id: 'voltage' },
      {
        list: [
          '**Two-pole voltage tester**: two probes, shows the voltage between two points. This is what confirms that there is no voltage.',
          '**Neon screwdriver**: glows at a line, but also stays dark when you stand on good insulation or when its lamp has failed. It never confirms that there is no voltage.',
          '**Contactless tester**: helps to find the route of a cable. It reacts to a field, so it does not settle whether you may touch.',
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
