// Verdant Reach 3D — trees, flowers, rocks, clouds and the island buildings.
VR.mat = function (color, opts) {
  var m = new THREE.MeshLambertMaterial({ color: color });
  if (opts) for (var k in opts) m[k] = opts[k];
  return m;
};
VR.box = function (w, h, d, color, x, y, z, parent) {
  var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), VR.mat(color));
  m.position.set(x, y, z); m.castShadow = true;
  if (parent) parent.add(m);
  return m;
};
VR.ball = function (r, color, x, y, z, parent) {
  var m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), VR.mat(color));
  m.position.set(x, y, z); m.castShadow = true;
  if (parent) parent.add(m);
  return m;
};
VR.cone = function (r, h, color, x, y, z, parent) {
  var m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), VR.mat(color));
  m.position.set(x, y, z); m.castShadow = true;
  if (parent) parent.add(m);
  return m;
};
VR.cyl = function (r1, r2, h, color, x, y, z, parent) {
  var m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 9), VR.mat(color));
  m.position.set(x, y, z); m.castShadow = true;
  if (parent) parent.add(m);
  return m;
};

VR.deadTrees = [];   // clickable wood sources {group, x, z, alive}
VR.liveTrees = [];
VR.flowerGroup = null;
VR.buildingGroup = null;

VR.makeTree = function (x, z, living, scale) {
  var g = new THREE.Group();
  var y = VR.heightAt(x, z);
  g.position.set(x, y, z);
  var s = scale || 1;
  var trunk = VR.cyl(0.22 * s, 0.34 * s, 2.2 * s, living ? 0x7a4a26 : 0x8d8578, 0, 1.1 * s, 0, g);
  trunk.rotation.z = living ? 0 : 0.14;
  if (living) {
    var autumn = VR.S.season === 2, winter = VR.S.season === 3;
    var leafCol = winter ? 0xdfe9f2 : (autumn ? 0xe08a2e : 0x3f9e4d);
    VR.ball(1.5 * s, leafCol, 0, 3.1 * s, 0, g);
    VR.ball(1.05 * s, leafCol, 0.9 * s, 2.5 * s, 0.3 * s, g);
    VR.ball(0.9 * s, leafCol, -0.8 * s, 2.6 * s, -0.3 * s, g);
    if (VR.S.season === 0) { VR.ball(0.3, 0xffb7d5, 0.6, 3.4 * s, 0.6, g); VR.ball(0.28, 0xffb7d5, -0.7, 3.0 * s, 0.5, g); }
  } else {
    var b1 = VR.cyl(0.07, 0.1, 1.3, 0x8d8578, 0.5, 2.4, 0, g); b1.rotation.z = -0.7;
    var b2 = VR.cyl(0.06, 0.09, 1.1, 0x8d8578, -0.45, 2.5, 0.2, g); b2.rotation.z = 0.8;
  }
  g.userData.x = x; g.userData.z = z;
  return g;
};

VR.buildNature = function (scene) {
  var rng = VR.rand(1234);
  VR.natureGroup = new THREE.Group(); scene.add(VR.natureGroup);
  var i, x, z;
  // East forest: a mix that turns green as the forest zone recovers.
  for (i = 0; i < 46; i++) {
    x = 22 + rng() * 20; z = -22 + rng() * 40;
    if (Math.sqrt(x * x + z * z) > 44) continue;
    if (x > 19 && x < 34 && z > -20 && z < -8) continue; // keep the greenhouse clearing open
    var t = VR.makeTree(x, z, false, 0.9 + rng() * 0.7);
    VR.natureGroup.add(t);
    VR.deadTrees.push({ group: t, x: x, z: z, alive: false, wood: 3 });
  }
  // Scattered living trees that appear with meadow and beach greenness.
  for (i = 0; i < 22; i++) {
    var a = rng() * Math.PI * 2, r = 14 + rng() * 26;
    x = Math.cos(a) * r; z = Math.sin(a) * r;
    if (Math.abs(x) < 15 && z > -12 && z < 13) continue; // keep fields clear
    var lt = VR.makeTree(x, z, true, 0.8 + rng() * 0.6);
    VR.natureGroup.add(lt);
    VR.liveTrees.push({ group: lt, x: x, z: z, zone: VR.zoneAt(x, z) });
  }
  // Rocks and bushes.
  for (i = 0; i < 26; i++) {
    x = (rng() - 0.5) * 84; z = (rng() - 0.5) * 84;
    if (Math.sqrt(x * x + z * z) > 43) continue;
    if (Math.abs(x) < 15 && z > -12 && z < 13) continue;
    var rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + rng() * 0.7), VR.mat(0x9a9186));
    rock.position.set(x, VR.heightAt(x, z) + 0.25, z);
    rock.rotation.set(rng() * 3, rng() * 3, rng() * 3);
    VR.natureGroup.add(rock);
  }
  // Wildflowers, shown in proportion to island greenness.
  VR.flowerGroup = new THREE.Group(); VR.natureGroup.add(VR.flowerGroup);
  var cols = [0xff6b9d, 0xffd23f, 0xff8c42, 0xc084fc, 0xffffff];
  for (i = 0; i < 160; i++) {
    x = (rng() - 0.5) * 80; z = (rng() - 0.5) * 80;
    if (Math.sqrt(x * x + z * z) > 42) continue;
    if (Math.abs(x) < 14 && z > -11 && z < 12) continue;
    var f = new THREE.Group();
    f.position.set(x, VR.heightAt(x, z), z);
    VR.cyl(0.03, 0.03, 0.4, 0x3f9e4d, 0, 0.2, 0, f);
    VR.ball(0.14, cols[i % cols.length], 0, 0.48, 0, f);
    f.userData.zone = VR.zoneAt(x, z);
    VR.flowerGroup.add(f);
  }
  // Drifting low-poly clouds.
  VR.clouds = [];
  for (i = 0; i < 9; i++) {
    var cl = new THREE.Group();
    cl.position.set((rng() - 0.5) * 110, 24 + rng() * 8, (rng() - 0.5) * 110);
    VR.ball(2.6, 0xffffff, 0, 0, 0, cl); VR.ball(1.8, 0xffffff, 2.2, -0.3, 0.4, cl);
    VR.ball(1.5, 0xffffff, -2.1, -0.2, -0.3, cl);
    cl.traverse(function (o) { o.castShadow = false; });
    scene.add(cl); VR.clouds.push(cl);
  }
};

// Rebuild which trees live and how many flowers show, from zone greenness.
VR.refreshNature = function () {
  VR.deadTrees.forEach(function (t, i) {
    var shouldLive = VR.S.green.forest > 18 + i * 1.7;
    if (shouldLive && !t.alive) {
      t.alive = true;
      var fresh = VR.makeTree(t.x, t.z, true, 1);
      t.group.parent.add(fresh);
      t.group.parent.remove(t.group);
      t.group = fresh;
    }
    t.group.visible = true;
  });
  VR.liveTrees.forEach(function (t) { t.group.visible = VR.S.green[t.zone] > 20; });
  if (VR.flowerGroup) VR.flowerGroup.children.forEach(function (f, i) {
    f.visible = VR.S.green[f.userData.zone] > 12 + (i % 50);
  });
};

VR.buildBuildings = function (scene) {
  if (VR.buildingGroup) scene.remove(VR.buildingGroup);
  var g = new THREE.Group(); VR.buildingGroup = g; scene.add(g);
  var S = VR.S;
  // Cottage — always there, warm windows at night.
  var home = new THREE.Group(); home.position.set(16, VR.heightAt(16, 10), 10); g.add(home);
  VR.box(4.4, 2.6, 3.6, 0xf2e3c6, 0, 1.3, 0, home);
  var roof = VR.cone(3.6, 2.0, 0xb5502e, 0, 3.6, 0, home); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.8;
  VR.box(0.9, 1.6, 0.12, 0x6b4226, -0.8, 0.8, 1.85, home);
  VR.homeWindow = VR.box(0.8, 0.8, 0.1, 0x9fd4e8, 1.0, 1.6, 1.85, home);
  VR.box(0.5, 1.1, 0.5, 0x9a9186, 1.4, 4.0, -0.8, home);
  if (S.built.well) {
    var well = new THREE.Group(); well.position.set(11, VR.heightAt(11, 8), 8); g.add(well);
    VR.cyl(0.85, 0.95, 0.9, 0x9a9186, 0, 0.45, 0, well);
    VR.cyl(0.7, 0.7, 0.2, 0x3fa7d6, 0, 0.85, 0, well);
    VR.box(0.16, 1.7, 0.16, 0x7a4a26, -0.8, 1.2, 0, well);
    VR.box(0.16, 1.7, 0.16, 0x7a4a26, 0.8, 1.2, 0, well);
    var wr = VR.cone(1.5, 0.8, 0xb5502e, 0, 2.4, 0, well); wr.rotation.y = Math.PI / 4;
  }
  if (S.built.coop) {
    var coop = new THREE.Group(); coop.position.set(-16, VR.heightAt(-16, 14), 14); g.add(coop);
    VR.box(3.4, 1.9, 2.6, 0xd9a066, 0, 1.15, 0, coop);
    var cr = VR.cone(2.8, 1.4, 0x8e5a2b, 0, 2.8, 0, coop); cr.rotation.y = Math.PI / 4; cr.scale.z = 0.75;
    VR.box(0.8, 1.0, 0.1, 0x6b4226, 0, 0.9, 1.35, coop);
    for (var i = 0; i < 8; i++) VR.box(0.08, 0.8, 0.08, 0xc9a86a, -2.6 + i * 0.75, 0.4, 3.2, coop);
  }
  if (S.built.sprinkler) {
    var spr = new THREE.Group(); spr.position.set(0, VR.heightAt(0, 0), 0); g.add(spr);
    VR.cyl(0.16, 0.22, 1.5, 0x5b7a99, 0, 0.75, 0, spr);
    VR.ball(0.34, 0x1e9bff, 0, 1.65, 0, spr);
    VR.sprinklerHead = spr;
  } else VR.sprinklerHead = null;
  if (S.built.barn) {
    var barn = new THREE.Group(); barn.position.set(-20, VR.heightAt(-20, -16), -16); g.add(barn);
    VR.box(5.4, 3.4, 4.2, 0xa63d2a, 0, 1.7, 0, barn);
    var br = VR.cone(4.4, 2.2, 0x6b4226, 0, 4.5, 0, barn); br.rotation.y = Math.PI / 4; br.scale.z = 0.75;
    VR.box(1.8, 2.2, 0.12, 0x6b4226, 0, 1.1, 2.15, barn);
    VR.box(0.7, 0.7, 0.1, 0xffe9a8, 0, 3.0, 2.15, barn);
  }
  if (S.built.greenhouse) {
    var gh = new THREE.Group(); gh.position.set(26.4, VR.heightAt(26.4, -14.2), -14.2); g.add(gh);
    var glassMat = new THREE.MeshLambertMaterial({ color: 0x9fd8f2, transparent: true, opacity: 0.5 });
    var glass = new THREE.Mesh(new THREE.BoxGeometry(11, 3.2, 6.4), glassMat);
    glass.position.y = 1.6; gh.add(glass);
    var gr = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.0, 4), glassMat);
    gr.position.y = 4.2; gr.rotation.y = Math.PI / 4; gr.scale.set(1.35, 1, 0.8); gh.add(gr);
    [[-5.4, -3.1], [5.4, -3.1], [-5.4, 3.1], [5.4, 3.1], [0, -3.1], [0, 3.1]].forEach(function (p) {
      VR.box(0.26, 3.4, 0.26, 0xffffff, p[0], 1.7, p[1], gh);
    });
    VR.box(11.2, 0.24, 0.24, 0xffffff, 0, 3.25, -3.1, gh);
    VR.box(11.2, 0.24, 0.24, 0xffffff, 0, 3.25, 3.1, gh);
    VR.box(11.2, 0.24, 0.24, 0xffffff, 0, 5.05, 0, gh);
    VR.ghGlow = VR.ball(0.85, 0xffd98a, 0, 2.6, 0, gh);
    VR.ghGlow.visible = false;
  } else VR.ghGlow = null;
  // Bee hive appears once the forest is half restored.
  if (S.green.forest >= 50) {
    var hive = new THREE.Group(); hive.position.set(30, VR.heightAt(30, -8), -8); g.add(hive);
    VR.box(1.1, 1.3, 1.1, 0xf7c948, 0, 1.2, 0, hive);
    VR.box(1.3, 0.18, 1.3, 0xe0a32e, 0, 1.95, 0, hive);
    VR.cyl(0.09, 0.09, 0.6, 0x7a4a26, 0, 0.3, 0, hive);
    VR.hivePos = { x: 30, z: -8 };
  } else VR.hivePos = null;
  // Terrace retaining walls so the north steps read clearly.
  for (var t = 0; t < 3; t++) {
    VR.box(20, 0.7, 0.5, 0x9a9186, 0, VR.heightAt(0, -22 - t * 3.4) + 0.2, -22 - t * 3.4, g);
  }
};

VR.animateWorld = function (t, dt) {
  if (VR.pondMesh) {
    VR.pondMesh.material.opacity = 0.82 + Math.sin(t * 1.6) * 0.1;
    VR.pondMesh.scale.setScalar(1 + Math.sin(t * 0.9) * 0.012);
  }
  if (VR.seaMesh) VR.seaMesh.position.y = -0.9 + Math.sin(t * 0.5) * 0.08;
  if (VR.clouds) VR.clouds.forEach(function (c, i) {
    c.position.x += dt * (0.5 + i * 0.06);
    if (c.position.x > 70) c.position.x = -70;
  });
  if (VR.sprinklerHead) VR.sprinklerHead.rotation.y = t * 2.2;
};
