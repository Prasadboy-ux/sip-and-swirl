import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DRINKS } from '../data/drinks';
import { clamp, mod } from '../utils/math';
import {
  CUP_HEIGHT,
  createCupInstance,
  createSharedCupGeometries,
  disposeCupInstance,
  disposeSharedCupGeometries,
  setCupOpacity,
  type CupInstance,
  type SharedCupGeometries,
} from './cupBuilder';
import {
  createBackLabelTexture,
  createDrinkBodyTexture,
  createFrontSleeveTexture,
  createShadowTexture,
} from './cupTextures';

export interface CupScreenState {
  x: number;
  y: number;
  h: number;
  rz: number;
  ry: number;
  rx: number;
  z: number;
  op: number;
  sx: number;
  sy: number;
  shadow: number;
}

interface FlavourTextures {
  drinkTex: THREE.CanvasTexture;
  frontTex: THREE.CanvasTexture;
  backTex: THREE.CanvasTexture;
  strawColor: THREE.Color;
}

export class CupStage {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly pool: CupInstance[] = [];
  public readonly traveller: CupInstance;

  private readonly pmremTarget: THREE.WebGLRenderTarget;
  private readonly sharedGeos: SharedCupGeometries;
  private readonly shadowTex: THREE.CanvasTexture;
  private readonly flavourTextures: FlavourTextures[] = [];
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNDC = new THREE.Vector2();
  private readonly poolSlotOffsets = new Map<CupInstance, number>();

  private vw = 1440;
  private vh = 900;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;

    this.scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.pmremTarget = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.pmremTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(-0.6, 0.9, 1.4);
    this.scene.add(keyLight);

    this.camera = new THREE.PerspectiveCamera(35, 1, 10, 8000);

    this.sharedGeos = createSharedCupGeometries();
    this.shadowTex = createShadowTexture();

    const maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    for (const drink of DRINKS) {
      this.flavourTextures.push({
        drinkTex: createDrinkBodyTexture(drink, maxAnisotropy),
        frontTex: createFrontSleeveTexture(drink, maxAnisotropy),
        backTex: createBackLabelTexture(drink, maxAnisotropy),
        strawColor: new THREE.Color(drink.visual.strawHex),
      });
    }

    for (let i = 0; i < 11; i++) {
      const cup = createCupInstance(this.sharedGeos, this.shadowTex);
      cup.root.visible = false;
      this.scene.add(cup.root);
      this.pool.push(cup);
    }

    this.traveller = createCupInstance(this.sharedGeos, this.shadowTex);
    this.traveller.root.visible = false;
    this.scene.add(this.traveller.root);

    this.resize(window.innerWidth, window.innerHeight);
    void this.refreshBackLabelsAfterFonts();
  }

  private async refreshBackLabelsAfterFonts(): Promise<void> {
    if (typeof document === 'undefined' || !document.fonts?.load) return;
    try {
      await Promise.all([
        document.fonts.load('400 24px "Archivo Black"'),
        document.fonts.load('400 16px "DM Mono"'),
        document.fonts.load('500 16px "DM Mono"'),
        document.fonts.load('700 16px "Inter"'),
      ]);
      if (this.disposed) return;

      const maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      DRINKS.forEach((drink, idx) => {
        const oldBack = this.flavourTextures[idx].backTex;
        const oldFront = this.flavourTextures[idx].frontTex;
        const newBack = createBackLabelTexture(drink, maxAnisotropy);
        const newFront = createFrontSleeveTexture(drink, maxAnisotropy);
        this.flavourTextures[idx].backTex = newBack;
        this.flavourTextures[idx].frontTex = newFront;

        const allCups = [...this.pool, this.traveller];
        for (const c of allCups) {
          if (c.flavourIndex === idx) {
            c.backLabelMat.map = newBack;
            c.backLabelMat.needsUpdate = true;
            c.frontLabelMat.map = newFront;
            c.frontLabelMat.needsUpdate = true;
          }
        }
        oldBack.dispose();
        oldFront.dispose();
      });
    } catch {
      // Fonts may fail offline; fallback fonts already rendered cleanly.
    }
  }

  public resize(vw: number, vh: number): void {
    this.vw = Math.max(1, vw);
    this.vh = Math.max(1, vh);
    const dpr = vw < 820 ? Math.min(window.devicePixelRatio || 1, 1.75) : Math.min(window.devicePixelRatio || 1, 2);

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.vw, this.vh, false);

    const D = clamp(1500 * Math.min(this.vw / 1440, this.vh / 900), 1000, 2200);
    const fov = (2 * Math.atan(this.vh / 2 / D) * 180) / Math.PI;
    this.camera.fov = fov;
    this.camera.aspect = this.vw / this.vh;
    this.camera.position.set(0, 0, D);
    this.camera.near = 10;
    this.camera.far = 4 * D;
    this.camera.updateProjectionMatrix();
  }

  public applyFlavour(cup: CupInstance, flavourIdx: number): void {
    const idx = mod(flavourIdx, DRINKS.length);
    if (cup.flavourIndex === idx) return;
    const tex = this.flavourTextures[idx];
    cup.flavourIndex = idx;
    cup.drinkMat.map = tex.drinkTex;
    cup.drinkMat.needsUpdate = true;
    cup.frontLabelMat.map = tex.frontTex;
    cup.frontLabelMat.needsUpdate = true;
    cup.backLabelMat.map = tex.backTex;
    cup.backLabelMat.needsUpdate = true;
    cup.strawMat.color.copy(tex.strawColor);
  }

  public placeCup(cup: CupInstance, state: CupScreenState, poolOffset?: number): void {
    if (poolOffset !== undefined) {
      this.poolSlotOffsets.set(cup, poolOffset);
    }
    if (state.op <= 0.01 || state.h <= 1) {
      cup.root.visible = false;
      return;
    }
    cup.root.visible = true;

    const baseScale = state.h / CUP_HEIGHT;
    cup.root.position.set(state.x - this.vw / 2, this.vh / 2 - state.y, state.z);
    cup.bodyGroup.scale.set(baseScale * state.sx, baseScale * state.sy, baseScale);

    const rx = (state.rx * Math.PI) / 180;
    const ry = (state.ry * Math.PI) / 180;
    const rz = (-state.rz * Math.PI) / 180;
    cup.bodyGroup.rotation.set(rx, ry, rz);

    setCupOpacity(cup, state.op);

    // Contact shadow behind the cup
    const shadowWScale = Math.max(0.3, Math.abs(Math.cos(ry)));
    cup.shadowMesh.scale.set(baseScale * shadowWScale, baseScale, 1);
    cup.shadowMesh.position.set(0, -0.05 * state.h, -0.32 * state.h);
    cup.shadowMesh.rotation.set(0, 0, rz);
    cup.shadowMat.opacity = 0.5 * state.op * state.shadow;
  }

  public render(): void {
    if (this.disposed) return;
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Raycast pointer against visible cups in the hero arc.
   * Returns relative slot offset k (0 for traveller, or j - target for pool cups), or null.
   */
  public raycastHeroCup(clientX: number, clientY: number): number | null {
    this.pointerNDC.x = (clientX / this.vw) * 2 - 1;
    this.pointerNDC.y = -(clientY / this.vh) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    const targets: THREE.Object3D[] = [];
    if (this.traveller.root.visible) targets.push(this.traveller.bodyGroup);
    for (const cup of this.pool) {
      if (cup.root.visible) targets.push(cup.bodyGroup);
    }

    const hits = this.raycaster.intersectObjects(targets, true);
    if (!hits.length) return null;

    let hitObj: THREE.Object3D | null = hits[0].object;
    while (hitObj && hitObj !== this.traveller.bodyGroup && !this.pool.some((c) => c.bodyGroup === hitObj)) {
      hitObj = hitObj.parent;
    }
    if (!hitObj) return null;
    if (hitObj === this.traveller.bodyGroup) return 0;

    const cup = this.pool.find((c) => c.bodyGroup === hitObj);
    if (!cup) return null;
    return this.poolSlotOffsets.get(cup) ?? null;
  }

  public dispose(): void {
    this.disposed = true;
    for (const cup of this.pool) disposeCupInstance(cup);
    disposeCupInstance(this.traveller);
    disposeSharedCupGeometries(this.sharedGeos);
    this.shadowTex.dispose();
    for (const ft of this.flavourTextures) {
      ft.drinkTex.dispose();
      ft.frontTex.dispose();
      ft.backTex.dispose();
    }
    this.pmremTarget.dispose();
    this.renderer.dispose();
  }
}

export function checkWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}
