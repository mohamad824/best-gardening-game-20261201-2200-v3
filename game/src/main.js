// Verdant Reach 3D — boot the renderer, build the island, run the loop.
VR.refreshWorld = function () {
  VR.paintTerrain();
  VR.refreshNature();
  VR.buildBuildings(VR.scene);
  VR.applySky(VR.scene);
};

VR.boot = function () {
  var renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById("scene").appendChild(renderer.domElement);
  VR.renderer = renderer;
  var scene = new THREE.Scene();
  VR.scene = scene;
  VR.buildSky(scene);
  VR.buildTerrain(scene);
  VR.buildSea(scene);
  VR.buildNature(scene);
  VR.buildPlots(scene);
  VR.buildGardener(scene);
  VR.buildAnimals(scene);
  VR.setupCamera(renderer);

  var shot = VR.params.get("shot");
  if (shot) {
    VR.setupShot(shot);
  } else if (VR.params.get("autotest")) {
    VR.S = VR.newState(); VR.makeOrders(); VR.refreshWorld();
    VR.renderHUD();
    VR.runAutotest();
  } else {
    if (!VR.loadGame()) { VR.S = VR.newState(); VR.makeOrders(); }
    // Rebuild plot meshes to match the loaded state.
    VR.plotMeshes.forEach(function (m, i) { VR.refreshPlot(i); });
    VR.refreshWorld();
    VR.renderHUD();
  }

  addEventListener("resize", function () {
    VR.camera.aspect = innerWidth / innerHeight;
    VR.camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  var clock = new THREE.Clock();
  var hudTick = 0;
  function frame() {
    requestAnimationFrame(frame);
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;
    if (!shot) {
      VR.S.hour += dt * (6 / 60); // six game-minutes per real second
      if (VR.S.hour >= 24) VR.S.hour -= 24;
      hudTick += dt;
      if (hudTick > 2) { hudTick = 0; VR.renderHUD(); }
    }
    VR.updateCamera(dt);
    VR.animateWorld(t, dt);
    VR.animateGardener(t, dt);
    VR.animateAnimals(t, dt);
    VR.animateWeather(t, dt);
    VR.applySky(scene);
    renderer.render(scene, VR.camera);
  }
  frame();
};

VR.boot();
