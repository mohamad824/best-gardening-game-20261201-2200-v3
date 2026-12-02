// Verdant Reach 3D — crop catalogue, seasons and the shared game state.
window.VR = window.VR || {};

VR.SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
VR.SEASON_DAYS = 14;

// Twelve island crops. days = mornings to ripen, price = coins per unit,
// seed = seed cost, fav = season index where the crop yields double.
VR.CROPS = [
  { id: "sunberry",  name: "Sunberry",       days: 3, price: 9,  seed: 4,  fav: 0, fruit: 0xe23b3b, leaf: 0x3f9e4d, shape: "berry" },
  { id: "moonleaf",  name: "Moon Lettuce",   days: 2, price: 6,  seed: 3,  fav: 0, fruit: 0xbfe8a8, leaf: 0x6fc96a, shape: "leafy" },
  { id: "emberpep",  name: "Ember Pepper",   days: 4, price: 14, seed: 6,  fav: 1, fruit: 0xf06423, leaf: 0x2e7d32, shape: "pepper" },
  { id: "goldcorn",  name: "Golden Corn",    days: 5, price: 16, seed: 7,  fav: 1, fruit: 0xf7c948, leaf: 0x58a83c, shape: "corn" },
  { id: "sunmelon",  name: "Sunmelon",       days: 6, price: 24, seed: 10, fav: 1, fruit: 0xffd23f, leaf: 0x4caf50, shape: "melon" },
  { id: "violetcar", name: "Violet Carrot",  days: 3, price: 11, seed: 5,  fav: 2, fruit: 0x8e44ad, leaf: 0x43a047, shape: "root" },
  { id: "honeypump", name: "Honey Pumpkin",  days: 7, price: 30, seed: 12, fav: 2, fruit: 0xe67e22, leaf: 0x33691e, shape: "melon" },
  { id: "coralbean", name: "Coral Bean",     days: 4, price: 13, seed: 6,  fav: 2, fruit: 0xff6f61, leaf: 0x388e3c, shape: "vine" },
  { id: "starspud",  name: "Star Potato",    days: 4, price: 12, seed: 5,  fav: 3, fruit: 0xd9a066, leaf: 0x558b2f, shape: "root" },
  { id: "snowpea",   name: "Snow Pea",       days: 3, price: 10, seed: 5,  fav: 3, fruit: 0xa5d6a7, leaf: 0x66bb6a, shape: "vine" },
  { id: "cloudcauli",name: "Cloud Cauli",    days: 5, price: 18, seed: 8,  fav: 3, fruit: 0xf5f5f0, leaf: 0x7cb342, shape: "leafy" },
  { id: "mintleaf",  name: "Mintleaf Herb",  days: 2, price: 7,  seed: 3,  fav: 0, fruit: 0x4db6ac, leaf: 0x26a69a, shape: "leafy" },
];
VR.cropById = function (id) {
  for (var i = 0; i < VR.CROPS.length; i++) if (VR.CROPS[i].id === id) return VR.CROPS[i];
  return null;
};

// Island zones and the restoration each one unlocks.
VR.ZONES = [
  { id: "meadow",  name: "Meadow Fields", unlock: "Extra plots open" },
  { id: "forest",  name: "East Forest",   unlock: "Bee hive wakes" },
  { id: "pond",    name: "West Pond",     unlock: "Sprinkler +2 range" },
  { id: "terrace", name: "North Terraces", unlock: "Premium yield x1.5" },
  { id: "beach",   name: "South Beach",   unlock: "Beach blooms return" },
];

VR.BUILDINGS = [
  { id: "well",       name: "Stone Well",   coins: 40,  wood: 4,  desc: "Refill the can for free, anywhere near home" },
  { id: "coop",       name: "Chicken Coop", coins: 60,  wood: 8,  desc: "Hens lay an egg every morning" },
  { id: "sprinkler",  name: "Sprinkler",    coins: 90,  wood: 6,  desc: "Waters plots around it each dawn" },
  { id: "barn",       name: "Barn",         coins: 120, wood: 14, desc: "Harvest store grows from 40 to 120" },
  { id: "greenhouse", name: "Greenhouse",   coins: 180, wood: 16, desc: "Glass beds grow in any season, even winter" },
  { id: "bigcan",     name: "Grand Can",    coins: 70,  wood: 2,  desc: "Waters 3 plots at once, holds 12" },
  { id: "boots",      name: "Swift Boots",  coins: 50,  wood: 0,  desc: "The gardener walks twice as fast" },
];

VR.newState = function () {
  var seeds = {}, harvest = {};
  VR.CROPS.forEach(function (c) { seeds[c.id] = 0; harvest[c.id] = 0; });
  seeds.sunberry = 6; seeds.moonleaf = 6; seeds.violetcar = 4; seeds.mintleaf = 4;
  var plots = [];
  function addPlot(x, z, zone, indoor) {
    plots.push({ x: x, z: z, zone: zone, indoor: !!indoor, crop: null, age: 0,
      moisture: 30, fertility: 1, fed: false, premium: false, locked: false });
  }
  var r, c;
  for (r = 0; r < 5; r++) for (c = 0; c < 8; c++) addPlot(-10.5 + c * 3, -6 + r * 3, "meadow");
  for (r = 0; r < 2; r++) for (c = 0; c < 6; c++) {
    addPlot(-7.5 + c * 3, -26 + r * 3.4, "terrace");
    plots[plots.length - 1].premium = true;
  }
  for (r = 0; r < 2; r++) for (c = 0; c < 4; c++) addPlot(22.5 + c * 2.6, -15.5 + r * 2.6, "forest", true);
  // Extra meadow beds stay locked until the meadow is fully restored.
  for (c = 0; c < 8; c++) { addPlot(-10.5 + c * 3, 9, "meadow"); plots[plots.length - 1].locked = true; }
  return {
    coins: 60, wood: 6, day: 1, seasonDay: 1, season: 0, hour: 8,
    weather: "sunny", forecast: "sunny",
    seeds: seeds, harvest: harvest, eggs: 0, compost: 1, fertilizer: 0,
    canWater: 6, plots: plots,
    green: { meadow: 12, forest: 6, pond: 10, terrace: 5, beach: 8 },
    built: { well: false, coop: false, sprinkler: false, barn: false, greenhouse: false, bigcan: false, boots: false },
    orders: [], tool: "plant", selSeed: "sunberry",
    stats: { planted: 0, harvested: 0, watered: 0 },
  };
};

VR.S = VR.newState();
VR.islandGreen = function () {
  var g = VR.S.green, sum = 0, n = 0;
  for (var k in g) { sum += g[k]; n++; }
  return Math.round(sum / n);
};
VR.storeCap = function () { return VR.S.built.barn ? 120 : 40; };
VR.storeUsed = function () {
  var n = 0; for (var k in VR.S.harvest) n += VR.S.harvest[k]; return n;
};
VR.canCap = function () { return VR.S.built.bigcan ? 12 : 6; };
VR.rand = function (seed) { // tiny deterministic helper for shot setups
  var s = seed || 1;
  return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
