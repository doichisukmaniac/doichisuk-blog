/**
 * iDrive version finder — decision logic based only on
 * posts/bmw-mini-idrive-version-check.html (map codes + home UI).
 * No network, no tracking.
 */
(function (root) {
  "use strict";

  var RESULTS = {
    cic: {
      id: "cic",
      title: "CIC · iDrive 3 (ID3)",
      summary: "지도 이름에 PREMIUM / MOTION / MOVE가 보이는 세대입니다.",
    },
    nbt: {
      id: "nbt",
      title: "NBT · iDrive 4 (ID4)",
      summary: "지도 이름에 NEXT가 있고, 마지막 줄이 NBT_ 로 시작하는 순정 NBT입니다.",
    },
    evo_id4: {
      id: "evo_id4",
      title: "NBT Evo ID4",
      summary: "지도·버전에 EVO가 있지만 홈 화면이 세로 리스트형인 NBT Evo입니다. 일반 NBT(NEXT) 가이드와 ID5/ID6 가이드 모두 해당하지 않습니다.",
    },
    id5: {
      id: "id5",
      title: "NBT Evo ID5",
      summary: "지도·버전에 EVO가 있고, 홈 화면이 고정 이미지 형태의 정적 타일입니다. 순정 카플레이는 반화면(사이드 패널)인 경우가 많습니다.",
    },
    id6: {
      id: "id6",
      title: "NBT Evo ID6",
      summary: "지도·버전에 EVO가 있고, 홈 화면 타일에 지도·미디어·내 차량 상태가 실시간으로 표시되는 라이브 타일입니다.",
    },
    id7: {
      id: "id7",
      title: "iDrive 7 이상 (ID7+ · MGU 등)",
      summary: "지도 이름에 LIVE가 보이는 세대입니다. 순정 카플레이 HUD인 경우가 많습니다.",
    },
    uncertain: {
      id: "uncertain",
      title: "확정 불가",
      summary: "지금 답만으로는 세대를 단정할 수 없습니다. 차 안 내비게이션 시스템 버전 화면으로 지도 코드를 확인해 주세요.",
    },
  };

  var BMW_CHASSIS = [
    { value: "f30", label: "3시리즈 F30" },
    { value: "f31", label: "3시리즈 투어링 F31" },
    { value: "f34", label: "3GT F34" },
    { value: "f32", label: "4시리즈 쿠페 F32" },
    { value: "f33", label: "4시리즈 컨버터블 F33" },
    { value: "f36", label: "4시리즈 그란쿠페 F36" },
    { value: "f10", label: "5시리즈 F10" },
    { value: "f11", label: "5시리즈 투어링 F11" },
    { value: "f07", label: "5GT F07" },
    { value: "f15", label: "X5 F15" },
    { value: "f25", label: "X3 F25" },
    { value: "other", label: "기타 BMW" },
    { value: "unknown", label: "모르겠어요" },
  ];

  var MINI_CHASSIS = [
    { value: "f54", label: "클럽맨 F54" },
    { value: "f55", label: "5도어 F55" },
    { value: "f56", label: "3도어 F56" },
    { value: "f57", label: "컨버터블 F57" },
    { value: "f60", label: "Countryman F60" },
    { value: "other", label: "기타 MINI" },
    { value: "unknown", label: "모르겠어요" },
  ];

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function makeResult(id, confidence, why, confirmHref) {
    var base = RESULTS[id] || RESULTS.uncertain;
    return {
      id: base.id,
      title: base.title,
      summary: base.summary,
      confidence: confidence,
      why: why,
      confirmHref: confirmHref || "posts/bmw-mini-idrive-version-check.html#nav-code",
      confirmLabel:
        id === "evo_id4" || id === "id5" || id === "id6"
          ? "버전 확인 글 · NBT Evo ID4/ID5/ID6 구분"
          : "버전 확인 글 · 지도 코드로 100% 확인",
      guides: guidesFor(id),
      event: null,
    };
  }

  function guidesFor(id) {
    if (id === "nbt") {
      return [
        {
          href: "posts/bmw-nbt-id4-nbt-aacp.html",
          label: "NBT iDrive 4 카플레이·안드로이드 오토 설치 (nbt-aacp)",
        },
        {
          href: "posts/bmw-mini-idrive-version-check.html",
          label: "iDrive 버전 확인 가이드",
        },
      ];
    }
    if (id === "id5" || id === "id6") {
      return [
        {
          href: "posts/carplay-hud-faq.html",
          label: "카플레이 HUD 연동 FAQ (내 차도 되나요?)",
        },
        {
          href: "posts/f30-carplay-hud-windows-install.html",
          label: "윈도우 노트북 HUD 설치 (v2.0.0-rc.1)",
        },
        {
          href: "posts/carplay-hud-patch.html",
          label: "카플레이 길안내를 순정 HUD에 띄우기 (맥·구버전)",
        },
        {
          href: "posts/carplay-voice-patch.html",
          label: "카플레이 단속카메라 안내음 패치",
        },
      ];
    }
    if (id === "evo_id4") {
      return [
        {
          href: "posts/bmw-mini-idrive-version-check.html#ui",
          label: "NBT Evo ID4 안내 (일반 NBT·ID5/ID6 가이드 대상 아님)",
        },
        {
          href: "posts/carplay-hud-faq.html",
          label: "카플레이 HUD FAQ",
        },
      ];
    }
    if (id === "cic" || id === "id7") {
      return [
        {
          href: "posts/bmw-mini-idrive-version-check.html#guides",
          label: "확인 후 가이드 표 — 현재 블로그 가이드 범위 밖",
        },
      ];
    }
    return [
      {
        href: "posts/bmw-mini-idrive-version-check.html#nav-code",
        label: "내비게이션 지도 버전 코드로 확인하기",
      },
    ];
  }

  function eventNote(answers, resultId) {
    var brand = answers.brand;
    var chassis = answers.chassis;
    var bmwF3 = ["f30", "f31", "f34", "f32", "f33", "f36"].indexOf(chassis) >= 0;
    var bmwF10family = ["f10", "f11", "f07"].indexOf(chassis) >= 0;
    var miniOk = ["f54", "f55", "f56"].indexOf(chassis) >= 0;

    if (resultId === "nbt" && brand !== "mini") {
      return {
        box: "A",
        text:
          "2,000 팔로워 이벤트 칸 A(BMW NBT · 지도명 NEXT 무료 시공) 후보에 가깝습니다." +
          (bmwF10family ? " F10·F11·F07이 우선입니다." : ""),
        href: "posts/event-2000-free-headunit-install.html#slot-a",
      };
    }
    if ((resultId === "id5" || resultId === "id6") && brand === "mini" && (miniOk || chassis === "unknown" || chassis === "other")) {
      return {
        box: "B",
        text:
          "2,000 팔로워 이벤트 칸 B(MINI iDrive 5 우선 / iDrive 6 무료 시공) 후보에 가깝습니다. 8.8인치 순정 내비·순정 Apple CarPlay 등 조건을 공지에서 확인하세요.",
        href: "posts/event-2000-free-headunit-install.html#slot-b",
      };
    }
    if (resultId === "id5" && brand !== "mini" && (bmwF3 || chassis === "unknown" || chassis === "other")) {
      if (chassis === "f10" || chassis === "f11" || chassis === "f07") {
        return null;
      }
      return {
        box: "C",
        text:
          "2,000 팔로워 이벤트 칸 C(BMW F바디 ID5 풀스크린+HUD 실차 테스트) 후보에 가깝습니다. F30·F31·F34 우선 · 한국 순정 F10 ID5는 제외입니다.",
        href: "posts/event-2000-free-headunit-install.html#slot-c",
      };
    }
    return null;
  }

  function eventStillOpen(now) {
    var t = now ? new Date(now) : new Date();
    // Hide automatically after 2027-01-06 (KST midnight)
    var cutoff = new Date("2027-01-06T00:00:00+09:00");
    return t < cutoff;
  }

  /**
   * Adaptive next question id, or null if ready to resolve.
   */
  function nextQuestionId(answers) {
    if (!answers.brand) return "brand";
    if (!answers.chassis) return "chassis";
    if (!answers.map) return "map";

    if (answers.map === "evo") {
      if (!answers.home) return "home";
      if (answers.home === "unknown" && !answers.year) return "year";
      return null;
    }

    if (answers.map === "unknown") {
      if (!answers.home) return "home";
      if (answers.home === "list" || answers.home === "unknown") {
        if (!answers.year) return "year";
        if (!answers.carplay) return "carplay";
      }
      if (answers.home === "static_tiles" && !answers.carplay) return "carplay";
      return null;
    }

    return null;
  }

  function questionDefs(answers) {
    var chassisOpts =
      answers.brand === "mini"
        ? MINI_CHASSIS
        : answers.brand === "bmw"
          ? BMW_CHASSIS
          : BMW_CHASSIS.concat([
              { value: "f54", label: "MINI 클럽맨 F54" },
              { value: "f55", label: "MINI 5도어 F55" },
              { value: "f56", label: "MINI 3도어 F56" },
              { value: "f57", label: "MINI 컨버터블 F57" },
              { value: "f60", label: "MINI Countryman F60" },
            ]).filter(function (o, i, arr) {
              return arr.findIndex(function (x) {
                return x.value === o.value;
              }) === i;
            });

    return {
      brand: {
        id: "brand",
        title: "브랜드가 무엇인가요?",
        help: "MINI도 BMW와 같은 지도 코드·홈 화면 기준으로 세대를 가립니다.",
        choices: [
          { value: "bmw", label: "BMW" },
          { value: "mini", label: "MINI" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      chassis: {
        id: "chassis",
        title: "차대(섀시) 코드는 무엇에 가깝나요?",
        help: "차종·연식만으로는 단정할 수 없습니다. 이벤트 안내 연결을 위해 대략만 골라도 됩니다.",
        choices: chassisOpts,
      },
      map: {
        id: "map",
        title: "내비게이션 버전 화면의 지도 이름에 어떤 단어가 보이나요?",
        help:
          "CIC·NBT: 내비게이션 → 옵션(OPTION) → 내비게이션 시스템 버전. NBT Evo: 내비게이션 → 설정 → 위치 및 버전 → 버전 정보. 맨 아래 NBT_ / NBTEvo_ 줄까지 스크롤해 보세요. 설정 → 소프트웨어 업데이트(MN/TN) 화면은 세대 확인용이 아닙니다.",
        choices: [
          { value: "premium_motion_move", label: "PREMIUM · MOTION · MOVE" },
          { value: "next", label: "NEXT" },
          { value: "evo", label: "EVO (Road Map … EVO 포함)" },
          { value: "route", label: "ROUTE" },
          { value: "way", label: "WAY" },
          { value: "live", label: "LIVE" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      home: {
        id: "home",
        title: "홈(메인) 메뉴 화면은 어떤 모습인가요?",
        help: "NBT Evo 안에서 ID4·ID5·ID6를 가르는 핵심입니다. 타일이 실시간으로 바뀌면 라이브 타일(ID6) 쪽입니다.",
        choices: [
          { value: "list", label: "세로 리스트형" },
          { value: "static_tiles", label: "정적 타일 (고정 이미지 타일)" },
          { value: "live_tiles", label: "라이브 타일 (지도·미디어가 실시간)" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      year: {
        id: "year",
        title: "대략 출고·생산 시기는 언제인가요?",
        help: "보조 단서입니다. 레트로핏·소프트웨어 업데이트로 화면이 달라질 수 있어 지도 코드·홈 화면이 더 정확합니다.",
        choices: [
          { value: "pre_2016_07", label: "2016년 6월 이전" },
          { value: "2016_07_2017_06", label: "2016년 7월 ~ 2017년 상반기" },
          { value: "from_2017_07", label: "2017년 하반기 이후" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      carplay: {
        id: "carplay",
        title: "순정 Apple CarPlay 메뉴가 있나요?",
        help: "NBT Evo ID5는 순정 카플레이가 반화면(사이드 패널)인 경우가 많습니다. 없어도 세대만 가리는 데는 지도 코드가 우선입니다.",
        choices: [
          { value: "half", label: "있음 · 반화면(사이드 패널)" },
          { value: "full_or_yes", label: "있음 · 전체/잘 모르겠음" },
          { value: "no", label: "없음" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
    };
  }

  function getQuestion(answers) {
    var id = nextQuestionId(answers || {});
    if (!id) return null;
    return questionDefs(answers || {})[id];
  }

  function resolve(answers) {
    answers = answers || {};
    var result;

    if (answers.map === "premium_motion_move") {
      result = makeResult(
        "cic",
        "높음",
        "지도 이름 PREMIUM / MOTION / MOVE → CIC(iDrive 3).",
        "posts/bmw-mini-idrive-version-check.html#nav-code"
      );
    } else if (answers.map === "next") {
      result = makeResult(
        "nbt",
        "높음",
        "지도 이름 NEXT(+ 보통 마지막 줄 NBT_) → 순정 NBT iDrive 4.",
        "posts/bmw-mini-idrive-version-check.html#nav-code"
      );
    } else if (answers.map === "live") {
      result = makeResult(
        "id7",
        "높음",
        "지도 이름 LIVE → iDrive 7 이상(MGU 등).",
        "posts/bmw-mini-idrive-version-check.html#nav-code"
      );
    } else if (answers.map === "route") {
      result = makeResult(
        "uncertain",
        "참고",
        "지도 이름 ROUTE는 EntryNav(엔트리 내비)입니다. 이 블로그의 NBT·NBT Evo 가이드 대상이 아닙니다. 차에서 버전 화면을 한 번 더 확인해 주세요.",
        "posts/bmw-mini-idrive-version-check.html#nav-code"
      );
      result.title = "확정 불가 (EntryNav 가능성)";
    } else if (answers.map === "way") {
      result = makeResult(
        "uncertain",
        "참고",
        "지도 이름 WAY는 EntryNav2입니다. 이 블로그의 NBT·NBT Evo 가이드 대상이 아닙니다.",
        "posts/bmw-mini-idrive-version-check.html#nav-code"
      );
      result.title = "확정 불가 (EntryNav2 가능성)";
    } else if (answers.map === "evo") {
      if (answers.home === "list") {
        result = makeResult(
          "evo_id4",
          "높음",
          "EVO + 홈 세로 리스트 → NBT Evo ID4.",
          "posts/bmw-mini-idrive-version-check.html#ui"
        );
      } else if (answers.home === "static_tiles") {
        result = makeResult(
          "id5",
          answers.carplay === "half" ? "높음" : "높음",
          "EVO + 정적 타일 → NBT Evo ID5" +
            (answers.carplay === "half" ? " (반화면 카플레이와 일치)." : "."),
          "posts/bmw-mini-idrive-version-check.html#ui"
        );
      } else if (answers.home === "live_tiles") {
        result = makeResult(
          "id6",
          "높음",
          "EVO + 라이브 타일 → NBT Evo ID6.",
          "posts/bmw-mini-idrive-version-check.html#ui"
        );
      } else if (answers.year === "2016_07_2017_06") {
        result = makeResult(
          "id5",
          "보통",
          "EVO이며 홈 화면은 모르지만, 대략 2016.07~2017 상반기 → ID5 쪽에 가깝습니다. 홈 화면으로 확정하세요.",
          "posts/bmw-mini-idrive-version-check.html#ui"
        );
      } else if (answers.year === "from_2017_07") {
        result = makeResult(
          "id6",
          "보통",
          "EVO이며 홈 화면은 모르지만, 2017 하반기 이후 → ID6 쪽에 가깝습니다. 홈 화면으로 확정하세요.",
          "posts/bmw-mini-idrive-version-check.html#ui"
        );
      } else if (answers.year === "pre_2016_07") {
        result = makeResult(
          "evo_id4",
          "보통",
          "EVO이며 홈 화면은 모르지만, 2016년 중반 이전 → NBT Evo ID4(리스트형) 쪽에 가깝습니다. 홈 화면으로 확정하세요.",
          "posts/bmw-mini-idrive-version-check.html#ui"
        );
      } else {
        result = makeResult(
          "uncertain",
          "낮음",
          "EVO인 것은 맞지만 ID4/ID5/ID6를 가르려면 홈 화면(리스트·정적 타일·라이브 타일) 또는 NBTEvo_ 알파벳이 필요합니다.",
          "posts/bmw-mini-idrive-version-check.html#ui"
        );
      }
    } else {
      // map unknown
      if (answers.home === "live_tiles") {
        result = makeResult(
          "id6",
          "보통",
          "지도 코드는 모르지만 라이브 타일 홈 → NBT Evo ID6 가능성이 큽니다. 지도에 EVO가 있는지 확인해 주세요.",
          "posts/bmw-mini-idrive-version-check.html#ui"
        );
      } else if (answers.home === "static_tiles" && answers.carplay === "half") {
        result = makeResult(
          "id5",
          "보통",
          "정적 타일 + 반화면 순정 카플레이 → NBT Evo ID5 가능성이 큽니다. 지도에 EVO가 있는지 확인해 주세요.",
          "posts/bmw-mini-idrive-version-check.html#ui"
        );
      } else if (answers.home === "static_tiles") {
        result = makeResult(
          "id5",
          "낮음",
          "정적 타일만으로는 ID5 쪽으로 보이지만, 지도 코드(EVO) 확인이 필요합니다.",
          "posts/bmw-mini-idrive-version-check.html#ui"
        );
      } else {
        result = makeResult(
          "uncertain",
          "낮음",
          "차종·연식만으로는 단정할 수 없습니다. 내비게이션 시스템 버전에서 지도 코드(NEXT/EVO/LIVE 등)를 확인해 주세요.",
          "posts/bmw-mini-idrive-version-check.html#nav-code"
        );
      }
    }

    if (eventStillOpen() && result.id !== "uncertain") {
      result.event = eventNote(answers, result.id);
    } else {
      result.event = null;
    }

    if (result.id === "cic" || result.id === "id7") {
      result.outOfScope =
        "현재 블로그의 NBT·NBT Evo 헤드유닛 소프트웨어 수정 가이드 범위 밖입니다.";
    } else {
      result.outOfScope = null;
    }

    return result;
  }

  /** Walk a scripted path of {questionId, value} for tests. */
  function runPath(steps) {
    var answers = {};
    var asked = [];
    for (var i = 0; i < steps.length; i++) {
      var q = getQuestion(answers);
      if (!q) break;
      asked.push(q.id);
      var step = steps[i];
      var value = typeof step === "string" ? step : step.value;
      if (typeof step === "object" && step.id && step.id !== q.id) {
        throw new Error("Expected question " + q.id + " but script offered " + step.id);
      }
      answers[q.id] = value;
    }
    while (getQuestion(answers)) {
      // unanswered remaining → fill unknown to finish? tests should provide full path
      break;
    }
    var done = !getQuestion(answers);
    return { answers: answers, asked: asked, done: done, result: done ? resolve(answers) : null };
  }

  var api = {
    RESULTS: RESULTS,
    getQuestion: getQuestion,
    nextQuestionId: nextQuestionId,
    resolve: resolve,
    runPath: runPath,
    eventStillOpen: eventStillOpen,
    questionDefs: questionDefs,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.IDriveFinder = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
