#!/usr/bin/env node
"use strict";
var F = require("./idrive-finder.js");
var EN = F.create({ lang: "en", includeEvents: false });
var fails = 0;

function assert(cond, msg) {
  if (!cond) {
    fails++;
    console.error("FAIL:", msg);
  } else {
    console.log("OK:", msg);
  }
}

function finish(api, steps, expectId) {
  var answers = {};
  steps.forEach(function (s) {
    var q = api.getQuestion(answers);
    assert(!!q, api.lang + ": expected question before answering " + JSON.stringify(s));
    if (s.id) assert(q.id === s.id, api.lang + ": wanted " + s.id + " got " + (q && q.id));
    answers[q.id] = s.value;
  });
  assert(!api.getQuestion(answers), api.lang + ": should be done after path " + expectId);
  var r = api.resolve(answers);
  assert(r.id === expectId, api.lang + ": " + expectId + " got " + r.id + " (" + r.title + ")");
  return r;
}

assert(F.SHARE_URL === "https://doichisukmaniac.com/tools/idrive-finder.html", "KO share URL");
assert(EN.SHARE_URL === "https://doichisukmaniac.com/tools/idrive-finder-en.html", "EN share URL");

var paths = [
  {
    id: "cic",
    steps: [
      { id: "brand", value: "bmw" },
      { id: "chassis", value: "f10" },
      { id: "map", value: "premium_motion_move" },
      { id: "version", value: "unknown" },
    ],
  },
  {
    id: "nbt",
    steps: [
      { id: "brand", value: "bmw" },
      { id: "chassis", value: "f10" },
      { id: "map", value: "next" },
      { id: "version", value: "nbt" },
    ],
  },
  {
    id: "evo_id4",
    steps: [
      { id: "brand", value: "bmw" },
      { id: "chassis", value: "f30" },
      { id: "map", value: "evo" },
      { id: "version", value: "nbtevo" },
      { id: "home", value: "list" },
    ],
  },
  {
    id: "id5",
    steps: [
      { id: "brand", value: "bmw" },
      { id: "chassis", value: "f30" },
      { id: "map", value: "evo" },
      { id: "version", value: "nbtevo" },
      { id: "home", value: "static_tiles" },
      { id: "hud", value: "yes" },
      { id: "carplay", value: "half" },
    ],
  },
  {
    id: "id6",
    steps: [
      { id: "brand", value: "bmw" },
      { id: "chassis", value: "f30" },
      { id: "map", value: "evo" },
      { id: "version", value: "nbtevo" },
      { id: "home", value: "live_tiles" },
    ],
  },
  {
    id: "id6",
    name: "mini_id6",
    steps: [
      { id: "brand", value: "mini" },
      { id: "chassis", value: "f54" },
      { id: "map", value: "evo" },
      { id: "version", value: "nbtevo" },
      { id: "mini_hmi", value: "id6" },
      { id: "screen", value: "8_8" },
      { id: "carplay", value: "half" },
    ],
  },
  {
    id: "id7",
    steps: [
      { id: "brand", value: "bmw" },
      { id: "chassis", value: "other" },
      { id: "map", value: "live" },
      { id: "version", value: "other" },
    ],
  },
  {
    id: "uncertain",
    name: "entry",
    steps: [
      { id: "brand", value: "bmw" },
      { id: "chassis", value: "unknown" },
      { id: "map", value: "route" },
      { id: "version", value: "entry" },
    ],
  },
  {
    id: "uncertain",
    name: "list_only",
    steps: [
      { id: "brand", value: "bmw" },
      { id: "chassis", value: "f30" },
      { id: "map", value: "unknown" },
      { id: "version", value: "unknown" },
      { id: "home", value: "list" },
      { id: "year", value: "unknown" },
      { id: "carplay", value: "unknown" },
    ],
  },
];

paths.forEach(function (p) {
  var ko = finish(F, p.steps, p.id);
  var en = finish(EN, p.steps, p.id);
  assert(ko.id === en.id, (p.name || p.id) + ": KO/EN same id");
  assert(ko._core.confidence === en._core.confidence, (p.name || p.id) + ": same confidence key");
  assert(ko._core.whyKey === en._core.whyKey, (p.name || p.id) + ": same whyKey");
  assert(en.event == null, (p.name || p.id) + ": EN has no event notes");
});

var cic = F.resolve({
  brand: "bmw",
  chassis: "f10",
  map: "premium_motion_move",
  version: "unknown",
});
assert(cic.confidence === "추정", "KO CIC confidence 추정");
assert(EN.resolve(cic && { brand: "bmw", chassis: "f10", map: "premium_motion_move", version: "unknown" }).confidence === "Estimate", "EN CIC Estimate");

var nextOnly = F.resolve({ brand: "bmw", chassis: "f10", map: "next", version: "unknown" });
assert(nextOnly.confidence !== "높음", "map NEXT alone never 높음");

var nbtHigh = F.resolve({ brand: "bmw", chassis: "f10", map: "next", version: "nbt" });
assert(nbtHigh.event && nbtHigh.event.box === "A", "KO event A");
assert(nbtHigh.event && !/^이벤트 칸/.test(nbtHigh.event.text), "KO event A text has no box prefix");
assert(EN.resolve({ brand: "bmw", chassis: "f10", map: "next", version: "nbt" }).event == null, "EN no event A");

var id5ko = F.resolve({
  brand: "bmw",
  chassis: "f30",
  map: "evo",
  version: "nbtevo",
  home: "static_tiles",
  hud: "yes",
  carplay: "half",
});
assert(id5ko.confirmLabel === "버전 화면의 지도 이름·마지막 줄 보기", "KO confirm link wording");
assert(id5ko.event && id5ko.event.box === "C", "KO event C");
assert(id5ko.event && !/^이벤트 칸/.test(id5ko.event.text), "KO event C text has no box prefix");
assert(!/이벤트 칸 C/.test(id5ko.event.text), "KO event C body omits label");

var miniB = F.resolve({
  brand: "mini",
  chassis: "f54",
  map: "evo",
  version: "nbtevo",
  mini_hmi: "id6",
  screen: "8_8",
  carplay: "half",
});
assert(miniB.event && miniB.event.box === "B", "KO event B");
assert(miniB.event && !/^이벤트 칸/.test(miniB.event.text), "KO event B text has no box prefix");

var ENev = F.create({ lang: "en", includeEvents: true });
var enA = ENev.resolve({ brand: "bmw", chassis: "f10", map: "next", version: "nbt" });
var enC = ENev.resolve({
  brand: "bmw",
  chassis: "f30",
  map: "evo",
  version: "nbtevo",
  home: "static_tiles",
  hud: "yes",
  carplay: "half",
});
var enB = ENev.resolve({
  brand: "mini",
  chassis: "f54",
  map: "evo",
  version: "nbtevo",
  mini_hmi: "id6",
  screen: "8_8",
  carplay: "half",
});
assert(enA.event && !/^Event box/i.test(enA.event.text), "EN event A text has no box prefix");
assert(enB.event && !/^Event box/i.test(enB.event.text), "EN event B text has no box prefix");
assert(enC.event && !/^Event box/i.test(enC.event.text), "EN event C text has no box prefix");
assert(
  enC.confirmLabel === "check the map name and last line on the version screen",
  "EN confirm link wording"
);

function assertNoDoubledPrefix(r, label) {
  var blobs = [r.title, r.summary, r.why, r.confirmLabel, r.outOfScope]
    .concat((r.guides || []).map(function (g) { return g.label; }))
    .concat(r.event ? [r.event.text] : []);
  blobs.forEach(function (s) {
    if (!s) return;
    assert(!/^(.{2,24}) — \1\b/.test(String(s)), label + " no doubled prefix in: " + String(s).slice(0, 60));
  });
}
[nbtHigh, id5ko, miniB, enA, enB, enC].forEach(function (r) {
  assertNoDoubledPrefix(r, r.id || "result");
});

var evo4 = EN.resolve({
  brand: "bmw",
  chassis: "f30",
  map: "evo",
  version: "nbtevo",
  home: "list",
});
assert(
  !evo4.guides.some(function (g) {
    return /carplay-hud-faq/.test(g.href);
  }),
  "EN Evo ID4 no FAQ link"
);
assert(
  evo4.guides.every(function (g) {
    return /\(Korean guide\)/.test(g.label);
  }),
  "EN guide labels mark Korean guide"
);
assert(/list-style|list home|vertical list/i.test(evo4.summary + evo4.why), "EN evo_id4 self-contained");

var id5en = EN.resolve({
  brand: "bmw",
  chassis: "f30",
  map: "evo",
  version: "nbtevo",
  home: "static_tiles",
  hud: "yes",
  carplay: "half",
});
assert(/factory Apple CarPlay/i.test(id5en.summary), "EN ID5 states factory CarPlay");
assert(
  id5en.guides.some(function (g) {
    return /F30/.test(g.label);
  }),
  "EN Windows HUD labeled F30"
);

var minien = EN.resolve({
  brand: "mini",
  chassis: "f54",
  map: "evo",
  version: "nbtevo",
  mini_hmi: "id6",
  screen: "8_8",
  carplay: "half",
});
assert(
  minien.guides.some(function (g) {
    return /HUD/.test(g.label) && /Korean guide/.test(g.label);
  }),
  "EN MINI HUD caution present"
);

assert(
  F.getQuestion({ brand: "mini", chassis: "f56", map: "evo", version: "nbtevo" }).id === "mini_hmi",
  "KO MINI asks mini_hmi"
);
assert(
  EN.getQuestion({ brand: "mini", chassis: "f56", map: "evo", version: "nbtevo" }).id === "mini_hmi",
  "EN MINI asks mini_hmi"
);

var id7en = EN.resolve({ brand: "bmw", chassis: "other", map: "live", version: "other" });
assert(!/stock CarPlay HUD is common/i.test(id7en.summary + id7en.why), "EN ID7 no stock HUD claim");
assert(/software version/i.test(id7en.summary + id7en.why), "EN ID7 depends on software");

var routeEn = EN.resolve({ brand: "bmw", chassis: "unknown", map: "route", version: "entry" });
assert(/EntryNav/i.test(routeEn.why + routeEn.summary), "EN EntryNav note");
assert(/WAY_/i.test(routeEn.why + routeEn.summary), "EN WAY_ note");

var mapHelpEn = EN.questionDefs({ brand: "bmw" }).map.help;
assert(/Road Map EUROPE Next|KOREA Next/i.test(mapHelpEn), "EN map help uses region-prefix example");
assert(!/이벤트/.test(JSON.stringify(EN.questionDefs({ brand: "mini" }))), "EN questions omit event copy");

assert(F.eventStillOpen(new Date("2027-01-05T23:59:59+09:00")) === true, "event open at cutoff");
assert(F.eventStillOpen(new Date("2027-01-06T00:00:00+09:00")) === false, "event hidden after cutoff");

assert(!/코딩/.test(JSON.stringify(F.RESULTS)), "no 코딩 in KO results");
assert(!/코딩/.test(JSON.stringify(EN.RESULTS)), "no 코딩 in EN results");
assert(!/코딩/.test(JSON.stringify(F.questionDefs({ brand: "bmw" }))), "no 코딩 in KO questions");
assert(!/코딩/.test(JSON.stringify(EN.questionDefs({ brand: "bmw" }))), "no 코딩 in EN questions");

if (fails) {
  console.error("\n" + fails + " failure(s)");
  process.exit(1);
}
console.log("\nAll self-tests passed.");
