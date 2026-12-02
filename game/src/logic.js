// Verdant Reach 3D — planting, watering, harvest, orders, building, days.
VR.toast = function (msg) {
  var t = document.getElementById("toast");
  t.textContent = msg; t.style.display = "block";
  clearTimeout(VR._toastTimer);
  VR._toastTimer = setTimeout(function () { t.style.display = "none"; }, 2600);
};

VR.neighbours = function (i) {
  var p = VR.S.plots[i], out = [i];
  VR.S.plots.forEach(function (q, j) {
    if (j === i || q.locked) return;
    var d = Math.abs(q.x - p.x) + Math.abs(q.z - p.z);
    if (d > 0.1 && d <= 3.1) out.push(j);
  });
  return out;
};

VR.plantAt = function (i) {
  var S = VR.S, p = S.plots[i];
  if (p.locked) return "That bed is still wild — restore the meadow to open it.";
  if (p.crop) return "Already planted.";
  if (S.seeds[S.selSeed] <= 0) return "No " + VR.cropById(S.selSeed).name + " seeds left — buy more in the seed bag.";
  S.seeds[S.selSeed]--;
  p.crop = S.selSeed; p.age = 0; p.fed = false;
  S.stats.planted++;
  VR.walkTo(p.x, p.z + 2.4, false);
  VR.refreshPlot(i); VR.saveGame(); VR.renderHUD();
  return "Planted " + VR.cropById(p.crop).name + ".";
};

VR.waterAt = function (i) {
  var S = VR.S;
  if (S.canWater <= 0) return "The can is empty — refill at the pond or the well.";
  var targets = S.built.bigcan ? VR.neighbours(i).slice(0, 3) : [i];
  targets.forEach(function (j) { S.plots[j].moisture = 100; VR.refreshPlot(j); });
  S.canWater--;
  S.stats.watered++;
  VR.sprayTarget = { x: S.plots[i].x, z: S.plots[i].z }; // aim the spray at this bed
  VR.walkTo(S.plots[i].x, S.plots[i].z + 2.4, true);
  VR.saveGame(); VR.renderHUD();
  return "Watered" + (targets.length > 1 ? " " + targets.length + " beds" : "") + ". Can: " + S.canWater + " left.";
};

VR.harvestAt = function (i) {
  var S = VR.S, p = S.plots[i];
  if (!p.crop) return "Nothing planted here.";
  if (!VR.isRipe(p)) return VR.cropById(p.crop).name + " is still growing (" + p.age + "/" + VR.cropById(p.crop).days + " days).";
  var crop = VR.cropById(p.crop);
  var yieldN = 2 + p.fertility;
  if (crop.fav === S.season) yieldN *= 2;
  if (p.premium && S.green.terrace >= 50) yieldN = Math.round(yieldN * 1.5);
  if (VR.beeBonusAt(p.x, p.z)) yieldN += 1;
  if (VR.storeUsed() + yieldN > VR.storeCap()) return "The store is full — sell some harvest or build a barn.";
  S.harvest[p.crop] += yieldN;
  S.stats.harvested += yieldN;
  if (!p.fed && p.fertility > 0) p.fertility--;
  VR.growZone(p.zone, 2.2);
  VR.walkTo(p.x, p.z + 2.4, false);
  p.crop = null; p.age = 0;
  VR.refreshPlot(i); VR.saveGame(); VR.renderHUD();
  return "Harvested " + yieldN + " " + crop.name + "!";
};

VR.feedAt = function (i) {
  var S = VR.S, p = S.plots[i];
  if (p.fertility >= 3) return "This soil is already rich.";
  if (S.fertilizer > 0) { S.fertilizer--; p.fertility = Math.min(3, p.fertility + 2); p.fed = true; }
  else if (S.compost > 0) { S.compost--; p.fertility = Math.min(3, p.fertility + 1); p.fed = true; }
  else return "No compost or fertilizer — craft some below the tools.";
  VR.walkTo(p.x, p.z + 2.4, false);
  VR.refreshPlot(i); VR.saveGame(); VR.renderHUD();
  return "Soil enriched (fertility " + p.fertility + "/3).";
};

VR.clearAt = function (i) {
  var p = VR.S.plots[i];
  if (!p.crop) return "Nothing to clear.";
  p.crop = null; p.age = 0;
  VR.refreshPlot(i); VR.saveGame(); VR.renderHUD();
  return "Bed cleared.";
};

VR.refillCan = function () {
  VR.S.canWater = VR.canCap();
  VR.saveGame(); VR.renderHUD();
  VR.toast("Can refilled (" + VR.S.canWater + " waters).");
};

VR.growZone = function (zone, amt) {
  var before = VR.S.green[zone];
  VR.S.green[zone] = Math.min(100, before + amt);
  if (VR.S.green[zone] >= 50 && before < 50) VR.toast(VR.zoneName(zone) + " restored! " + VR.zoneUnlock(zone));
  if (zone === "meadow" && VR.S.green.meadow >= 85) {
    VR.S.plots.forEach(function (p) { if (p.locked) p.locked = false; });
  }
  VR.refreshWorld();
};
VR.zoneName = function (id) {
  for (var i = 0; i < VR.ZONES.length; i++) if (VR.ZONES[i].id === id) return VR.ZONES[i].name;
  return id;
};
VR.zoneUnlock = function (id) {
  for (var i = 0; i < VR.ZONES.length; i++) if (VR.ZONES[i].id === id) return VR.ZONES[i].unlock;
  return "";
};

VR.makeOrders = function () {
  var S = VR.S;
  S.orders = [];
  var pool = VR.CROPS.filter(function (c) { return c.fav === S.season; })
    .concat(VR.CROPS.filter(function (c) { return c.fav !== S.season; }));
  for (var i = 0; i < 3; i++) {
    var c = pool[(S.day * 3 + i * 5 + S.season * 2) % pool.length];
    var qty = 3 + ((S.day + i * 2) % 4);
    S.orders.push({ crop: c.id, qty: qty, pay: Math.round(c.price * qty * 1.6) });
  }
};

VR.fulfilOrder = function (idx) {
  var S = VR.S, o = S.orders[idx];
  if (!o) return;
  if (S.harvest[o.crop] < o.qty) { VR.toast("Need " + o.qty + " " + VR.cropById(o.crop).name + " — you have " + S.harvest[o.crop] + "."); return; }
  S.harvest[o.crop] -= o.qty;
  S.coins += o.pay;
  VR.toast("Order complete: +" + o.pay + " coins!");
  S.orders.splice(idx, 1);
  VR.makeOrdersKeep();
  VR.saveGame(); VR.renderHUD();
};
VR.makeOrdersKeep = function () {
  var S = VR.S;
  while (S.orders.length < 3) {
    var c = VR.CROPS[(S.day * 7 + S.orders.length * 3) % VR.CROPS.length];
    var qty = 3 + ((S.day + S.orders.length) % 4);
    S.orders.push({ crop: c.id, qty: qty, pay: Math.round(c.price * qty * 1.6) });
  }
};

VR.sellAll = function () {
  var S = VR.S, total = 0;
  VR.CROPS.forEach(function (c) { total += S.harvest[c.id] * c.price; S.harvest[c.id] = 0; });
  if (S.eggs > 0) { total += S.eggs * 5; S.eggs = 0; }
  S.coins += total;
  VR.toast(total > 0 ? "Sold everything for " + total + " coins." : "Nothing to sell yet.");
  VR.saveGame(); VR.renderHUD();
};

VR.buySeed = function (id) {
  var c = VR.cropById(id);
  if (VR.S.coins < c.seed) { VR.toast("Not enough coins for " + c.name + " seed."); return; }
  VR.S.coins -= c.seed; VR.S.seeds[id]++;
  VR.saveGame(); VR.renderHUD();
};

VR.craft = function (what) {
  var S = VR.S;
  if (what === "compost") {
    if (VR.storeUsed() < 2) { VR.toast("Compost needs 2 harvest items as scraps."); return; }
    var need = 2;
    for (var k in S.harvest) { var take = Math.min(need, S.harvest[k]); S.harvest[k] -= take; need -= take; if (!need) break; }
    S.compost++;
    VR.toast("Compost made. Feed it to a bed with the Feed tool.");
  } else if (what === "fertilizer") {
    if (S.compost < 1 || S.eggs < 1) { VR.toast("Fertilizer needs 1 compost + 1 egg."); return; }
    S.compost--; S.eggs--; S.fertilizer++;
    VR.toast("Fertilizer made — soil +2 fertility.");
  }
  VR.saveGame(); VR.renderHUD();
};

VR.build = function (id) {
  var S = VR.S, b = null;
  VR.BUILDINGS.forEach(function (x) { if (x.id === id) b = x; });
  if (!b || S.built[id]) return;
  if (S.coins < b.coins || S.wood < b.wood) { VR.toast("Need " + b.coins + " coins and " + b.wood + " wood."); return; }
  S.coins -= b.coins; S.wood -= b.wood; S.built[id] = true;
  if (id === "bigcan") S.canWater = VR.canCap();
  VR.toast(b.name + " built!");
  VR.refreshWorld(); VR.saveGame(); VR.renderHUD();
};

VR.collectWood = function (tree) {
  if (tree.alive || tree.wood <= 0) return;
  tree.wood--;
  VR.S.wood += 2;
  VR.growZone("forest", 1.2);
  if (tree.wood <= 0) tree.group.visible = false;
  VR.toast("+2 wood. Clearing deadwood lets the forest heal.");
  VR.saveGame(); VR.renderHUD();
};

VR.nextWeather = function () {
  var r = Math.random();
  if (VR.S.season === 3) return r < 0.35 ? "rain" : "sunny";
  return r < 0.3 ? "rain" : (r < 0.45 ? "drought" : "sunny");
};

// The day rolls over: growth, drying, hens, sprinkler, weather, seasons.
VR.endDay = function () {
  var S = VR.S;
  S.weather = S.forecast;
  S.forecast = VR.nextWeather();
  var raining = S.weather === "rain";
  var dryRate = S.weather === "drought" ? 46 : 24;
  S.plots.forEach(function (p) {
    if (p.locked) return;
    if (raining && !p.indoor) p.moisture = 100;
    if (S.built.sprinkler && !p.indoor) {
      var range = S.green.pond >= 50 ? 13 : 9;
      if (Math.sqrt(p.x * p.x + p.z * p.z) <= range) p.moisture = 100;
    }
    if (p.crop) {
      var frozen = S.season === 3 && !p.indoor;
      if (!frozen && p.moisture > 20) p.age++;
      if (p.moisture > 20) VR.growZoneSilent(p.zone, 0.35);
    }
    p.moisture = Math.max(0, p.moisture - dryRate);
    if (raining && !p.indoor) p.moisture = 100;
  });
  if (S.built.coop) S.eggs += 2;
  S.day++;
  S.seasonDay++;
  if (S.seasonDay > VR.SEASON_DAYS) {
    S.seasonDay = 1;
    S.season = (S.season + 1) % 4;
    VR.toast(VR.SEASONS[S.season] + " has arrived on Verdant Reach!");
    VR.makeOrders();
  }
  S.hour = 7;
  VR.refreshWorld();
  VR.S.plots.forEach(function (p, i) { VR.refreshPlot(i); });
  VR.saveGame(); VR.renderHUD();
  VR.toast("Day " + S.day + " — " + VR.weatherName(S.weather) + ". Tomorrow: " + VR.weatherName(S.forecast) + ".");
};
VR.growZoneSilent = function (zone, amt) {
  VR.S.green[zone] = Math.min(100, VR.S.green[zone] + amt);
  if (zone === "meadow" && VR.S.green.meadow >= 85) VR.S.plots.forEach(function (p) { p.locked = false; });
};
VR.weatherName = function (w) {
  return w === "rain" ? "Rain" : (w === "drought" ? "Drought" : "Sunny");
};

VR.handleClick = function (e) {
  var mouse = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  var ray = new THREE.Raycaster();
  ray.setFromCamera(mouse, VR.camera);
  var soils = VR.plotMeshes.map(function (m) { return m.soil; });
  var hits = ray.intersectObjects(soils, false);
  if (hits.length) {
    var i = hits[0].object.userData.plotIndex;
    var tool = VR.S.tool, msg;
    if (tool === "plant") msg = VR.plantAt(i);
    else if (tool === "water") msg = VR.waterAt(i);
    else if (tool === "harvest") msg = VR.harvestAt(i);
    else if (tool === "feed") msg = VR.feedAt(i);
    else msg = VR.clearAt(i);
    VR.toast(msg);
    return;
  }
  // Deadwood and the pond / well refill.
  var treeHits = ray.intersectObjects(VR.natureGroup.children, true);
  if (treeHits.length) {
    var obj = treeHits[0].object;
    while (obj && obj.parent !== VR.natureGroup) obj = obj.parent;
    for (var t = 0; t < VR.deadTrees.length; t++) {
      if (VR.deadTrees[t].group === obj) { VR.collectWood(VR.deadTrees[t]); return; }
    }
  }
  var pondHits = ray.intersectObject(VR.pondMesh, false);
  if (pondHits.length) { VR.walkTo(-24, 6, false); VR.refillCan(); return; }
  if (VR.S.built.well) {
    var wh = ray.intersectObjects(VR.buildingGroup.children, true);
    if (wh.length) { VR.walkTo(11, 10, false); VR.refillCan(); }
  }
};
