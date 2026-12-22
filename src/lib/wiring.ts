/*
 * The light in the wires behind a hero (Wiring.astro): short streaks that run
 * along the live wires and back along the neutral ones, lamps that light up
 * when a streak passes, and a plate that glows round the pointer. It rests
 * while the hero is out of sight or the tab is hidden, and does not start at
 * all when the visitor asks for less motion.
 */
const SPEED = 230;
const STEP = 6;
const TAIL = 22;
const SPACING = 760;
const COLOUR: Record<string, string> = { l: '255, 201, 51', n: '132, 187, 255' };

interface Track {
  rgb: string;
  points: DOMPoint[];
  /* Lamps on this wire: the element and how far along it hangs. */
  lamps: { mark: Element; at: number }[];
  shift: number;
}

const calm = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  document.documentElement.matches('.a11y-reduce-motion');

function trace(run: HTMLElement): Track[] {
  const lamps = [...run.querySelectorAll('[data-lamp]')].map((mark) => {
    const [x = 0, y = 0] = mark.getAttribute('data-lamp')!.split(' ').map(Number);
    return { mark, x, y };
  });
  return [...run.querySelectorAll<SVGPathElement>('[data-core]')]
    .filter((path) => path.dataset.core !== 'pe')
    .map((path, i) => {
      const count = Math.floor(path.getTotalLength() / STEP);
      const points = Array.from({ length: count }, (_, n) => path.getPointAtLength(n * STEP));
      return {
        rgb: COLOUR[path.dataset.core!]!,
        points,
        lamps: lamps.flatMap(({ mark, x, y }) => {
          const at = points.findIndex((p) => Math.hypot(p.x - x, p.y - y) < STEP);
          return at < 0 ? [] : [{ mark, at }];
        }),
        shift: i * 290,
      };
    });
}

function draw(pen: CanvasRenderingContext2D, track: Track, seconds: number) {
  const { points, lamps, rgb } = track;
  const gap = SPACING / STEP;
  const first = ((seconds * SPEED + track.shift) % SPACING) / STEP;
  const lit = new Set<Element>();
  for (let head = first; head < points.length + TAIL; head += gap) {
    for (let k = 0; k < TAIL; k++) {
      const a = points[Math.floor(head) - k];
      const b = points[Math.floor(head) - k - 1];
      if (!a || !b) continue;
      const strength = (1 - k / TAIL) ** 1.6;
      pen.strokeStyle = `rgba(${rgb}, ${strength})`;
      pen.lineWidth = 2 + 2.5 * strength;
      pen.beginPath();
      pen.moveTo(a.x, a.y);
      pen.lineTo(b.x, b.y);
      pen.stroke();
    }
    const tip = points[Math.floor(head)];
    if (tip) {
      const halo = pen.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 20);
      halo.addColorStop(0, `rgba(${rgb}, 0.55)`);
      halo.addColorStop(1, `rgba(${rgb}, 0)`);
      pen.fillStyle = halo;
      pen.fillRect(tip.x - 20, tip.y - 20, 40, 40);
    }
    for (const lamp of lamps)
      if (head >= lamp.at && head < lamp.at + gap * 0.42) lit.add(lamp.mark);
  }
  for (const { mark } of lamps) mark.classList.toggle('on', lit.has(mark));
}

export function wire(box: HTMLElement) {
  const runs = [...box.querySelectorAll<HTMLElement>('.run')].map((run) => {
    const canvas = run.querySelector('canvas')!;
    const view = run.querySelector('svg')!.viewBox.baseVal;
    return { run, canvas, view, tracks: null as Track[] | null };
  });
  let frame = 0;
  let seen = false;

  const paint = (now: number) => {
    frame = 0;
    if (!seen || document.hidden || calm()) return;
    for (const item of runs) {
      if (!item.run.offsetParent && getComputedStyle(item.run).display === 'none') continue;
      const { canvas, view } = item;
      if (!item.tracks) {
        item.tracks = trace(item.run);
        canvas.width = view.width;
        canvas.height = view.height;
      }
      const pen = canvas.getContext('2d')!;
      pen.setTransform(1, 0, 0, 1, -view.x, -view.y);
      pen.clearRect(view.x, view.y, view.width, view.height);
      pen.lineCap = 'round';
      for (const track of item.tracks) draw(pen, track, now / 1000);
    }
    frame = requestAnimationFrame(paint);
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };

  new IntersectionObserver(([entry]) => {
    seen = entry!.isIntersecting;
    wake();
  }).observe(box);
  document.addEventListener('visibilitychange', wake);

  const hero = box.parentElement!;
  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const { left, top } = box.getBoundingClientRect();
    box.style.setProperty('--x', `${event.clientX - left}px`);
    box.style.setProperty('--y', `${event.clientY - top}px`);
  });
}
