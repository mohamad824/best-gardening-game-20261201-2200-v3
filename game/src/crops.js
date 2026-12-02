// Verdant Reach 3D — soil beds and the four growth stages of every crop.
VR.plotMeshes = [];
VR.cropGroup = null;

VR.buildPlots = function (scene) {
  VR.cropGroup = new THREE.Group(); scene.add(VR.cropGroup);
  VR.S.plots.forEach(function (p, i) {
    var y = VR.heightAt(p.x, p.z);
    var bed = new THREE.Group(); bed.position.set(p.x, y, p.z); scene.add(bed);
    var rim = VR.box(2.3, 0.32, 2.3, p.premium ? 0x9a9186 : 0x8a5a33, 0, 0.16, 0, bed);
    rim.castShadow = false;
    var soil = VR.box(2.05, 0.22, 2.05, 0x8a6a45, 0, 0.3, 0, bed);
    soil.castShadow = false;
    soil.userData.plotIndex = i;
  var cropHolder = new THREE.Group(); cropHolder.position.y = 0.4; cropHolder.scale.setScalar(1.18); bed.add(cropHolder);
    VR.plotMeshes.push({ bed: bed, soil: soil, rim: rim, cropHolder: cropHolder });
    VR.refreshPlot(i);
  });
};

// Soil colour tells the story: dark and glossy when wet, rich when fertile.
VR.refreshPlot = function (i) {
  var p = VR.S.plots[i], m = VR.plotMeshes[i];
  if (!m) return;
  m.bed.visible = !p.locked;
  var dry = new THREE.Color(0xb08d5f), wet = new THREE.Color(0x4e3520);
  var rich = new THREE.Color(0x3a2a18);
  var c = dry.clone().lerp(wet, p.moisture / 100);
  if (p.fertility >= 2) c.lerp(rich, 0.35);
  if (p.fertility === 0) c.lerp(new THREE.Color(0xd8c49a), 0.3);
  m.soil.material.color.copy(c);
  m.soil.material.emissive = new THREE.Color(p.moisture > 55 ? 0x1a2a33 : 0x000000);
  // Rebuild the crop mesh for its current stage.
  while (m.cropHolder.children.length) m.cropHolder.remove(m.cropHolder.children[0]);
  if (p.crop) m.cropHolder.add(VR.makeCropMesh(VR.cropById(p.crop), VR.stageOf(p)));
};

VR.stageOf = function (p) {
  if (!p.crop) return 0;
  var crop = VR.cropById(p.crop);
  var t = p.age / crop.days;
  if (t >= 1) return 3;
  if (t >= 0.62) return 2;
  if (t >= 0.3) return 1;
  return 0;
};
VR.isRipe = function (p) { return p.crop && VR.stageOf(p) === 3; };

// One recognisable low-poly plant per shape family, four readable stages.
VR.makeCropMesh = function (crop, stage) {
  var g = new THREE.Group();
  var leaf = crop.leaf, fruit = crop.fruit;
  var spots = [[-0.55, -0.5], [0.5, -0.45], [-0.45, 0.5], [0.55, 0.5], [0, 0]];
  spots.forEach(function (s, idx) {
    var x = s[0], z = s[1];
    if (stage === 0) { // sprout: two tiny leaves
      VR.cyl(0.03, 0.03, 0.22, leaf, x, 0.11, z, g);
      VR.ball(0.09, leaf, x - 0.07, 0.26, z, g);
      VR.ball(0.09, leaf, x + 0.07, 0.26, z, g);
      return;
    }
    if (crop.shape === "corn") {
      VR.cyl(0.05, 0.07, stage === 1 ? 0.7 : 1.5, leaf, x, (stage === 1 ? 0.35 : 0.75), z, g);
      VR.ball(0.22, leaf, x, stage === 1 ? 0.7 : 1.3, z, g);
      if (stage >= 2) VR.cyl(0.11, 0.13, 0.42, stage === 3 ? fruit : 0xd9e6a8, x + 0.14, 1.0, z, g);
      if (stage === 3) VR.ball(0.12, fruit, x, 1.72, z, g);
    } else if (crop.shape === "melon") {
      VR.ball(0.34, leaf, x, 0.16, z, g);
      VR.ball(0.26, leaf, x + 0.25, 0.13, z + 0.15, g);
      if (stage >= 2) VR.ball(0.2, stage === 3 ? fruit : 0xa8c686, x + 0.1, 0.22, z - 0.2, g);
      if (stage === 3) VR.ball(0.26, fruit, x - 0.25, 0.26, z + 0.1, g);
    } else if (crop.shape === "root") {
      VR.cone(0.2, 0.4, leaf, x, 0.35, z, g);
      VR.ball(0.16, leaf, x, 0.55, z, g);
      if (stage >= 2) { var rt = VR.cone(0.13, 0.3, stage === 3 ? fruit : 0xd8cfc0, x, 0.12, z, g); rt.rotation.x = Math.PI; }
    } else if (crop.shape === "vine") {
      VR.cyl(0.03, 0.03, 0.9, 0x8a5a33, x, 0.45, z, g);
      VR.ball(0.24, leaf, x, 0.55, z, g);
      VR.ball(0.18, leaf, x + 0.1, 0.85, z, g);
      if (stage >= 2) VR.ball(0.11, stage === 3 ? fruit : 0xf2e6a2, x - 0.16, 0.6, z + 0.1, g);
      if (stage === 3) VR.ball(0.12, fruit, x + 0.18, 0.75, z - 0.08, g);
    } else if (crop.shape === "pepper" || crop.shape === "berry") {
      VR.ball(0.3, leaf, x, 0.32, z, g);
      VR.ball(0.22, leaf, x + 0.12, 0.55, z, g);
      if (stage >= 2) VR.ball(0.1, stage === 3 ? fruit : 0xf6e27a, x - 0.2, 0.4, z + 0.15, g);
      if (stage === 3) {
        VR.ball(0.13, fruit, x + 0.22, 0.5, z + 0.1, g);
        VR.ball(0.12, fruit, x, 0.68, z - 0.12, g);
        if (idx === 4) VR.ball(0.09, 0xffffff, x, 0.85, z, g); // blossom crown
      }
    } else { // leafy: layered rosette
      VR.ball(0.3, leaf, x, 0.18, z, g);
      if (stage >= 2) VR.ball(0.24, fruit, x, 0.34, z, g);
      if (stage === 3) VR.ball(0.17, fruit, x, 0.52, z, g);
    }
  });
  return g;
};
