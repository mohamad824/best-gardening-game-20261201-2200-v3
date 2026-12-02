// Verdant Reach 3D — local save, load and reset.
VR.saveGame = function () {
  try { localStorage.setItem("verdant-reach-3d", JSON.stringify(VR.S)); } catch (e) { /* storage may be off */ }
};
VR.loadGame = function () {
  try {
    var raw = localStorage.getItem("verdant-reach-3d");
    if (!raw) return false;
    var data = JSON.parse(raw);
    if (!data || !data.plots || !data.green) return false;
    VR.S = data;
    return true;
  } catch (e) { return false; }
};
VR.resetGame = function () {
  VR.S = VR.newState();
  VR.makeOrders();
  VR.refreshWorld();
  VR.saveGame();
};
