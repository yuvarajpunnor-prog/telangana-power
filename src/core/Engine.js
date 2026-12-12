import * as THREE from 'three';

export class Engine {
  constructor(canvas, settings) {
    this.canvas = canvas;
    this.settings = settings;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: settings.quality !== 'low',
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8ec5fc);
    this.scene.fog = new THREE.FogExp2(0x9ec9f2, 0.0026);

    this.camera = new THREE.PerspectiveCamera(
      62,
      window.innerWidth / window.innerHeight,
      0.2,
      520
    );
    this.camera.position.set(0, 35, 70);

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(0xdff0ff, 0x3b4252, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4dd, 2.2);
    this.sunLight.position.set(80, 120, 60);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 280;
    const d = 85;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Clouds group
    this.clouds = [];
    this.cloudGroup = new THREE.Group();
    this.scene.add(this.cloudGroup);
    this._buildClouds();

    // Time of day (hours 0..24), starts at pleasant morning 10:00
    this.timeOfDay = 10.2;
    this.isNight = false;
    this.nightListeners = [];

    this.applyQuality(settings.quality || 'medium');
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  _buildClouds() {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
      transparent: true,
      opacity: 0.88,
    });
    const puffGeo = new THREE.SphereGeometry(1, 8, 6);

    for (let i = 0; i < 22; i++) {
      const cluster = new THREE.Group();
      const count = 3 + (i % 3);
      for (let j = 0; j < count; j++) {
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        const s = 5 + Math.random() * 5;
        puff.scale.set(s * 1.4, s * 0.65, s);
        puff.position.set((j - 1) * 5.5, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 3);
        cluster.add(puff);
      }
      cluster.position.set(
        (Math.random() - 0.5) * 440,
        82 + Math.random() * 24,
        (Math.random() - 0.5) * 440
      );
      cluster.userData.speed = 1.4 + Math.random() * 1.6;
      this.clouds.push(cluster);
      this.cloudGroup.add(cluster);
    }
  }

  applyQuality(quality) {
    const dpr = window.devicePixelRatio || 1;
    if (quality === 'low') {
      this.renderer.setPixelRatio(Math.min(dpr, 1));
      this.renderer.shadowMap.enabled = false;
      this.camera.far = 340;
    } else if (quality === 'high') {
      this.renderer.setPixelRatio(Math.min(dpr, 2));
      this.renderer.shadowMap.enabled = true;
      this.sunLight.shadow.mapSize.set(2048, 2048);
      this.camera.far = 560;
    } else {
      this.renderer.setPixelRatio(Math.min(dpr, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.camera.far = 460;
    }
    if (this.sunLight.shadow.map) {
      this.sunLight.shadow.map.dispose();
      this.sunLight.shadow.map = null;
    }
    this.camera.updateProjectionMatrix();
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  onNightChange(cb) {
    this.nightListeners.push(cb);
  }

  update(dt, focusPos) {
    // Move clouds
    for (const c of this.clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 240) c.position.x = -240;
    }

    // Day/Night cycle
    const mode = this.settings.dayNightMode || 'normal';
    if (mode === 'frozen-day') {
      this.timeOfDay = 12.5;
    } else if (mode === 'frozen-night') {
      this.timeOfDay = 21.5;
    } else {
      const speed = mode === 'fast' ? 0.35 : 0.085; // hours per second
      this.timeOfDay = (this.timeOfDay + dt * speed) % 24;
    }

    // Sun orbit
    const angle = ((this.timeOfDay - 6) / 24) * Math.PI * 2;
    const sunY = Math.sin(angle) * 120;
    const sunX = Math.cos(angle) * 120;
    const cx = focusPos ? focusPos.x : 0;
    const cz = focusPos ? focusPos.z : 0;

    this.sunLight.position.set(cx + sunX, Math.max(sunY, 18), cz + 45);
    this.sunLight.target.position.set(cx, 0, cz);
    this.sunLight.target.updateMatrixWorld();

    // Daylight factor (0 = night, 1 = noon)
    const daylight = THREE.MathUtils.clamp((Math.sin(angle) + 0.15) / 1.0, 0, 1);
    const sunset = THREE.MathUtils.clamp(1 - Math.abs(Math.sin(angle)) * 3.2, 0, 1);

    const daySky = new THREE.Color(0x7cc4fa);
    const sunsetSky = new THREE.Color(0xf97352);
    const nightSky = new THREE.Color(0x0b1326);

    const skyColor = nightSky.clone().lerp(daySky, daylight);
    if (sunset > 0.05 && this.timeOfDay > 5 && this.timeOfDay < 20) {
      skyColor.lerp(sunsetSky, sunset * 0.55);
    }

    this.scene.background.copy(skyColor);
    this.scene.fog.color.copy(skyColor);
    this.scene.fog.density = THREE.MathUtils.lerp(0.0042, 0.0022, daylight);

    this.sunLight.intensity = THREE.MathUtils.lerp(0.28, 2.35, daylight);
    this.sunLight.color.setHex(sunset > 0.25 ? 0xffb37a : daylight < 0.2 ? 0x8ea8e6 : 0xfff5e0);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.35, 0.92, daylight);

    const nowNight = daylight < 0.28;
    if (nowNight !== this.isNight) {
      this.isNight = nowNight;
      for (const cb of this.nightListeners) cb(this.isNight);
    }
  }

  getFormattedTime() {
    const hrs = Math.floor(this.timeOfDay) % 24;
    const mins = Math.floor((this.timeOfDay % 1) * 60);
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
