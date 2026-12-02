// Verdant Reach 3D — hens, bees, butterflies and passing birds.
VR.hens = [];
VR.bees = [];
VR.butterflies = [];
VR.birds = [];

VR.buildAnimals = function (scene) {
  VR.animalGroup = new THREE.Group(); scene.add(VR.animalGroup);
  var i;
  for (i = 0; i < 5; i++) {
    var hen = new THREE.Group();
    VR.ball(0.34, 0xffffff, 0, 0.4, 0, hen);
    VR.ball(0.2, 0xffffff, 0.28, 0.66, 0, hen);
    VR.cone(0.09, 0.2, 0xf7c948, 0.48, 0.62, 0, hen).rotation.z = -Math.PI / 2;
    VR.ball(0.09, 0xe23b3b, 0.28, 0.86, 0, hen);
    VR.cone(0.16, 0.3, 0xf0e6d2, -0.32, 0.55, 0, hen).rotation.z = 0.7;
    hen.position.set(-16 + (i - 2) * 1.2, VR.heightAt(-16, 17), 17);
    hen.scale.setScalar(1.35);
    hen.visible = false;
    VR.animalGroup.add(hen);
    VR.hens.push({ g: hen, a: Math.random() * 6.28, r: 2 + Math.random() * 3, sp: 0.3 + Math.random() * 0.4 });
  }
  for (i = 0; i < 10; i++) {
    var bee = new THREE.Group();
    VR.ball(0.11, 0xf7c948, 0, 0, 0, bee);
    VR.box(0.06, 0.14, 0.16, 0x333333, 0, 0, 0, bee);
    VR.ball(0.08, 0xffffff, 0, 0.1, 0.08, bee);
    bee.scale.setScalar(1.5);
    bee.visible = false;
    VR.animalGroup.add(bee);
    VR.bees.push({ g: bee, ph: Math.random() * 6.28, r: 3 + Math.random() * 9 });
  }
  var bcols = [0xff6b9d, 0x6fc3ff, 0xffd23f, 0xc084fc, 0xff8c42, 0x7ed957];
  for (i = 0; i < 7; i++) {
    var bf = new THREE.Group();
    var w1 = VR.box(0.3, 0.03, 0.22, bcols[i % bcols.length], -0.16, 0, 0, bf);
    var w2 = VR.box(0.3, 0.03, 0.22, bcols[i % bcols.length], 0.16, 0, 0, bf);
    bf.visible = false;
    VR.animalGroup.add(bf);
    VR.butterflies.push({ g: bf, w1: w1, w2: w2, ph: Math.random() * 6.28, cx: (Math.random() - 0.5) * 50, cz: (Math.random() - 0.5) * 50 });
  }
  for (i = 0; i < 4; i++) {
    var bird = new THREE.Group();
    VR.ball(0.22, 0x4a6fa5, 0, 0, 0, bird);
    var bw1 = VR.box(0.7, 0.04, 0.25, 0x4a6fa5, -0.4, 0.05, 0, bird);
    var bw2 = VR.box(0.7, 0.04, 0.25, 0x4a6fa5, 0.4, 0.05, 0, bird);
    bird.position.set(-60 + i * 14, 17 + i * 1.5, -18 + i * 7);
    VR.animalGroup.add(bird);
    VR.birds.push({ g: bird, w1: bw1, w2: bw2, sp: 3.2 + i * 0.5 });
  }
};

VR.beeBonusAt = function (x, z) {
  if (!VR.hivePos) return false;
  var dx = x - VR.hivePos.x, dz = z - VR.hivePos.z;
  return dx * dx + dz * dz < 30 * 30;
};

VR.animateAnimals = function (t, dt) {
  var showHens = VR.S.built.coop;
  VR.hens.forEach(function (h) {
    h.g.visible = showHens;
    if (!showHens) return;
    h.a += dt * h.sp * 0.4;
    var x = -16 + Math.cos(h.a) * h.r, z = 17 + Math.sin(h.a * 1.3) * h.r * 0.7;
    h.g.position.set(x, VR.heightAt(x, z) + Math.abs(Math.sin(t * 6 + h.a * 5)) * 0.05, z);
    h.g.rotation.y = -h.a;
  });
  var showBees = !!VR.hivePos;
  VR.bees.forEach(function (b, i) {
    b.g.visible = showBees;
    if (!showBees) return;
    var a = t * 1.4 + b.ph;
    var x = VR.hivePos.x + Math.cos(a) * b.r - b.r * 0.6;
    var z = VR.hivePos.z + Math.sin(a * 1.7) * b.r * 0.6;
    b.g.position.set(x, VR.heightAt(x, z) + 1.4 + Math.sin(t * 5 + i) * 0.3, z);
  });
  var greenEnough = VR.islandGreen() > 25;
  VR.butterflies.forEach(function (b) {
    b.g.visible = greenEnough;
    if (!greenEnough) return;
    var x = b.cx + Math.sin(t * 0.4 + b.ph) * 6, z = b.cz + Math.cos(t * 0.3 + b.ph) * 6;
    b.g.position.set(x, VR.heightAt(x, z) + 1.2 + Math.sin(t * 2 + b.ph) * 0.4, z);
    var flap = Math.sin(t * 14 + b.ph) * 0.7;
    b.w1.rotation.z = flap; b.w2.rotation.z = -flap;
  });
  VR.birds.forEach(function (b) {
    b.g.position.x += dt * b.sp;
    if (b.g.position.x > 70) b.g.position.x = -70;
    var flap = Math.sin(t * 7 + b.sp * 3) * 0.5;
    b.w1.rotation.z = flap; b.w2.rotation.z = -flap;
  });
};
