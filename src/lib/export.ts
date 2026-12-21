/*
 * Saves the drawing as a file. The SVG carries its own styles with the
 * current theme's colours written in, so it looks the same outside the site;
 * the PNG is that SVG painted on a canvas at twice the size.
 */
import styles from '../styles/drawing.css?raw';
import { sceneMarkup, type View } from './draw/scene.ts';
import type { Circuit, SimResult } from './sim/types.ts';

const PNG_SCALE = 2;
const PNG_LIMIT = 8000;

export function svgFile(circuit: Circuit, result: SimResult, view: View) {
  const theme = getComputedStyle(document.documentElement);
  const css = styles
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/var\((--[\w-]+)\)/g, (_, name: string) => theme.getPropertyValue(name).trim());
  const { box, inner } = sceneMarkup(circuit, result, { view, background: true });
  const text = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" width="${box.w}" height="${box.h}"><style>${css}</style>${inner}</svg>`;
  return { text, width: box.w, height: box.h };
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export const svgBlob = (text: string) => new Blob([text], { type: 'image/svg+xml' });

export async function pngBlob(file: ReturnType<typeof svgFile>): Promise<Blob> {
  const url = URL.createObjectURL(svgBlob(file.text));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(PNG_SCALE, PNG_LIMIT / Math.max(file.width, file.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(file.width * scale);
    canvas.height = Math.round(file.height * scale);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((done, failed) =>
      canvas.toBlob((blob) => (blob ? done(blob) : failed(new Error('no image'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
