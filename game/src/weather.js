// Verdant Reach 3D — sun, sky, rain, snow, stars and the sprinkler spray.
VR.buildSky = function (scene) {
  VR.sunLight = new THREE.DirectionalLight(0xfff2d8, 1.15);
  VR.sunLight.castShadow = true;
  VR.sunLight.shadow.mapSize.set(2048, 2048);
  VR.sunLight.shadow.camera.left = -55; VR.sunLight.shadow.camera.right = 55;
  VR.sunLight.shadow.camera.top = 55; VR.sunLight.shadow.camera.bottom = -55;
  VR.sunLight.shadow.camera.far = 180;
  scene.add(VR.sunLight);
  scene.add(new THREE.AmbientLight(0xbfd9ff, 0.55));
  VR.sunBall = VR.ball(2.2, 0xffe27a, 40, 40, -30, scene);
  VR.sunBall.castShadow = false;
  VR.moonBall = VR.ball(1.4, 0xe8ecf5, -40, 38, -20, scene);
  VR.moonBall.castShadow = false;
  // Stars, visible after dark.
  var n = 260, geo = new THREE.BufferGeometry();
  var arr = new Float32Array(n * 3);
  for (var i = 0; i < n; i++) {
    var a = Math.random() * Math.PI * 2, e = 0.25 + Math.random() * 1.2, r = 150;
    arr[i * 3] = Math.cos(a) * Math.cos(e) * r;
    arr[i * 3 + 1] = Math.sin(e) * r;
    arr[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  VR.stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false }));
  VR.stars.visible = false;
  scene.add(VR.stars);
  // Rain and snow particle fields.
  function makeField(count, color, size) {
    var g2 = new THREE.BufferGeometry();
    g2.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    var p = new THREE.Points(g2, new THREE.PointsMaterial({ color: color, size: size, transparent: true, opacity: 0.85 }));
    p.visible = false; scene.add(p);
    var seeds = [];
    for (var j = 0; j < count; j++) seeds.push({ x: (Math.random() - 0.5) * 110, y: Math.random() * 30, z: (Math.random() - 0.5) * 110, v: 0.7 + Math.random() * 0.6 });
    return { pts: p, seeds: seeds };
  }
  VR.rain = makeField(700, 0x9fd0ff, 0.32);
  VR.snow = makeField(500, 0xffffff, 0.4);
  // Sprinkler spray: six fat rotating arms of droplets, tall enough to read from afar.
  var sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(342 * 3), 3));
  VR.sprinklerSpray = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xa8e2ff, size: 0.8, transparent: true, opacity: 1 }));
  VR.sprinklerSpray.visible = false;
  scene.add(VR.sprinklerSpray);
};

// Sky colour and light follow the clock; night lights the windows.
VR.applySky = function (scene) {
  var h = VR.S.hour;
  var day = new THREE.Color(0x87bfe8), dawn = new THREE.Color(0xf7b267);
  var dusk = new THREE.Color(0xe2703a), night = new THREE.Color(0x16233f);
  var c;
  if (h >= 6 && h < 9) c = dawn.clone().lerp(day, (h - 6) / 3);
  else if (h >= 9 && h < 17) c = day.clone();
  else if (h >= 17 && h < 19.5) c = day.clone().lerp(dusk, (h - 17) / 2.5);
  else if (h >= 19.5 && h < 21) c = dusk.clone().lerp(night, (h - 19.5) / 1.5);
  else if (h >= 5 && h < 6) c = night.clone().lerp(dawn, h - 5);
  else c = night.clone();
  if (VR.S.weather === "rain") c.lerp(new THREE.Color(0x5a6b7d), 0.45);
  scene.background = c;
  var ang = ((h - 6) / 12) * Math.PI; // sunrise east to sunset west
  VR.sunLight.position.set(Math.cos(ang) * 70, Math.max(6, Math.sin(ang) * 60), -30);
  var isNight = h >= 19.5 || h < 5.5;
  VR.sunLight.intensity = isNight ? 0.18 : 1.15;
  VR.sunLight.color.set(isNight ? 0x8fb4e8 : 0xfff2d8);
  VR.sunBall.position.copy(VR.sunLight.position).multiplyScalar(1.8);
  VR.sunBall.visible = !isNight;
  VR.moonBall.visible = isNight;
  VR.stars.visible = isNight;
  if (VR.homeWindow) VR.homeWindow.material.color.set(isNight ? 0xffd98a : 0x9fd4e8);
  if (VR.ghGlow) VR.ghGlow.visible = isNight || VR.S.season === 3;
  VR.rain.pts.visible = VR.S.weather === "rain";
  VR.snow.pts.visible = VR.S.season === 3;
  VR.sprinklerSpray.visible = VR.S.built.sprinkler && (VR.shotSprinkle || h < 9);
};

VR.animateWeather = function (t, dt) {
  function fall(field, speed, sway) {
    if (!field.pts.visible) return;
    var pos = field.pts.geometry.attributes.position;
    field.seeds.forEach(function (s, i) {
      s.y -= dt * speed * s.v;
      if (s.y < 0) s.y = 28;
      pos.setXYZ(i, s.x + Math.sin(t * 2 + i) * sway, s.y, s.z);
    });
    pos.needsUpdate = true;
  }
  fall(VR.rain, 22, 0.1);
  fall(VR.snow, 2.2, 0.8);
  if (VR.sprinklerSpray.visible) {
    var pos = VR.sprinklerSpray.geometry.attributes.position;
    var range = VR.S.green.pond >= 50 ? 13 : 9;
    var baseY = VR.heightAt(0, 0) + 1.7; // the sprinkler head, above the soil
    for (var i = 0; i < 342; i++) {
      var frac = ((i / 6) | 0) / 56; // 0 at the head, 1 at the edge of the ring
      var a = t * 2.2 + (i % 6) * Math.PI / 3 + (((i * 29) % 17) / 17 - 0.5) * 0.1;
      var r = frac * range;
      var x = Math.cos(a) * r, z = Math.sin(a) * r;
      var ground = VR.heightAt(x, z);
      var y = ground + 0.25 + (1 - frac) * (baseY - ground) + Math.sin(frac * Math.PI) * 2.9;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
  }
};
