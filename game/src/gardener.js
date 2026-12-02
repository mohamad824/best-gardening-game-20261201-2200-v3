// Verdant Reach 3D — the gardener, her watering can and the water spray.
VR.gardener = null;
VR.gardenerTarget = null;
VR.watering = 0; // seconds of spray left
VR.sprayTarget = null; // bed the spray is aimed at, while watering

VR.buildGardener = function (scene) {
  var g = new THREE.Group();
  g.position.set(13, VR.heightAt(13, 10), 10);
  VR.cyl(0.3, 0.38, 0.85, 0x35618e, 0, 0.75, 0, g);          // denim overalls body
  VR.box(0.62, 0.3, 0.4, 0xe4572e, 0, 1.28, 0, g);           // coral shirt — reads against the green
  VR.ball(0.3, 0xf2c49b, 0, 1.68, 0, g);                     // head
  VR.cyl(0.52, 0.56, 0.08, 0xf7d774, 0, 1.92, 0, g);         // straw hat brim
  VR.cyl(0.3, 0.34, 0.22, 0xf7d774, 0, 2.02, 0, g);          // hat crown
  VR.box(0.16, 0.55, 0.16, 0xf2c49b, -0.42, 1.15, 0, g);     // left arm
  VR.armR = VR.box(0.16, 0.55, 0.16, 0xf2c49b, 0.42, 1.15, 0.12, g);
  VR.legL = VR.box(0.2, 0.5, 0.2, 0x2e5b7d, -0.16, 0.25, 0, g);
  VR.legR = VR.box(0.2, 0.5, 0.2, 0x2e5b7d, 0.16, 0.25, 0, g);
  // The watering can: bright blue body, gold band, long spout, big rose —
  // oversized on purpose so it reads at a glance from across the island.
  var can = new THREE.Group(); can.position.set(0.58, 0.9, 0.34); g.add(can);
  can.scale.setScalar(1.3);
  VR.cyl(0.27, 0.31, 0.44, 0x1e9bff, 0, 0, 0, can);
  VR.cyl(0.305, 0.315, 0.1, 0xffd23f, 0, 0.06, 0, can);      // gold band
  VR.cyl(0.14, 0.14, 0.08, 0x0d5fa8, 0, 0.25, 0, can);       // filler cap
  var spout = VR.cyl(0.07, 0.11, 0.78, 0x1e9bff, 0.32, 0.1, 0.19, can);
  spout.rotation.z = -0.9; spout.rotation.x = 0.4;
  VR.ball(0.16, 0x0d5fa8, 0.54, 0.28, 0.31, can);            // sprinkler rose
  var handle = VR.cyl(0.055, 0.055, 0.6, 0x0d5fa8, -0.24, 0.17, -0.1, can);
  handle.rotation.z = 0.7;
  VR.canGroup = can;
  scene.add(g);
  g.scale.setScalar(2.4); // miniature-hero scale: the gardener must read in a small screenshot
  VR.gardener = g;
  // Water spray: a thick cone of bright droplets from the can's rose.
  var n = 240, geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  var mat = new THREE.PointsMaterial({ color: 0x53bcff, size: 0.52, transparent: true, opacity: 1 });
  VR.spray = new THREE.Points(geo, mat);
  VR.spray.visible = false;
  VR.sprayData = [];
  for (var i = 0; i < n; i++) VR.sprayData.push({ t: Math.random(), a: Math.random() * Math.PI * 2, r: Math.random() });
  scene.add(VR.spray);
};

VR.walkTo = function (x, z, thenWater) {
  VR.gardenerTarget = { x: x, z: z, water: !!thenWater };
};

VR.animateGardener = function (t, dt) {
  var g = VR.gardener;
  if (!g) return;
  var moving = false;
  if (VR.gardenerTarget) {
    var dx = VR.gardenerTarget.x - g.position.x, dz = VR.gardenerTarget.z - g.position.z;
    var dist = Math.sqrt(dx * dx + dz * dz);
    var speed = VR.S.built.boots ? 9 : 5;
    if (dist > 0.25) {
      moving = true;
      g.position.x += (dx / dist) * speed * dt;
      g.position.z += (dz / dist) * speed * dt;
      g.rotation.y = Math.atan2(dx, dz);
    } else {
      if (VR.gardenerTarget.water) VR.watering = 1.3;
      VR.gardenerTarget = null;
    }
  }
  g.position.y = VR.heightAt(g.position.x, g.position.z) + (moving ? Math.abs(Math.sin(t * 9)) * 0.09 : 0);
  VR.legL.rotation.x = moving ? Math.sin(t * 9) * 0.6 : 0;
  VR.legR.rotation.x = moving ? -Math.sin(t * 9) * 0.6 : 0;
  // Spray droplets arc from the can's rose onto the bed being watered.
  if (VR.shotWater && VR.watering <= 0) VR.watering = 1.2;
  if (VR.watering > 0) {
    VR.watering -= dt;
    VR.spray.visible = true;
    VR.canGroup.rotation.x = -0.55;
    VR.armR.rotation.x = -0.45;
    var tx = VR.sprayTarget ? VR.sprayTarget.x : g.position.x + Math.sin(g.rotation.y) * 3.4;
    var tz = VR.sprayTarget ? VR.sprayTarget.z : g.position.z + Math.cos(g.rotation.y) * 3.4;
    if (VR.sprayTarget) g.rotation.y = Math.atan2(tx - g.position.x, tz - g.position.z);
    VR.canGroup.updateWorldMatrix(true, false);
    var origin = VR.canGroup.localToWorld(new THREE.Vector3(0.54, 0.28, 0.31)); // the rose, in world space
    var groundY = VR.heightAt(tx, tz) + 0.45;
    var dx = tx - origin.x, dz = tz - origin.z;
    var dl = Math.sqrt(dx * dx + dz * dz) || 1;
    var perpX = -dz / dl, perpZ = dx / dl;
    var pos = VR.spray.geometry.attributes.position;
    VR.sprayData.forEach(function (d, i) {
      d.t += dt * 1.9; if (d.t > 1) d.t -= 1;
      var lat = Math.cos(d.a) * d.r * 0.7 * d.t;
      var px = origin.x + dx * d.t + perpX * lat;
      var pz = origin.z + dz * d.t + perpZ * lat;
      var py = origin.y + Math.sin(d.t * Math.PI) * 0.85 - d.t * d.t * (origin.y - groundY)
        + Math.sin(d.a) * d.r * 0.16 * d.t * (1 - d.t);
      pos.setXYZ(i, px, py, pz);
    });
    pos.needsUpdate = true;
  } else {
    VR.spray.visible = false;
    VR.canGroup.rotation.x = 0;
    VR.armR.rotation.x = 0;
  }
};
