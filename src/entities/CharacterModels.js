import * as THREE from 'three';

export function buildCharacterRig(type = 'citizen', options = {}) {
  const root = new THREE.Group();
  const skinColor = options.skinColor ?? 0xc68b59;
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.7 });

  let shirtColor = options.shirtColor ?? 0xf8fafc;
  let pantsColor = options.pantsColor ?? 0xf1f5f9;
  let hairColor = 0x1e293b;

  if (type === 'kcr') {
    shirtColor = 0xf8fafc;
    pantsColor = 0xf8fafc;
    hairColor = 0xcbd5e1; // silver-grey swept hair
  } else if (type === 'revanth') {
    shirtColor = 0xffffff;
    pantsColor = 0x1e293b;
    hairColor = 0x18181b;
  } else if (type === 'security') {
    shirtColor = 0x1e293b;
    pantsColor = 0x0f172a;
  }

  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.3), shirtMat);
  torso.position.set(0, 1.12, 0);
  torso.castShadow = true;
  root.add(torso);

  // Leader / Faction Accessories
  if (type === 'kcr') {
    // Kurta lower hem + iconic Pink/Gulabi Shawl
    const hem = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.32), shirtMat);
    hem.position.set(0, 0.74, 0);
    root.add(hem);

    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xec3b83, roughness: 0.55 });
    const shawl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.36), pinkMat);
    shawl.position.set(0, 1.43, 0);
    root.add(shawl);
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.34), pinkMat);
    drape.position.set(-0.2, 1.15, 0.02);
    root.add(drape);
  } else if (type === 'revanth') {
    // Congress-inspired Tricolour & Blue Sash
    const sashBlue = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.65, 0.33),
      new THREE.MeshStandardMaterial({ color: 0x2986ff, roughness: 0.5 })
    );
    sashBlue.position.set(0.16, 1.16, 0);
    sashBlue.rotation.z = -0.2;
    root.add(sashBlue);
    const sashSaffron = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.62, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 })
    );
    sashSaffron.position.set(0.22, 1.16, 0);
    sashSaffron.rotation.z = -0.2;
    root.add(sashSaffron);
  } else if (type === 'supporter' && options.factionColor) {
    const scarf = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.14, 0.34),
      new THREE.MeshStandardMaterial({ color: options.factionColor })
    );
    scarf.position.set(0, 1.42, 0);
    root.add(scarf);
  }

  // Head
  const head = new THREE.Group();
  head.position.set(0, 1.66, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.36), skinMat);
  skull.castShadow = true;
  head.add(skull);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.38), hairMat);
  hair.position.set(0, 0.16, -0.01);
  head.add(hair);

  // Eyes / Glasses / Moustache
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.02), eyeMat);
  eyeL.position.set(-0.08, 0.03, 0.185);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.08;
  head.add(eyeL, eyeR);

  if (type === 'kcr' || type === 'security') {
    // Signature dark-rimmed glasses
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const glassL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.03), frameMat);
    glassL.position.set(-0.085, 0.03, 0.19);
    const glassR = glassL.clone();
    glassR.position.x = 0.085;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.03), frameMat);
    bridge.position.set(0, 0.04, 0.19);
    head.add(glassL, glassR, bridge);
  }

  if (type === 'revanth') {
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.03), hairMat);
    stache.position.set(0, -0.06, 0.19);
    head.add(stache);
  }
  root.add(head);

  // Arms (pivoted at shoulder)
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.36, 1.42, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.18), shirtMat);
    sleeve.position.set(0, -0.17, 0);
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.15), skinMat);
    hand.position.set(0, -0.44, 0);
    pivot.add(sleeve, hand);
    root.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Optional mini flag for rally supporters
  if (type === 'supporter' && options.withFlag && options.factionColor) {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
    );
    stick.position.set(0, -0.1, 0.15);
    stick.rotation.x = 0.35;
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.36, 0.52),
      new THREE.MeshStandardMaterial({ color: options.factionColor })
    );
    flag.position.set(0, 0.32, 0.38);
    rightArm.add(stick, flag);
  }

  // Legs (pivoted at hip)
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.74, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.64, 0.22), pantsMat);
    leg.position.set(0, -0.32, 0);
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.12, 0.28), shoeMat);
    shoe.position.set(0, -0.68, 0.03);
    pivot.add(leg, shoe);
    root.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  return {
    root,
    head,
    torso,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
  };
}

export function animateCharacterRig(rig, speed, isGrounded, isCheering, time) {
  if (!rig) return;
  if (isCheering) {
    const wave = Math.sin(time * 8);
    rig.leftArm.rotation.x = -2.4 + wave * 0.4;
    rig.rightArm.rotation.x = -2.4 - wave * 0.4;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.root.position.y = Math.abs(Math.sin(time * 6)) * 0.16;
    return;
  }

  if (!isGrounded) {
    rig.leftArm.rotation.x = -0.8;
    rig.rightArm.rotation.x = -0.8;
    rig.leftLeg.rotation.x = 0.45;
    rig.rightLeg.rotation.x = -0.35;
    return;
  }

  if (speed > 0.4) {
    const freq = speed > 7 ? 11 : 7.5;
    const amp = Math.min(0.85, speed * 0.09);
    const s = Math.sin(time * freq);
    rig.leftLeg.rotation.x = s * amp;
    rig.rightLeg.rotation.x = -s * amp;
    rig.leftArm.rotation.x = -s * amp * 0.85;
    rig.rightArm.rotation.x = s * amp * 0.85;
  } else {
    const breath = Math.sin(time * 2.2) * 0.04;
    rig.leftLeg.rotation.x *= 0.85;
    rig.rightLeg.rotation.x *= 0.85;
    rig.leftArm.rotation.x = breath;
    rig.rightArm.rotation.x = -breath;
  }
}
