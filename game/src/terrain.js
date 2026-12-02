// Verdant Reach 3D — the island landform: height field, zones, vertex colour.
VR.ISLAND_R = 46;

VR.heightAt = function (x, z) {
  var d = Math.sqrt(x * x + z * z);
  var h = 2.6 * Math.max(0, 1 - d / 52);                    // gentle island dome
  h += 3.4 * Math.max(0, 1 - Math.abs(z + 30) / 14) * Math.max(0, 1 - Math.abs(x) / 26); // north terraces
  h += 1.6 * Math.max(0, 1 - Math.abs(x - 34) / 16) * Math.max(0, 1 - Math.abs(z + 4) / 30); // east forest rise
  var pd = Math.sqrt((x + 30) * (x + 30) + (z - 6) * (z - 6));
  h -= 2.2 * Math.max(0, 1 - pd / 13);                       // west pond hollow
  h += 0.35 * Math.sin(x * 0.35) * Math.cos(z * 0.3);        // soft undulation
  if (d > 44) h -= (d - 44) * 0.55;                          // fall into the sea
  return h;
};

VR.zoneAt = function (x, z) {
  if (z > 26) return "beach";
  if (z < -20) return "terrace";
  if (x > 18) return "forest";
  if (x < -18) return "pond";
  return "meadow";
};

function lerpColor(a, b, t, out) {
  out.setRGB(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
  return out;
}

VR.buildTerrain = function (scene) {
  var geo = new THREE.PlaneGeometry(120, 120, 72, 72);
  geo.rotateX(-Math.PI / 2);
  var pos = geo.attributes.position;
  for (var i = 0; i < pos.count; i++) pos.setY(i, VR.heightAt(pos.getX(i), pos.getZ(i)));
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3));
  var mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  VR.terrainMesh = new THREE.Mesh(geo, mat);
  VR.terrainMesh.receiveShadow = true;
  scene.add(VR.terrainMesh);
  VR.paintTerrain();
};

// Recolour the land from each zone's greenness and the current season.
VR.paintTerrain = function () {
  var geo = VR.terrainMesh.geometry, pos = geo.attributes.position, col = geo.attributes.color;
  var dry = new THREE.Color(0xc9a86a), cracked = new THREE.Color(0xa8845a);
  var grass = new THREE.Color(0x69b84e), deep = new THREE.Color(0x3d8b37);
  var sand = new THREE.Color(0xeed9a3), rock = new THREE.Color(0x9a8f7d);
  var snow = new THREE.Color(0xf4f8ff), autumn = new THREE.Color(0xc98a3d);
  var c = new THREE.Color(), tmp = new THREE.Color();
  var winter = VR.S.season === 3, fall = VR.S.season === 2;
  for (var i = 0; i < pos.count; i++) {
    var x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i);
    var zone = VR.zoneAt(x, z), g = VR.S.green[zone] / 100;
    lerpColor(dry, grass, g, c);
    if (g > 0.55) lerpColor(c, deep, (g - 0.55) * 1.2, c);
    if (zone === "beach") lerpColor(c, sand, 0.75, c);
    if (y > 4.2) lerpColor(c, rock, 0.45, c);
    var pd = Math.sqrt((x + 30) * (x + 30) + (z - 6) * (z - 6));
    if (pd < 10) lerpColor(c, new THREE.Color(0x8a7a52), 0.5, c); // pond bed
    if (g < 0.25 && Math.sin(x * 2.1 + z * 1.7) > 0.55) lerpColor(c, cracked, 0.6, c); // dry cracks
    if (fall && zone === "forest") lerpColor(c, autumn, 0.35, c);
    if (winter) lerpColor(c, snow, 0.85, c);
    tmp.copy(c);
    col.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  col.needsUpdate = true;
  geo.computeVertexNormals();
};

VR.buildSea = function (scene) {
  var sea = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.MeshLambertMaterial({ color: 0x2e7fc2, transparent: true, opacity: 0.92 })
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -0.9;
  scene.add(sea);
  VR.seaMesh = sea;
  // Animated pond water with a bright rim so it reads from far away.
  var pond = new THREE.Mesh(
    new THREE.CircleGeometry(10.5, 28),
    new THREE.MeshLambertMaterial({ color: 0x35b6e8, transparent: true, opacity: 0.95 })
  );
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(-30, VR.heightAt(-30, 6) + 1.55, 6);
  var rim = new THREE.Mesh(
    new THREE.RingGeometry(10.3, 11.4, 28),
    new THREE.MeshLambertMaterial({ color: 0xeed9a3 })
  );
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(-30, VR.heightAt(-30, 6) + 1.5, 6);
  scene.add(rim);
  scene.add(pond);
  VR.pondMesh = pond;
};
