import {
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type MeshStandardMaterialParameters,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { type BodyOutline, bodyOutline, heightAt } from "@/lib/car/bodyOutline";
import type { BodyShape } from "@/lib/car/bodyShape";
import { type CarMaterial, carParts } from "@/lib/car/carParts";

export type Direction = {
  around: number;
  down: number;
};

export type Highlights = Record<string, number>;

export type CarView = {
  look: (direction: Direction) => void;
  highlight: (highlights: Highlights) => void;
  remove: () => void;
};

type CarViewOptions = {
  container: HTMLElement;
  shape: BodyShape;
  highlightColor: string;
  draggable: boolean;
  onDrag?: () => void;
};

type ShowCarOptions = {
  container: HTMLElement;
  shape: BodyShape;
  highlightColor: string;
  groupCode?: string;
  turns: boolean;
};

type PaintedPart = {
  groupCode: string;
  material: MeshStandardMaterial;
  color: Color;
  opacity: number;
};

const startDirection: Direction = { around: 0.76, down: 1.3 };

export function showCar({ container, shape, highlightColor, groupCode, turns }: ShowCarOptions): () => void {
  let stopTurning = () => {};
  const view = createCarView({
    container,
    shape,
    highlightColor,
    draggable: true,
    onDrag: () => stopTurning(),
  });
  const target = groupCode ? directionTo(groupCode) : startDirection;
  const from = groupCode ? startDirection : { around: 2.3, down: 1.4 };
  if (groupCode) {
    view.highlight({ [groupCode]: 1 });
  }
  view.look(turns ? from : target);
  if (turns) {
    stopTurning = turnView(view, from, target);
  }
  return () => {
    stopTurning();
    view.remove();
  };
}

export function createCarView({ container, shape, highlightColor, draggable, onDrag }: CarViewOptions): CarView {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.append(renderer.domElement);

  const outline = bodyOutline(shape);
  const middleOfCar = new Vector3(0, heightAt(outline.upper, 0) / 2, 0);
  const scene = createScene();
  const parts = addCar(scene, outline);
  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  const controls = createControls(camera, renderer.domElement, middleOfCar);
  controls.enabled = draggable;
  placeCamera(camera, controls, startDirection, 7);
  controls.update();
  const render = () => renderer.render(scene, camera);
  controls.addEventListener("change", render);
  if (onDrag) {
    controls.addEventListener("start", onDrag);
  }

  const sizeObserver = new ResizeObserver(() => {
    fitToContainer(container, renderer, camera, controls);
    controls.update();
    render();
  });
  sizeObserver.observe(container);

  return {
    look(direction) {
      placeCamera(camera, controls, direction, controls.getDistance());
      controls.update();
    },
    highlight(highlights) {
      paintParts(parts, highlights, new Color(highlightColor));
      render();
    },
    remove() {
      sizeObserver.disconnect();
      controls.dispose();
      disposeScene(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

function createScene(): Scene {
  const scene = new Scene();
  const keyLight = new DirectionalLight("#ffffff", 2.6);
  keyLight.position.set(3, 6, 4);
  const fillLight = new DirectionalLight("#ffffff", 1.2);
  fillLight.position.set(-4, 3, -5);
  const skyLight = new HemisphereLight("#ffffff", "#aab4bf", 1.9);
  scene.add(createShadow(), keyLight, fillLight, skyLight);
  return scene;
}

function addCar(scene: Scene, outline: BodyOutline): PaintedPart[] {
  return carParts(outline).map((part) => {
    const material = new MeshStandardMaterial(materialOf(part.material));
    const mesh = new Mesh(part.geometry, material);
    const isShell = part.material === "body" || part.material === "glass";
    mesh.renderOrder = isShell ? 1 : 0;
    scene.add(mesh);
    const { groupCode } = part;
    return { groupCode, material, color: material.color.clone(), opacity: material.opacity };
  });
}

function paintParts(parts: PaintedPart[], highlights: Highlights, highlightColor: Color) {
  const brakes = highlights["1"] ?? 0;
  for (const { groupCode, material, color, opacity } of parts) {
    const amount = highlights[groupCode] ?? 0;
    material.color.lerpColors(color, highlightColor, amount);
    material.emissive.copy(highlightColor);
    material.emissiveIntensity = 0.35 * amount;
    const isSeeThrough = opacity < 1;
    if (isSeeThrough) {
      material.opacity = opacity + (0.6 - opacity) * amount;
    }
    const isWheel = groupCode === "5";
    if (isWheel) {
      fadeWheel(material, brakes);
    }
  }
}

function fadeWheel(material: MeshStandardMaterial, amount: number) {
  const fades = amount > 0;
  if (material.transparent !== fades) {
    material.transparent = fades;
    material.depthWrite = !fades;
    material.needsUpdate = true;
  }
  material.opacity = 1 - 0.8 * amount;
}

function materialOf(material: CarMaterial): MeshStandardMaterialParameters {
  const seeThrough = { transparent: true, side: DoubleSide, depthWrite: false };
  const materials: Record<CarMaterial, MeshStandardMaterialParameters> = {
    body: { color: "#a9b5c2", opacity: 0.42, roughness: 0.35, ...seeThrough },
    glass: { color: "#5f7388", opacity: 0.3, roughness: 0.1, ...seeThrough },
    dark: { color: "#3a3f46", roughness: 0.8 },
    metal: { color: "#a7afb8", roughness: 0.4, metalness: 0.2 },
    headlamp: { color: "#f1f5f9", roughness: 0.15 },
    rearLamp: { color: "#b8474a", roughness: 0.25 },
    plate: { color: "#f7f7f7", roughness: 0.6 },
  };
  return materials[material];
}

function createShadow(): Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 16, 64, 64, 64);
    gradient.addColorStop(0, "rgb(0 0 0 / 28%)");
    gradient.addColorStop(1, "rgb(0 0 0 / 0%)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  const map = new CanvasTexture(canvas);
  const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  const shadow = new Mesh(new PlaneGeometry(5.6, 2.9), material);
  shadow.rotation.x = -Math.PI / 2;
  shadow.renderOrder = -1;
  return shadow;
}

function createControls(
  camera: PerspectiveCamera,
  canvas: HTMLCanvasElement,
  middleOfCar: Vector3,
): OrbitControls {
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(middleOfCar);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = 0.7;
  controls.maxPolarAngle = 1.55;
  canvas.style.touchAction = "pan-y";
  return controls;
}

export function directionTo(groupCode: string): Direction {
  const directions: Record<string, Direction> = {
    "0": { around: 1.1, down: 1.35 },
    "1": { around: 0.5, down: 1.4 },
    "2": { around: 0.8, down: 1.05 },
    "3": { around: 0.95, down: 1.15 },
    "4": { around: 0.9, down: 1.35 },
    "5": { around: 0.5, down: 1.4 },
    "7": { around: 0.6, down: 1.02 },
    "8": { around: -2.3, down: 1.4 },
  };
  return directions[groupCode] ?? startDirection;
}

function placeCamera(
  camera: PerspectiveCamera,
  controls: OrbitControls,
  { around, down }: Direction,
  distance: number,
) {
  const offset = new Vector3().setFromSphericalCoords(distance, down, around);
  camera.position.copy(controls.target).add(offset);
}

function turnView(view: CarView, from: Direction, target: Direction): () => void {
  const milliseconds = 900;
  const startedAt = performance.now();
  let frame = requestAnimationFrame(turn);

  function turn(now: number) {
    const part = Math.min(1, Math.max(0, (now - startedAt) / milliseconds));
    const eased = 1 - (1 - part) ** 3;
    view.look(directionBetween(from, target, eased));
    if (part < 1) {
      frame = requestAnimationFrame(turn);
    }
  }

  return () => cancelAnimationFrame(frame);
}

export function directionBetween(from: Direction, to: Direction, part: number): Direction {
  const around = from.around + (to.around - from.around) * part;
  const down = from.down + (to.down - from.down) * part;
  return { around, down };
}

function fitToContainer(
  container: HTMLElement,
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  controls: OrbitControls,
) {
  const { clientWidth, clientHeight } = container;
  if (clientWidth === 0 || clientHeight === 0) {
    return;
  }
  renderer.setSize(clientWidth, clientHeight);
  camera.aspect = clientWidth / clientHeight;
  camera.updateProjectionMatrix();
  const visibleHeightAtOneMetre = 2 * Math.tan((camera.fov * Math.PI) / 360);
  const distanceForHeight = (controls.target.y * 2 + 2.1) / visibleHeightAtOneMetre;
  const distanceForWidth = 5.2 / (visibleHeightAtOneMetre * camera.aspect);
  const distance = Math.max(distanceForHeight, distanceForWidth);
  const direction = { around: controls.getAzimuthalAngle(), down: controls.getPolarAngle() };
  placeCamera(camera, controls, direction, distance);
}

function disposeScene(scene: Scene) {
  scene.traverse((object) => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      object.material.map?.dispose();
      object.material.dispose();
    }
  });
}
