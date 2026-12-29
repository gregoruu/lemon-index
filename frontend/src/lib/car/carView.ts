import {
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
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
import { type CarMaterial, type CarPart, carParts } from "@/lib/car/carParts";

type CarViewOptions = {
  container: HTMLElement;
  shape: BodyShape;
  groupCode: string;
  highlightColor: string;
  turns: boolean;
};

type Direction = {
  around: number;
  down: number;
};

const startDirection: Direction = { around: 0.76, down: 1.3 };

export function showCar({ container, shape, groupCode, highlightColor, turns }: CarViewOptions): () => void {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.append(renderer.domElement);

  const outline = bodyOutline(shape);
  const carHeight = heightAt(outline.upper, 0);
  const middleOfCar = new Vector3(0, carHeight / 2, 0);
  const scene = createScene(outline, groupCode, highlightColor);
  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  const controls = createControls(camera, renderer.domElement, middleOfCar);
  const render = () => renderer.render(scene, camera);
  const target = directionTo(groupCode);
  placeCamera(camera, controls, turns ? startDirection : target, 7);
  controls.update();
  controls.addEventListener("change", render);

  const sizeObserver = new ResizeObserver(() => {
    fitToContainer(container, renderer, camera, controls);
    controls.update();
    render();
  });
  sizeObserver.observe(container);
  const stopTurning = turns ? turnCamera(camera, controls, target) : () => {};
  controls.addEventListener("start", stopTurning);

  return () => {
    stopTurning();
    sizeObserver.disconnect();
    controls.dispose();
    disposeScene(scene);
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}

function createScene(outline: BodyOutline, groupCode: string, highlightColor: string): Scene {
  const scene = new Scene();
  const car = new Group();
  for (const part of carParts(outline)) {
    car.add(createMesh(part, groupCode, highlightColor));
  }
  const keyLight = new DirectionalLight("#ffffff", 2.6);
  keyLight.position.set(3, 6, 4);
  const fillLight = new DirectionalLight("#ffffff", 1.2);
  fillLight.position.set(-4, 3, -5);
  const skyLight = new HemisphereLight("#ffffff", "#aab4bf", 1.9);
  scene.add(car, createShadow(), keyLight, fillLight, skyLight);
  return scene;
}

function createMesh(part: CarPart, groupCode: string, highlightColor: string): Mesh {
  const material = new MeshStandardMaterial(materialOf(part.material));
  const isHighlighted = part.groupCode === groupCode;
  if (isHighlighted) {
    highlight(material, highlightColor);
  }
  const wheelsHideBrakes = groupCode === "1" && part.groupCode === "5";
  if (wheelsHideBrakes) {
    material.transparent = true;
    material.opacity = 0.2;
    material.depthWrite = false;
  }
  const mesh = new Mesh(part.geometry, material);
  const isShell = part.material === "body" || part.material === "glass";
  mesh.renderOrder = isShell ? 1 : 0;
  return mesh;
}

function highlight(material: MeshStandardMaterial, highlightColor: string) {
  const color = new Color(highlightColor);
  material.color = color;
  material.emissive = color;
  material.emissiveIntensity = 0.35;
  if (material.transparent) {
    material.opacity = 0.6;
  }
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

function directionTo(groupCode: string): Direction {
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

function turnCamera(camera: PerspectiveCamera, controls: OrbitControls, target: Direction): () => void {
  const milliseconds = 900;
  const startedAt = performance.now();
  let frame = requestAnimationFrame(turn);

  function turn(now: number) {
    const part = Math.min(1, Math.max(0, (now - startedAt) / milliseconds));
    const eased = 1 - (1 - part) ** 3;
    const around = startDirection.around + (target.around - startDirection.around) * eased;
    const down = startDirection.down + (target.down - startDirection.down) * eased;
    placeCamera(camera, controls, { around, down }, controls.getDistance());
    controls.update();
    if (part < 1) {
      frame = requestAnimationFrame(turn);
    }
  }

  return () => cancelAnimationFrame(frame);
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
