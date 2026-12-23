/*
 * Shows one model on a canvas: light, camera, turning by hand, and the places
 * of the terminal labels on the screen. It draws only when something changes,
 * so a still model costs nothing. The page around it draws the labels.
 */
import {
  Box3,
  DirectionalLight,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Sphere,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { PartType } from '../sim/index.ts';
import { buildModel, type Model } from './models.ts';

export interface Spot {
  id: string;
  mark: string;
  x: number;
  y: number;
  seen: boolean;
}
interface Options {
  calm: boolean;
  onSpots?: (spots: Spot[], pace: number) => void;
}

const LIMIT = 1.25;
const near = (a: number, b: number) => Math.abs(a - b) < 0.0006;

export class Viewer {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(26, 1, 1, 400);
  private sun = new DirectionalLight('#fff1d6', 2.6);
  private model: Model | null = null;
  private centre = new Vector3();
  private reach = 1;
  private yaw = 0;
  private pitch = 0;
  private zoom = 1;
  private aim = { yaw: 0, pitch: 0, zoom: 1 };
  private frame = 0;
  private last = 0;
  private options: Options;

  constructor(canvas: HTMLCanvasElement, options: Options) {
    this.options = options;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.8;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    const room = new PMREMGenerator(this.renderer);
    this.scene.environment = room.fromScene(new RoomEnvironment(), 0.03).texture;
    this.scene.environmentIntensity = 0.62;
    room.dispose();
    const rim = new DirectionalLight('#bcd4ff', 0.9);
    rim.position.set(-14, 6, -12);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    this.sun.shadow.radius = 5;
    this.scene.add(this.sun, this.sun.target, rim);
  }

  show(type: PartType) {
    this.put(buildModel(type));
  }
  /* A model made elsewhere. With `keep` the visitor's turn of the last one stays. */
  put(model: Model, keep = false) {
    if (this.model) {
      this.scene.remove(this.model.root);
      this.model.root.traverse((item) => {
        if (item instanceof Mesh) item.geometry.dispose();
      });
    }
    keep &&= this.model !== null;
    this.model = model;
    this.scene.add(this.model.root);
    const bounds = new Box3().setFromObject(this.model.root);
    const sphere = bounds.getBoundingSphere(new Sphere());
    this.centre.copy(sphere.center);
    this.reach = sphere.radius;
    this.sun.target.position.copy(this.centre);
    this.sun.position
      .copy(this.centre)
      .add(new Vector3(0.55, 1.05, 1.15).setLength(this.reach * 4));
    const { camera } = this.sun.shadow;
    camera.left = camera.bottom = -this.reach * 1.1;
    camera.right = camera.top = this.reach * 1.1;
    camera.near = this.reach;
    camera.far = this.reach * 8;
    camera.updateProjectionMatrix();
    if (keep) {
      this.wake();
      return;
    }
    const [yaw, pitch] = this.model.front;
    this.aim = { yaw, pitch, zoom: 1 };
    this.pitch = pitch;
    this.yaw = this.options.calm ? yaw : yaw - 1.15;
    this.zoom = this.options.calm ? 1 : 0.86;
    this.wake();
  }

  /* By how much the model is turned, for the buttons and the keys. */
  turn(yaw: number, pitch = 0) {
    this.aim.yaw += yaw;
    this.aim.pitch = Math.max(-LIMIT, Math.min(LIMIT, this.aim.pitch + pitch));
    this.wake();
  }
  drag(dx: number, dy: number) {
    this.turn(dx * 0.0095, dy * 0.0075);
    this.yaw = this.aim.yaw;
    this.pitch = this.aim.pitch;
  }
  scale(by: number) {
    this.aim.zoom = Math.max(0.7, Math.min(2.6, this.aim.zoom * by));
    this.wake();
  }
  face(side: 'front' | 'ends') {
    if (!this.model) return;
    const [yaw, pitch] = this.model[side];
    const whole = Math.PI * 2;
    this.aim = { yaw: yaw + Math.round((this.aim.yaw - yaw) / whole) * whole, pitch, zoom: 1 };
    this.wake();
  }
  /* Turns only when the terminal is not in sight already. */
  reveal(id: string) {
    const anchor = this.model?.anchors.find((item) => item.id === id);
    if (anchor && !this.seen(anchor.out)) this.face('ends');
  }

  size(width: number, height: number, ratio = Math.min(devicePixelRatio, 2)) {
    if (width < 2 || height < 2) return;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.wake();
  }

  private seen(out: Vector3): boolean {
    const eye = this.camera.position.clone().sub(this.centre).normalize();
    return out.clone().normalize().dot(eye) > 0.12;
  }

  wake() {
    if (!this.frame) this.frame = requestAnimationFrame((now) => this.draw(now));
  }

  draw(now = 0) {
    this.frame = 0;
    if (!this.model) return;
    /* By time and not by frames, so a slow machine turns the model as fast as a quick one. */
    const passed = Math.min(120, Math.max(8, now - this.last));
    this.last = now;
    const pace = this.options.calm ? 1 : 1 - Math.exp(-passed / 170);
    this.yaw += (this.aim.yaw - this.yaw) * pace;
    this.pitch += (this.aim.pitch - this.pitch) * pace;
    this.zoom += (this.aim.zoom - this.zoom) * pace;
    const angle = (this.camera.fov * Math.PI) / 360;
    const fit = Math.min(1, this.camera.aspect);
    const away =
      (this.reach * (this.model.fit ?? 0.98)) /
      Math.sin(Math.atan(Math.tan(angle) * fit)) /
      this.zoom;
    this.camera.near = away - this.reach * 1.6 > 0.5 ? away - this.reach * 1.6 : 0.5;
    this.camera.far = away + this.reach * 3;
    this.camera.updateProjectionMatrix();
    this.camera.position
      .set(
        -Math.sin(this.yaw) * Math.cos(this.pitch),
        Math.sin(this.pitch),
        Math.cos(this.yaw) * Math.cos(this.pitch),
      )
      .multiplyScalar(away)
      .add(this.centre);
    this.camera.lookAt(this.centre);
    /* The light turns with the viewer, so the side in front is never dark. */
    this.sun.position
      .set(Math.sin(0.55 - this.yaw), 0.95, Math.cos(0.55 - this.yaw))
      .setLength(this.reach * 4)
      .add(this.centre);
    this.renderer.render(this.scene, this.camera);
    this.options.onSpots?.(this.spots(), pace);
    if (
      !near(this.yaw, this.aim.yaw) ||
      !near(this.pitch, this.aim.pitch) ||
      !near(this.zoom, this.aim.zoom)
    )
      this.wake();
  }

  private spots(): Spot[] {
    const { clientWidth: w, clientHeight: h } = this.renderer.domElement;
    return this.model!.anchors.map(({ id, mark, at, out }) => {
      const p = at.clone().project(this.camera);
      return { id, mark, x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h, seen: this.seen(out) };
    });
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.renderer.dispose();
  }
}
