import * as THREE from 'three';

function makeBox(w, h, d, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function buildLandmarks(scene, physics, nightMeshes) {
  const group = new THREE.Group();
  scene.add(group);

  const sandstone = new THREE.MeshStandardMaterial({ color: 0xe6d2b5, roughness: 0.78 });
  const sandstoneDark = new THREE.MeshStandardMaterial({ color: 0xcab08a, roughness: 0.82 });
  const marbleWhite = new THREE.MeshStandardMaterial({ color: 0xf4f6f9, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b942, roughness: 0.3, metalness: 0.6 });
  const glassBlue = new THREE.MeshStandardMaterial({
    color: 0x2b6cb0,
    roughness: 0.15,
    metalness: 0.75,
    emissive: 0x0b2545,
    emissiveIntensity: 0.35,
  });
  nightMeshes.push({ mat: glassBlue, dayIntensity: 0.25, nightIntensity: 0.9 });

  // 1. QUADMINAR HERITAGE ARCH (Charminar-inspired) at (0, 80)
  {
    const qm = new THREE.Group();
    qm.position.set(0, 0, 80);

    // 4 Corner Minarets + Walkable Central Archway
    const cornerOffsets = [
      [-6.5, -6.5],
      [6.5, -6.5],
      [-6.5, 6.5],
      [6.5, 6.5],
    ];
    for (const [cx, cz] of cornerOffsets) {
      const pillar = makeBox(3.4, 24, 3.4, sandstone);
      pillar.position.set(cx, 12, cz);
      qm.add(pillar);
      physics.addStaticBox(cx, 12, 80 + cz, 1.7, 12, 1.7);

      // Balconies
      for (const by of [11, 17, 22]) {
        const balc = makeBox(4.3, 0.7, 4.3, sandstoneDark);
        balc.position.set(cx, by, cz);
        qm.add(balc);
      }

      // Onion Dome
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 10), marbleWhite);
      dome.position.set(cx, 25.2, cz);
      dome.castShadow = true;
      qm.add(dome);

      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.2, 8), goldMat);
      spire.position.set(cx, 27.6, cz);
      qm.add(spire);
    }

    // Upper bridge connecting the 4 pillars (leaves open walkway underneath!)
    const bridge = makeBox(15.5, 5.5, 15.5, sandstone);
    bridge.position.set(0, 11.5, 0);
    qm.add(bridge);

    const roofCrown = makeBox(13, 2.2, 13, sandstoneDark);
    roofCrown.position.set(0, 15.2, 0);
    qm.add(roofCrown);

    // Colorful Bazaar stalls around QuadMinar
    const stallColors = [0xef4444, 0xf59e0b, 0x10b981, 0xec4899, 0x3b82f6];
    const stallPos = [
      [-18, -14], [18, -14], [-18, 14], [18, 14],
      [-22, 0], [22, 0],
    ];
    stallPos.forEach(([sx, sz], idx) => {
      const stall = makeBox(4.5, 2.8, 3.5, new THREE.MeshStandardMaterial({ color: 0x334155 }));
      stall.position.set(sx, 1.4, sz);
      qm.add(stall);
      const canopy = makeBox(5.2, 0.35, 4.2, new THREE.MeshStandardMaterial({ color: stallColors[idx % stallColors.length] }));
      canopy.position.set(sx, 3.1, sz);
      qm.add(canopy);
      physics.addStaticBox(sx, 1.5, 80 + sz, 2.4, 1.5, 1.9);
    });

    group.add(qm);
  }

  // 2. SAGAR WATERS PEACE MONUMENT STATUE on central island at (0, 0)
  {
    const island = new THREE.Group();
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 7.2, 2.2, 12), sandstoneDark);
    rock.position.set(0, 1.1, 0);
    rock.receiveShadow = true;
    island.add(rock);

    const pedestal = makeBox(3.4, 2.6, 3.4, marbleWhite);
    pedestal.position.set(0, 3.3, 0);
    island.add(pedestal);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.5, 5.2, 10), marbleWhite);
    torso.position.set(0, 7.2, 0);
    torso.castShadow = true;
    island.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 10), marbleWhite);
    head.position.set(0, 10.6, 0);
    head.castShadow = true;
    island.add(head);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.14, 8, 20), goldMat);
    halo.position.set(0, 10.6, -0.4);
    island.add(halo);

    group.add(island);
  }

  // 3. SECRETARIAT DOME COMPLEX at (80, 0) + DEBATE STAGE at (57, 0)
  {
    const sec = new THREE.Group();
    sec.position.set(80, 0, 0);

    const plinth = makeBox(36, 1.4, 42, sandstoneDark);
    plinth.position.set(2, 0.7, 0);
    sec.add(plinth);

    const mainWing = makeBox(22, 14, 34, marbleWhite);
    mainWing.position.set(5, 8, 0);
    sec.add(mainWing);
    physics.addStaticBox(85, 8, 0, 11, 8, 17);

    // Front grand columns
    for (let z = -12; z <= 12; z += 4) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 13, 10), marbleWhite);
      col.position.set(-7.5, 7.5, z);
      col.castShadow = true;
      sec.add(col);
    }

    // Central Dome
    const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.4, 4, 16), marbleWhite);
    domeBase.position.set(4, 17, 0);
    sec.add(domeBase);
    const domeTop = new THREE.Mesh(new THREE.SphereGeometry(6.5, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), goldMat);
    domeTop.position.set(4, 19, 0);
    domeTop.castShadow = true;
    sec.add(domeTop);

    // Outdoor Satire Debate Stage in courtyard at world (57, 0)
    const stage = makeBox(7, 1.0, 12, new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    stage.position.set(-23, 0.5, 0);
    sec.add(stage);
    const backdrop = makeBox(0.6, 4.5, 10, new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    backdrop.position.set(-20, 3.2, 0);
    sec.add(backdrop);
    const banner = makeBox(0.7, 1.6, 8.6, new THREE.MeshStandardMaterial({
      color: 0xf5b942,
      emissive: 0xf5b942,
      emissiveIntensity: 0.35,
    }));
    banner.position.set(-20.1, 4.2, 0);
    sec.add(banner);
    physics.addStaticBox(60, 3, 0, 0.5, 3, 5);

    group.add(sec);
  }

  // 4. CYBERSPIRE IT DISTRICT at (165, -40) & (165, -80)
  {
    const cyber = new THREE.Group();

    // Cyber Towers-inspired Cylindrical Tech Hub at (165, -80)
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(13, 14, 28, 20), glassBlue);
    cyl.position.set(165, 14, -80);
    cyl.castShadow = true;
    cyber.add(cyl);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.8, 8, 24), marbleWhite);
    crown.rotation.x = Math.PI / 2;
    crown.position.set(165, 28, -80);
    cyber.add(crown);
    physics.addStaticBox(165, 14, -80, 13.5, 14, 13.5);

    // Twin Glass Skyscrapers at (165, -10) and (172, 16)
    const t1 = makeBox(16, 44, 16, glassBlue);
    t1.position.set(165, 22, -10);
    cyber.add(t1);
    physics.addStaticBox(165, 22, -10, 8, 22, 8);

    const t2 = makeBox(15, 34, 15, glassBlue);
    t2.position.set(168, 17, 16);
    cyber.add(t2);
    physics.addStaticBox(168, 17, 16, 7.5, 17, 7.5);

    // Iconic Cyber Gateway Arch spanning x = 120 road at z = -40
    const legL = makeBox(2.4, 14, 2.4, marbleWhite);
    legL.position.set(111, 7, -40);
    cyber.add(legL);
    const legR = makeBox(2.4, 14, 2.4, marbleWhite);
    legR.position.set(129, 7, -40);
    cyber.add(legR);
    const span = makeBox(22, 2.4, 3.2, glassBlue);
    span.position.set(120, 14.5, -40);
    cyber.add(span);
    physics.addStaticBox(111, 7, -40, 1.2, 7, 1.2);
    physics.addStaticBox(129, 7, -40, 1.2, 7, 1.2);

    group.add(cyber);
  }

  // 5. PARTY HQs: GULABI BHAVAN (-80, 0) & PRAJA BHAVAN (80, 80)
  const buildHQ = (x, z, accentHex, flagColor) => {
    const hq = new THREE.Group();
    hq.position.set(x, 0, z);

    const base = makeBox(26, 9, 22, marbleWhite);
    base.position.set(0, 4.5, 0);
    hq.add(base);
    physics.addStaticBox(x, 4.5, z, 13, 4.5, 11);

    const accentMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.25,
    });
    const band = makeBox(26.6, 1.8, 22.6, accentMat);
    band.position.set(0, 8.8, 0);
    hq.add(band);

    const portico = makeBox(8, 0.8, 10, accentMat);
    portico.position.set(x < 0 ? 15 : -15, 4.2, 0);
    hq.add(portico);

    // Flagpole
    const pole = makeBox(0.3, 14, 0.3, goldMat);
    pole.position.set(x < 0 ? 17 : -17, 7, -9);
    hq.add(pole);
    const flag = makeBox(3.6, 2.1, 0.15, new THREE.MeshStandardMaterial({ color: flagColor }));
    flag.position.set(x < 0 ? 18.8 : -15.2, 12.6, -9);
    hq.add(flag);

    group.add(hq);
  };

  buildHQ(-80, 0, 0xec3b83, 0xec3b83); // Gulabi Bhavan
  buildHQ(80, 80, 0x2986ff, 0x2986ff);  // Praja Bhavan

  // 6. GRAND PARADE RALLY GROUNDS at (0, -80)
  {
    const rally = new THREE.Group();
    rally.position.set(0, 0, -80);

    // Turf & tarmac ground
    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(56, 0.2, 56),
      new THREE.MeshStandardMaterial({ color: 0x2f5e38, roughness: 0.9 })
    );
    ground.position.set(0, 0.05, 0);
    ground.receiveShadow = true;
    rally.add(ground);

    // Grand Rally Stage
    const stage = makeBox(18, 1.5, 10, new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    stage.position.set(0, 0.75, -18);
    rally.add(stage);

    const screenFrame = makeBox(16, 7.5, 1.2, new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    screenFrame.position.set(0, 5.2, -22.5);
    rally.add(screenFrame);
    physics.addStaticBox(0, 4, -102.5, 8, 4, 0.7);

    const ledMat = new THREE.MeshStandardMaterial({
      color: 0xf5b942,
      emissive: 0xf5b942,
      emissiveIntensity: 0.55,
    });
    const led = makeBox(14.5, 6.2, 1.3, ledMat);
    led.position.set(0, 5.2, -22.4);
    rally.add(led);
    nightMeshes.push({ mat: ledMat, dayIntensity: 0.45, nightIntensity: 1.2 });

    // Podium
    const podium = makeBox(2.2, 1.3, 1.4, goldMat);
    podium.position.set(0, 2.15, -14.5);
    rally.add(podium);

    // 4 Spotlight towers
    for (const [tx, tz] of [[-22, -22], [22, -22], [-22, 22], [22, 22]]) {
      const tower = makeBox(1, 14, 1, new THREE.MeshStandardMaterial({ color: 0x64748b }));
      tower.position.set(tx, 7, tz);
      rally.add(tower);
      physics.addStaticBox(tx, 7, -80 + tz, 0.6, 7, 0.6);
    }

    group.add(rally);
  }

  return group;
}
