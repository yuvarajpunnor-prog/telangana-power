import * as THREE from 'three';

export function buildVehicleMesh(type = 'fortuner', primaryColor = 0xffffff, accentColor = 0xf5b942) {
  const root = new THREE.Group();
  const wheels = [];

  const bodyMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.35, metalness: 0.25 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.6 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.6, roughness: 0.3 });
  const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.8 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.6 });

  const addWheel = (x, y, z, r = 0.42, w = 0.28) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 14), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.03, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(tire, rim);
    root.add(wg);
    wheels.push(wg);
  };

  if (type === 'auto') {
    // Iconic Hyderabad Yellow-Green Auto-Rickshaw
    const lower = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.72, 2.55), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 }));
    lower.position.set(0, 0.62, 0);
    lower.castShadow = true;
    root.add(lower);

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.85, 1.95), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 }));
    top.position.set(0, 1.4, -0.15);
    top.castShadow = true;
    root.add(top);

    const shield = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.55, 0.1), glassMat);
    shield.position.set(0, 1.32, 0.85);
    root.add(shield);

    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.1), headlightMat);
    lamp.position.set(0, 0.72, 1.3);
    root.add(lamp);

    addWheel(0, 0.34, 1.05, 0.34, 0.22);
    addWheel(-0.78, 0.34, -0.85, 0.34, 0.22);
    addWheel(0.78, 0.34, -0.85, 0.34, 0.22);
  } else if (type === 'bus') {
    // Prachara Ratham Campaign Bus
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.2, 6.2), bodyMat);
    hull.position.set(0, 1.5, 0);
    hull.castShadow = true;
    root.add(hull);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.5, 6.22), accentMat);
    stripe.position.set(0, 1.15, 0);
    root.add(stripe);

    const windows = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 5.4), glassMat);
    windows.position.set(0, 1.95, 0.15);
    root.add(windows);

    // Roof speaker rack
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 2.6), accentMat);
    rack.position.set(0, 2.8, 0.4);
    root.add(rack);

    addWheel(-1.25, 0.48, 2.0, 0.48, 0.32);
    addWheel(1.25, 0.48, 2.0, 0.48, 0.32);
    addWheel(-1.25, 0.48, -2.0, 0.48, 0.32);
    addWheel(1.25, 0.48, -2.0, 0.48, 0.32);
  } else if (type === 'sedan') {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.65, 4.1), bodyMat);
    chassis.position.set(0, 0.62, 0);
    chassis.castShadow = true;
    root.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.62, 2.15), glassMat);
    cabin.position.set(0, 1.22, -0.18);
    cabin.castShadow = true;
    root.add(cabin);

    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.1), headlightMat);
    hlL.position.set(-0.68, 0.68, 2.06);
    const hlR = hlL.clone();
    hlR.position.x = 0.68;
    root.add(hlL, hlR);

    addWheel(-0.96, 0.38, 1.32, 0.38, 0.26);
    addWheel(0.96, 0.38, 1.32, 0.38, 0.26);
    addWheel(-0.96, 0.38, -1.32, 0.38, 0.26);
    addWheel(0.96, 0.38, -1.32, 0.38, 0.26);
  } else {
    // Campaign Fortuner SUV (default)
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.82, 4.45), bodyMat);
    chassis.position.set(0, 0.78, 0);
    chassis.castShadow = true;
    root.add(chassis);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.2, 4.46), accentMat);
    stripe.position.set(0, 0.74, 0);
    root.add(stripe);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.72, 2.6), glassMat);
    cabin.position.set(0, 1.48, -0.35);
    cabin.castShadow = true;
    root.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.14, 2.62), bodyMat);
    roof.position.set(0, 1.88, -0.35);
    root.add(roof);

    // Campaign Roof Speaker + Faction Flag
    const speaker = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 0.5), accentMat);
    speaker.position.set(0, 2.06, 0.2);
    root.add(speaker);

    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), rimMat);
    flagPole.position.set(-0.7, 1.5, 1.9);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.45), accentMat);
    flag.position.set(-0.7, 1.8, 1.68);
    root.add(flagPole, flag);

    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), headlightMat);
    hlL.position.set(-0.72, 0.82, 2.24);
    const hlR = hlL.clone();
    hlR.position.x = 0.72;
    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.1), tailMat);
    tlL.position.set(-0.72, 0.85, -2.24);
    const tlR = tlL.clone();
    tlR.position.x = 0.72;
    root.add(hlL, hlR, tlL, tlR);

    addWheel(-1.04, 0.44, 1.42, 0.44, 0.3);
    addWheel(1.04, 0.44, 1.42, 0.44, 0.3);
    addWheel(-1.04, 0.44, -1.42, 0.44, 0.3);
    addWheel(1.04, 0.44, -1.42, 0.44, 0.3);
  }

  return { root, wheels };
}

export class VehicleSystem {
  constructor(engine, physics, input, audio) {
    this.engine = engine;
    this.physics = physics;
    this.input = input;
    this.audio = audio;
    this.vehicles = [];
    this.activeVehicle = null;
  }

  spawnFleet(leaderId) {
    // Clear existing vehicles if restarting
    for (const v of this.vehicles) {
      this.engine.scene.remove(v.mesh);
    }
    this.vehicles = [];
    this.activeVehicle = null;

    const specs = [
      {
        name: 'Gulabi Campaign Fortuner',
        type: 'fortuner',
        x: -51, z: 9, yaw: 0,
        bodyColor: 0xf8fafc, accentColor: 0xec3b83,
        maxSpeed: 31, accel: 22, turnRate: 2.3,
      },
      {
        name: 'Praja Campaign Fortuner',
        type: 'fortuner',
        x: 51, z: 71, yaw: Math.PI,
        bodyColor: 0xf8fafc, accentColor: 0x2986ff,
        maxSpeed: 31, accel: 22, turnRate: 2.3,
      },
      {
        name: 'Prachara Ratham Bus',
        type: 'bus',
        x: -24, z: -52, yaw: Math.PI * 0.5,
        bodyColor: leaderId === 'kcr' ? 0xfce7f3 : 0xdbeafe,
        accentColor: leaderId === 'kcr' ? 0xec3b83 : 0x2986ff,
        maxSpeed: 23, accel: 14, turnRate: 1.75,
      },
      {
        name: 'Hyderabad Auto-Rickshaw',
        type: 'auto',
        x: -24, z: 54, yaw: 0,
        bodyColor: 0x16a34a, accentColor: 0xfacc15,
        maxSpeed: 24, accel: 25, turnRate: 3.1,
      },
      {
        name: 'CyberSpire Turbo Sedan',
        type: 'sedan',
        x: 134, z: -18, yaw: Math.PI,
        bodyColor: 0x334155, accentColor: 0xf5b942,
        maxSpeed: 35, accel: 26, turnRate: 2.5,
      },
      {
        name: 'Tank Bund Cruiser Sedan',
        type: 'sedan',
        x: -46, z: -22, yaw: 0,
        bodyColor: 0xe2e8f0, accentColor: 0x0ea5e9,
        maxSpeed: 34, accel: 24, turnRate: 2.4,
      },
    ];

    for (const s of specs) {
      const { root, wheels } = buildVehicleMesh(s.type, s.bodyColor, s.accentColor);
      root.position.set(s.x, 0, s.z);
      root.rotation.y = s.yaw;
      this.engine.scene.add(root);

      const dims = s.type === 'bus' ? [1.25, 1.1, 3.0] : s.type === 'auto' ? [0.8, 0.75, 1.25] : [1.05, 0.85, 2.2];
      const phys = this.physics.createVehicleBody(s.x, 0.9, s.z, dims[0], dims[1], dims[2]);

      this.vehicles.push({
        ...s,
        mesh: root,
        wheels,
        phys,
        speed: 0,
        radius: s.type === 'bus' ? 3.2 : 2.2,
        collisionCooldown: 0,
      });
    }
  }

  findNearestVehicle(pos, maxDist = 4.8) {
    let best = null;
    let bestD = maxDist;
    for (const v of this.vehicles) {
      const d = v.mesh.position.distanceTo(pos);
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  enterVehicle(v, player) {
    this.activeVehicle = v;
    player.enterVehicle(v);
    this.audio.playClick();
  }

  exitActiveVehicle(player) {
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    // Exit to left side of vehicle
    const sideX = v.mesh.position.x - Math.cos(v.yaw) * 2.4;
    const sideZ = v.mesh.position.z + Math.sin(v.yaw) * 2.4;
    this.activeVehicle = null;
    this.audio.updateVehicleEngine(false, 0);
    player.exitVehicle({ x: sideX, z: sideZ });
  }

  update(dt, allowControl = true, trafficCars = []) {
    for (const v of this.vehicles) {
      if (v.collisionCooldown > 0) v.collisionCooldown -= dt;

      const isDriven = v === this.activeVehicle;
      if (isDriven && allowControl) {
        const throttle = (this.input.isDown('KeyW') || this.input.isDown('ArrowUp') ? 1 : 0)
          - (this.input.isDown('KeyS') || this.input.isDown('ArrowDown') ? 1 : 0);
        const steer = (this.input.isDown('KeyA') || this.input.isDown('ArrowLeft') ? 1 : 0)
          - (this.input.isDown('KeyD') || this.input.isDown('ArrowRight') ? 1 : 0);
        const handbrake = this.input.isDown('Space');

        if (this.input.consumePress('KeyH')) {
          this.audio.playHorn();
          v.justHonked = 0.4;
        }

        if (handbrake) {
          v.speed *= Math.max(0, 1 - dt * 5.5);
        } else if (throttle !== 0) {
          const targetMax = throttle > 0 ? v.maxSpeed : -v.maxSpeed * 0.45;
          v.speed += throttle * v.accel * dt;
          if (throttle > 0 && v.speed > targetMax) v.speed = targetMax;
          if (throttle < 0 && v.speed < targetMax) v.speed = targetMax;
        } else {
          // Natural drag
          v.speed *= Math.max(0, 1 - dt * 2.2);
          if (Math.abs(v.speed) < 0.15) v.speed = 0;
        }

        if (Math.abs(v.speed) > 0.35 && steer !== 0) {
          const dir = v.speed >= 0 ? 1 : -1;
          const speedFactor = Math.min(1, Math.abs(v.speed) / 7);
          v.yaw += steer * v.turnRate * speedFactor * dir * dt;
        }
      } else {
        v.speed *= Math.max(0, 1 - dt * 4);
        if (Math.abs(v.speed) < 0.08) v.speed = 0;
      }

      if (v.justHonked > 0) v.justHonked = Math.max(0, v.justHonked - dt);

      if (Math.abs(v.speed) > 0.05) {
        const dx = Math.sin(v.yaw) * v.speed * dt;
        const dz = Math.cos(v.yaw) * v.speed * dt;

        // Rotate collider quaternion to match vehicle yaw
        const half = v.yaw * 0.5;
        v.phys.body.setNextKinematicRotation({ x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) });

        v.phys.controller.computeColliderMovement(v.phys.collider, { x: dx, y: -0.2, z: dz });
        const mov = v.phys.controller.computedMovement();
        const cur = v.phys.body.translation();
        const nx = cur.x + mov.x;
        const nz = cur.z + mov.z;

        v.phys.body.setNextKinematicTranslation({ x: nx, y: 0.9, z: nz });
        v.mesh.position.set(nx, 0, nz);

        // Detect building/wall impact
        const wantedDist = Math.hypot(dx, dz);
        const actualDist = Math.hypot(mov.x, mov.z);
        if (wantedDist > 0.05 && actualDist < wantedDist * 0.45) {
          if (v.collisionCooldown <= 0 && Math.abs(v.speed) > 5) {
            this.audio.playCollision(Math.abs(v.speed) / 10);
            v.collisionCooldown = 0.4;
          }
          v.speed *= 0.45;
        }

        // Spin wheels
        for (const w of v.wheels) {
          w.rotation.x += v.speed * dt * 2.1;
        }
      }

      v.mesh.rotation.y = v.yaw;

      // Simple collision check against other parked vehicles & traffic cars
      if (isDriven && Math.abs(v.speed) > 1.2) {
        const allOthers = [...this.vehicles.filter((o) => o !== v), ...trafficCars];
        for (const other of allOthers) {
          const ox = other.mesh.position.x;
          const oz = other.mesh.position.z;
          const vx = v.mesh.position.x;
          const vz = v.mesh.position.z;
          const dist = Math.hypot(vx - ox, vz - oz);
          const minD = v.radius + (other.radius || 2.1);
          if (dist < minD && dist > 0.01) {
            const push = (minD - dist) * 0.65;
            const px = ((vx - ox) / dist) * push;
            const pz = ((vz - oz) / dist) * push;
            v.mesh.position.x += px;
            v.mesh.position.z += pz;
            v.phys.body.setNextKinematicTranslation({
              x: v.mesh.position.x,
              y: 0.9,
              z: v.mesh.position.z,
            });
            if (v.collisionCooldown <= 0) {
              this.audio.playCollision(1.2);
              v.collisionCooldown = 0.45;
            }
            v.speed *= -0.25;
            if (other.pauseTimer !== undefined) {
              other.pauseTimer = 1.8;
            }
          }
        }
      }
    }

    if (this.activeVehicle) {
      this.audio.updateVehicleEngine(true, Math.abs(this.activeVehicle.speed) * 3.6);
    } else {
      this.audio.updateVehicleEngine(false, 0);
    }
  }
}
