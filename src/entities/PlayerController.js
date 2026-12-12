import * as THREE from 'three';
import { buildCharacterRig, animateCharacterRig } from './CharacterModels.js';

export class PlayerController {
  constructor(engine, physics, input, audio) {
    this.engine = engine;
    this.physics = physics;
    this.input = input;
    this.audio = audio;

    this.leaderId = 'kcr';
    this.rig = null;
    this.phys = null;

    this.position = new THREE.Vector3(-49, 1.2, 4);
    this.yaw = 0;       // Character facing yaw
    this.camYaw = 0;    // Orbit camera yaw
    this.camPitch = 0.34;
    this.camDistance = 7.2;

    this.velY = 0;
    this.isGrounded = true;
    this.currentSpeed = 0;
    this.inVehicle = null;
    this.health = 100;
    this.animTime = 0;

    this._camTarget = new THREE.Vector3();
    this._desiredCamPos = new THREE.Vector3();
  }

  spawn(leaderId, pos) {
    if (this.rig) {
      this.engine.scene.remove(this.rig.root);
    }
    this.leaderId = leaderId;
    this.rig = buildCharacterRig(leaderId);
    this.engine.scene.add(this.rig.root);

    if (!this.phys) {
      this.phys = this.physics.createCharacterBody(pos.x, pos.y + 0.9, pos.z);
    } else {
      this.phys.body.setNextKinematicTranslation({ x: pos.x, y: pos.y + 0.9, z: pos.z });
    }

    this.position.set(pos.x, pos.y, pos.z);
    this.velY = 0;
    this.inVehicle = null;
    this.rig.root.visible = true;
    this.camYaw = leaderId === 'kcr' ? -Math.PI * 0.5 : Math.PI * 0.5;
    this.yaw = this.camYaw;
    this.rig.root.position.copy(this.position);
    this.rig.root.rotation.y = this.yaw;
  }

  setPosition(x, y, z) {
    this.position.set(x, y, z);
    if (this.phys) {
      this.phys.body.setNextKinematicTranslation({ x, y: y + 0.9, z });
    }
    if (this.rig) {
      this.rig.root.position.copy(this.position);
    }
  }

  enterVehicle(vehicle) {
    this.inVehicle = vehicle;
    this.rig.root.visible = false;
    this.currentSpeed = 0;
  }

  exitVehicle(exitPos) {
    this.inVehicle = null;
    this.rig.root.visible = true;
    this.setPosition(exitPos.x, 0.2, exitPos.z);
    this.velY = 0;
  }

  update(dt, allowControl = true) {
    this.animTime += dt;

    // Update camera orbit from mouse
    if (allowControl) {
      const { dx, dy, wheel } = this.input.consumeMouse();
      this.camYaw -= dx * 0.0028;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0022, 0.08, 1.15);
      if (wheel !== 0) {
        this.camDistance = THREE.MathUtils.clamp(this.camDistance + wheel * 0.7, 4.0, 15.0);
      }
    }

    if (this.inVehicle) {
      // Sync player position to vehicle & run driving chase camera
      this.position.copy(this.inVehicle.mesh.position);
      this._updateDrivingCamera(dt);
      this.audio.updateFootsteps(dt, false, false);
      return;
    }

    // On-foot movement
    let moveX = 0;
    let moveZ = 0;
    if (allowControl) {
      if (this.input.isDown('KeyW') || this.input.isDown('ArrowUp')) moveZ += 1;
      if (this.input.isDown('KeyS') || this.input.isDown('ArrowDown')) moveZ -= 1;
      if (this.input.isDown('KeyA') || this.input.isDown('ArrowLeft')) moveX -= 1;
      if (this.input.isDown('KeyD') || this.input.isDown('ArrowRight')) moveX += 1;
    }

    const isRunning = allowControl && (this.input.isDown('ShiftLeft') || this.input.isDown('ShiftRight'));
    const perkMult = this.leaderId === 'revanth' ? 1.15 : 1.0;
    const baseSpeed = (isRunning ? 10.6 : 6.2) * perkMult;

    let desiredX = 0;
    let desiredZ = 0;
    const len = Math.hypot(moveX, moveZ);

    if (len > 0.01) {
      const nx = moveX / len;
      const nz = moveZ / len;
      // Forward vector from camYaw (cam sits behind player at +sin, +cos)
      const fwdX = -Math.sin(this.camYaw);
      const fwdZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      const dirX = fwdX * nz + rightX * nx;
      const dirZ = fwdZ * nz + rightZ * nx;

      desiredX = dirX * baseSpeed * dt;
      desiredZ = dirZ * baseSpeed * dt;
      this.currentSpeed = baseSpeed;

      // Smoothly rotate character toward movement direction
      const targetYaw = Math.atan2(dirX, dirZ);
      let diff = targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 12);
    } else {
      this.currentSpeed = 0;
    }

    // Jump & Gravity
    if (allowControl && this.isGrounded && this.input.consumePress('Space')) {
      this.velY = 8.4;
      this.isGrounded = false;
      this.audio.playJump();
    }
    this.velY -= 22 * dt;
    const desiredY = this.velY * dt;

    // Rapier Character Controller collision resolution
    this.phys.controller.computeColliderMovement(this.phys.collider, {
      x: desiredX,
      y: desiredY,
      z: desiredZ,
    });

    const corrected = this.phys.controller.computedMovement();
    const cur = this.phys.body.translation();
    const nextPos = {
      x: cur.x + corrected.x,
      y: cur.y + corrected.y,
      z: cur.z + corrected.z,
    };

    // Floor safety clamp
    if (nextPos.y < 0.86) {
      nextPos.y = 0.86;
      this.velY = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = this.phys.controller.computedGrounded();
      if (this.isGrounded && this.velY < 0) this.velY = -1.0;
    }

    this.phys.body.setNextKinematicTranslation(nextPos);
    this.position.set(nextPos.x, nextPos.y - 0.86, nextPos.z);

    if (this.rig) {
      this.rig.root.position.copy(this.position);
      this.rig.root.rotation.y = this.yaw;
      animateCharacterRig(this.rig, this.currentSpeed, this.isGrounded, false, this.animTime);
    }

    this.audio.updateFootsteps(dt, this.currentSpeed > 0.5 && this.isGrounded, isRunning);
    this._updateThirdPersonCamera(dt);
  }

  _updateThirdPersonCamera(dt) {
    const dist = this.camDistance;
    const horiz = Math.cos(this.camPitch) * dist;
    const vert = Math.sin(this.camPitch) * dist + 1.8;

    this._camTarget.set(this.position.x, this.position.y + 1.5, this.position.z);
    this._desiredCamPos.set(
      this._camTarget.x + Math.sin(this.camYaw) * horiz,
      this._camTarget.y + vert - 1.2,
      this._camTarget.z + Math.cos(this.camYaw) * horiz
    );
    if (this._desiredCamPos.y < 1.0) this._desiredCamPos.y = 1.0;

    this.engine.camera.position.lerp(this._desiredCamPos, Math.min(1, dt * 14));
    this.engine.camera.lookAt(this._camTarget);
  }

  _updateDrivingCamera(dt) {
    const v = this.inVehicle;
    const dist = Math.max(8.5, this.camDistance + 2.2) + Math.min(3.0, Math.abs(v.speed) * 0.08);
    const horiz = Math.cos(this.camPitch * 0.8) * dist;
    const vert = Math.sin(this.camPitch * 0.8) * dist + 2.2;

    // Gentle auto-follow behind vehicle when mouse isn't overriding
    const targetCamYaw = v.yaw + Math.PI;
    let diff = targetCamYaw - this.camYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(v.speed) > 2.5 && !this.input.isDragging) {
      this.camYaw += diff * Math.min(1, dt * 2.2);
    }

    this._camTarget.set(v.mesh.position.x, v.mesh.position.y + 1.6, v.mesh.position.z);
    this._desiredCamPos.set(
      this._camTarget.x + Math.sin(this.camYaw) * horiz,
      this._camTarget.y + vert - 1.0,
      this._camTarget.z + Math.cos(this.camYaw) * horiz
    );
    if (this._desiredCamPos.y < 1.3) this._desiredCamPos.y = 1.3;

    this.engine.camera.position.lerp(this._desiredCamPos, Math.min(1, dt * 10));
    this.engine.camera.lookAt(this._camTarget);
  }
}
