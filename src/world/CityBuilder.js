import * as THREE from 'three';
import { buildLandmarks } from './Landmarks.js';

export class CityBuilder {
  constructor(engine, physics) {
    this.engine = engine;
    this.physics = physics;
    this.scene = engine.scene;
    this.nightMeshes = [];
    this.trafficLights = [];
    this.lightTimer = 0;
    this.nsGreen = true;
    this.trafficPhase = 'NS_GREEN'; // NS_GREEN, NS_YELLOW, EW_GREEN, EW_YELLOW
    this.civicZones = [];
    this.parkingBays = [];
  }

  build() {
    this._buildTerrainAndRoads();
    this._buildLakeAndTankBund();
    this._buildCityBlocks();
    this._buildPark();
    this._buildStreetlights();
    this._buildTrafficSignals();
    this._buildParkingBays();
    buildLandmarks(this.scene, this.physics, this.nightMeshes);

    this.engine.onNightChange((isNight) => {
      for (const item of this.nightMeshes) {
        item.mat.emissiveIntensity = isNight ? item.nightIntensity : item.dayIntensity;
      }
    });
  }

  _buildTerrainAndRoads() {
    // Base ground
    const groundGeo = new THREE.PlaneGeometry(520, 520);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x26323f, roughness: 0.95 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e242d, roughness: 0.85 });
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const yellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    const roadCoords = [-120, -40, 40, 120];
    // North-South roads
    for (const rx of roadCoords) {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 440), roadMat);
      road.rotation.x = -Math.PI / 2;
      road.position.set(rx, 0.02, 0);
      road.receiveShadow = true;
      this.scene.add(road);

      const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 440), yellowMat);
      centerLine.rotation.x = -Math.PI / 2;
      centerLine.position.set(rx, 0.03, 0);
      this.scene.add(centerLine);
    }

    // East-West roads
    for (const rz of roadCoords) {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(440, 14), roadMat);
      road.rotation.x = -Math.PI / 2;
      road.position.set(0, 0.025, rz);
      road.receiveShadow = true;
      this.scene.add(road);

      const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(440, 0.28), yellowMat);
      centerLine.rotation.x = -Math.PI / 2;
      centerLine.position.set(0, 0.032, rz);
      this.scene.add(centerLine);
    }

    // Crosswalks near intersections
    for (const ix of roadCoords) {
      for (const iz of roadCoords) {
        for (let s = -4; s <= 4; s += 2) {
          const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.8), lineMat);
          stripe.rotation.x = -Math.PI / 2;
          stripe.position.set(ix + s, 0.036, iz + 8.5);
          this.scene.add(stripe);
        }
      }
    }
  }

  _buildLakeAndTankBund() {
    // Sagar Waters Lake in central block (-31..31, -31..31)
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.15,
      metalness: 0.35,
      emissive: 0x0369a1,
      emissiveIntensity: 0.18,
    });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(58, 58), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.08, 0);
    water.receiveShadow = true;
    this.scene.add(water);

    // Stone lake embankment walls (prevents driving into lake)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
    const curbSpecs = [
      [0, -30.5, 62, 1.4, 2.2],
      [0, 30.5, 62, 1.4, 2.2],
      [-30.5, 0, 2.2, 1.4, 62],
      [30.5, 0, 2.2, 1.4, 62],
    ];
    for (const [x, z, w, h, d] of curbSpecs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.scene.add(m);
      this.physics.addStaticBox(x, h / 2, z, w / 2, h / 2, d / 2);
    }

    // Tank Bund Promenade along x = -32.2
    const prom = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 0.25, 64),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
    );
    prom.position.set(-32.2, 0.12, 0);
    prom.receiveShadow = true;
    this.scene.add(prom);

    // Tank Bund decorative heritage statues
    const statueMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, metalness: 0.5, roughness: 0.35 });
    for (let z = -22; z <= 22; z += 14) {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.5, 1.4), wallMat);
      ped.position.set(-31.8, 0.75, z);
      this.scene.add(ped);
      const fig = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.8, 8), statueMat);
      fig.position.set(-31.8, 2.4, z);
      fig.castShadow = true;
      this.scene.add(fig);
    }
  }

  _buildCityBlocks() {
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
    const palette = [0x64748b, 0x94a3b8, 0xe2e8f0, 0xd97706, 0x0f766e, 0x4f46e5, 0xb45309, 0x334155];
    const winDayMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfde047,
      emissiveIntensity: 0.05,
      roughness: 0.3,
    });
    this.nightMeshes.push({ mat: winDayMat, dayIntensity: 0.05, nightIntensity: 0.95 });

    // Generic blocks around the city (skip special landmark blocks)
    const specialBlocks = new Set([
      '0,0',     // Sagar Waters
      '0,80',    // QuadMinar
      '80,0',    // Secretariat
      '-80,0',   // Gulabi HQ
      '80,80',   // Praja HQ
      '0,-80',   // Rally Ground
      '-80,-80', // Lakeside Park
      '160,0',   // CyberSpire Towers
      '160,-80', // CyberSpire Hub
    ]);

    const centers = [-160, -80, 0, 80, 160];
    for (const bx of centers) {
      for (const bz of centers) {
        const key = `${bx},${bz}`;
        if (specialBlocks.has(key)) continue;

        // Sidewalk slab
        const slab = new THREE.Mesh(new THREE.BoxGeometry(58, 0.16, 58), sidewalkMat);
        slab.position.set(bx, 0.08, bz);
        slab.receiveShadow = true;
        this.scene.add(slab);

        // Place 2-3 buildings per block with open alleys
        const isOuterIT = bx === 160;
        const isResidential = bx <= -80 && bz >= 80;

        const subOffsets = [
          [-14, -14],
          [14, -14],
          [-14, 14],
          [14, 14],
        ];
        subOffsets.forEach(([ox, oz], idx) => {
          // Leave occasional open plaza
          if ((bx + bz + idx) % 5 === 0) return;

          const w = 13 + ((Math.abs(bx + idx * 7) % 6));
          const d = 13 + ((Math.abs(bz + idx * 5) % 6));
          const h = isOuterIT
            ? 24 + ((Math.abs(bx * idx + bz) % 18))
            : isResidential
              ? 8 + ((Math.abs(bx + bz + idx * 3) % 9))
              : 12 + ((Math.abs(bx * 2 + bz + idx * 4) % 20));

          const color = palette[Math.abs(bx + bz + idx) % palette.length];
          const bMat = new THREE.MeshStandardMaterial({ color, roughness: 0.72 });
          const wx = bx + ox;
          const wz = bz + oz;

          const bMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
          bMesh.position.set(wx, h / 2 + 0.16, wz);
          bMesh.castShadow = true;
          bMesh.receiveShadow = true;
          this.scene.add(bMesh);

          // Glowing window band
          if (h > 10) {
            const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, h * 0.55, d + 0.25), winDayMat);
            band.position.set(wx, h * 0.55, wz);
            this.scene.add(band);
          }

          this.physics.addStaticBox(wx, h / 2, wz, w / 2, h / 2, d / 2);
        });
      }
    }
  }

  _buildPark() {
    // Lumbini-inspired Lakeside Park at (-80, -80)
    const grass = new THREE.Mesh(
      new THREE.BoxGeometry(58, 0.2, 58),
      new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.92 })
    );
    grass.position.set(-80, 0.1, -80);
    grass.receiveShadow = true;
    this.scene.add(grass);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x388e3c, roughness: 0.85 });

    const treePositions = [
      [-98, -98], [-62, -98], [-98, -62], [-62, -62],
      [-80, -96], [-96, -80], [-64, -80], [-80, -64],
      [-33, -15], [-33, 15], [33, -15], [33, 15], // Lakeside trees
    ];
    for (const [tx, tz] of treePositions) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 3.2, 7), trunkMat);
      trunk.position.set(tx, 1.6, tz);
      trunk.castShadow = true;
      this.scene.add(trunk);

      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3, 0), leafMat);
      crown.position.set(tx, 4.1, tz);
      crown.castShadow = true;
      this.scene.add(crown);
      this.physics.addStaticBox(tx, 1.8, tz, 0.5, 1.8, 0.5);
    }

    // Park Fountain at center (-80, -80)
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.6, 1.0, 14),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1 })
    );
    basin.position.set(-80, 0.5, -80);
    this.scene.add(basin);
    this.physics.addStaticBox(-80, 0.6, -80, 4.2, 0.8, 4.2);
  }

  _buildStreetlights() {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfde68a,
      emissiveIntensity: 0.1,
    });
    this.nightMeshes.push({ mat: bulbMat, dayIntensity: 0.1, nightIntensity: 1.8 });

    const spots = [];
    for (const rx of [-40, 40]) {
      for (let z = -100; z <= 100; z += 40) {
        if (Math.abs(z) === 40) continue;
        spots.push([rx - 8.2, z]);
        spots.push([rx + 8.2, z]);
      }
    }
    for (const rz of [-40, 40]) {
      for (let x = -100; x <= 100; x += 40) {
        if (Math.abs(x) === 40) continue;
        spots.push([x, rz - 8.2]);
      }
    }

    for (const [lx, lz] of spots) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 6), poleMat);
      pole.position.set(lx, 3.1, lz);
      this.scene.add(pole);

      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.28, 0.5), bulbMat);
      bulb.position.set(lx, 6.1, lz);
      this.scene.add(bulb);
    }
  }

  _buildTrafficSignals() {
    const intersections = [
      [-40, -40], [40, -40], [-40, 40], [40, 40],
      [-120, 0], [120, 0],
    ];
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });

    for (const [ix, iz] of intersections) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 5.2, 6), poleMat);
      pole.position.set(ix - 8.5, 2.6, iz - 8.5);
      this.scene.add(pole);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.8, 0.7), poleMat);
      head.position.set(ix - 8.5, 5.2, iz - 8.5);
      this.scene.add(head);

      const nsMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.1 });
      const ewMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.1 });

      const nsLamp = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), nsMat);
      nsLamp.position.set(ix - 8.5, 5.2, iz - 8.1);
      this.scene.add(nsLamp);

      const ewLamp = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), ewMat);
      ewLamp.position.set(ix - 8.1, 5.2, iz - 8.5);
      this.scene.add(ewLamp);

      this.trafficLights.push({ x: ix, z: iz, nsMat, ewMat });
    }
  }

  _buildParkingBays() {
    const baySpecs = [
      { name: 'Gulabi HQ Parking', x: -50, z: 16 },
      { name: 'Praja HQ Parking', x: 50, z: 62 },
      { name: 'Parade Rally Parking', x: -24, z: -52 },
      { name: 'QuadMinar Bazaar Parking', x: -24, z: 54 },
      { name: 'CyberSpire Parking', x: 134, z: -18 },
    ];
    const padMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
    const borderMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    for (const bay of baySpecs) {
      const pad = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 11), padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(bay.x, 0.04, bay.z);
      this.scene.add(pad);

      const border = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.5, 4), borderMat);
      border.rotation.x = -Math.PI / 2;
      border.rotation.z = Math.PI / 4;
      border.position.set(bay.x, 0.05, bay.z);
      this.scene.add(border);
      this.parkingBays.push(bay);
    }
  }

  updateTrafficSignals(dt) {
    this.lightTimer += dt;
    // Cycle every 10s: 0-8 NS_GREEN, 8-10 NS_YELLOW, 10-18 EW_GREEN, 18-20 EW_YELLOW
    const t = this.lightTimer % 20;
    let phase = 'NS_GREEN';
    let nsHex = 0x22c55e;
    let ewHex = 0xef4444;

    if (t >= 8 && t < 10) {
      phase = 'NS_YELLOW';
      nsHex = 0xfacc15;
      ewHex = 0xef4444;
    } else if (t >= 10 && t < 18) {
      phase = 'EW_GREEN';
      nsHex = 0xef4444;
      ewHex = 0x22c55e;
    } else if (t >= 18) {
      phase = 'EW_YELLOW';
      nsHex = 0xef4444;
      ewHex = 0xfacc15;
    }

    if (phase !== this.trafficPhase) {
      this.trafficPhase = phase;
      for (const tl of this.trafficLights) {
        tl.nsMat.color.setHex(nsHex);
        tl.nsMat.emissive.setHex(nsHex);
        tl.ewMat.color.setHex(ewHex);
        tl.ewMat.emissive.setHex(ewHex);
      }
    }
  }

  /**
   * Spawns a visible 3D civic structure for Mission 5 (City Development)
   */
  spawnCivicUpgrade(type, x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b942, emissive: 0xf5b942, emissiveIntensity: 0.35 });
    const tealMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, emissive: 0x0d9488, emissiveIntensity: 0.25 });

    if (type === 'solar') {
      for (let i = -3; i <= 3; i += 3) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
        pole.position.set(i, 3, 0);
        g.add(pole);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 1.2), tealMat);
        panel.position.set(i, 6.2, 0);
        panel.rotation.x = 0.25;
        g.add(panel);
      }
    } else if (type === 'shelter') {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.35, 3.2), tealMat);
      roof.position.set(0, 3.2, 0);
      g.add(roof);
      const back = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.8, 0.2), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 }));
      back.position.set(0, 1.6, -1.3);
      g.add(back);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.5, 0.8), goldMat);
      bench.position.set(0, 0.5, -0.5);
      g.add(bench);
    } else {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.8, 16), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
      ring.position.set(0, 0.4, 0);
      g.add(ring);
      const jet = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4.2, 12), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 }));
      jet.position.set(0, 2.6, 0);
      g.add(jet);
    }

    this.scene.add(g);
    this.civicZones.push(g);
  }

  getDistrictName(x, z) {
    if (Math.hypot(x, z) < 42) return 'Sagar Waters & Tank Bund';
    if (Math.hypot(x, z - 80) < 35) return 'QuadMinar Bazaar';
    if (Math.hypot(x - 80, z) < 35) return 'Secretariat Complex';
    if (x > 115 && z < 35) return 'CyberSpire IT District';
    if (Math.hypot(x, z + 80) < 35) return 'Grand Parade Rally Ground';
    if (Math.hypot(x + 80, z) < 35) return 'Gulabi Bhavan HQ';
    if (Math.hypot(x - 80, z - 80) < 35) return 'Praja Bhavan HQ';
    if (Math.hypot(x + 80, z + 80) < 35) return 'Lakeside Green Park';
    return 'Hyderabad Metro Sector';
  }
}
