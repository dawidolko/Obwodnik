/*
 * The page behind `npm run posters`: draws a model on a clear ground, still,
 * from the front or from the side of its terminals.
 */
import '../../src/styles/global.css';
import type { PartType } from '../../src/lib/sim/index.ts';
import { Viewer } from '../../src/lib/three/viewer.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#stage')!;
const viewer = new Viewer(canvas, { calm: true });
viewer.size(1000, 1000, 1);

Object.assign(window, {
  async snap(type: PartType, side: 'front' | 'ends') {
    await Promise.all(
      ['700', '800'].map((weight) => document.fonts.load(`${weight} 40px "Encode Sans"`)),
    );
    viewer.show(type);
    viewer.face(side);
    viewer.draw();
    return canvas.toDataURL('image/png');
  },
});
