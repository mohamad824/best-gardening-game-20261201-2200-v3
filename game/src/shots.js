// Verdant Reach 3D — deterministic screenshot setups and the self-test.
VR.params = new URLSearchParams(location.search);

function fillBeds(rng, richness) {
  var S = VR.S;
  var ids = VR.CROPS.map(function (c) { return c.id; });
  S.plots.forEach(function (p, i) {
    if (p.locked) return;
    if (p.indoor && !S.built.greenhouse) return;
    if (rng() > richness) { p.moisture = 25 + rng() * 30; return; }
    p.crop = ids[Math.floor(rng() * ids.length)];
    var crop = VR.cropById(p.crop);
    var stagePick = [0.1, 0.45, 0.75, 1.0][i % 4];
    p.age = Math.floor(crop.days * stagePick);
    if (stagePick === 1.0) p.age = crop.days;
    p.moisture = 55 + rng() * 45;
    p.fertility = 1 + Math.floor(rng() * 3);
  });
}

VR.setupShot = function (name) {
  var rng = VR.rand(42);
  VR.S = VR.newState();
  var S = VR.S;
  if (name === "cover") {
    S.green = { meadow: 82, forest: 74, pond: 78, terrace: 66, beach: 70 };
    S.built = { well: true, coop: true, sprinkler: true, barn: true, greenhouse: true, bigcan: true, boots: true };
    S.coins = 342; S.wood = 18; S.eggs = 5; S.compost = 3; S.fertilizer = 2;
    S.season = 0; S.seasonDay = 6; S.day = 20; S.hour = 10.2; S.weather = "sunny"; S.forecast = "rain";
    S.plots.forEach(function (p) { p.locked = false; });
    fillBeds(rng, 0.92);
    S.harvest.sunberry = 6; S.harvest.goldcorn = 4; S.harvest.honeypump = 3; S.harvest.violetcar = 5;
    VR.makeOrders();
    VR.refreshWorld();
    VR.S.plots.forEach(function (p, i) { VR.refreshPlot(i); });
    VR.gardener.position.set(0.4, VR.heightAt(0.4, 12.3), 12.3); // south path, foreground, clear of the crops
    VR.sprayTarget = { x: 4.5, z: 9 }; // the bed she is watering — the spray arcs across the frame
    VR.gardener.rotation.y = Math.atan2(4.5 - 0.4, 9 - 12.3);
    VR.watering = 1.2;
    VR.shotWater = true;
    VR.setCameraPreset(0.28, 0.31, 40, 1, 0.5); // closer and lower: gardener watering up front, pond, terraces, forest and greenhouse behind
  } else if (name === "awal") {
    S.green = { meadow: 10, forest: 4, pond: 8, terrace: 3, beach: 6 };
    S.season = 0; S.seasonDay = 1; S.day = 1; S.hour = 9; S.weather = "sunny"; S.forecast = "sunny";
    S.plots[10].crop = "sunberry"; S.plots[10].age = 0; S.plots[10].moisture = 80;
    S.plots[11].crop = "moonleaf"; S.plots[11].age = 1; S.plots[11].moisture = 70;
    S.plots[18].crop = "mintleaf"; S.plots[18].age = 0; S.plots[18].moisture = 60;
    VR.makeOrders();
    VR.refreshWorld();
    VR.S.plots.forEach(function (p, i) { VR.refreshPlot(i); });
    VR.gardener.position.set(-4.5, VR.heightAt(-4.5, -1.2), -1.2);
    VR.gardener.rotation.y = Math.PI;
    VR.setCameraPreset(0.2, 0.52, 56, 0, -2); // wide and high: the whole barren island
  } else if (name === "sistem") {
    S.green = { meadow: 58, forest: 56, pond: 62, terrace: 44, beach: 40 };
    S.built = { well: true, coop: true, sprinkler: true, barn: false, greenhouse: true, bigcan: true, boots: false };
    S.coins = 210; S.wood = 11; S.eggs = 4; S.compost = 2; S.fertilizer = 1;
    S.season = 1; S.seasonDay = 4; S.day = 18; S.hour = 11; S.weather = "rain"; S.forecast = "sunny";
    VR.shotSprinkle = true;
    fillBeds(rng, 0.85);
    S.plots.forEach(function (p) { p.moisture = 100; });
    S.harvest.emberpep = 5; S.harvest.sunmelon = 2;
    VR.makeOrders();
    VR.refreshWorld();
    VR.S.plots.forEach(function (p, i) { VR.refreshPlot(i); });
    VR.gardener.position.set(3, VR.heightAt(3, 7.5), 7.5); // on the path between bed rows, clear of the crops
    VR.gardener.rotation.y = 2.7;
    VR.setCameraPreset(0.5, 0.45, 43, 0, 2); // sprinkler centre, coop west, greenhouse east
  } else if (name === "musim") {
    S.green = { meadow: 70, forest: 64, pond: 66, terrace: 55, beach: 50 };
    S.built = { well: true, coop: true, sprinkler: false, barn: true, greenhouse: true, bigcan: true, boots: true };
    S.coins = 265; S.wood = 9; S.eggs = 3;
    S.season = 3; S.seasonDay = 9; S.day = 51; S.hour = 11.5; S.weather = "sunny"; S.forecast = "rain";
    S.plots.forEach(function (p) { p.locked = false; });
    fillBeds(rng, 0.8);
    S.harvest.snowpea = 7; S.harvest.starspud = 4; S.harvest.cloudcauli = 3;
    VR.makeOrders();
    VR.refreshWorld();
    VR.S.plots.forEach(function (p, i) { VR.refreshPlot(i); });
    VR.gardener.position.set(18, VR.heightAt(18, -8), -8);
    VR.gardener.rotation.y = -1.2;
    VR.setCameraPreset(0.25, 0.45, 46, 8, 0); // snowy fields with the warm greenhouse
  }
  VR.renderHUD();
};

// --- Self test: exercises every advanced system and reports PASS/FAIL. ---
VR.runAutotest = function () {
  var out = [];
  function check(name, ok) { out.push((ok ? "PASS " : "FAIL ") + name); }
  VR.S = VR.newState();
  VR.makeOrders();
  VR.refreshWorld();
  var S = VR.S;
  // Planting and watering
  VR.plantAt(0);
  check("plant consumes a seed and fills the bed", S.plots[0].crop === "sunberry" && S.seeds.sunberry === 5);
  S.plots[0].moisture = 10;
  VR.waterAt(0);
  check("manual watering soaks the bed", S.plots[0].moisture === 100 && S.canWater === 5);
  // Growth and harvest
  S.plots[0].age = 3;
  check("crop ripens after its schedule", VR.isRipe(S.plots[0]));
  var coinsBefore = S.coins;
  VR.harvestAt(0);
  check("harvest fills the store", S.harvest.sunberry >= 4);
  VR.sellAll();
  check("selling pays coins", S.coins > coinsBefore && VR.storeUsed() === 0);
  // Orders
  S.harvest[S.orders[0].crop] = S.orders[0].qty;
  var pay = S.orders[0].pay, c2 = S.coins;
  VR.fulfilOrder(0);
  check("order pays its bonus", S.coins === c2 + pay);
  // Rain waters, drought dries, moisture carries overnight
  VR.plantAt(1);
  S.forecast = "rain"; S.weather = "sunny";
  VR.endDay();
  check("rain waters every outdoor bed", S.plots[1].moisture === 100);
  check("crop grew overnight", S.plots[1].age === 1);
  S.forecast = "drought";
  VR.endDay();
  check("drought dries twice as fast", S.plots[1].moisture === 54);
  // Soil fertility
  S.plots[2].fertility = 1;
  VR.feedAt(2);
  check("compost raises fertility", S.plots[2].fertility === 2);
  // Hens and bees
  S.built.coop = true;
  var eggs0 = S.eggs;
  VR.endDay();
  check("hens lay eggs at dawn", S.eggs === eggs0 + 2);
  S.green.forest = 60;
  VR.refreshWorld();
  check("restored forest wakes the hive", !!VR.hivePos && VR.beeBonusAt(5, -8));
  // Sprinkler
  S.built.sprinkler = true;
  S.plots[3].moisture = 5;
  S.forecast = "sunny";
  VR.endDay();
  check("sprinkler waters at dawn", S.plots[3].moisture === 76);
  // Greenhouse in winter
  S.season = 3; S.built.greenhouse = true;
  var indoor = S.plots.findIndex(function (p) { return p.indoor; });
  S.selSeed = "snowpea"; S.seeds.snowpea = 3;
  VR.plantAt(indoor);
  S.plots[indoor].moisture = 90;
  S.plots[4].crop = "snowpea"; S.plots[4].age = 0; S.plots[4].moisture = 90;
  S.forecast = "sunny";
  VR.endDay();
  check("greenhouse grows in winter, outdoor bed frozen", S.plots[indoor].age === 1 && S.plots[4].age === 0);
  // Zone greenness rises from care
  var g0 = S.green.meadow;
  S.plots[5].crop = "moonleaf"; S.plots[5].age = 2; S.plots[5].moisture = 80;
  VR.harvestAt(5);
  check("harvest restores the zone", S.green.meadow > g0);
  // Season rollover
  S.seasonDay = VR.SEASON_DAYS; S.season = 0;
  VR.endDay();
  check("season advances after 14 days", S.season === 1 && S.seasonDay === 1);
  // Building with coins and wood
  S.coins = 200; S.wood = 20;
  VR.build("well");
  check("building spends coins and wood", S.built.well && S.coins === 160 && S.wood === 16);
  var el = document.getElementById("autotest-results");
  el.style.display = "block";
  el.textContent = out.join("\n") + "\n" + (out.every(function (l) { return l.indexOf("PASS") === 0; }) ? "ALL PASS" : "SOME FAILED");
  out.forEach(function (l) { console.log("[autotest] " + l); });
};
