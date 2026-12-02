// Verdant Reach 3D — the on-screen interface: calendar, seeds, orders, tools.
VR.hexCss = function (n) { return "#" + ("000000" + n.toString(16)).slice(-6); };

VR.renderHUD = function () {
  var S = VR.S;
  var hourTxt = Math.floor(S.hour) + ":" + (Math.floor((S.hour % 1) * 60) < 10 ? "0" : "") + Math.floor((S.hour % 1) * 60);
  var green = VR.islandGreen();
  document.getElementById("topbar").innerHTML =
    "<span>🌱 Verdant Reach 3D</span>" +
    "<span class='sub'>" + VR.SEASONS[S.season] + " · Day " + S.seasonDay + "/" + VR.SEASON_DAYS +
    " (Day " + S.day + ") · " + hourTxt + "</span>" +
    "<span class='sub'>" + VR.weatherName(S.weather) + " → " + VR.weatherName(S.forecast) + "</span>" +
    "<span>🪙 " + S.coins + "</span><span>🪵 " + S.wood + "</span><span>🥚 " + S.eggs + "</span>" +
    "<span>💧 " + S.canWater + "/" + VR.canCap() + "</span>" +
    "<span class='sub'>Island Green " + green + "%</span><div id='greenbar'><div id='greenfill' style='width:" + green + "%'></div></div>";

  var bag = "<h3>SEED BAG — click a seed, then a bed</h3>";
  VR.CROPS.forEach(function (c) {
    var fav = c.fav === S.season ? " ★" : "";
    bag += "<div class='seedrow" + (S.selSeed === c.id ? " sel" : "") + "' onclick=\"VR.pickSeed('" + c.id + "')\">" +
      "<span class='swatch' style='background:" + VR.hexCss(c.fruit) + "'></span>" +
      "<span>" + c.name + fav + "</span><span class='cnt'>×" + S.seeds[c.id] + " · " + c.days + "d · " + c.price + "c</span>" +
      "<button class='buy' onclick=\"event.stopPropagation();VR.buySeed('" + c.id + "')\">+" + c.seed + "c</button></div>";
  });
  bag += "<div style='font-size:12px;margin-top:5px;opacity:.9'>★ = in season, double yield. Almanac: " +
    VR.CROPS.filter(function (c) { return c.fav === S.season; }).map(function (c) { return c.name; }).join(", ") + " love " + VR.SEASONS[S.season] + ".</div>";
  document.getElementById("seedbag").innerHTML = bag;

  var ord = "<h3>MARKET ORDERS</h3>";
  S.orders.forEach(function (o, i) {
    var c = VR.cropById(o.crop);
    ord += "<div class='orderrow'>" + o.qty + " × " + c.name + " <span class='pay'>" + o.pay + "c</span> " +
      "<button onclick='VR.fulfilOrder(" + i + ")'>Deliver</button><br><small>You hold " + S.harvest[o.crop] + "</small></div>";
  });
  var held = VR.CROPS.filter(function (c) { return S.harvest[c.id] > 0; })
    .map(function (c) { return c.name + " ×" + S.harvest[c.id]; }).join(" · ");
  ord += "<div id='harvestbox'><b>Harvest store " + VR.storeUsed() + "/" + VR.storeCap() + ":</b> " + (held || "empty") +
    "<br>Compost ×" + S.compost + " · Fertilizer ×" + S.fertilizer +
    " <button onclick=\"VR.craft('compost')\">Make compost</button> <button onclick=\"VR.craft('fertilizer')\">Make fertilizer</button>" +
    "<br><button onclick='VR.sellAll()'>Sell all at market</button> <button onclick='VR.refillCan()'>Refill can</button></div>";
  ord += "<div style='font-size:12px;margin-top:5px'>" + VR.ZONES.map(function (z) {
    return z.name + " " + Math.round(S.green[z.id]) + "%";
  }).join(" · ") + "</div>";
  document.getElementById("orders").innerHTML = ord;

  var tools = [
    ["plant", "🌱 Plant", "key 1"], ["water", "💧 Water", "key 2"], ["harvest", "🧺 Harvest", "key 3"],
    ["feed", "🌿 Feed soil", "key 4"], ["clear", "✂ Clear", "key 5"],
  ];
  var bar = "";
  tools.forEach(function (t) {
    bar += "<button class='toolbtn" + (S.tool === t[0] ? " sel" : "") + "' onclick=\"VR.pickTool('" + t[0] + "')\">" + t[1] + "<small>" + t[2] + "</small></button>";
  });
  bar += "<button class='toolbtn' onclick='VR.toggleBuild()'>🔨 Build<small>coins + wood</small></button>";
  bar += "<button class='toolbtn' id='endday' onclick='VR.endDay()'>🌙 End Day<small>Space</small></button>";
  bar += "<button class='toolbtn' onclick='VR.resetGame()'>↺ Reset<small>new island</small></button>";
  document.getElementById("toolbar").innerHTML = bar;

  var bp = "<h3>BUILD — restore Verdant Reach</h3>";
  VR.BUILDINGS.forEach(function (b) {
    bp += "<div class='buildrow'><span><b>" + b.name + "</b> — " + b.desc + "</span>" +
      (S.built[b.id] ? "<button disabled>Built ✓</button>"
        : "<button onclick=\"VR.build('" + b.id + "')\">" + b.coins + "c + " + b.wood + " wood</button>") + "</div>";
  });
  document.getElementById("buildpanel").innerHTML = bp;
  VR.drawMinimap();
};

VR.pickSeed = function (id) { VR.S.selSeed = id; VR.S.tool = "plant"; VR.renderHUD(); };
VR.pickTool = function (t) { VR.S.tool = t; VR.renderHUD(); };
VR.toggleBuild = function () {
  var p = document.getElementById("buildpanel");
  p.style.display = p.style.display === "block" ? "none" : "block";
};

VR.drawMinimap = function () {
  var cv = document.getElementById("minicanvas");
  if (!cv) return;
  var ctx = cv.getContext("2d");
  ctx.fillStyle = "#2e7fc2"; ctx.fillRect(0, 0, 120, 120);
  for (var gy = 0; gy < 30; gy++) for (var gx = 0; gx < 30; gx++) {
    var x = gx * 3 - 45, z = gy * 3 - 45;
    if (Math.sqrt(x * x + z * z) > 46) continue;
    var zone = VR.zoneAt(x, z), g = VR.S.green[zone] / 100;
    var r = Math.round(201 + (61 - 201) * g), gg = Math.round(168 + (139 - 168) * g), b = Math.round(106 + (55 - 106) * g);
    if (zone === "beach") { r = 238; gg = 217; b = 163; }
    if (VR.S.season === 3) { r = 240; gg = 246; b = 255; }
    ctx.fillStyle = "rgb(" + r + "," + gg + "," + b + ")";
    ctx.fillRect(gx * 4, gy * 4, 4, 4);
  }
  ctx.fillStyle = "#3fa7d6";
  ctx.beginPath(); ctx.arc(60 - 30 * 1.3, 60 + 6 * 1.3, 9, 0, 7); ctx.fill();
  VR.S.plots.forEach(function (p) {
    if (p.locked) return;
    ctx.fillStyle = p.crop ? (VR.isRipe(p) ? "#ffd23f" : "#7ed957") : "#8a6a45";
    ctx.fillRect(60 + p.x * 1.3 - 2, 60 + p.z * 1.3 - 2, 4, 4);
  });
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(60 + VR.gardener.position.x * 1.3, 60 + VR.gardener.position.z * 1.3, 3, 0, 7); ctx.fill();
};
