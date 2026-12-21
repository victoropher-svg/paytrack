import {
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  Shape,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
  type Material,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * The logo mark as a solid object: a quarter ring sheltering a coin.
 * Plain Three.js with no React, loaded on demand by brand-object.tsx.
 *
 * It renders only while something is moving. A page that isn't being touched
 * costs no GPU time.
 */

export type BrandScene = {
  flip: () => void;
  setActive: (isActive: boolean) => void;
  dispose: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  symbols: string[];
  fontFamily: string;
  onFlip: (index: number) => void;
  onContextLost: () => void;
};

const REST = { yaw: -0.42, pitch: 0.2 };
const COIN_RADIUS = 0.56;
const COIN_DEPTH = 0.16;

export function createBrandScene({ canvas, symbols, fontFamily, onFlip, onContextLost }: Options): BrandScene {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    // Refuse software rendering. The static picture is better than a slideshow.
    failIfMajorPerformanceCaveat: true,
    powerPreference: "low-power",
  });
  // Neutral keeps the brand blue; filmic curves wash it out.
  renderer.toneMapping = NeutralToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 20);
  camera.position.z = 5.5;

  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.75;
  pmrem.dispose();
  const keyLight = new DirectionalLight("#ffffff", 2.2);
  keyLight.position.set(-2, 3, 4);
  scene.add(keyLight);

  // Coordinates follow the 24-unit logo SVG, centred, y up, divided by ten.
  const object = new Group();
  scene.add(object);

  const ring = new Shape();
  ring.absarc(1, -1, 2, Math.PI / 2, Math.PI, false);
  ring.absarc(1, -1, 1.3, Math.PI, Math.PI / 2, true);
  ring.closePath();
  const ringMesh = new Mesh(
    new ExtrudeGeometry(ring, {
      depth: 0.44,
      curveSegments: 48,
      bevelThickness: 0.07,
      bevelSize: 0.05,
      bevelOffset: -0.05,
      bevelSegments: 6,
    }).translate(0, 0, -0.22),
    new MeshPhysicalMaterial({
      color: "#1f43e0",
      metalness: 0.3,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
    }),
  );
  object.add(ringMesh);

  const coin = new Group();
  coin.position.set(0.55, -0.55, 0);
  object.add(coin);

  const metal = new MeshStandardMaterial({ color: "#9fd4ff", metalness: 0.75, roughness: 0.26 });
  const body = new Mesh(new CylinderGeometry(COIN_RADIUS, COIN_RADIUS, COIN_DEPTH, 64).rotateX(Math.PI / 2), metal);
  coin.add(body);

  const textures = symbols.map((symbol) => drawFace(symbol, fontFamily, renderer));
  const faceGeometry = new CircleGeometry(COIN_RADIUS - 0.05, 64);
  const rimGeometry = new TorusGeometry(COIN_RADIUS - 0.03, 0.035, 16, 72);
  const faces = [0, Math.PI].map((rotation) => {
    const side = new Group();
    side.rotation.y = rotation;
    const face = new Mesh(faceGeometry, new MeshStandardMaterial({ map: textures[0], metalness: 0.1, roughness: 0.4 }));
    face.position.z = COIN_DEPTH / 2 + 0.002;
    const rim = new Mesh(rimGeometry, metal);
    rim.position.z = COIN_DEPTH / 2;
    side.add(face, rim);
    coin.add(side);
    return face;
  });

  // Damped springs: position chases target, and a drag hands over its velocity.
  const yaw = { value: REST.yaw - 1.5, velocity: 0, target: REST.yaw };
  const pitch = { value: REST.pitch, velocity: 0, target: REST.pitch };
  const spin = { value: 0, velocity: 0, target: 0 };
  const springs = [yaw, pitch, spin];

  let symbolIndex = 0;
  let halfTurns = 0;
  let frame = 0;
  let lastTime = 0;
  let isActive = false;
  let drag: { id: number; x: number; y: number; moved: number } | null = null;

  const tick = (time: number) => {
    // Clamp the step so a background tab doesn't return with one huge jump.
    const step = Math.min((time - lastTime) / 1000, 1 / 30);
    lastTime = time;

    let isMoving = drag !== null;
    for (const spring of springs) {
      if (drag && spring !== spin) continue;
      spring.velocity += ((spring.target - spring.value) * 42 - spring.velocity * 7.5) * step;
      spring.value += spring.velocity * step;
      if (Math.abs(spring.velocity) > 0.002 || Math.abs(spring.target - spring.value) > 0.001) isMoving = true;
    }

    object.rotation.set(pitch.value, yaw.value, 0);
    coin.rotation.y = spin.value;
    renderer.render(scene, camera);
    frame = isMoving && isActive ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame || !isActive) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const flip = () => {
    symbolIndex = (symbolIndex + 1) % symbols.length;
    halfTurns += 1;
    // Print the next symbol on whichever face is hidden, then turn it over.
    faces[halfTurns % 2].material.map = textures[symbolIndex];
    spin.target = halfTurns * Math.PI;
    onFlip(symbolIndex);
    wake();
  };

  const raycaster = new Raycaster();
  const hitsCoin = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const pointer = new Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      -((event.clientY - box.top) / box.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObject(coin, true).length > 0;
  };

  const onPointerDown = (event: PointerEvent) => {
    if (drag) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: 0 };
    canvas.setPointerCapture(event.pointerId);
    wake();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!drag) {
      if (event.pointerType !== "mouse") return;
      // Lean gently towards the cursor.
      const box = canvas.getBoundingClientRect();
      yaw.target = REST.yaw + ((event.clientX - box.left) / box.width - 0.5) * 0.7;
      pitch.target = REST.pitch + ((event.clientY - box.top) / box.height - 0.5) * 0.4;
      canvas.style.cursor = hitsCoin(event) ? "pointer" : "grab";
      wake();
      return;
    }
    if (event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    yaw.value += dx * 0.011;
    yaw.velocity = MathUtils.clamp(dx * 0.6, -14, 14);
    pitch.value = MathUtils.clamp(pitch.value + dy * 0.006, -0.8, 0.9);
    pitch.velocity = 0;
    canvas.style.cursor = "grabbing";
  };

  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerId !== drag?.id) return;
    const wasTap = event.type === "pointerup" && drag.moved < 6;
    drag = null;
    canvas.style.cursor = "grab";
    // Settle on the nearest full turn, so a hard spin doesn't unwind itself.
    const turns = Math.round((yaw.value + yaw.velocity * 0.12 - REST.yaw) / (Math.PI * 2));
    yaw.value -= turns * Math.PI * 2;
    yaw.target = REST.yaw;
    pitch.target = REST.pitch;
    if (wasTap && hitsCoin(event)) flip();
    wake();
  };

  const onPointerLeave = () => {
    if (drag) return;
    yaw.target = REST.yaw;
    pitch.target = REST.pitch;
    wake();
  };

  const onLost = (event: Event) => {
    event.preventDefault();
    onContextLost();
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("webglcontextlost", onLost);

  const resizeObserver = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  });
  resizeObserver.observe(canvas);

  return {
    flip,
    setActive(next) {
      isActive = next;
      if (next) {
        wake();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    dispose() {
      isActive = false;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      scene.traverse((node) => {
        if (!(node instanceof Mesh)) return;
        node.geometry.dispose();
        (node.material as Material).dispose();
      });
      textures.forEach((texture) => texture.dispose());
      environment.dispose();
      renderer.dispose();
    },
  };
}

function drawFace(symbol: string, fontFamily: string, renderer: WebGLRenderer): Texture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d")!;

  const fill = context.createLinearGradient(0, 0, size, size);
  fill.addColorStop(0, "#f4fbff");
  fill.addColorStop(1, "#bfe3ff");
  context.fillStyle = fill;
  context.fillRect(0, 0, size, size);

  context.fillStyle = "#1631b8";
  context.font = `700 320px ${fontFamily}`;
  context.textAlign = "center";
  // Centre the drawn glyph, not its line box: currency signs sit at odd heights.
  const { actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent } = context.measureText(symbol);
  context.fillText(symbol, size / 2, size / 2 + (ascent - descent) / 2);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}
