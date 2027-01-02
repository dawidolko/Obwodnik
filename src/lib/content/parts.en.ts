/*
 * What each part is for, how it is wired and checked, the usual mistake and
 * how to recognise it, in English. The Polish file has the same parts and the
 * same extra blocks; a unit test compares the two.
 */
import type { PartType } from '../sim/types.ts';
import type { PartGuide } from './parts.ts';

export const PARTS_EN: Record<PartType, PartGuide> = {
  supply1: {
    uses: 'The line that comes from the meter to the consumer unit. Three conductors: L, N and PE. There is 230 V between L and N, and almost nothing between N and PE in a healthy installation.',
    wiring:
      'L to terminal 1 of the main switch, N to terminal 3, PE straight to the PE bar. No device interrupts the protective conductor.',
    check:
      'With a two-pole tester: L–N 230 V, L–PE 230 V, N–PE about zero. If L–N shows 230 V and L–PE nothing, the PE conductor is broken.',
    mistake:
      'A load joined straight to the supply with no breaker. On a short only the pre-meter protection acts and the whole flat goes dark.',
    look: 'Three cores: brown, black or grey is the line, blue is N, green and yellow is PE.',
    sources: ['zpe', 'grid'],
  },
  supply3: {
    uses: 'Feeds homes with a large hob, a heat pump or a motor. Single-phase circuits are spread over the three lines so that none carries much more than the others.',
    wiring:
      'L1, L2 and L3 to terminals 1, 3 and 5 of a three-pole device, N to terminal N, PE to the PE bar. A 230 V circuit takes one line and N.',
    check:
      'Three readings to N should give 230 V each, and three between lines 400 V each. Phase sequence is checked separately, with a sequence tester, as it sets the direction of a motor.',
    mistake:
      'A 230 V load between two lines. It gets 400 V and burns out. The same happens all over a flat when the N of a three-phase supply breaks.',
    look: 'Five cores: brown L1, black L2, grey L3, blue N and green and yellow PE.',
    sources: ['grid', 'zpe'],
  },
  meter: {
    uses: 'Counts the energy used in kilowatt-hours, and the bill follows from it. The main meter belongs to the network operator. The same kind of device on a rail, after the main meter, works as a submeter for a garage, a heat pump or a rented room.',
    wiring:
      'The line from the pre-meter protection enters L and leaves at L′ for the main switch. N passes the second pair of terminals the same way. PE goes past the meter. The terminal numbers are on the diagram under the cover.',
    check:
      'Switch off every circuit in the flat: the pulse light should stop blinking. If it goes on, something draws current before the breakers or one circuit was left on.',
    mistake:
      'Breaking the seal “just to move a wire”. Only the operator may touch the main meter and the protection before it, and work that needs a seal removed has to be agreed with them.',
    look: 'A display with kWh, a light marked with a number of pulses per kilowatt-hour and a seal on the terminal cover.',
    sources: ['building', 'stoen'],
  },
  isolator: {
    uses: 'The main switch of a flat, the first device in the consumer unit. One movement cuts L and N of all circuits: before work in the unit, after a flood, before a longer journey.',
    wiring:
      'L from the meter to 1, from 2 on to the other devices. N to 3, from 4 on along the N path. PE goes past the switch.',
    check:
      'With the lever at 0, check that terminals 2 and 4 are dead, not 1 and 3: the supply side always stays live.',
    mistake:
      'Taking it for protection. A switch-disconnector has no release, so it does nothing on a short or an overload.',
    look: 'A wide lever with I and 0, a number of amperes with no letter B, C or D, and a contact symbol with a ring and a bar.',
    sources: ['symbols'],
  },
  mcb: {
    uses: 'Protects the cable of one circuit against a short and an overload. Lighting usually gets B10 on 1.5 mm² cable, sockets B16 on 2.5 mm².',
    wiring:
      'The line to terminal 1, from terminal 2 to the circuit. N and PE go past the device to their bars. A row of breakers is best fed by a comb busbar instead of a chain of wires.',
    check:
      'The lever has dropped: unplug the loads and reset it once. It trips at once, so the short is in the cable. It holds and trips after a quarter of an hour, so the circuit is overloaded.',
    mistake:
      'Replacing B16 with B25 because the old one trips. A 2.5 mm² cable in conduit on a wall carries 23 A for long, so it heats up before a B25 acts.',
    look: '18 mm wide, one lever and a mark such as B16: the letter is the characteristic, the number the rated current.',
    sources: ['eti', 'elpar'],
  },
  mcb3: {
    uses: 'Protects a three-phase circuit: a power socket, a motor, a hob. A short on one line switches all three off.',
    wiring:
      'L1, L2, L3 to 1, 3, 5, the load to 2, 4, 6. Keep the order of the lines all the way, as swapping two reverses a motor.',
    check:
      'Once on, measure 400 V between every pair of outputs: 2–4, 4–6 and 2–6. Nothing on one pole means a bad contact or a missing line at the input.',
    mistake:
      'Three separate breakers instead of one three-pole device. When one trips, the motor stays on two lines, hums and heats up.',
    look: 'Three modules in one case, 54 mm, with the levers joined into one.',
    sources: ['eti'],
  },
  motorSwitch: {
    uses: 'A three-pole, manually operated switch for direct starting, stopping and protection of three-phase and single-phase AC motors at line-to-line voltages up to 690 V. It has an adjustable overload release and a short-circuit release that does not act below 11 times the setting, so it lets through the start of a cage motor drawing 3 to 10 times the setting for 2 to 15 s. It also opens the circuit when one phase is lost.',
    wiring:
      'Three lines from the supply to the upper terminals and from the lower ones to the motor or a contactor; the exact terminal marks are given in the data sheet of the given device. Set the dial to the rated current from the motor nameplate. Over the whole MS18 series settings run from 0.10 to 18 A, and the model on the bench offers a few positions within that range. In the model all three poles have to carry current, because an empty pole counts as a lost phase.',
    check:
      'After setting the nameplate current, check the voltage on all three outputs when switched on and compare the currents in the three lines. At what multiple of the setting and after what time the overload or phase-loss release acts is given in the data sheet of the given device.',
    mistake:
      'Setting the dial with a margin “for starting” instead of the motor nameplate current. A properly chosen overload release does not act before a normal start ends, while too high a setting leaves the windings unprotected.',
    look: 'A device for a TH 35 rail with two push buttons and a round dial showing the current setting in amperes.',
    sources: ['motorSwitch'],
  },
  fuse: {
    uses: 'At home you meet it in the service connection, before the meter and in old boards with screw caps. The element inside the link melts on a short or a long overload.',
    wiring:
      'In a screw-type base the supply comes to the bottom contact and the outgoing wire leaves from the thread. With the cap out, the thread is then dead.',
    check:
      'The coloured indicator has dropped off, so the element has melted. A continuity test of the link taken out of its base makes it certain.',
    mistake:
      'Wire wound round a blown link. It does not melt at the same current and the circuit has no protection left. Fit a new link of the same rating and characteristic.',
    look: 'A porcelain cylinder with metal ends, marked gG or, on older ones, gL, and a current in amperes.',
    sources: ['measuring'],
  },
  rcd2: {
    uses: 'Protects people in single-phase circuits. It compares the current in L with that in N and trips when the difference reaches 30 mA. Required for sockets up to 20 A and for bathrooms. Type AC detects only sinusoidal alternating current, type A also pulsating direct current and tolerates smooth direct current up to 6 mA without losing sensitivity, and type B also reacts to smooth direct current and alternating current superimposed on smooth direct current.',
    wiring:
      'L to 1, from 2 to the breakers. N to the upper terminal N, from the lower one to a separate N bar of this group. PE goes past the device.',
    check:
      'Press TEST with the power on, it should trip. ABB advises a test every six months. The tripping current and time need an instrument, the button does not check them.',
    mistake:
      'Using it instead of a breaker. On a short between L and N the whole current returns through the device, there is no difference and nothing trips. You need both.',
    look: 'Two modules, a T or TEST button, 30 mA or 0.03 A, and the symbol of type AC, A or B.',
    sources: ['rcdUse', 'abb', 'hager', 'beama'],
  },
  rcd4: {
    uses: 'The same for three lines: the currents in L1, L2, L3 and N should add up to zero. It stands before a group of breakers or before one three-phase circuit. As in the two-pole version, type AC sees only sinusoidal alternating current, type A also pulsating current with smooth direct current up to 6 mA, and type B smooth direct current as well.',
    wiring:
      'Lines to 1, 3, 5, out at 2, 4, 6. N passes its own pair of terminals and goes to the N bar of this group only.',
    check:
      'The TEST button works as on a two-pole device. If it trips for no reason, disconnect the circuits one by one, each with its N, and look for the one whose removal makes the device hold.',
    mistake:
      'The N of a load in the bar of another group. The current returns beside the device, a difference appears with the first appliance and it trips although the insulation is good.',
    look: 'Four modules, four terminals at the top and four at the bottom, one lever and a TEST button.',
    sources: ['zpe', 'hager', 'beama'],
  },
  spd: {
    uses: 'Leads short voltage peaks from lightning and switching in the network to earth. Normally it does not conduct; at a peak it joins L and N to PE for microseconds. Polish regulations require one in the installation of a building.',
    wiring:
      'Right after the main switch and before the residual-current devices: L and N at the top, PE from the bottom straight to the PE bar. Both leads together should be at most 0.5 m.',
    check:
      'Look at the window of each cartridge, also after a storm. Green means good, red means a new cartridge of the same kind. Take the cartridges out for an insulation test, as they spoil the reading.',
    mistake:
      'A long wire to the PE bar, coiled up. The fast rising current makes an extra voltage on it that reaches the appliances although the device works.',
    look: 'Two or four removable cartridges with status windows, marked T1, T2 or T1+T2, and the symbol of a box with an arrow.',
    sources: ['building', 'rst', 'dehn'],
  },
  phaseLamps: {
    uses: 'Three small lamps on the rail show whether all three lines are present in the consumer unit. When half the house is dead, you see at once which line is missing.',
    wiring:
      'L1, L2 and L3 from after the main switch, through their own protection of up to 6 A, to the three upper terminals. A shared N to the lower one. Without N the lamps cannot show the voltage of each line.',
    check:
      'All three should shine evenly. If one is out, look at its protection first, then measure that line to N.',
    mistake:
      'Taking a dark lamp as proof that there is no voltage. The lamp may have failed. Absence of voltage is confirmed with a two-pole tester.',
    look: 'One module with three lights one above another: red, yellow and green, or all of one colour. On the bench it is drawn wider to make room for the terminals.',
    sources: ['fif'],
  },
  busN: {
    uses: 'Gathers the neutral conductors of the circuits. Every residual-current device needs a separate N bar after it.',
    wiring:
      'One terminal to the N that leaves the residual-current device, the rest to the circuits of that group. One conductor under one screw, unless the maker allows more.',
    check:
      'With the supply off and the N of the device disconnected, a meter must find no path between the bars of two groups. If it does, their N conductors are joined in some box.',
    mistake:
      'A bridge between the bar after a residual-current device and the N before it. Part of the current goes past the device and it trips.',
    look: 'A brass bar with screws in a blue holder.',
  },
  busPE: {
    uses: 'Joins the protective conductors of all circuits to the main earthing bar of the building. One PE bar is enough for all groups.',
    wiring:
      'PE from the supply to one terminal, the PE of every circuit to the others, even where a lamp without a protective terminal hangs today. No switch may stand in series with PE.',
    check:
      'Continuity from the bar to the pin of every socket, with a current of at least 0.2 A. A loose screw on the bar takes protection from a whole circuit while everything goes on working.',
    mistake:
      'Joining it to the N bar after the point where PEN is split. The working current then runs through the green and yellow conductor and through metal cases.',
    look: 'A bar like the one for N, but in a green or green and yellow holder with the earth sign.',
    sources: ['networks', 'measuring'],
  },
  rail: {
    uses: 'Holds the devices in a consumer unit. Space is counted in modules of 18 mm: a single-pole breaker takes one, a four-pole residual-current device four.',
    wiring:
      'It joins no current paths. A device hooks on at the top and is pressed on at the bottom; to take it off, pull the catch with a screwdriver.',
    check: 'Pull the device towards you: it should sit firmly, with no play to the sides.',
    mistake:
      'A consumer unit chosen to the last module. The next circuit, a surge device or phase lamps have nowhere to go, so leave free space.',
    look: 'A steel strip 35 mm wide with bent edges and long holes, marked TH 35.',
    sources: ['eti'],
  },
  joint: {
    uses: 'Joins conductors of one role in a box: all N, all PE, the permanent line or the switched line. Choose a size equal to the number of cores, for example a three-way one where one wire splits into two.',
    wiring:
      'Lift the lever, strip the core to the length shown on the case, push it in to the stop, close the lever. All ways are joined, so the order does not matter.',
    check:
      'Pull every core on its own. Through the clear case you can see whether the copper reached the end and whether the insulation is not under the clamp.',
    mistake:
      'L and N in one connector is a short. The switched line in the connector of the permanent line is not a short, but the lamp stays on all the time.',
    look: 'A block with two to eight holes in a row, with levers or push-in. The range of sizes and the kind of core, solid, stranded or both, is printed on the side.',
    more: [
      {
        title: 'Solid or stranded',
        text: 'Push-in connectors are made for solid cores. Stranded ones need the lever type, which takes both kinds. The print on the case decides about the size and the number of ways.',
      },
    ],
    sources: ['elbud'],
  },
  switch1: {
    uses: 'One lamp controlled from one place: a room, a bathroom, a closet. The rocker closes or opens one contact.',
    wiring:
      'The permanent line to L, from the terminal with an arrow a wire to the lamp. N and PE are joined in the box and go straight to the lamp, past the switch.',
    check:
      'Turn the light off and test the lamp holder: between L of the lamp and PE there must be nothing. If there is 230 V, the switch interrupts N.',
    mistake:
      'The switch in the N conductor. The lamp goes out, but its holder stays live and waits for whoever changes the bulb.',
    look: 'One rocker, a terminal L and one with an arrow at the back. On a plan a circle with one stroke and one hook.',
    sources: ['measuring', 'symbols'],
  },
  switch2: {
    uses: 'Two rockers in one box: two groups of bulbs in a chandelier or two lamps, for example on the ceiling and over a mirror.',
    wiring:
      'The permanent line to the common L. From 1 and 2 two separate wires to L1 and L2 of the lamp, best black and grey. N and PE are shared and stay out of the switch.',
    check:
      'Each rocker should work alone, whatever the other does. If the right one works only with the left one on, the line is on 1 instead of L.',
    mistake:
      'Swapping L with an output. On some switches L is on another side than the outputs, so read the marks on the mechanism instead of guessing.',
    look: 'Two narrow rockers, L and two outputs at the back. In tables of symbols it is listed as a series switch.',
    sources: ['symbols'],
  },
  switchTwoWay: {
    uses: 'Works in a pair: the foot and the head of the stairs, two ends of a corridor, the door and the bed. Each of the two changes the state of the lamp, in any order.',
    wiring:
      'The permanent line to P of the first switch. Terminals 1 and 2 of both switches joined by a pair of wires. From P of the second switch a wire to the lamp.',
    check: 'Go through all four combinations. Every flip should turn the lamp on or off.',
    mistake:
      'The wire of P on terminal 1 or 2. The lamp works only in some positions. When replacing a switch, mark the wire from the old P first.',
    look: 'Like a plain switch at the front, three terminals at the back. P is often of another colour or set apart. On a plan a circle with two strokes in opposite directions.',
    sources: ['symbols'],
  },
  switchInter: {
    uses: 'The third and every further place to control one lamp. It stands between two two-way switches: a long corridor, stairs with a landing, a bedroom with two switches by the bed.',
    wiring:
      'The pair from the first two-way switch to 1 and 2, the pair to the last one from 3 and 4. Neither the line nor the lamp is joined to it directly.',
    check:
      'With a continuity tester: in one position it joins 1–3 and 2–4, in the other 1–4 and 2–3. Makers number the terminals in different ways, so compare with the diagram on the box.',
    mistake:
      'Mixed pairs, for example the wires of one side on 1 and 3. In one position the lamp will not light at all.',
    look: 'One rocker at the front, four terminals at the back, usually with pairs of arrows in and out. On a plan a circle with four strokes.',
    sources: ['symbols'],
  },
  push: {
    uses: 'A contact closed only under a finger: a doorbell, a staircase timer, an impulse relay. In Polish blocks of flats a bell push is mounted 0.8 to 1.2 m above the floor.',
    wiring:
      'It goes into a gap in one conductor. For an 8 V bell on the low side of the transformer, for a staircase timer between L and terminal S. Terminals 1 and 2 can be swapped.',
    check: 'A continuity tester on 1 and 2: a path only while it is pressed.',
    mistake:
      'A plain switch in place of the push. The bell rings without end and a staircase timer does not count its time.',
    look: 'A rocker that springs back, with a bell, a bulb or a key on it. On a plan two circles, one inside the other.',
    sources: ['building', 'symbols'],
  },
  dimmer: {
    uses: 'Takes the place of a switch in the same box and sets the brightness. It suits lamps that their maker calls dimmable.',
    wiring:
      'The permanent line to L, the terminal with an arrow to the lamp. N straight to the lamp. Some dimmers need N as well; the diagram on the case says so.',
    check:
      'Add up the power of the lamps and compare it with the range on the mechanism: it should fit between the lowest and the highest value.',
    mistake:
      'An ordinary LED bulb on a dimmer. It flickers, buzzes or shines only at the end of the scale. You need a dimmable lamp and a dimmer for LED.',
    look: 'A knob or a push button, and on the mechanism a range in watts and symbols of the lamps it can handle.',
    sources: ['symbols'],
  },
  motion: {
    uses: 'Turns the light on when someone enters its field of view: an entrance, a garage, a hall, a staircase. It turns it off after the set time.',
    wiring:
      "A permanent L and N feed the electronics, and output L' passes the line to the lamp. The lamp has its own N and PE.",
    check:
      'For the tests set the shortest time and the highest light level, so it reacts in daylight too. Choose the proper settings afterwards.',
    mistake:
      'A sensor in place of a plain switch, in a box with no N conductor. The electronics have no supply and the light never comes on.',
    look: 'A milky lens and small knobs for time (TIME) and light level (LUX).',
  },
  socket: {
    uses: 'Feeds appliances with a plug. Socket circuits up to 20 A are protected by a 30 mA residual-current device, and in a Polish flat general, kitchen and bathroom sockets have separate circuits.',
    wiring:
      'Seen from the front with the pin up: the line to the left contact, N to the right one, green and yellow to the pin. An ordinary socket gets the permanent line from a breaker. A socket may also be fed through a switch, for example for a floor lamp: the switch then interrupts L only, and N and PE go straight through.',
    check:
      'L–N 230 V, L–PE 230 V, N–PE about zero. Then PE continuity and the fault loop with an installation tester, and finally the TEST button of the residual-current device.',
    mistake:
      'A bridge between PE and N in a three-wire installation (TN-S). Part of the working current then runs through PE, so the residual-current device trips. Without one the fault shows no sign until somebody measures the installation.',
    look: 'A round recess with two holes and a pin. The Schuko version has two clips at the sides instead of the pin.',
    more: [
      {
        title: 'Line on the left: custom or rule',
        text: 'It is accepted practice in Poland, not a requirement we could find in the regulations. A document on measurements by SEP, the association of Polish electricians, gives the line on the left contact as the recommended way, because it makes testing easier. Safety must not depend on it, as a Schuko plug fits both ways round.',
      },
      {
        title: 'An old installation with PEN',
        text: 'In a TN-C system there are two conductors: L and PEN. There the pin has to be joined to N, but in a fixed order: PEN to the protective terminal first, and only from there a bridge to N. If the bridge comes loose, the appliance stops and someone repairs it. The other way round it goes on working while its case loses protection. A residual-current device is not used in TN-C, and new circuits are not made this way.',
      },
      {
        title: 'A socket with a switch',
        text: 'A socket controlled by a wall switch is allowed and handy for floor lamps and Christmas lights. The switch has to suit the current of the socket, and a label on the socket keeps anyone from plugging a fridge into it. It has a symbol of its own on a plan: a socket with the slanted stroke of a switch.',
      },
    ],
    figures: [
      {
        id: 'socketFront',
        caption:
          'A socket from the front, pin up. From the back, while wiring it, the sides are reversed.',
      },
      {
        id: 'socketTnc',
        caption:
          'The order of terminals in an old TN-C installation, and three separate cores in TN-S.',
      },
    ],
    sources: ['measuring', 'rcdUse', 'networks', 'legrand'],
  },
  lamp: {
    uses: 'A light fitting. All fittings of a circuit are in parallel, so each gets 230 V and one failure does not put out the rest.',
    wiring:
      'The switched wire to L, blue to N, green and yellow to PE. In a screw holder the line goes to the centre contact and N to the thread.',
    check:
      'With the switch off there must be no voltage at terminal L. Then test continuity from the metal case to PE.',
    mistake:
      'Green and yellow left loose, because “the lamp works anyway”. If the insulation fails, the metal fitting stays live and nothing trips. PE may stay unused only at a class II fitting, closed in a connector.',
    look: 'A block with terminals L, N and the earth sign. A class II fitting shows two squares and has no PE terminal.',
    sources: ['measuring', 'symbols'],
  },
  chandelier: {
    uses: 'A lamp with two groups of bulbs: sometimes a part shines, sometimes all of it.',
    wiring:
      'L1 and L2 to the two outputs of a two-gang switch, N shared, PE to the metal frame. So two line wires run from the switch to the ceiling, and the cable has four cores.',
    check: 'Left rocker, right rocker, both: first group, second group, everything.',
    mistake:
      'L1 and L2 in one connector because only one line core reaches the ceiling. Both groups shine together and the second rocker does nothing.',
    look: 'Several holders on one frame and a block with two line wires.',
  },
  heater: {
    uses: 'A large load that works for hours. A 2000 W heater draws 8.7 A, more than half of what a B16 circuit gives.',
    wiring:
      'L, N and PE. PE is joined to the metal case. A heater fixed in place gets a circuit of its own.',
    check:
      'PE continuity to the case, then insulation between L and N joined together and PE. A damp element leaks and the residual-current device trips.',
    mistake:
      'Two heaters in one extension strip. Together 4000 W, or 17.4 A: a B16 breaker puts up with it for long while the plug and the strip melt.',
    look: 'A metal case with a grille or fins. The plate gives the power in watts and the protection class.',
    sources: ['elpar'],
  },
  motor: {
    uses: 'Drives a saw, a compressor, a pump, a fan. It starts on its own, as three lines make a turning field.',
    wiring:
      'U, V, W to three lines through a breaker and a contactor, PE to the case. N is not needed. Whether the windings are joined in star or delta follows from the voltages on the plate.',
    check:
      'Switch it on briefly and look at the direction. To reverse it, swap any two lines. The current in the three conductors should be alike.',
    mistake:
      'Only a circuit breaker and no motor protection. With one line missing the motor hums and heats up, and the breaker may not notice.',
    look: 'A finned body, a box with six terminals and a plate: power, voltages, current, speed, cos φ.',
  },
  motor6: {
    uses: 'Drives machines that are joined to suit the network or started with a star-delta starter.',
    wiring:
      'The lines to U1, V1, W1 and PE to the case. In star the links join W2, U2 and V2. In delta they join U1 with W2, V1 with U2 and W1 with V2. With three contactors the links are taken off.',
    check:
      'Compare the plate with the network. At 400 V a 230/400 V motor goes in star and a 400/690 V motor in delta. The currents in the three lines should be alike.',
    mistake:
      'A 230/400 V motor in delta on a 400 V network. The windings get 400 V in place of 230 V and burn out.',
    look: 'Under the lid of the box are two rows of studs, W2, U2, V2 and U1, V1, W1, with three links on them.',
    sources: ['sew'],
  },
  relay: {
    uses: 'A small signal switches a separate circuit: control of a gate, a boiler, lights from a central unit.',
    wiring:
      'The coil on A1 and A2, at the voltage printed on the case. A change-over contact: 11 common, 14 closes when the coil is fed, 12 opens.',
    check:
      'With no voltage a meter shows a path 11–12, with the coil fed 11–14. You also hear a quiet click.',
    mistake:
      'The load on 12 instead of 14. The circuit works the other way round: on while the coil has no voltage.',
    look: 'A rail module or a clear cube in a base, with a diagram of the contacts, the coil voltage and the contact current.',
  },
  stairTimer: {
    uses: 'A staircase, a cellar, a garage: one pulse from any button turns the light on for the set time.',
    wiring:
      'A permanent L and N, the buttons in parallel between L and S, the output with an arrow to the lamp. There can be many buttons, as they carry only a signal.',
    check:
      'Press, time how long the light stays on and compare it with the setting. Test every button on its own.',
    mistake:
      'Feeding the timer through the button. The light goes out on release, as the timer loses its supply.',
    look: 'One module with a time knob, sometimes with a “permanent light” switch. Every maker marks the terminals in its own way.',
  },
  stepRelay: {
    uses: 'Light from three places or more: a corridor, stairs, a large room. Each press of any button turns the lamp over.',
    wiring:
      'The buttons in parallel between the line and A1, A2 to N. The line from the breaker to 1, terminal 2 to the lamp. A button needs only two cores.',
    check:
      'Press each button twice: the lamp should come on and go out. After a power cut the contact stays where it was, so the light may come back by itself.',
    mistake:
      'An ordinary switch in place of a button. The coil stays live and warms up, and the light cannot be changed from the other places.',
    look: 'One module on the rail, often with a small lever for the hand and an I/O window. There are also small ones that fit in a box.',
  },
  contactor: {
    uses: 'Switches large loads with a small current: a motor, a boiler, heating, the lights of a hall.',
    wiring:
      'Lines to 1, 3, 5, the load to 2, 4, 6. The coil A1–A2 from a control circuit with its own breaker. Contact 13–14 in parallel with the START button holds the coil after the button is released. Contact 21–22 is closed at rest and serves as an interlock: while this contactor works, the coil of the other one gets no voltage.',
    check:
      'Compare the coil voltage on the case with the control voltage: 24 V and 230 V look the same from outside. When it closes there should be a clear knock and no loud buzzing.',
    mistake:
      'The full motor current through a wall switch instead of a contactor. The arc burns its contacts after a few operations.',
    look: 'A wider module with terminals A1 and A2 and three paths 1–2, 3–4, 5–6. The case shows the utilisation category, for example AC-3 for motors.',
    sources: ['symbols'],
  },
  bellTransformer: {
    uses: 'Turns 230 V into a safe 8 V for a bell and separates the button at the door from the mains.',
    wiring:
      'The 230 V winding to L after a breaker and to N. The 8 V circuit: terminal, button, bell, second terminal. The 8 V circuit runs in a cable of its own.',
    check: 'With no load the output is a little above 8 V, and lower while the button is pressed.',
    mistake: 'The sides swapped, so 230 V on the 8 V terminals. The winding burns out at once.',
    look: 'A rail module marked 230 V~ / 8 V~, with its power in VA and separate marks on both sides.',
  },
  bell: {
    uses: 'The bell at the door of a flat. In Polish blocks of flats a doorbell installation is required.',
    wiring:
      'One terminal to the button, the other to the transformer. Either way round, as the current alternates.',
    check:
      'No sound: measure the voltage at the terminals with the button pressed. 8 V there means the bell is at fault. Nothing there means the button or the transformer.',
    mistake: 'An 8 V bell joined to 230 V. The coil burns out.',
    look: 'A metal dome with a hammer or a closed case. The voltage is on the plate, as there are 230 V bells too.',
    sources: ['building'],
  },
  battery: {
    uses: 'A safe source for first circuits. At 9 V no dangerous current flows through dry skin.',
    wiring:
      'Plus to the start of the circuit, minus to its end. The current flows one way, so polarity matters to a diode and a buzzer.',
    check:
      'Under load a fresh 9 V battery holds almost 9 V. If the voltage sags when the diode lights, it is spent.',
    mistake:
      'Plus joined to minus. The battery heats up and drains in minutes. Do not carry it loose in a pocket with keys.',
    look: 'A block with two snaps at one end: the smaller is plus, the larger minus.',
  },
  resistor: {
    uses: 'Limits the current of a diode. With a 9 V battery and a 2 V diode, 470 Ω leaves about 15 mA.',
    wiring: 'In series with the diode, on either side. Either way round.',
    check: 'Read the bands, then measure the part out of the circuit with an ohmmeter.',
    mistake:
      'The resistor in parallel with the diode. It limits nothing then and the diode burns out.',
    look: 'A small cylinder with four or five bands. Yellow, violet, brown is 470 Ω.',
    sources: ['resistors'],
  },
  led: {
    uses: 'An indicator and a light in battery circuits. It shines only with the right polarity.',
    wiring:
      'The longer leg (anode) towards plus, the shorter one (cathode) to minus, always with a resistor in series.',
    check: 'A multimeter on diode test: a faint light one way, nothing the other way.',
    mistake:
      'A diode straight on 9 V. Its voltage hardly rises while the current rises a lot, and it burns out in a fraction of a second.',
    look: 'A coloured 5 mm lens, two legs, a flat on the rim at the minus side.',
  },
  button: {
    uses: 'A button for a breadboard: it closes a low-voltage circuit while you hold it.',
    wiring: 'In series with the load, on the plus or the minus side. Terminals 1 and 2 are equal.',
    check:
      'With an ohmmeter: a path only while pressed. In the version with four legs two pairs are joined for good.',
    mistake:
      'Two legs of the joined pair used as the contact. The circuit is then closed all the time.',
    look: 'A square 6 × 6 mm block with a round plunger and four legs.',
  },
  buzzer: {
    uses: 'A sound signal in a battery circuit. It has its own generator inside, so direct current is enough.',
    wiring:
      'Plus to plus, minus to minus. It needs no resistor if the voltage is within the range on the case.',
    check: 'Silence usually means swapped poles. Turn the wires round.',
    mistake: 'A buzzer in series with a diode. They share the voltage and neither works properly.',
    look: 'A black cylinder with a hole in the middle and a plus sign by one leg.',
  },
};
