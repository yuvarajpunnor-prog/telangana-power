import * as THREE from 'three';
import { buildVehicleMesh } from '../entities/VehicleSystem.js';

export class TrafficSystem {
  constructor(engine, city) {
    this.engine = engine;
    this.city = city;
    this.cars = [];
  }

  spawnTraffic() {
    for (const c of this.cars) {
      this.engine.scene.remove(c.mesh);
    }
    this.cars = [];

    const types = ['sedan', 'auto', 'sedan', 'auto', 'bus'];
    const colors = [0x94a3b8, 0x3b82f6, 0xeab308, 0x10b981, 0xf97316, 0x64748b];
    const roadCoords = [-120, -40, 40, 120];

    // 6 North-South traffic cars
    for (let i = 0; i < 6; i++) {
      const rx = roadCoords[i % roadCoords.length];
      const dir = i % 2 === 0 ? 1 : -1;
      const laneX = rx + (dir > 0 ? 3.2 : -3.2);
      const t = types[i % types.length];
      const { root, wheels } = buildVehicleMesh(t, colors[i % colors.length], 0xf8fafc);
      const z = -160 + i * 55;
      root.position.set(laneX, 0, z);
      root.rotation.y = dir > 0 ? 0 : Math.PI;
      this.engine.scene.add(root);

      this.cars.push({
        mesh: root,
        wheels,
        axis: 'z',
        dir,
        speed: 11 + (i % 3) * 2.5,
        radius: t === 'bus' ? 3.0 : 2.0,
        pauseTimer: 0,
      });
    }

    // 6 East-West traffic cars
    for (let i = 0; i < 6; i++) {
      const rz = roadCoords[i % roadCoords.length];
      const dir = i % 2 === 0 ? 1 : -1;
      const laneZ = rz + (dir > 0 ? -3.2 : 3.2);
      const t = types[(i + 1) % types.length];
      const { root, wheels } = buildVehicleMesh(t, colors[(i + 2) % colors.length], 0xfacc15);
      const x = -160 + i * 55;
      root.position.set(x, 0, laneZ);
      root.rotation.y = dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      this.engine.scene.add(root);

      this.cars.push({
        mesh: root,
        wheels,
        axis: 'x',
        dir,
        speed: 10.5 + (i % 3) * 2.2,
        radius: t === 'bus' ? 3.0 : 2.0,
        pauseTimer: 0,
      });
    }
  }

  update(dt, playerPos) {
    const phase = this.city.trafficPhase;
    const intersections = [-120, -40, 40, 120];

    for (const c of this.cars) {
      if (c.pauseTimer > 0) {
        c.pauseTimer -= dt;
        continue;
      }

      const pos = c.mesh.position;
      let shouldStop = false;

      // Yield if player is very close ahead
      if (playerPos && pos.distanceTo(playerPos) < 6.5) {
        shouldStop = true;
      }

      // Obey traffic lights just before entering an intersection
      const coord = c.axis === 'z' ? pos.z : pos.x;
      const isGreen = c.axis === 'z'
        ? phase === 'NS_GREEN'
        : phase === 'EW_GREEN';

      if (!isGreen) {
        for (const ic of intersections) {
          const distToLine = (ic - coord) * c.dir;
          if (distToLine > 7 && distToLine < 13) {
            shouldStop = true;
            break;
          }
        }
      }

      if (!shouldStop) {
        const move = c.speed * c.dir * dt;
        if (c.axis === 'z') {
          pos.z += move;
          if (pos.z > 210) pos.z = -210;
          if (pos.z < -210) pos.z = 210;
        } else {
          pos.x += move;
          if (pos.x > 210) pos.x = -210;
          if (pos.x < -210) pos.x = 210;
        }
        for (const w of c.wheels) {
          w.rotation.x += c.speed * dt * 2.0;
        }
      }
    }
  }
}
