import * as THREE from 'three';
import type { Player } from './domain';

export class Ballpark {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(54, 1, 0.1, 450);
  readonly renderer: THREE.WebGLRenderer;
  private readonly plateGroup = new THREE.Group();
  private batter?: THREE.Group;
  private pitcher?: THREE.Group;
  private batterKey = '';
  private pitcherKey = '';

  constructor(container: HTMLElement) {
    this.scene.background = new THREE.Color('#a5d6e5');
    this.scene.fog = new THREE.Fog('#a5d6e5', 90, 230);
    this.camera.position.set(0, 4.2, 13);
    this.camera.lookAt(0, 3.2, -15);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.append(this.renderer.domElement);
    this.scene.add(new THREE.HemisphereLight('#e7f5ff', '#667c3e', 2.15));
    const sun = new THREE.DirectionalLight('#fff0ce', 3);
    sun.position.set(-35, 55, 20);
    sun.castShadow = true;
    this.scene.add(sun);
    this.createPark();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.animate();
  }

  showBatter(player: Player, side: 'left' | 'right', uniform: string) {
    const key = `${player.firstName}:${player.lastName}:${player.number}:${side}:${uniform}`;
    if (key === this.batterKey) return;
    if (this.batter) this.plateGroup.remove(this.batter);
    this.batter = this.createPlayer(player.skin, player.hair, player.hairColor, player.facialHair, uniform, true, player.height, player.weight, player.faceShape);
    this.batter.position.set(side === 'left' ? -1.42 : 1.42, 0, 1.15);
    this.plateGroup.add(this.batter);
    this.batterKey = key;
  }

  showPitcher(player: Player, uniform: string) {
    const key = `${player.firstName}:${player.lastName}:${player.number}:${uniform}`;
    if (key === this.pitcherKey) return;
    if (this.pitcher) this.scene.remove(this.pitcher);
    this.pitcher = this.createPlayer(player.skin, player.hair, player.hairColor, player.facialHair, uniform, false, player.height, player.weight, player.faceShape);
    this.pitcher.position.set(0, 0.72, -21.7);
    this.scene.add(this.pitcher);
    this.pitcherKey = key;
  }

  private createPark() {
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(185, 210),
      new THREE.MeshStandardMaterial({ color: '#4d8c4b', roughness: 1 }),
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(0, -0.02, -28);
    grass.receiveShadow = true;
    this.scene.add(grass);

    const outfield = new THREE.Mesh(
      new THREE.CircleGeometry(47, 64, Math.PI * 0.14, Math.PI * 0.72),
      new THREE.MeshStandardMaterial({ color: '#5d9b50', roughness: 1, side: THREE.DoubleSide }),
    );
    outfield.rotation.x = -Math.PI / 2;
    outfield.position.set(0, 0.01, -10);
    outfield.scale.set(1.3, 0.86, 1);
    this.scene.add(outfield);

    for (let stripe = -3; stripe <= 3; stripe += 1) {
      const mowing = new THREE.Mesh(
        new THREE.PlaneGeometry(4.5, 66),
        new THREE.MeshBasicMaterial({ color: stripe % 2 === 0 ? '#6aa658' : '#568f49', transparent: true, opacity: 0.25 }),
      );
      mowing.rotation.x = -Math.PI / 2;
      mowing.position.set(stripe * 8, 0.025, -27);
      this.scene.add(mowing);
    }

    const diamond = new THREE.Shape();
    diamond.moveTo(0, 0);
    diamond.lineTo(-27, -27);
    diamond.lineTo(0, -54);
    diamond.lineTo(27, -27);
    diamond.closePath();
    const infield = new THREE.Mesh(
      new THREE.ShapeGeometry(diamond),
      new THREE.MeshStandardMaterial({ color: '#b67c50', roughness: 1, side: THREE.DoubleSide }),
    );
    infield.rotation.x = -Math.PI / 2;
    infield.position.set(0, 0.035, 0);
    this.scene.add(infield);

    const mound = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 4.1, 0.7, 32),
      new THREE.MeshStandardMaterial({ color: '#c18a5c', roughness: 1 }),
    );
    mound.position.set(0, 0.36, -22);
    mound.receiveShadow = true;
    this.scene.add(mound);

    const basePositions = [[-27, -27], [0, -54], [27, -27]];
    for (const [x, z] of basePositions) {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.22, 1.3),
        new THREE.MeshStandardMaterial({ color: '#f5f2e9' }),
      );
      base.position.set(x, 0.14, z);
      base.rotation.y = Math.PI / 4;
      this.scene.add(base);
    }
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 0.18, 5),
      new THREE.MeshStandardMaterial({ color: '#f6f1e7' }),
    );
    plate.position.set(0, 0.12, 0);
    plate.rotation.y = Math.PI;
    this.plateGroup.add(plate);

    for (const x of [-27, 27]) {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.035, 55),
        new THREE.MeshBasicMaterial({ color: '#f5f2e8' }),
      );
      line.position.set(x / 2, 0.07, -27);
      line.rotation.y = Math.atan2(-x, -54);
      this.scene.add(line);
    }

    this.createStands();
    this.createScoreboard();
    this.scene.add(this.plateGroup);
    this.batter = this.createPlayer('#b9744d', 'short', '#171b22', 'none', '#e87539', true, '6\'0"', 185, 'oval');
    this.batter.position.set(-1.42, 0, 1.15);
    this.plateGroup.add(this.batter);
  }

  private createPlayer(
    skin: string, hair: string, hairColor: string, facialHair: string, uniform: string, withBat: boolean,
    height: string, weight: number, faceShape: 'round' | 'oval' | 'square',
  ) {
    const group = new THREE.Group();
    const material = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.95, 4, 8), material(uniform));
    torso.position.y = 1.65;
    torso.castShadow = true;
    group.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 12), material(skin));
    head.position.y = 2.65;
    head.scale.set(faceShape === 'oval' ? 0.9 : 1.05, faceShape === 'oval' ? 1.15 : faceShape === 'square' ? 1.04 : 1, faceShape === 'round' ? 1.04 : 0.92);
    head.castShadow = true;
    group.add(head);
    const hairShape = hair === 'long' || hair === 'braids' ? new THREE.SphereGeometry(0.38, 12, 8, 0, Math.PI * 2, 0, 1.9) : new THREE.SphereGeometry(0.38, 12, 8, 0, Math.PI * 2, 0, 1.35);
    const hairMesh = new THREE.Mesh(hairShape, material(hairColor));
    hairMesh.position.y = 2.72;
    group.add(hairMesh);
    if (hair === 'long' || hair === 'braids') {
      for (const side of [-1, 1]) {
        const lock = new THREE.Mesh(
          new THREE.CapsuleGeometry(hair === 'braids' ? 0.055 : 0.09, hair === 'braids' ? 0.56 : 0.44, 3, 5),
          material(hairColor),
        );
        lock.position.set(side * 0.3, 2.38, 0);
        group.add(lock);
      }
    }
    if (facialHair !== 'none') {
      const beard = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 7), material(hairColor));
      beard.scale.set(1, 0.5, 0.8);
      beard.position.set(0, 2.45, 0.22);
      group.add(beard);
    }
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.75, 0.44), material('#e9e9e3'));
    legs.position.y = 0.62;
    legs.castShadow = true;
    group.add(legs);
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.62, 3, 6), material(skin));
      arm.position.set(side * 0.48, 1.68, 0.03);
      arm.rotation.z = side * -0.28;
      group.add(arm);
    }
    if (withBat) {
      const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.085, 1.35, 8), material('#bb8858'));
      bat.position.set(0.55, 2.05, 0.32);
      bat.rotation.z = -0.62;
      group.add(bat);
    }
    const heightMatch = height.match(/(\d+)'(\d+)/);
    const heightInches = heightMatch ? Number(heightMatch[1]) * 12 + Number(heightMatch[2]) : 72;
    const widthScale = Math.max(0.82, Math.min(1.18, weight / 185));
    group.scale.set(widthScale, Math.max(0.92, Math.min(1.08, heightInches / 72)), widthScale);
    return group;
  }

  private createStands() {
    for (const side of [-1, 1]) {
      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(33, 12, 8),
        new THREE.MeshStandardMaterial({ color: side < 0 ? '#344c5b' : '#314c55', roughness: 1 }),
      );
      stand.position.set(side * 37, 7, -32);
      this.scene.add(stand);
      for (let row = 0; row < 6; row += 1) {
        const seatLine = new THREE.Mesh(
          new THREE.BoxGeometry(32, 0.18, 0.24),
          new THREE.MeshStandardMaterial({ color: row % 2 ? '#829799' : '#cad4ca' }),
        );
        seatLine.position.set(side * 37, 2 + row * 1.45, -27.8);
        this.scene.add(seatLine);
      }
    }
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(57, 57, 3.5, 56, 1, true, Math.PI * 0.16, Math.PI * 0.68),
      new THREE.MeshStandardMaterial({ color: '#264c44', side: THREE.DoubleSide, roughness: 1 }),
    );
    wall.position.set(0, 1.75, -10);
    this.scene.add(wall);
    for (const x of [-52, 52]) {
      const light = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 22, 0.7),
        new THREE.MeshStandardMaterial({ color: '#dce4df', emissive: '#b9c9cf', emissiveIntensity: 0.18 }),
      );
      light.position.set(x, 23, -35);
      this.scene.add(light);
      for (let bulb = 0; bulb < 3; bulb += 1) {
        const lamp = new THREE.Mesh(
          new THREE.BoxGeometry(4.5, 1.1, 0.5),
          new THREE.MeshBasicMaterial({ color: '#fff5d5' }),
        );
        lamp.position.set(x, 34 + bulb * 1.3, -35);
        this.scene.add(lamp);
      }
    }
  }

  private createScoreboard() {
    const board = new THREE.Group();
    const back = new THREE.Mesh(
      new THREE.BoxGeometry(18, 7, 0.9),
      new THREE.MeshStandardMaterial({ color: '#172c35', roughness: 0.8 }),
    );
    board.add(back);
    const display = new THREE.Mesh(
      new THREE.BoxGeometry(15, 4.5, 0.18),
      new THREE.MeshBasicMaterial({ color: '#a8d7b6' }),
    );
    display.position.z = 0.52;
    board.add(display);
    const title = new THREE.Mesh(
      new THREE.BoxGeometry(8, 0.3, 0.1),
      new THREE.MeshBasicMaterial({ color: '#173f43' }),
    );
    title.position.set(0, 1.1, 0.64);
    board.add(title);
    board.position.set(0, 13, -65);
    this.scene.add(board);
  }

  private resize() {
    const { clientWidth, clientHeight } = this.renderer.domElement.parentElement ?? { clientWidth: window.innerWidth, clientHeight: window.innerHeight };
    const width = Math.max(clientWidth, 1);
    const height = Math.max(clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private animate() {
    this.renderer.setAnimationLoop(() => this.renderer.render(this.scene, this.camera));
  }
}
