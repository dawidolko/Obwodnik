/*
 * Explains a circuit: takes the wiring, the simulated result and the events
 * and returns coded findings with the parts they concern. The texts live in
 * the language files under "diag"; this module decides only what is true.
 *
 * Findings come in three grades: danger (someone could be hurt or something
 * could burn), warning (wrong or bad practice) and info (why nothing happens
 * yet). An empty list on a complete circuit means nothing was found, not that
 * a real installation would be safe.
 * DROP_LIMIT: The largest voltage drop from the meter to a load in percent, from the same catalogue. It is
 * read only where both ends of a load lead to the supply through contacts, so loads in a row do not count.
 * CAPACITY: Long-term current of copper conductors in a conduit on a wall, two loaded conductors, 30 degrees
 * Celsius: from the cable maker Elpar's catalogue, see the sources page. It is the more cautious of its two
 * on-wall columns.
 */
import { DROP_LIMIT } from '../calc.ts';
import { specOf, numberParam, param, splitRef } from './catalog.ts';
import {
  contactPairs,
  dcLeaks,
  isOvercurrent,
  MODEL,
  overloads,
  polesOf,
  ratingOf,
} from './engine.ts';
import {
  buildNets,
  everyContact,
  isWired,
  protectionPoles,
  supplyTerminals,
  type Through,
  withoutOvercurrent,
  withoutResidual,
} from './nets.ts';
import { size, subtract } from './solver.ts';
import type { Circuit, Diagnosis, Part, SimEvent, SimResult } from './types.ts';

export const CAPACITY: Record<number, number> = { 1.5: 16.5, 2.5: 23, 4: 30, 6: 38, 10: 52 };
export const SMALLEST_FIXED_MM2 = 1.5;

const LOAD_ENDS: Partial<Record<Part['type'], [string, string][]>> = {
  lamp: [['L', 'N']],
  chandelier: [
    ['L1', 'N'],
    ['L2', 'N'],
  ],
  socket: [['L', 'N']],
  heater: [['L', 'N']],
  relay: [['A1', 'A2']],
  stepRelay: [['A1', 'A2']],
  contactor: [['A1', 'A2']],
  motion: [['L', 'N']],
  stairTimer: [['L', 'N']],
  bellTransformer: [['L', 'N']],
};

const EARTHED = new Set(['lamp', 'chandelier', 'socket', 'heater', 'motor', 'motor6']);
const HARMFUL_VOLTS = 50;

const order = { danger: 0, warning: 1, info: 2, ok: 3 };

function describeEvents(circuit: Circuit, events: SimEvent[]): Diagnosis[] {
  const out: Diagnosis[] = [];
  const typeOf = (id: string) => circuit.parts.find((part) => part.id === id)?.type;
  for (const event of events) {
    if (event.kind === 'mainFuse')
      out.push({
        code: `mainFuse${event.path}`,
        severity: 'danger',
        parts: [event.part],
        values: { amps: Math.round(event.amps) },
      });
    if (event.kind === 'chatter')
      out.push({ code: 'chatter', severity: 'warning', parts: [event.part] });
    if (event.kind === 'damaged') {
      const type = typeOf(event.part);
      const code =
        type === 'led' && event.reason === 'overcurrent'
          ? 'ledNoResistor'
          : type === 'led' || type === 'bell' || type === 'buzzer'
            ? 'lowVoltageOnMains'
            : type === 'motor6'
              ? 'motorBurnt'
              : 'overvoltage';
      out.push({ code, severity: 'danger', parts: [event.part] });
    }
    if (event.kind === 'trip') {
      if (event.cause === 'residual')
        out.push({
          code: event.path === 'bypass' ? 'residualBypass' : 'residualLeak',
          severity: event.path === 'bypass' ? 'warning' : 'danger',
          parts: [event.part],
          values: { milliamps: Math.round(event.amps * 1000) },
        });
      else if (event.cause === 'overload') {
        const motor = typeOf(event.part) === 'motorSwitch';
        out.push({
          code: motor ? 'tripMotorOverload' : 'tripOverload',
          severity: 'warning',
          parts: [event.part],
          values: { amps: motor ? Math.round(event.amps * 10) / 10 : Math.round(event.amps) },
        });
      } else if (event.cause === 'phaseLoss')
        out.push({
          code: 'tripPhaseLoss',
          severity: 'warning',
          parts: [event.part],
        });
      else
        out.push({
          code: `short${event.path}`,
          severity: 'danger',
          parts: [event.part],
          values: { amps: Math.round(event.amps) },
        });
    }
  }
  return out;
}

export function diagnose(circuit: Circuit, result: SimResult): Diagnosis[] {
  const { parts } = circuit;
  const { state, solution, events } = result;
  const out: Diagnosis[] = describeEvents(circuit, events);
  const say = (
    code: string,
    severity: Diagnosis['severity'],
    where: string[],
    values?: Diagnosis['values'],
  ) => out.push({ code, severity, parts: where, values });
  const { lines, neutrals, earths } = supplyTerminals(circuit);
  const wired = buildNets(circuit);
  const fed = buildNets(circuit, protectionPoles);
  const any = buildNets(circuit, everyContact);
  const ref = (part: Part, terminal: string) => `${part.id}.${terminal}`;
  const mains = lines.length > 0;

  if (mains) {
    const joined = neutrals.some((neutral) => fed.has(neutral, earths));
    if (joined) say('neutralEarthJoined', 'danger', [splitRef(neutrals[0]!)[0]]);
  }

  for (const part of parts) {
    const own = state.parts[part.id] ?? {};
    const reading = solution.readings[part.id]!;
    if (!isWired(circuit, part.id)) continue;

    if (mains && EARTHED.has(part.type)) {
      const caseRef = ref(part, 'PE');
      const caseVolts = size(solution.volts[caseRef] ?? [0, 0, 0]);
      const fedAtAll = specOf(part).terminals.some(
        (terminal) => terminal.role !== 'earth' && any.has(ref(part, terminal.id), lines),
      );
      if (caseVolts > HARMFUL_VOLTS)
        say('liveCase', 'danger', [part.id], { volts: Math.round(caseVolts) });
      if (own.touched && caseVolts > HARMFUL_VOLTS)
        say('shock', 'danger', [part.id], {
          milliamps: Math.round((caseVolts / MODEL.bodyOhms) * 1000),
        });
      if (fedAtAll && !fed.has(caseRef, earths)) {
        if (fed.has(caseRef, neutrals)) say('earthOnNeutral', 'danger', [part.id]);
        else if (any.has(caseRef, lines)) say('earthOnLine', 'danger', [part.id]);
        else say('missingEarth', 'danger', [part.id]);
      }
    }

    const ends = LOAD_ENDS[part.type];
    if (ends && mains) {
      const hotSides = ends.filter(([hot]) => any.has(ref(part, hot), lines));
      const swapped = ends.some(
        ([hot, back]) =>
          fed.has(ref(part, hot), neutrals) &&
          any.has(ref(part, back), lines) &&
          !any.has(ref(part, back), neutrals),
      );
      if (swapped && !['relay', 'stepRelay', 'contactor'].includes(part.type))
        say('swapped', 'warning', [part.id]);
      if (!swapped) {
        const [hot, back] = ends[0]!;
        const hotOk = hotSides.length > 0;
        const backOk = any.has(ref(part, back), neutrals) || any.has(ref(part, back), lines);
        if (!hotOk && !swapped) say('noLine', 'info', [part.id], { terminal: hot });
        else if (!backOk) say('noNeutral', 'info', [part.id], { terminal: back });
        else if (hotSides.length < ends.length) {
          const missing = ends.find((pair) => !hotSides.includes(pair))!;
          say('noLine', 'info', [part.id], { terminal: missing[0] });
        }
      }
      const unprotected = buildNets(circuit, withoutOvercurrent);
      if (ends.some(([hot]) => unprotected.has(ref(part, hot), lines)))
        say('noBreaker', 'warning', [part.id]);
    }

    if (ends && mains && reading.works && !parts.some((other) => other.type === 'dimmer')) {
      const [hot, back] = ends[0]!;
      const line = lines.find((id) => any.same(ref(part, hot), id));
      const neutral = neutrals.find((id) => any.same(ref(part, back), id));
      if (line && neutral && reading.voltage > 0) {
        const given = size(subtract(solution.volts[line]!, solution.volts[neutral]!));
        const drop = given - reading.voltage;
        const percent = (drop / MODEL.volts) * 100;
        if (percent > DROP_LIMIT)
          say('voltageDrop', 'warning', [part.id], {
            percent: Math.round(percent * 10) / 10,
            volts: Math.round(drop),
            most: DROP_LIMIT,
          });
      }
    }

    if (part.type === 'socket' && mains) {
      const bare = buildNets(circuit, withoutResidual);
      if (bare.has(ref(part, 'L'), lines)) say('socketNoRcd', 'info', [part.id]);
    }

    if (part.type === 'motor') {
      const connected = ['U', 'V', 'W'].filter((id) => any.has(ref(part, id), lines));
      if (connected.length > 0 && connected.length < 3)
        say('motorPhases', 'warning', [part.id], { count: connected.length });
      else if (reading.current > 0.05 && !reading.works) say('motorPhases', 'warning', [part.id]);
    }

    if (part.type === 'motor6' && !own.damaged) {
      const ends = ['U1', 'V1', 'W1', 'U2', 'V2', 'W2'];
      const reached = lines.filter((line) => ends.some((id) => any.same(ref(part, id), line)));
      const loose = ends.some((id) => any.members(ref(part, id)).length === 1);
      if (reached.length > 0 && reached.length < 3)
        say('motorPhases', 'warning', [part.id], { count: reached.length });
      else if (reached.length === 3 && loose) say('motorOpen', 'info', [part.id]);
      else if (reading.current > 0.05 && !reading.works) say('motorWindings', 'warning', [part.id]);
      else if (reading.works && reading.level < 0.5) say('motorStarred', 'info', [part.id]);
    }

    const pairs = ['switch1', 'switch2', 'switchTwoWay', 'push', 'dimmer'].includes(part.type)
      ? contactPairs(part.type)
      : [];
    if (mains && pairs.length > 0) {
      const own1 = [...new Set(pairs.flat())];
      const onNeutral = own1.filter((id) => fed.has(ref(part, id), neutrals));
      const onLine = own1.filter((id) => fed.has(ref(part, id), lines));
      if (onNeutral.length > 0 && onLine.length > 0) say('switchShorts', 'danger', [part.id]);
      else if (onNeutral.length > 0) say('neutralSwitched', 'danger', [part.id]);
    }

    if (part.type === 'switchTwoWay') {
      const common = ref(part, 'P');
      const others = parts.filter((other) => other.type === 'switchTwoWay' && other.id !== part.id);
      if (others.some((other) => ['1', '2'].some((id) => wired.same(common, ref(other, id)))))
        say('twoWayCommon', 'warning', [part.id]);
      if (wired.same(ref(part, '1'), ref(part, '2'))) say('travellersJoined', 'warning', [part.id]);
    }

    if (part.type === 'switchInter') {
      const twoWays = parts.filter((other) => other.type === 'switchTwoWay');
      if (
        twoWays.some((other) =>
          ['1', '2', '3', '4'].some((id) => wired.same(ref(other, 'P'), ref(part, id))),
        )
      )
        say('interCommon', 'warning', [part.id]);
      if (wired.same(ref(part, '1'), ref(part, '2')) || wired.same(ref(part, '3'), ref(part, '4')))
        say('travellersJoined', 'warning', [part.id]);
    }

    if (part.type === 'rcd2' || part.type === 'rcd4') {
      const [neutralIn, neutralOut] = polesOf(part.type).at(-1)!;
      const outRef = ref(part, neutralOut);
      const direct = wired.has(outRef, neutrals) || wired.same(outRef, ref(part, neutralIn));
      const lineThrough = polesOf(part.type).some(
        ([a]) => a !== neutralIn && fed.has(ref(part, a), lines),
      );
      if (direct && lineThrough) say('rcdNeutralBridged', 'warning', [part.id]);
    }

    if (part.type === 'led' && !own.damaged) {
      const cell = parts.find((other) => other.type === 'battery');
      const open = buildNets(circuit, (other) => [
        ...everyContact(other),
        ...(other.type === 'resistor' ? ([['1', '2']] as [string, string][]) : []),
      ]);
      if (
        cell &&
        open.same(ref(part, '+'), `${cell.id}.-`) &&
        open.same(ref(part, '-'), `${cell.id}.+`)
      )
        say('ledReversed', 'warning', [part.id]);
    }
    if (part.type === 'battery') {
      const amps = size(subtract(solution.volts[ref(part, '+')]!, solution.volts[ref(part, '-')]!));
      if (amps < numberParam(part, 'volts') * 0.2) say('batteryShort', 'danger', [part.id]);
    }
  }

  for (const item of overloads(circuit, result)) {
    const motor = parts.find((part) => part.id === item.part)?.type === 'motorSwitch';
    const code = motor ? 'motorOverload' : item.certain ? 'overload' : 'overloadEdge';
    say(code, 'warning', [item.part], {
      amps: Math.round(item.amps * 10) / 10,
      rating: item.rating,
    });
  }

  for (const item of dcLeaks(circuit, result)) {
    const ma = item.amps * 1000;
    say('rcdDcLeak', 'danger', [item.part], {
      type: item.type,
      milliamps: ma < 10 ? Math.round(ma * 10) / 10 : Math.round(ma),
    });
  }

  if (mains) {
    const wrong = { line: [] as string[], neutral: [] as string[], earth: [] as string[] };
    for (const wire of circuit.wires) {
      if (fed.has(wire.a, earths)) {
        if (wire.color !== 'gy') wrong.earth.push(wire.id);
      } else if (fed.has(wire.a, neutrals)) {
        if (wire.color !== 'blue') wrong.neutral.push(wire.id);
      } else if (any.has(wire.a, lines)) {
        if (!['brown', 'black', 'grey'].includes(wire.color)) wrong.line.push(wire.id);
      }
    }
    const ends = (ids: string[]) => [
      ...new Set(
        circuit.wires
          .filter((wire) => ids.includes(wire.id))
          .flatMap((wire) => [splitRef(wire.a)[0], splitRef(wire.b)[0]]),
      ),
    ];
    const greenUsedLive = wrong.line
      .concat(wrong.neutral)
      .filter((id) => circuit.wires.find((wire) => wire.id === id)?.color === 'gy');
    if (greenUsedLive.length > 0) say('colourGreenLive', 'danger', ends(greenUsedLive));
    const rest = wrong.line.filter((id) => !greenUsedLive.includes(id));
    if (rest.length > 0) say('colourLine', 'warning', ends(rest));
    const restNeutral = wrong.neutral.filter((id) => !greenUsedLive.includes(id));
    if (restNeutral.length > 0) say('colourNeutral', 'warning', ends(restNeutral));
    if (wrong.earth.length > 0) say('colourEarth', 'warning', ends(wrong.earth));
  }

  for (const part of parts.filter((item) => isOvercurrent(item.type))) {
    const rating = ratingOf(part);
    const downstream: Through = (other) => (isOvercurrent(other.type) ? [] : everyContact(other));
    const region = buildNets(circuit, downstream);
    const thin = circuit.wires.filter(
      (wire) =>
        polesOf(part.type).some(([, outlet]) => region.same(wire.a, ref(part, outlet))) &&
        wire.mm2 >= SMALLEST_FIXED_MM2 &&
        (CAPACITY[wire.mm2] ?? 0) < rating,
    );
    if (thin.length > 0) {
      const mm2 = Math.min(...thin.map((wire) => wire.mm2));
      say('cableTooThin', 'danger', [part.id], {
        rating:
          part.type === 'fuse'
            ? `gG${rating}`
            : part.type === 'motorSwitch'
              ? `${rating} A`
              : `${param(part, 'curve')}${rating}`,
        mm2,
        capacity: CAPACITY[mm2]!,
      });
    }
  }
  if (
    mains &&
    circuit.wires.some((wire) => wire.mm2 < SMALLEST_FIXED_MM2 && any.has(wire.a, lines))
  )
    say('belowMinimum', 'warning', []);

  const seen = new Set<string>();
  return out
    .filter((item) => {
      const key = `${item.code}:${item.parts.join(',')}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => order[a.severity] - order[b.severity]);
}
