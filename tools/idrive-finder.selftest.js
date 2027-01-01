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

finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f10" },
    { id: "map", value: "premium_motion_move" },
  ],
  "cic"
);

finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f10" },
    { id: "map", value: "next" },
  ],
  "nbt"
);

var evo4 = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f30" },
    { id: "map", value: "evo" },
    { id: "home", value: "list" },
  ],
  "evo_id4"
);
assert(evo4.outOfScope == null, "evo_id4 has guides not hard out-of-scope null ok");

finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f30" },
    { id: "map", value: "evo" },
    { id: "home", value: "static_tiles" },
  ],
  "id5"
);

finish(
  [
    { id: "brand", value: "mini" },
    { id: "chassis", value: "f54" },
    { id: "map", value: "evo" },
    { id: "home", value: "live_tiles" },
  ],
  "id6"
);

finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "other" },
    { id: "map", value: "live" },
  ],
  "id7"
);

finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "unknown" },
    { id: "map", value: "route" },
  ],
  "uncertain"
);

finish(
  [
    { id: "brand", value: "unknown" },
    { id: "chassis", value: "unknown" },
    { id: "map", value: "unknown" },
    { id: "home", value: "unknown" },
    { id: "year", value: "unknown" },
    { id: "carplay", value: "unknown" },
  ],
  "uncertain"
);

// year fallback on EVO
finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f30" },
    { id: "map", value: "evo" },
    { id: "home", value: "unknown" },
    { id: "year", value: "2016_07_2017_06" },
  ],
  "id5"
);

var nbtEvent = finish(
  [
    { id: "brand", value: "bmw" },
    { id: "chassis", value: "f10" },
    { id: "map", value: "next" },
  ],
  "nbt"
);
if (F.eventStillOpen(new Date("2027-01-02T12:00:00+09:00"))) {
  var rOpen = F.resolve({ brand: "bmw", chassis: "f10", map: "next" });
  // monkey: eventStillOpen uses Date.now — check helper directly
}
assert(F.eventStillOpen(new Date("2027-01-05T23:00:00+09:00")) === true, "event open on 01.05");
assert(F.eventStillOpen(new Date("2027-01-06T00:00:00+09:00")) === false, "event hidden from 01.06");

assert(!/코딩/.test(JSON.stringify(F.RESULTS)), "no 코딩 in results");

if (fails) {
  console.error("\n" + fails + " failure(s)");
  process.exit(1);
}
console.log("\nAll self-tests passed.");
