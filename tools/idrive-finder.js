/**
 * iDrive version finder — criteria from bmw-mini-idrive-version-check.html
 * and event-2000-free-headunit-install.html. No personal tracking.
 */
(function (root) {
  "use strict";

  var SHARE_URL = "https://doichisukmaniac.com/tools/idrive-finder.html";

  var RESULTS = {
    cic: {
      id: "cic",
      title: "CIC · iDrive 3 (ID3) (추정)",
      summary: "지도 이름에 PREMIUM / MOTION / MOVE가 보이면 CIC로 추정합니다. 지도 업데이트·레트로핏으로 달라질 수 있으니 버전 화면 마지막 줄로 확인하세요.",
    },
    nbt: {
      id: "nbt",
      title: "NBT · iDrive 4 (ID4)",
      summary: "버전 화면 마지막 줄이 NBT_ 로 시작하거나, 지도명 NEXT와 함께 순정 NBT로 보는 세대입니다. 확정은 반드시 버전 화면으로 하세요.",
    },
    evo_id4: {
      id: "evo_id4",
      title: "NBT Evo ID4",
      summary:
        "NBT Evo이면서 홈이 세로 리스트형인 구성입니다. 일반 NBT(NEXT) 가이드와 ID5/ID6 가이드 모두 해당하지 않습니다.",
    },
    id5: {
      id: "id5",
      title: "NBT Evo ID5",
      summary:
        "NBT Evo ID5로 추정합니다. 관련 가이드를 쓰려면 순정 Apple CarPlay가 이미 활성화되어 있어야 합니다.",
    },
    id6: {
      id: "id6",
      title: "NBT Evo ID6",
      summary:
        "NBT Evo ID6로 추정합니다. 터치가 되는 화면도 ID6에 포함될 수 있어요. 관련 가이드를 쓰려면 순정 Apple CarPlay가 이미 활성화되어 있어야 합니다.",
    },
    id7: {
      id: "id7",
      title: "iDrive 7 이상 (ID7+ · MGU 등)",
      summary: "지도 이름에 LIVE가 보이면 ID7+로 추정합니다. 카플레이·HUD 동작은 소프트웨어 버전에 따라 다릅니다.",
    },
    uncertain: {
      id: "uncertain",
      title: "확정 불가",
      summary:
        "지금 답만으로는 세대를 단정할 수 없습니다. 차 안 내비게이션 시스템 버전 화면(지도 이름·마지막 줄 코드)으로 확인해 주세요.",
    },
  };

  var O = function (value, label) {
    return { value: value, label: label };
  };

  var BMW_GROUPS = [
    {
      name: "자주 고르는 차",
      options: [O("f30", "3시리즈 F30"), O("f10", "5시리즈 F10")],
    },
    {
      name: "1·2시리즈",
      options: [
        O("f20", "1시리즈 F20"),
        O("f21", "1시리즈 3도어 F21"),
        O("f22", "2시리즈 쿠페 F22"),
        O("f23", "2시리즈 컨버터블 F23"),
      ],
    },
    {
      name: "3·4시리즈",
      options: [
        O("f31", "3시리즈 투어링 F31"),
        O("f34", "3GT F34"),
        O("f32", "4시리즈 쿠페 F32"),
        O("f33", "4시리즈 컨버터블 F33"),
        O("f36", "4시리즈 그란쿠페 F36"),
      ],
    },
    {
      name: "5·6·7시리즈",
      options: [
        O("f11", "5시리즈 투어링 F11"),
        O("f07", "5GT F07"),
        O("f06", "6시리즈 그란쿠페 F06"),
        O("f12", "6시리즈 컨버터블 F12"),
        O("f13", "6시리즈 쿠페 F13"),
        O("f01", "7시리즈 F01"),
        O("f02", "7시리즈 LWB F02"),
      ],
    },
    {
      name: "X",
      options: [
        O("f48", "X1 F48"),
        O("f25", "X3 F25"),
        O("f26", "X4 F26"),
        O("f15", "X5 F15"),
        O("f16", "X6 F16"),
      ],
    },
    {
      name: "기타",
      options: [O("other", "기타 BMW"), O("unknown", "모르겠어요")],
    },
  ];

  var MINI_GROUPS = [
    {
      name: "자주 고르는 차",
      options: [O("f54", "클럽맨 F54"), O("f56", "3도어 F56")],
    },
    {
      name: "MINI",
      options: [
        O("f55", "5도어 F55"),
        O("f57", "컨버터블 F57"),
        O("f60", "Countryman F60"),
        O("other", "기타 MINI"),
        O("unknown", "모르겠어요"),
      ],
    },
  ];

  function flattenGroups(groups) {
    var out = [];
    groups.forEach(function (g) {
      g.options.forEach(function (o) {
        out.push(o);
      });
    });
    return out;
  }

  function chassisGroupsFor(brand) {
    if (brand === "mini") return MINI_GROUPS;
    if (brand === "bmw") return BMW_GROUPS;
    return BMW_GROUPS.concat([
      {
        name: "MINI",
        options: [
          O("f54", "클럽맨 F54"),
          O("f55", "5도어 F55"),
          O("f56", "3도어 F56"),
          O("f57", "컨버터블 F57"),
          O("f60", "Countryman F60"),
        ],
      },
    ]);
  }

  function guidesFor(id, brand) {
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
      var list = [
        {
          href: "posts/carplay-hud-faq.html",
          label: "카플레이 HUD 연동 FAQ (내 차도 되나요?) — 순정 CarPlay 활성화 필요",
        },
        {
          href: "posts/f30-carplay-hud-windows-install.html",
          label: "윈도우 노트북 HUD 설치 (v2.0.0-rc.1 · F30 기준 가이드)",
        },
        {
          href: "posts/carplay-hud-patch.html",
          label: "카플레이 길안내를 순정 HUD에 띄우기 (맥·구버전 · 순정 CarPlay 필요)",
        },
        {
          href: "posts/carplay-voice-patch.html",
          label: "카플레이 단속카메라 안내음 패치 (순정 CarPlay 필요)",
        },
      ];
      if (brand === "mini") {
        list.unshift({
          href: "posts/bmw-mini-idrive-version-check.html#ui",
          label: "주의: MINI는 HUD 종류가 달라 실차 HUD 검증 사례가 없습니다",
        });
      }
      return list;
    }
    if (id === "evo_id4") {
      return [
        {
          href: "posts/bmw-mini-idrive-version-check.html#ui",
          label: "NBT Evo ID4 안내 (일반 NBT·ID5/ID6 가이드 대상 아님)",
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

  function makeResult(id, confidence, why, confirmHref, brand) {
    var base = RESULTS[id] || RESULTS.uncertain;
    return {
      id: base.id,
      title: base.title,
      summary: base.summary,
      confidence: confidence,
      why: why,
      confirmHref: confirmHref || "posts/bmw-mini-idrive-version-check.html#nav-code",
      confirmLabel: "버전 확인 글에서 지도 이름·마지막 줄로 100% 확인",
      guides: guidesFor(id, brand),
      event: null,
      outOfScope: null,
    };
  }

  function lacksFactoryCarPlay(answers) {
    return answers.carplay === "no";
  }

  function eventNote(answers, resultId) {
    var brand = answers.brand;
    var chassis = answers.chassis;
    var bmwC = ["f30", "f31", "f34", "f32", "f33", "f36"].indexOf(chassis) >= 0;
    var bmwF10family = ["f10", "f11", "f07"].indexOf(chassis) >= 0;
    var miniOk = ["f54", "f55", "f56"].indexOf(chassis) >= 0;
    var miniExcluded = chassis === "f57" || chassis === "f60";

    if (resultId === "nbt" && brand !== "mini") {
      return {
        box: "A",
        text:
          "이벤트 칸 A — 조건: 순정 BMW NBT(iDrive 4)·지도명 NEXT·USB 설치(실험적 SRM)." +
          (bmwF10family ? " F10·F11·F07 우선." : "") +
          " 공지에서 연식·사진을 확인하세요.",
        href: "posts/event-2000-free-headunit-install.html#slot-a",
      };
    }

    if ((resultId === "id5" || resultId === "id6") && brand === "mini") {
      if (miniExcluded) return null;
      if (answers.screen === "6_5") return null;
      if (lacksFactoryCarPlay(answers)) return null;
      if (!(miniOk || chassis === "unknown" || chassis === "other")) return null;
      return {
        box: "B",
        text:
          "이벤트 칸 B — 조건: MINI ID5/ID6·8.8인치 순정 내비·순정 Apple CarPlay 활성화. F57·F60·6.5인치·내비 없는 기본형은 제외입니다.",
        href: "posts/event-2000-free-headunit-install.html#slot-b",
      };
    }

    if (resultId === "id5" && brand !== "mini") {
      if (bmwF10family) return null;
      if (lacksFactoryCarPlay(answers)) return null;
      if (!(bmwC || chassis === "unknown" || chassis === "other")) return null;
      return {
        box: "C",
        text:
          "이벤트 칸 C — ID5만으로 대상이 확정되지 않습니다. 필수: 순정(반화면) Apple CarPlay 활성화 · 순정 HUD. 차대 F30·F31·F34 우선, F32·F33·F36, 생산 2016.07~2017 중심. 한국 순정 F10 ID5 제외.",
        href: "posts/event-2000-free-headunit-install.html#slot-c",
      };
    }
    return null;
  }

  function eventStillOpen(now) {
    var t = now ? new Date(now) : new Date();
    var cutoff = new Date("2027-01-05T23:59:59+09:00");
    return t.getTime() <= cutoff.getTime();
  }

  function isEvoSignal(answers) {
    return answers.version === "nbtevo" || answers.map === "evo";
  }

  function isNbtSignal(answers) {
    return answers.version === "nbt" || answers.map === "next";
  }

  function previewResultId(answers) {
    if (answers.version === "entry") return "uncertain";
    if (answers.version === "nbt") return "nbt";
    if (answers.map === "live") return "id7";
    if (answers.map === "premium_motion_move") return "cic";
    if (answers.map === "route" || answers.map === "way") return "uncertain";

    if (answers.version === "nbtevo" || answers.map === "evo") {
      if (answers.brand === "mini") {
        if (answers.mini_hmi === "id5") return "id5";
        if (answers.mini_hmi === "id6") return "id6";
        if (answers.year === "2016_07_2017_06") return "id5";
        if (answers.year === "from_2017_07") return "id6";
        return "uncertain";
      }
      if (answers.home === "list") return "evo_id4";
      if (answers.home === "static_tiles") return "id5";
      if (answers.home === "live_tiles") return "id6";
      if (answers.year === "2016_07_2017_06") return "id5";
      if (answers.year === "from_2017_07") return "id6";
      if (answers.year === "pre_2016_07") return "evo_id4";
      return "uncertain";
    }

    if (answers.map === "next" && answers.version !== "nbtevo" && answers.version !== "entry") {
      return "nbt";
    }

    // List home alone cannot separate NBT vs Evo ID4
    if (answers.home === "list" && !isNbtSignal(answers) && !isEvoSignal(answers)) {
      return "uncertain";
    }
    if (answers.home === "live_tiles" && !isNbtSignal(answers)) return "id6";
    if (answers.home === "static_tiles" && !isNbtSignal(answers)) return "id5";
    return "uncertain";
  }

  function nextQuestionId(answers) {
    if (!answers.brand) return "brand";
    if (!answers.chassis) return "chassis";
    if (!answers.map) return "map";
    if (!answers.version) return "version";

    // Entry / LIVE / CIC / clear NBT line → usually done (maybe event follow-ups)
    if (answers.version === "entry" || answers.map === "route" || answers.map === "way") {
      return null;
    }
    if (answers.map === "live" || answers.map === "premium_motion_move") {
      return null;
    }
    if (answers.version === "nbt" && answers.map !== "evo") {
      return null;
    }

    if (isEvoSignal(answers) || (answers.map === "unknown" && answers.version === "unknown")) {
      if (answers.brand === "mini" && isEvoSignal(answers)) {
        if (!answers.mini_hmi) return "mini_hmi";
        if (answers.mini_hmi === "unknown" && !answers.year) return "year";
      } else if (answers.brand !== "mini" && isEvoSignal(answers)) {
        if (!answers.home) return "home";
        if (answers.home === "unknown" && !answers.year) return "year";
      } else if (answers.map === "unknown" && answers.version === "unknown") {
        if (!answers.home) return "home";
        if ((answers.home === "list" || answers.home === "unknown") && !answers.year) return "year";
      }
    }

    var peek = previewResultId(answers);

    if (answers.brand === "mini" && (peek === "id5" || peek === "id6") && !answers.screen) {
      return "screen";
    }
    if (answers.brand !== "mini" && peek === "id5" && !answers.hud) {
      return "hud";
    }
    if (
      !answers.carplay &&
      ((answers.brand === "mini" && (peek === "id5" || peek === "id6")) ||
        (answers.brand !== "mini" && peek === "id5") ||
        (answers.map === "unknown" && answers.version === "unknown"))
    ) {
      return "carplay";
    }

    return null;
  }

  function questionDefs(answers) {
    var groups = chassisGroupsFor(answers.brand);
    var mapHelp =
      "CIC·NBT: 내비게이션 → 옵션(OPTION) → 내비게이션 시스템 버전. NBT Evo: 내비게이션 → 설정 → 위치 및 버전 → 버전 정보. 맨 아래 코드 줄까지 스크롤해 보세요. 설정 → 소프트웨어 업데이트(MN/TN) 화면은 세대 확인용이 아닙니다. 한국 출고 차는 ‘Road Map KOREA Next 20xx’, ‘KOREA EVO’처럼 앞에 KOREA가 붙어요. F30이 2013년 중반 이전이면 CIC일 수 있어요(지도명 PREMIUM/MOTION/MOVE). 1시리즈(F20/F21)처럼 내비 없는 차는 보통 EntryNav로 지도명 ROUTE가 보입니다. 지도 이름은 업데이트·레트로핏으로 바뀔 수 있어요.";

    return {
      brand: {
        id: "brand",
        title: "브랜드가 무엇인가요?",
        help: "MINI도 지도 코드·버전 줄 기준으로 세대를 가립니다.",
        choices: [
          { value: "bmw", label: "BMW" },
          { value: "mini", label: "MINI" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      chassis: {
        id: "chassis",
        title: "차대(섀시) 코드는 무엇에 가깝나요?",
        help: "차종·연식만으로는 단정할 수 없습니다. F30·F10을 위에 두고 시리즈별로 묶었습니다.",
        groups: groups,
        choices: flattenGroups(groups),
      },
      map: {
        id: "map",
        title: "내비게이션 버전 화면의 지도 이름에 어떤 단어가 보이나요?",
        help: mapHelp,
        choices: [
          { value: "premium_motion_move", label: "PREMIUM · MOTION · MOVE" },
          { value: "next", label: "NEXT (KOREA Next 포함)" },
          { value: "evo", label: "EVO (KOREA EVO 포함)" },
          { value: "route", label: "ROUTE" },
          { value: "way", label: "WAY" },
          { value: "live", label: "LIVE" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      version: {
        id: "version",
        title: "버전 화면 맨 아래 줄은 무엇으로 시작하나요?",
        help: "가장 확실한 단서입니다. 화면을 아래로 스크롤해야 보일 수 있어요. NBT와 NBT Evo ID4는 둘 다 리스트형 홈이라, 이 줄 없이는 구분할 수 없습니다.",
        choices: [
          { value: "nbt", label: "NBT_ …" },
          { value: "nbtevo", label: "NBTEvo_ … (NBTevo_)" },
          { value: "entry", label: "EntryNav / WAY_ …" },
          { value: "other", label: "다른 형식" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      home: {
        id: "home",
        title: "홈(메인) 메뉴 화면은 어떤 모습인가요?",
        help: "NBT Evo 안에서 ID4·ID5·ID6를 가르는 보조 단서입니다. NBT(NBT_)와 Evo ID4는 둘 다 리스트형일 수 있어요.",
        choices: [
          { value: "list", label: "세로 리스트형" },
          { value: "static_tiles", label: "정적 타일 (고정 이미지 타일)" },
          { value: "live_tiles", label: "라이브 타일 (지도·미디어가 실시간)" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      mini_hmi: {
        id: "mini_hmi",
        title: "소프트웨어/HMI 표시에 ID5_ 또는 ID6_가 보이나요?",
        help: "MINI는 홈 타일만으로 ID5/ID6를 나누지 않습니다. 버전·소프트웨어 정보의 HMI 표기(예: ID5_1703… / ID6_…)를 확인하세요.",
        choices: [
          { value: "id5", label: "ID5_ … (예: ID5_1703…)" },
          { value: "id6", label: "ID6_ …" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      year: {
        id: "year",
        title: "대략 출고·생산 시기는 언제인가요?",
        help: "보조 단서입니다. 레트로핏·소프트웨어 업데이트로 화면이 달라질 수 있습니다.",
        choices: [
          { value: "pre_2016_07", label: "2016년 6월 이전" },
          { value: "2016_07_2017_06", label: "2016년 7월 ~ 2017년 상반기" },
          { value: "from_2017_07", label: "2017년 하반기 이후" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      screen: {
        id: "screen",
        title: "MINI 화면 크기는 어느 쪽에 가깝나요?",
        help: "이벤트 칸 B는 8.8인치 순정 내비만 대상입니다. 6.5인치·내비 없는 기본형은 제외입니다.",
        choices: [
          { value: "8_8", label: "8.8인치 순정 내비" },
          { value: "6_5", label: "6.5인치 · 내비 없음" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      hud: {
        id: "hud",
        title: "순정 헤드업 디스플레이(HUD)가 있나요?",
        help: "이벤트 칸 C는 순정 HUD가 필요합니다.",
        choices: [
          { value: "yes", label: "있음" },
          { value: "no", label: "없음" },
          { value: "unknown", label: "모르겠어요" },
        ],
      },
      carplay: {
        id: "carplay",
        title: "순정 Apple CarPlay가 이미 활성화되어 있나요?",
        help: "ID5/ID6 가이드와 이벤트 칸 B·C는 순정 Apple CarPlay 활성화가 필요합니다.",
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
    var brand = answers.brand;
    var result;
    var confirm = "posts/bmw-mini-idrive-version-check.html#nav-code";
    var confirmUi = "posts/bmw-mini-idrive-version-check.html#ui";

    if (answers.version === "entry" || answers.map === "route" || answers.map === "way") {
      result = makeResult(
        "uncertain",
        "참고",
        "EntryNav 계열이라 현재 가이드 대상 아님 (버전이 WAY_로 시작하면 EntryNav2). 지도명 ROUTE/WAY 또는 EntryNav/WAY_ 줄을 확인하세요.",
        confirm,
        brand
      );
      result.title = "확정 불가 (EntryNav 계열)";
    } else if (answers.version === "nbt") {
      result = makeResult(
        "nbt",
        "높음",
        "버전 마지막 줄 NBT_ → 순정 NBT iDrive 4. 지도명도 NEXT인지 함께 보세요.",
        confirm,
        brand
      );
    } else if (answers.map === "premium_motion_move" && answers.version !== "nbt" && answers.version !== "nbtevo") {
      result = makeResult(
        "cic",
        "추정",
        "지도명 PREMIUM/MOTION/MOVE → CIC로 추정. 지도 업데이트·레트로핏 가능성이 있어 버전 마지막 줄로 확인하세요.",
        confirm,
        brand
      );
    } else if (answers.map === "live" && answers.version !== "nbt" && answers.version !== "nbtevo") {
      result = makeResult(
        "id7",
        "보통",
        "지도명 LIVE → ID7+로 추정. 카플레이·HUD는 소프트웨어 버전에 따라 다릅니다. 버전 화면으로 확인하세요.",
        confirm,
        brand
      );
    } else if (answers.version === "nbtevo" || answers.map === "evo") {
      if (brand === "mini") {
        if (answers.mini_hmi === "id5") {
          result = makeResult(
            "id5",
            answers.version === "nbtevo" ? "높음" : "보통",
            "MINI · HMI ID5_ … 표기" + (answers.version === "nbtevo" ? " + NBTEvo_" : " (지도 EVO 추정)") +
              ". 순정 Apple CarPlay 활성화가 필요합니다.",
            confirmUi,
            brand
          );
        } else if (answers.mini_hmi === "id6") {
          result = makeResult(
            "id6",
            answers.version === "nbtevo" ? "높음" : "보통",
            "MINI · HMI ID6_ … 표기" + (answers.version === "nbtevo" ? " + NBTEvo_" : " (지도 EVO 추정)") +
              ". 순정 Apple CarPlay 활성화가 필요합니다.",
            confirmUi,
            brand
          );
        } else if (answers.year === "2016_07_2017_06") {
          result = makeResult(
            "id5",
            "보통",
            "MINI NBT Evo로 보이며 시기상 ID5 쪽 추정. HMI의 ID5_/ID6_ 표기와 순정 CarPlay를 확인하세요.",
            confirmUi,
            brand
          );
        } else if (answers.year === "from_2017_07") {
          result = makeResult(
            "id6",
            "보통",
            "MINI NBT Evo로 보이며 시기상 ID6 쪽 추정. HMI의 ID5_/ID6_ 표기와 순정 CarPlay를 확인하세요.",
            confirmUi,
            brand
          );
        } else {
          result = makeResult(
            "uncertain",
            "낮음",
            "MINI NBT Evo로 보이지만 ID5/ID6는 HMI 표기(ID5_… / ID6_…)로 가려야 합니다.",
            confirmUi,
            brand
          );
        }
      } else if (answers.home === "list") {
        result = makeResult(
          "evo_id4",
          answers.version === "nbtevo" ? "높음" : "보통",
          "NBT Evo + 홈 리스트 → NBT Evo ID4. (NBT_ 리스트와 헷갈리지 않도록 버전 줄을 확인하세요.)",
          confirmUi,
          brand
        );
      } else if (answers.home === "static_tiles") {
        result = makeResult(
          "id5",
          answers.version === "nbtevo" ? "높음" : "보통",
          "NBT Evo + 정적 타일 → ID5. 순정 Apple CarPlay 활성화가 필요합니다.",
          confirmUi,
          brand
        );
      } else if (answers.home === "live_tiles") {
        result = makeResult(
          "id6",
          answers.version === "nbtevo" ? "높음" : "보통",
          "NBT Evo + 라이브 타일 → ID6. 순정 Apple CarPlay 활성화가 필요합니다.",
          confirmUi,
          brand
        );
      } else if (answers.year === "2016_07_2017_06") {
        result = makeResult(
          "id5",
          "보통",
          "NBT Evo로 보이며 시기상 ID5 쪽 추정. 홈 화면·버전 줄·순정 CarPlay로 확인하세요.",
          confirmUi,
          brand
        );
      } else if (answers.year === "from_2017_07") {
        result = makeResult(
          "id6",
          "보통",
          "NBT Evo로 보이며 시기상 ID6 쪽 추정. 홈 화면·버전 줄·순정 CarPlay로 확인하세요.",
          confirmUi,
          brand
        );
      } else if (answers.year === "pre_2016_07") {
        result = makeResult(
          "evo_id4",
          "보통",
          "NBT Evo로 보이며 시기상 ID4(리스트) 쪽 추정. 홈 화면·버전 줄로 확인하세요.",
          confirmUi,
          brand
        );
      } else {
        result = makeResult(
          "uncertain",
          "낮음",
          "NBT Evo 신호는 있으나 ID4/ID5/ID6를 가르는 홈·HMI 정보가 부족합니다.",
          confirmUi,
          brand
        );
      }
    } else if (answers.map === "next" && answers.version !== "nbtevo") {
      result = makeResult(
        "nbt",
        "보통",
        "지도명 NEXT만으로는 단정하지 않습니다(업데이트·레트로핏 가능). 버전 마지막 줄이 NBT_인지 확인하세요.",
        confirm,
        brand
      );
    } else if (answers.home === "list" && !isNbtSignal(answers) && !isEvoSignal(answers)) {
      result = makeResult(
        "uncertain",
        "낮음",
        "리스트형 홈만으로는 NBT와 NBT Evo ID4를 구분할 수 없습니다. 버전 마지막 줄(NBT_ / NBTEvo_)과 지도명을 확인하세요.",
        confirm,
        brand
      );
    } else if (answers.home === "live_tiles") {
      result = makeResult(
        "id6",
        "낮음",
        "라이브 타일만으로는 부족합니다. 지도 EVO·버전 NBTEvo_·순정 CarPlay를 확인하세요.",
        confirmUi,
        brand
      );
    } else if (answers.home === "static_tiles") {
      result = makeResult(
        "id5",
        "낮음",
        "정적 타일만으로는 부족합니다. 지도 EVO·버전 NBTEvo_·순정 CarPlay를 확인하세요.",
        confirmUi,
        brand
      );
    } else {
      result = makeResult(
        "uncertain",
        "낮음",
        "차종·연식·홈 모양만으로는 단정할 수 없습니다. 버전 화면의 지도 이름과 마지막 줄 코드로 확인하세요.",
        confirm,
        brand
      );
    }

    if (eventStillOpen() && result.id !== "uncertain") {
      result.event = eventNote(answers, result.id);
    } else {
      result.event = null;
    }

    if (result.id === "cic" || result.id === "id7") {
      result.outOfScope =
        "현재 블로그의 NBT·NBT Evo 헤드유닛 소프트웨어 수정 가이드 범위 밖입니다.";
    }

    return result;
  }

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
    var done = !getQuestion(answers);
    return { answers: answers, asked: asked, done: done, result: done ? resolve(answers) : null };
  }

  var api = {
    RESULTS: RESULTS,
    SHARE_URL: SHARE_URL,
    getQuestion: getQuestion,
    nextQuestionId: nextQuestionId,
    resolve: resolve,
    runPath: runPath,
    eventStillOpen: eventStillOpen,
    eventNote: eventNote,
    questionDefs: questionDefs,
    chassisGroupsFor: chassisGroupsFor,
    previewResultId: previewResultId,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.IDriveFinder = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
