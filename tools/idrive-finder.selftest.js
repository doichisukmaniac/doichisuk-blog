#!/usr/bin/env node
"use strict";
var F = require("./idrive-finder.js");
var fails = 0;

function assert(cond, msg) {
  if (!cond) {
    fails++;
    console.error("FAIL:", msg);
  } else {
    console.log("OK:", msg);
  }
}

function finish(steps, expectId) {
  var answers = {};
  steps.forEach(function (s) {
    var q = F.getQuestion(answers);
    assert(!!q, "expected question before answering " + JSON.stringify(s));
    if (s.id) assert(q.id === s.id, "wanted " + s.id + " got " + (q && q.id));
    answers[q.id] = s.value;
  });
  assert(!F.getQuestion(answers), "should be done after path " + expectId);
  var r = F.resolve(answers);
  assert(r.id === expectId, expectId + " got " + r.id + " (" + r.title + ")");
  return r;
}

assert(F.SHARE_URL === "https://doichisukmaniac.com/tools/idrive-finder.html", "canonical share URL");

var cic = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f10" },
    { id: "map", value: "premium_motion_move" },
    { id: "version", value: "unknown" },
  ],
  "cic"
);
assert(cic.confidence === "추정", "CIC confidence is 추정 not 높음");
assert(/버전/.test(cic.why) || /확인/.test(cic.summary), "CIC recommends version confirm");

var nextOnly = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f10" },
    { id: "map", value: "next" },
    { id: "version", value: "unknown" },
  ],
  "nbt"
);
assert(nextOnly.confidence !== "높음", "map NEXT alone never 높음");

var nbtHigh = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f10" },
    { id: "map", value: "next" },
    { id: "version", value: "nbt" },
  ],
  "nbt"
);
assert(nbtHigh.confidence === "높음", "NBT_ line → 높음");
assert(nbtHigh.event && nbtHigh.event.box === "A", "event A for BMW NBT");

var evo4 = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f30" },
    { id: "map", value: "evo" },
    { id: "version", value: "nbtevo" },
    { id: "home", value: "list" },
  ],
  "evo_id4"
);
assert(
  !evo4.guides.some(function (g) {
    return /carplay-hud-faq/.test(g.href);
  }),
  "Evo ID4 has no CarPlay HUD FAQ link"
);

var id5 = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f30" },
    { id: "map", value: "evo" },
    { id: "version", value: "nbtevo" },
    { id: "home", value: "static_tiles" },
    { id: "hud", value: "yes" },
    { id: "carplay", value: "half" },
  ],
  "id5"
);
assert(/순정 Apple CarPlay/.test(id5.summary), "ID5 states factory CarPlay required");
assert(
  id5.guides.some(function (g) {
    return /F30 기준/.test(g.label);
  }),
  "Windows HUD labeled F30 기준"
);
assert(id5.event && id5.event.box === "C", "event C for BMW ID5 with CarPlay");

var id6bmw = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f30" },
    { id: "map", value: "evo" },
    { id: "version", value: "nbtevo" },
    { id: "home", value: "live_tiles" },
  ],
  "id6"
);
assert(/순정 Apple CarPlay/.test(id6bmw.summary), "ID6 states factory CarPlay required");
assert(/터치/.test(id6bmw.summary), "ID6 mentions touch");

var mini = finish(
  [
    { id: "brand", value: "mini" },
    { id: "chassis", value: "f54" },
    { id: "map", value: "evo" },
    { id: "version", value: "nbtevo" },
    { id: "mini_hmi", value: "id6" },
    { id: "screen", value: "8_8" },
    { id: "carplay", value: "half" },
  ],
  "id6"
);
assert(
  mini.guides.some(function (g) {
    return /실차 HUD 검증/.test(g.label);
  }),
  "MINI ID5/ID6 caution about HUD verification"
);
assert(mini.event && mini.event.box === "B", "event B for MINI ID6 with CarPlay");

// MINI must ask mini_hmi, not home tiles
var miniPartial = { brand: "mini", chassis: "f56", map: "evo", version: "nbtevo" };
var miniNext = F.getQuestion(miniPartial);
assert(miniNext && miniNext.id === "mini_hmi", "MINI asks mini_hmi after Evo");
assert(F.nextQuestionId(miniPartial) !== "home", "MINI does not ask home tiles");

var id7 = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "other" },
    { id: "map", value: "live" },
    { id: "version", value: "other" },
  ],
  "id7"
);
assert(!/순정 카플레이 HUD인 경우가 많습니다/.test(id7.summary + id7.why), "ID7 no stock CarPlay HUD claim");
assert(/소프트웨어 버전/.test(id7.summary + id7.why), "ID7 depends on software version");

var route = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "unknown" },
    { id: "map", value: "route" },
    { id: "version", value: "entry" },
  ],
  "uncertain"
);
assert(/EntryNav 계열이라 현재 가이드 대상 아님/.test(route.why), "ROUTE/WAY EntryNav out-of-scope note");
assert(/WAY_/.test(route.why), "WAY_ EntryNav2 note");

var listAmbiguous = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f30" },
    { id: "map", value: "unknown" },
    { id: "version", value: "unknown" },
    { id: "home", value: "list" },
    { id: "year", value: "unknown" },
    { id: "carplay", value: "unknown" },
  ],
  "uncertain"
);
assert(listAmbiguous.title.indexOf("확정 불가") >= 0, "list home alone → 확정 불가 not NBT");

finish(
  [
    { id: "brand", value: "unknown" },
    { id: "chassis", value: "unknown" },
    { id: "map", value: "unknown" },
    { id: "version", value: "unknown" },
    { id: "home", value: "unknown" },
    { id: "year", value: "unknown" },
    { id: "carplay", value: "unknown" },
  ],
  "uncertain"
);

finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f30" },
    { id: "map", value: "evo" },
    { id: "version", value: "unknown" },
    { id: "home", value: "unknown" },
    { id: "year", value: "2016_07_2017_06" },
    { id: "hud", value: "unknown" },
    { id: "carplay", value: "unknown" },
  ],
  "id5"
);

assert(F.eventStillOpen(new Date("2027-01-05T23:59:59+09:00")) === true, "event open at exact cutoff");
assert(F.eventStillOpen(new Date("2027-01-06T00:00:00+09:00")) === false, "event hidden after cutoff");

var bmwGroups = F.chassisGroupsFor("bmw");
assert(bmwGroups.length >= 5, "BMW chassis grouped");
assert(
  bmwGroups.some(function (g) {
    return g.options.some(function (o) {
      return o.value === "f36";
    });
  }),
  "includes F36 in chassis groups"
);

var qMap = F.questionDefs({ brand: "bmw" }).map;
assert(/소프트웨어 업데이트/.test(qMap.help), "map help mentions MN/TN not for generation");
assert(F.RESULTS.id6.summary.indexOf("터치") >= 0, "ID6 mentions touch screens");

assert(!/코딩/.test(JSON.stringify(F.RESULTS)), "no 코딩 in results");
assert(!/코딩/.test(JSON.stringify(F.questionDefs({ brand: "bmw" }))), "no 코딩 in questions");

// event notes require factory CarPlay for B/C
assert(
  !F.eventNote({ brand: "mini", chassis: "f54", screen: "8_8", carplay: "no" }, "id5"),
  "no event B without CarPlay"
);
assert(
  !F.eventNote({ brand: "bmw", chassis: "f30", carplay: "no" }, "id5"),
  "no event C without CarPlay"
);

if (fails) {
  console.error("\n" + fails + " failure(s)");
  process.exit(1);
}
console.log("\nAll self-tests passed.");
