// Verdant Reach 3D — orbit, pan and zoom camera with safe limits.
VR.cam = { az: 0.65, el: 0.62, dist: 42, tx: 0, tz: 0 };
VR.keys = {};

VR.setupCamera = function (renderer) {
  VR.camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 500);
  var el = renderer.domElement;
  var dragging = 0, lx = 0, ly = 0, moved = 0;
  el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  el.addEventListener("pointerdown", function (e) {
    dragging = e.button === 2 ? 2 : 1; lx = e.clientX; ly = e.clientY; moved = 0;
  });
  el.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (dragging === 1) {
      VR.cam.az -= dx * 0.006;
      VR.cam.el = Math.max(0.16, Math.min(1.35, VR.cam.el + dy * 0.005));
    } else {
      var s = VR.cam.dist * 0.0016;
      var fx = Math.sin(VR.cam.az), fz = Math.cos(VR.cam.az);
      VR.cam.tx = clampT(VR.cam.tx - (dx * fz + dy * fx) * s);
      VR.cam.tz = clampT(VR.cam.tz + (dx * fx - dy * fz) * s);
    }
  });
  el.addEventListener("pointerup", function (e) {
    if (dragging === 1 && moved < 6) VR.handleClick(e);
    dragging = 0;
  });
  el.addEventListener("wheel", function (e) {
    e.preventDefault();
    VR.cam.dist = Math.max(10, Math.min(95, VR.cam.dist + e.deltaY * 0.05));
  }, { passive: false });
  addEventListener("keydown", function (e) {
    VR.keys[e.key.toLowerCase()] = true;
    if (e.key === " ") { e.preventDefault(); VR.endDay(); }
    var tools = { "1": "plant", "2": "water", "3": "harvest", "4": "feed", "5": "clear" };
    if (tools[e.key]) { VR.S.tool = tools[e.key]; VR.renderHUD(); }
  });
  addEventListener("keyup", function (e) { VR.keys[e.key.toLowerCase()] = false; });
  function clampT(v) { return Math.max(-38, Math.min(38, v)); }
  VR.clampTarget = clampT;
};

VR.updateCamera = function (dt) {
  var sp = 22 * dt;
  var fx = -Math.sin(VR.cam.az), fz = -Math.cos(VR.cam.az);
  if (VR.keys["w"] || VR.keys["arrowup"]) { VR.cam.tx += fx * sp; VR.cam.tz += fz * sp; }
  if (VR.keys["s"] || VR.keys["arrowdown"]) { VR.cam.tx -= fx * sp; VR.cam.tz -= fz * sp; }
  if (VR.keys["a"] || VR.keys["arrowleft"]) { VR.cam.tx += fz * sp; VR.cam.tz -= fx * sp; }
  if (VR.keys["d"] || VR.keys["arrowright"]) { VR.cam.tx -= fz * sp; VR.cam.tz += fx * sp; }
  VR.cam.tx = VR.clampTarget(VR.cam.tx); VR.cam.tz = VR.clampTarget(VR.cam.tz);
  var ty = VR.heightAt(VR.cam.tx, VR.cam.tz) + 1;
  var cx = VR.cam.tx + Math.sin(VR.cam.az) * Math.cos(VR.cam.el) * VR.cam.dist;
  var cz = VR.cam.tz + Math.cos(VR.cam.az) * Math.cos(VR.cam.el) * VR.cam.dist;
  var cy = ty + Math.sin(VR.cam.el) * VR.cam.dist;
  VR.camera.position.set(cx, Math.max(cy, VR.heightAt(cx, cz) + 2), cz);
  VR.camera.lookAt(VR.cam.tx, ty, VR.cam.tz);
};

VR.setCameraPreset = function (az, el, dist, tx, tz) {
  VR.cam.az = az; VR.cam.el = el; VR.cam.dist = dist; VR.cam.tx = tx; VR.cam.tz = tz;
};
