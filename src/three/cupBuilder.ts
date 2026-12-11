import * as THREE from 'three';

/** Normalized cup height matching STRIDE's BH ≈ 2.085 unit scale */
export const CUP_HEIGHT = 2.085;

export interface SharedCupGeometries {
  outerCupGeo: THREE.CylinderGeometry;
  innerDrinkGeo: THREE.CylinderGeometry;
  frontLabelGeo: THREE.CylinderGeometry;
  backLabelGeo: THREE.CylinderGeometry;
  lidRimGeo: THREE.TorusGeometry;
  lidDiscGeo: THREE.CylinderGeometry;
  lidLipGeo: THREE.TorusGeometry;
  strawGeo: THREE.CylinderGeometry;
  iceGeo: THREE.BoxGeometry;
  shadowGeo: THREE.PlaneGeometry;
}

/**
 * Create the shared geometry set reused by every 3D takeaway cup instance.
 */
export function createSharedCupGeometries(): SharedCupGeometries {
  // Cup body occupies y from -0.98 to +0.52 (height 1.50), lid around +0.52..+0.60, straw up to +1.08
  const outerCupGeo = new THREE.CylinderGeometry(0.44, 0.31, 1.48, 36, 1, false);
  const innerDrinkGeo = new THREE.CylinderGeometry(0.415, 0.292, 1.38, 36, 1, false);

  // Curved front emblem & back Drink Info label wrapped smoothly onto the tapered cup wall
  const frontLabelGeo = new THREE.CylinderGeometry(
    0.422,
    0.34,
    0.72,
    24,
    1,
    true,
    -Math.PI * 0.28,
    Math.PI * 0.56
  );
  const backLabelGeo = new THREE.CylinderGeometry(
    0.426,
    0.312,
    1.18,
    28,
    1,
    true,
    Math.PI - Math.PI * 0.36,
    Math.PI * 0.72
  );

  const lidRimGeo = new THREE.TorusGeometry(0.452, 0.024, 12, 40);
  const lidDiscGeo = new THREE.CylinderGeometry(0.455, 0.462, 0.055, 40);
  const lidLipGeo = new THREE.TorusGeometry(0.41, 0.015, 10, 36);
  const strawGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.92, 18);
  const iceGeo = new THREE.BoxGeometry(0.16, 0.14, 0.15);
  const shadowGeo = new THREE.PlaneGeometry(1.25, 1.04 * CUP_HEIGHT);

  return {
    outerCupGeo,
    innerDrinkGeo,
    frontLabelGeo,
    backLabelGeo,
    lidRimGeo,
    lidDiscGeo,
    lidLipGeo,
    strawGeo,
    iceGeo,
    shadowGeo,
  };
}

export interface CupInstance {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  shadowMesh: THREE.Mesh;
  outerMat: THREE.MeshPhysicalMaterial;
  drinkMat: THREE.MeshPhysicalMaterial;
  frontLabelMat: THREE.MeshPhysicalMaterial;
  backLabelMat: THREE.MeshPhysicalMaterial;
  lidMat: THREE.MeshPhysicalMaterial;
  strawMat: THREE.MeshPhysicalMaterial;
  iceMat: THREE.MeshPhysicalMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  flavourIndex: number;
}

export function createCupInstance(
  geos: SharedCupGeometries,
  shadowTex: THREE.CanvasTexture
): CupInstance {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.rotation.order = 'ZYX';
  root.add(bodyGroup);

  // Soft contact shadow behind cup
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.5,
  });
  const shadowMesh = new THREE.Mesh(geos.shadowGeo, shadowMat);
  shadowMesh.renderOrder = -1;
  root.add(shadowMesh);

  // Inner drink body
  const drinkMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.36,
    metalness: 0,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.42,
    transparent: true,
    opacity: 1,
  });
  const drinkMesh = new THREE.Mesh(geos.innerDrinkGeo, drinkMat);
  drinkMesh.position.y = -0.24;
  bodyGroup.add(drinkMesh);

  // Front sleeve badge
  const frontLabelMat = new THREE.MeshPhysicalMaterial({
    transparent: true,
    alphaTest: 0.1,
    roughness: 0.45,
    clearcoat: 0.35,
    envMapIntensity: 0.35,
    opacity: 1,
  });
  const frontLabelMesh = new THREE.Mesh(geos.frontLabelGeo, frontLabelMat);
  frontLabelMesh.position.y = -0.22;
  bodyGroup.add(frontLabelMesh);

  // Back Drink Info panel (revealed on 180° flip)
  const backLabelMat = new THREE.MeshPhysicalMaterial({
    transparent: true,
    alphaTest: 0.1,
    roughness: 0.45,
    metalness: 0,
    clearcoat: 0.5,
    clearcoatRoughness: 0.32,
    envMapIntensity: 0.42,
    opacity: 1,
  });
  const backLabelMesh = new THREE.Mesh(geos.backLabelGeo, backLabelMat);
  backLabelMesh.position.y = -0.22;
  bodyGroup.add(backLabelMesh);

  // Clear plastic cup shell
  const outerMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.24,
    roughness: 0.12,
    metalness: 0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.85,
    depthWrite: false,
  });
  const outerMesh = new THREE.Mesh(geos.outerCupGeo, outerMat);
  outerMesh.position.y = -0.22;
  outerMesh.renderOrder = 2;
  bodyGroup.add(outerMesh);

  // Clear lid + rim
  const lidMat = new THREE.MeshPhysicalMaterial({
    color: 0xfafcff,
    transparent: true,
    opacity: 0.48,
    roughness: 0.14,
    metalness: 0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 0.9,
  });
  const lidDisc = new THREE.Mesh(geos.lidDiscGeo, lidMat);
  lidDisc.position.y = 0.52;
  lidDisc.renderOrder = 3;
  bodyGroup.add(lidDisc);

  const lidRim = new THREE.Mesh(geos.lidRimGeo, lidMat);
  lidRim.rotation.x = Math.PI / 2;
  lidRim.position.y = 0.50;
  lidRim.renderOrder = 3;
  bodyGroup.add(lidRim);

  const lidLip = new THREE.Mesh(geos.lidLipGeo, lidMat);
  lidLip.rotation.x = Math.PI / 2;
  lidLip.position.y = 0.55;
  lidLip.renderOrder = 3;
  bodyGroup.add(lidLip);

  // Ice cubes near top liquid surface
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4fbff,
    transparent: true,
    opacity: 0.62,
    roughness: 0.08,
    clearcoat: 1.0,
    envMapIntensity: 1.0,
  });
  const iceOffsets: [number, number, number, number, number][] = [
    [-0.12, 0.41, 0.12, 0.4, 0.3],
    [0.14, 0.43, 0.08, -0.3, 0.5],
    [0.0, 0.40, -0.14, 0.2, -0.4],
  ];
  for (const [ix, iy, iz, rx, rz] of iceOffsets) {
    const ice = new THREE.Mesh(geos.iceGeo, iceMat);
    ice.position.set(ix, iy, iz);
    ice.rotation.set(rx, 0.3, rz);
    bodyGroup.add(ice);
  }

  // Straw angled slightly through lid
  const strawMat = new THREE.MeshPhysicalMaterial({
    color: 0xe3c79e,
    roughness: 0.35,
    metalness: 0,
    clearcoat: 0.4,
    envMapIntensity: 0.5,
    transparent: true,
    opacity: 1,
  });
  const straw = new THREE.Mesh(geos.strawGeo, strawMat);
  straw.position.set(0.05, 0.68, 0.02);
  straw.rotation.z = -0.11;
  straw.rotation.x = 0.05;
  bodyGroup.add(straw);

  return {
    root,
    bodyGroup,
    shadowMesh,
    outerMat,
    drinkMat,
    frontLabelMat,
    backLabelMat,
    lidMat,
    strawMat,
    iceMat,
    shadowMat,
    flavourIndex: -1,
  };
}

export function setCupOpacity(cup: CupInstance, op: number) {
  cup.outerMat.opacity = 0.24 * op;
  cup.drinkMat.opacity = op;
  cup.frontLabelMat.opacity = op;
  cup.backLabelMat.opacity = op;
  cup.lidMat.opacity = 0.48 * op;
  cup.strawMat.opacity = op;
  cup.iceMat.opacity = 0.62 * op;
}

export function disposeSharedCupGeometries(geos: SharedCupGeometries) {
  Object.values(geos).forEach((g) => g.dispose());
}

export function disposeCupInstance(cup: CupInstance) {
  cup.outerMat.dispose();
  cup.drinkMat.dispose();
  cup.frontLabelMat.dispose();
  cup.backLabelMat.dispose();
  cup.lidMat.dispose();
  cup.strawMat.dispose();
  cup.iceMat.dispose();
  cup.shadowMat.dispose();
}
