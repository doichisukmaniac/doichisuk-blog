/**
 * iDrive version finder — shared logic for KO/EN.
 * Criteria from bmw-mini-idrive-version-check.html. No personal tracking.
 */
(function (root) {
  "use strict";

  var SHARE_URLS = {
    ko: "https://doichisukmaniac.com/tools/idrive-finder.html",
    en: "https://doichisukmaniac.com/tools/idrive-finder-en.html",
  };

  var CONF = {
    high: { ko: "높음", en: "High" },
    medium: { ko: "보통", en: "Medium" },
    low: { ko: "낮음", en: "Low" },
    estimate: { ko: "추정", en: "Estimate" },
    info: { ko: "참고", en: "Info" },
  };

  var I18N = {
    ko: {
      unknown: "모르겠어요",
      otherFormat: "다른 형식",
      confirmLabel: "버전 화면의 지도 이름·마지막 줄 보기",
      outOfScope: "현재 블로그의 NBT·NBT Evo 헤드유닛 소프트웨어 수정 가이드 범위 밖이에요.",
      results: {
        cic: {
          title: "CIC · iDrive 3 (ID3) (추정)",
          summary: "지도 이름에 PREMIUM / MOTION / MOVE가 있으면 CIC · iDrive 3로 추정해요.",
        },
        nbt: {
          title: "NBT · iDrive 4 (ID4)",
          summary: "버전 화면 마지막 줄이 NBT_이고 지도 이름이 NEXT면 순정 NBT iDrive 4예요.",
        },
        evo_id4: {
          title: "NBT Evo ID4",
          summary: "NBT Evo이고 홈이 세로 리스트형이에요. 일반 NBT(NEXT)·ID5/ID6 가이드 대상이 아니에요.",
        },
        id5: {
          title: "NBT Evo ID5",
          summary: "NBT Evo ID5로 추정해요. 가이드를 쓰려면 순정 Apple CarPlay가 이미 활성화되어 있어야 해요.",
        },
        id6: {
          title: "NBT Evo ID6",
          summary:
            "NBT Evo ID6로 추정해요. 터치 화면도 ID6일 수 있어요. 가이드를 쓰려면 순정 Apple CarPlay가 이미 활성화되어 있어야 해요.",
        },
        id7: {
          title: "iDrive 7 이상 (ID7+ · MGU 등)",
          summary: "지도 이름에 LIVE가 있으면 ID7+로 추정해요. 카플레이·HUD는 소프트웨어 버전에 따라 달라요.",
        },
        uncertain: {
          title: "확정 불가",
          summary: "지금 답만으로는 단정할 수 없어요. 버전 화면의 지도 이름과 마지막 줄을 확인해 주세요.",
        },
        entry: {
          title: "확정 불가 (EntryNav 계열)",
          summary:
            "EntryNav 계열(지도 이름 ROUTE/WAY, 또는 버전 화면 마지막 줄 EntryNav/WAY_). 현재 NBT·NBT Evo 가이드 대상이 아니에요.",
        },
      },
      why: {
        entry: "버전 화면 마지막 줄이 WAY_로 시작하면 EntryNav2예요.",
        nbt_line: "버전 화면 마지막 줄 NBT_ → 순정 NBT iDrive 4예요.",
        cic_map: "지도 이름 PREMIUM/MOTION/MOVE → CIC로 추정해요.",
        id7_map: "지도 이름 LIVE → ID7+. 카플레이·HUD는 소프트웨어 버전에 따라 달라요.",
        mini_id5_hmi_nbt: "MINI · HMI ID5_ … + NBTEvo_. 순정 Apple CarPlay 활성화가 필요해요.",
        mini_id5_hmi_map: "MINI · HMI ID5_ … (지도 EVO 추정). 순정 Apple CarPlay 활성화가 필요해요.",
        mini_id6_hmi_nbt: "MINI · HMI ID6_ … + NBTEvo_. 순정 Apple CarPlay 활성화가 필요해요.",
        mini_id6_hmi_map: "MINI · HMI ID6_ … (지도 EVO 추정). 순정 Apple CarPlay 활성화가 필요해요.",
        mini_id5_year: "MINI NBT Evo로 보이며 시기상 ID5에 가까워요. HMI ID5_/ID6_와 순정 CarPlay를 확인하세요.",
        mini_id6_year: "MINI NBT Evo로 보이며 시기상 ID6에 가까워요. HMI ID5_/ID6_와 순정 CarPlay를 확인하세요.",
        mini_uncertain: "MINI NBT Evo로 보이지만 ID5/ID6는 HMI 표기(ID5_… / ID6_…)로 가려야 해요.",
        evo_list: "NBT Evo + 홈 리스트 → NBT Evo ID4. NBT_ 리스트와 구분하려면 버전 화면 마지막 줄을 확인하세요.",
        evo_static: "NBT Evo + 정적 타일 → ID5예요.",
        evo_live: "NBT Evo + 라이브 타일 → ID6예요.",
        evo_id5_year: "NBT Evo로 보이며 시기상 ID5로 추정해요.",
        evo_id6_year: "NBT Evo로 보이며 시기상 ID6로 추정해요.",
        evo_id4_year: "NBT Evo로 보이며 시기상 ID4(리스트)로 추정해요.",
        evo_uncertain: "NBT Evo로 보이지만 ID4/ID5/ID6를 가르는 홈·HMI 정보가 부족해요.",
        next_only: "지도 이름 NEXT만으로는 단정하지 않아요. 버전 화면 마지막 줄이 NBT_인지 확인하세요.",
        list_ambiguous:
          "리스트형 홈만으로는 NBT와 NBT Evo ID4를 구분할 수 없어요. 버전 화면 마지막 줄(NBT_ / NBTEvo_)과 지도 이름을 확인하세요.",
        live_only: "라이브 타일만으로는 부족해요. 지도 EVO·버전 화면의 NBTEvo_·순정 CarPlay를 확인하세요.",
        static_only: "정적 타일만으로는 부족해요. 지도 EVO·버전 화면의 NBTEvo_·순정 CarPlay를 확인하세요.",
        fallback: "차종·연식·홈만으로는 단정할 수 없어요. 지도 이름과 버전 화면 마지막 줄을 확인하세요.",
      },
      guides: {
        nbt_aacp: "NBT iDrive 4 카플레이·안드로이드 오토 설치 (nbt-aacp)",
        version_check: "iDrive 버전 확인 가이드",
        hud_faq: "카플레이 HUD 연동 FAQ (내 차도 되나요?)",
        hud_win: "윈도우 노트북 HUD 설치 (v2.0.0-rc.1 · F30 기준 가이드)",
        hud_mac: "카플레이 길안내를 순정 HUD에 띄우기 (맥·구버전)",
        voice: "카플레이 단속카메라 안내음 패치",
        mini_hud_caution: "주의: MINI는 HUD 종류가 달라 실차 HUD 검증 사례가 없어요",
        evo_id4: "NBT Evo ID4 안내 (일반 NBT·ID5/ID6 가이드 대상 아님)",
        out_of_scope: "현재 블로그 가이드는 없어요",
        nav_code: "내비게이션 지도 버전 코드로 확인하기",
      },
      event: {
        a:
          "조건: 순정 BMW NBT(iDrive 4)·지도 이름 NEXT·USB 설치(실험적 SRM).{f10} 공지에서 연식·사진을 확인하세요.",
        a_f10: " F10·F11·F07 우선.",
        b: "조건: MINI ID5/ID6·8.8인치 순정 내비·순정 Apple CarPlay 활성화. F57·F60·6.5인치·내비 없는 기본형은 제외예요.",
        c: "ID5만으로 대상이 확정되지 않아요. 필수: 순정(반화면) Apple CarPlay 활성화 · 순정 HUD. 차대 F30·F31·F34 우선, F32·F33·F36, 생산 2016.07~2017 중심. 한국 순정 F10 ID5 제외.",
      },
      chassisGroups: {
        bmw: [
          { name: "자주 고르는 차", options: [["f30", "3시리즈 F30"], ["f10", "5시리즈 F10"]] },
          {
            name: "1·2시리즈",
            options: [
              ["f20", "1시리즈 F20"],
              ["f21", "1시리즈 3도어 F21"],
              ["f22", "2시리즈 쿠페 F22"],
              ["f23", "2시리즈 컨버터블 F23"],
            ],
          },
          {
            name: "3·4시리즈",
            options: [
              ["f31", "3시리즈 투어링 F31"],
              ["f34", "3GT F34"],
              ["f32", "4시리즈 쿠페 F32"],
              ["f33", "4시리즈 컨버터블 F33"],
              ["f36", "4시리즈 그란쿠페 F36"],
            ],
          },
          {
            name: "5·6·7시리즈",
            options: [
              ["f11", "5시리즈 투어링 F11"],
              ["f07", "5GT F07"],
              ["f06", "6시리즈 그란쿠페 F06"],
              ["f12", "6시리즈 컨버터블 F12"],
              ["f13", "6시리즈 쿠페 F13"],
              ["f01", "7시리즈 F01"],
              ["f02", "7시리즈 LWB F02"],
            ],
          },
          {
            name: "X",
            options: [
              ["f48", "X1 F48"],
              ["f25", "X3 F25"],
              ["f26", "X4 F26"],
              ["f15", "X5 F15"],
              ["f16", "X6 F16"],
            ],
          },
          { name: "기타", options: [["other", "기타 BMW"], ["unknown", "모르겠어요"]] },
        ],
        mini: [
          { name: "자주 고르는 차", options: [["f54", "클럽맨 F54"], ["f56", "3도어 F56"]] },
          {
            name: "MINI",
            options: [
              ["f55", "5도어 F55"],
              ["f57", "컨버터블 F57"],
              ["f60", "Countryman F60"],
              ["other", "기타 MINI"],
              ["unknown", "모르겠어요"],
            ],
          },
        ],
        miniExtra: [
          ["f54", "클럽맨 F54"],
          ["f55", "5도어 F55"],
          ["f56", "3도어 F56"],
          ["f57", "컨버터블 F57"],
          ["f60", "Countryman F60"],
        ],
      },
      questions: {
        brand: {
          title: "브랜드가 무엇인가요?",
          help: "",
        },
        chassis: {
          title: "차대(섀시) 코드는 무엇에 가깝나요?",
          help: "",
        },
        map: {
          title: "내비게이션 버전 화면의 지도 이름에 어떤 단어가 보이나요?",
          help:
            "CIC·NBT: 내비게이션 → 옵션(OPTION) → 내비게이션 시스템 버전. NBT Evo: 내비게이션 → 설정 → 위치 및 버전 → 버전 정보. 맨 아래 줄까지 스크롤하세요.<br>설정 → 소프트웨어 업데이트(MN/TN)는 세대 확인용이 아니에요.<br>지도 이름에 지역 접두가 붙을 수 있어요(예: ‘Road Map EUROPE Next’, ‘Road Map KOREA Next 20xx’, ‘KOREA EVO’).",
          next: "NEXT (지역 Next 포함)",
          evo: "EVO (지역 EVO 포함)",
        },
        version: {
          title: "버전 화면 맨 아래 줄은 무엇으로 시작하나요?",
          help: "NBT와 NBT Evo ID4는 둘 다 리스트형 홈이라, 이 줄 없이는 구분할 수 없어요.",
        },
        home: {
          title: "홈(메인) 메뉴 화면은 어떤 모습인가요?",
          help: "",
          list: "세로 리스트형",
          static_tiles: "정적 타일 (고정 이미지 타일)",
          live_tiles: "라이브 타일 (지도·미디어가 실시간)",
        },
        mini_hmi: {
          title: "소프트웨어/HMI 표시에 ID5_ 또는 ID6_가 보이나요?",
          help: "MINI는 홈 타일만으로 ID5/ID6를 나누지 않아요. 버전·소프트웨어 정보의 HMI 표기(예: ID5_1703… / ID6_…)를 확인하세요.",
        },
        year: {
          title: "대략 출고·생산 시기는 언제인가요?",
          help: "",
          pre_2016_07: "2016년 6월 이전",
          "2016_07_2017_06": "2016년 7월 ~ 2017년 상반기",
          from_2017_07: "2017년 하반기 이후",
        },
        screen: {
          title: "MINI 화면 크기는 어느 쪽에 가깝나요?",
          help: "이벤트 칸 B는 8.8인치 순정 내비만 대상이에요. 6.5인치·내비 없는 기본형은 제외예요.",
          "8_8": "8.8인치 순정 내비",
          "6_5": "6.5인치 · 내비 없음",
        },
        hud: {
          title: "순정 헤드업 디스플레이(HUD)가 있나요?",
          help: "이벤트 칸 C는 순정 HUD가 필요해요.",
          yes: "있음",
          no: "없음",
        },
        carplay: {
          title: "순정 Apple CarPlay가 이미 활성화되어 있나요?",
          help: "ID5/ID6 가이드와 이벤트 칸 B·C는 순정 Apple CarPlay 활성화가 필요해요.",
          half: "있음 · 반화면(사이드 패널)",
          full_or_yes: "있음 (화면 크기는 잘 모름)",
          no: "없음",
        },
      },
    },
    en: {
      unknown: "Not sure",
      otherFormat: "Something else",
      confirmLabel: "check the map name and last line on the version screen",
      outOfScope:
        "Outside this blog’s published NBT / NBT Evo head-unit software guides (Korean posts).",
      results: {
        cic: {
          title: "CIC · iDrive 3 (ID3) (estimate)",
          summary: "Map name PREMIUM / MOTION / MOVE → estimate CIC · iDrive 3. Outside this blog’s CarPlay/HUD guides.",
        },
        nbt: {
          title: "NBT · iDrive 4 (ID4)",
          summary:
            "Last line NBT_ (often with NEXT map) → stock NBT iDrive 4. The Korean nbt-aacp guide targets stock NBT, not NBT Evo.",
        },
        evo_id4: {
          title: "NBT Evo ID4",
          summary:
            "NBT Evo with a vertical list-style home. Stock-NBT (NEXT) and ID5/ID6 CarPlay HUD guides do not apply as-is.",
        },
        id5: {
          title: "NBT Evo ID5",
          summary:
            "Likely NBT Evo ID5. This blog’s CarPlay HUD guides (Korean) require factory Apple CarPlay already activated.",
        },
        id6: {
          title: "NBT Evo ID6",
          summary:
            "Likely NBT Evo ID6. Touch-capable screens can still be ID6. Guides require factory Apple CarPlay already activated.",
        },
        id7: {
          title: "iDrive 7 or newer (ID7+ · MGU, etc.)",
          summary:
            "Map name LIVE → estimate ID7+. CarPlay/HUD depend on the software version. Outside NBT / NBT Evo guides.",
        },
        uncertain: {
          title: "Cannot confirm",
          summary:
            "Not enough to pin the generation. Check the in-car version screen: map name + last code line.",
        },
        entry: {
          title: "Cannot confirm (EntryNav family)",
          summary:
            "EntryNav-class units (ROUTE / WAY map names, or last line EntryNav / WAY_). Outside this blog’s NBT / NBT Evo CarPlay guides. WAY_ is typically EntryNav2.",
        },
      },
      why: {
        entry: "If the version line starts with WAY_, that is EntryNav2.",
        nbt_line: "Last line NBT_ → stock NBT iDrive 4.",
        cic_map: "Map name PREMIUM/MOTION/MOVE → estimate CIC.",
        id7_map: "Map name LIVE → estimate ID7+. CarPlay/HUD depend on software version.",
        mini_id5_hmi_nbt: "MINI · HMI ID5_ … plus NBTEvo_. Factory Apple CarPlay must already be active for the blog guides.",
        mini_id5_hmi_map: "MINI · HMI ID5_ … (EVO map estimate). Factory Apple CarPlay must already be active for the blog guides.",
        mini_id6_hmi_nbt: "MINI · HMI ID6_ … plus NBTEvo_. Factory Apple CarPlay must already be active for the blog guides.",
        mini_id6_hmi_map: "MINI · HMI ID6_ … (EVO map estimate). Factory Apple CarPlay must already be active for the blog guides.",
        mini_id5_year: "Looks like MINI NBT Evo; timing points to ID5. Confirm HMI ID5_/ID6_ and factory CarPlay.",
        mini_id6_year: "Looks like MINI NBT Evo; timing points to ID6. Confirm HMI ID5_/ID6_ and factory CarPlay.",
        mini_uncertain: "Looks like MINI NBT Evo, but ID5 vs ID6 needs the HMI label (ID5_… / ID6_…).",
        evo_list: "NBT Evo + list home → NBT Evo ID4. Confirm the version line so you don’t confuse it with NBT_.",
        evo_static: "NBT Evo + static tiles → ID5.",
        evo_live: "NBT Evo + live tiles → ID6.",
        evo_id5_year: "Looks like NBT Evo; timing points to ID5.",
        evo_id6_year: "Looks like NBT Evo; timing points to ID6.",
        evo_id4_year: "Looks like NBT Evo; timing points to ID4 (list).",
        evo_uncertain: "NBT Evo signals present, but home/HMI detail is missing to split ID4/ID5/ID6.",
        next_only: "NEXT alone is not definitive. Confirm the last line is NBT_.",
        list_ambiguous:
          "A list-style home alone cannot separate NBT from NBT Evo ID4. Check the last line (NBT_ / NBTEvo_) and map name.",
        live_only: "Live tiles alone are weak. Confirm map EVO, NBTEvo_ line, and factory CarPlay.",
        static_only: "Static tiles alone are weak. Confirm map EVO, NBTEvo_ line, and factory CarPlay.",
        fallback: "Chassis/year/home alone are not enough. Check the map name and last code line.",
      },
      guides: {
        nbt_aacp: "NBT iDrive 4 CarPlay / Android Auto install (nbt-aacp) (Korean guide)",
        version_check: "How to check iDrive version (Korean guide)",
        hud_faq: "CarPlay HUD FAQ (Korean guide)",
        hud_win: "Windows laptop HUD install (v2.0.0-rc.1 · F30-based) (Korean guide)",
        hud_mac: "CarPlay turn-by-turn on factory HUD (Mac / older) (Korean guide)",
        voice: "CarPlay speed-camera voice patch (Korean guide)",
        mini_hud_caution:
          "Caution: MINI HUD hardware differs — no real-car HUD verification case on this blog (Korean guide)",
        evo_id4: "NBT Evo ID4 notes — not covered by stock NBT or ID5/ID6 guides (Korean guide)",
        out_of_scope: "No matching blog guide yet (Korean guide)",
        nav_code: "Confirm with navigation map version codes (Korean guide)",
      },
      event: {
        a:
          "Conditions: stock BMW NBT (iDrive 4), NEXT map name, USB install (experimental SRM).{f10} Check model year and photos in the notice.",
        a_f10: " F10 / F11 / F07 preferred.",
        b: "Conditions: MINI ID5/ID6, 8.8-inch factory nav, factory Apple CarPlay activated. F57 / F60 / 6.5-inch / base units without nav are excluded.",
        c: "ID5 alone does not confirm eligibility. Required: factory (half-screen) Apple CarPlay activated · factory HUD. Chassis F30 / F31 / F34 preferred, also F32 / F33 / F36, mainly built 2016.07–2017. Korea stock F10 ID5 excluded.",
      },
      chassisGroups: {
        bmw: [
          { name: "Common picks", options: [["f30", "3 Series F30"], ["f10", "5 Series F10"]] },
          {
            name: "1 / 2 Series",
            options: [
              ["f20", "1 Series F20"],
              ["f21", "1 Series 3-door F21"],
              ["f22", "2 Series Coupé F22"],
              ["f23", "2 Series Convertible F23"],
            ],
          },
          {
            name: "3 / 4 Series",
            options: [
              ["f31", "3 Series Touring F31"],
              ["f34", "3 Series GT F34"],
              ["f32", "4 Series Coupé F32"],
              ["f33", "4 Series Convertible F33"],
              ["f36", "4 Series Gran Coupé F36"],
            ],
          },
          {
            name: "5 / 6 / 7 Series",
            options: [
              ["f11", "5 Series Touring F11"],
              ["f07", "5 Series GT F07"],
              ["f06", "6 Series Gran Coupé F06"],
              ["f12", "6 Series Convertible F12"],
              ["f13", "6 Series Coupé F13"],
              ["f01", "7 Series F01"],
              ["f02", "7 Series LWB F02"],
            ],
          },
          {
            name: "X",
            options: [
              ["f48", "X1 F48"],
              ["f25", "X3 F25"],
              ["f26", "X4 F26"],
              ["f15", "X5 F15"],
              ["f16", "X6 F16"],
            ],
          },
          { name: "Other", options: [["other", "Other BMW"], ["unknown", "Not sure"]] },
        ],
        mini: [
          { name: "Common picks", options: [["f54", "Clubman F54"], ["f56", "3-door F56"]] },
          {
            name: "MINI",
            options: [
              ["f55", "5-door F55"],
              ["f57", "Convertible F57"],
              ["f60", "Countryman F60"],
              ["other", "Other MINI"],
              ["unknown", "Not sure"],
            ],
          },
        ],
        miniExtra: [
          ["f54", "Clubman F54"],
          ["f55", "5-door F55"],
          ["f56", "3-door F56"],
          ["f57", "Convertible F57"],
          ["f60", "Countryman F60"],
        ],
      },
      questions: {
        brand: {
          title: "Which brand is the car?",
          help: "",
        },
        chassis: {
          title: "Which chassis code is closest?",
          help: "",
        },
        map: {
          title: "Which word appears in the map name on the navigation version screen?",
          help:
            "CIC / NBT: Navigation → Options (OPTION) → Navigation system version. NBT Evo: Navigation → Settings → Position and version → Version information. Scroll to the last line.<br>Settings → Software update (MN/TN) is not for identifying the generation.<br>Map names may have a region prefix such as “Road Map EUROPE Next” or “KOREA Next”.",
          next: "NEXT (incl. regional Next names)",
          evo: "EVO (incl. regional EVO names)",
        },
        version: {
          title: "What does the last line on the version screen start with?",
          help: "NBT and NBT Evo ID4 can both use a list-style home — without this line you cannot tell them apart.",
        },
        home: {
          title: "What does the home (main) menu look like?",
          help: "",
          list: "Vertical list",
          static_tiles: "Static tiles (fixed image tiles)",
          live_tiles: "Live tiles (map / media update live)",
        },
        mini_hmi: {
          title: "Does the software / HMI label show ID5_ or ID6_?",
          help: "On MINI, do not split ID5 vs ID6 by home tiles. Check the HMI string in software/version info (e.g. ID5_1703… / ID6_…).",
        },
        year: {
          title: "Roughly when was the car built / first registered?",
          help: "",
          pre_2016_07: "Before July 2016",
          "2016_07_2017_06": "July 2016 – first half of 2017",
          from_2017_07: "From second half of 2017",
        },
        screen: {
          title: "Which MINI screen size is closer?",
          help: "",
          "8_8": "8.8-inch factory navigation",
          "6_5": "6.5-inch · no navigation",
        },
        hud: {
          title: "Does the car have a factory head-up display (HUD)?",
          help: "",
          yes: "Yes",
          no: "No",
        },
        carplay: {
          title: "Is factory Apple CarPlay already activated?",
          help: "This blog’s ID5/ID6 CarPlay / HUD guides require factory Apple CarPlay already enabled.",
          half: "Yes · half-screen (side panel)",
          full_or_yes: "Yes (not sure about the screen layout)",
          no: "No",
        },
      },
    },
  };

  function O(value, label) {
    return { value: value, label: label };
  }

  function buildGroups(raw) {
    return raw.map(function (g) {
      return {
        name: g.name,
        options: g.options.map(function (pair) {
          return O(pair[0], pair[1]);
        }),
      };
    });
  }

  function flattenGroups(groups) {
    var out = [];
    groups.forEach(function (g) {
      g.options.forEach(function (o) {
        out.push(o);
      });
    });
    return out;
  }

  function lacksFactoryCarPlay(answers) {
    return answers.carplay === "no";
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

  /** Language-independent decision outcome. */
  function resolveCore(answers) {
    answers = answers || {};
    var brand = answers.brand;
    var confirm = "posts/bmw-mini-idrive-version-check.html#nav-code";
    var confirmUi = "posts/bmw-mini-idrive-version-check.html#ui";
    var out = {
      id: "uncertain",
      resultKey: "uncertain",
      confidence: "low",
      whyKey: "fallback",
      confirmHref: confirm,
      guideSet: "nav_code",
      eventBox: null,
      eventF10: false,
      outOfScope: false,
    };

    if (answers.version === "entry" || answers.map === "route" || answers.map === "way") {
      out.id = "uncertain";
      out.resultKey = "entry";
      out.confidence = "info";
      out.whyKey = "entry";
      out.guideSet = "nav_code";
    } else if (answers.version === "nbt") {
      out.id = "nbt";
      out.resultKey = "nbt";
      out.confidence = "high";
      out.whyKey = "nbt_line";
      out.guideSet = "nbt";
    } else if (answers.map === "premium_motion_move" && answers.version !== "nbt" && answers.version !== "nbtevo") {
      out.id = "cic";
      out.resultKey = "cic";
      out.confidence = "estimate";
      out.whyKey = "cic_map";
      out.guideSet = "cic_id7";
      out.outOfScope = true;
    } else if (answers.map === "live" && answers.version !== "nbt" && answers.version !== "nbtevo") {
      out.id = "id7";
      out.resultKey = "id7";
      out.confidence = "medium";
      out.whyKey = "id7_map";
      out.guideSet = "cic_id7";
      out.outOfScope = true;
    } else if (answers.version === "nbtevo" || answers.map === "evo") {
      out.confirmHref = confirmUi;
      if (brand === "mini") {
        if (answers.mini_hmi === "id5") {
          out.id = "id5";
          out.resultKey = "id5";
          out.confidence = answers.version === "nbtevo" ? "high" : "medium";
          out.whyKey = answers.version === "nbtevo" ? "mini_id5_hmi_nbt" : "mini_id5_hmi_map";
          out.guideSet = "id5_id6";
        } else if (answers.mini_hmi === "id6") {
          out.id = "id6";
          out.resultKey = "id6";
          out.confidence = answers.version === "nbtevo" ? "high" : "medium";
          out.whyKey = answers.version === "nbtevo" ? "mini_id6_hmi_nbt" : "mini_id6_hmi_map";
          out.guideSet = "id5_id6";
        } else if (answers.year === "2016_07_2017_06") {
          out.id = "id5";
          out.resultKey = "id5";
          out.confidence = "medium";
          out.whyKey = "mini_id5_year";
          out.guideSet = "id5_id6";
        } else if (answers.year === "from_2017_07") {
          out.id = "id6";
          out.resultKey = "id6";
          out.confidence = "medium";
          out.whyKey = "mini_id6_year";
          out.guideSet = "id5_id6";
        } else {
          out.id = "uncertain";
          out.resultKey = "uncertain";
          out.confidence = "low";
          out.whyKey = "mini_uncertain";
          out.guideSet = "nav_code";
          out.confirmHref = confirmUi;
        }
      } else if (answers.home === "list") {
        out.id = "evo_id4";
        out.resultKey = "evo_id4";
        out.confidence = answers.version === "nbtevo" ? "high" : "medium";
        out.whyKey = "evo_list";
        out.guideSet = "evo_id4";
      } else if (answers.home === "static_tiles") {
        out.id = "id5";
        out.resultKey = "id5";
        out.confidence = answers.version === "nbtevo" ? "high" : "medium";
        out.whyKey = "evo_static";
        out.guideSet = "id5_id6";
      } else if (answers.home === "live_tiles") {
        out.id = "id6";
        out.resultKey = "id6";
        out.confidence = answers.version === "nbtevo" ? "high" : "medium";
        out.whyKey = "evo_live";
        out.guideSet = "id5_id6";
      } else if (answers.year === "2016_07_2017_06") {
        out.id = "id5";
        out.resultKey = "id5";
        out.confidence = "medium";
        out.whyKey = "evo_id5_year";
        out.guideSet = "id5_id6";
      } else if (answers.year === "from_2017_07") {
        out.id = "id6";
        out.resultKey = "id6";
        out.confidence = "medium";
        out.whyKey = "evo_id6_year";
        out.guideSet = "id5_id6";
      } else if (answers.year === "pre_2016_07") {
        out.id = "evo_id4";
        out.resultKey = "evo_id4";
        out.confidence = "medium";
        out.whyKey = "evo_id4_year";
        out.guideSet = "evo_id4";
      } else {
        out.id = "uncertain";
        out.resultKey = "uncertain";
        out.confidence = "low";
        out.whyKey = "evo_uncertain";
        out.guideSet = "nav_code";
        out.confirmHref = confirmUi;
      }
    } else if (answers.map === "next" && answers.version !== "nbtevo") {
      out.id = "nbt";
      out.resultKey = "nbt";
      out.confidence = "medium";
      out.whyKey = "next_only";
      out.guideSet = "nbt";
    } else if (answers.home === "list" && !isNbtSignal(answers) && !isEvoSignal(answers)) {
      out.id = "uncertain";
      out.resultKey = "uncertain";
      out.confidence = "low";
      out.whyKey = "list_ambiguous";
      out.guideSet = "nav_code";
    } else if (answers.home === "live_tiles") {
      out.id = "id6";
      out.resultKey = "id6";
      out.confidence = "low";
      out.whyKey = "live_only";
      out.guideSet = "id5_id6";
      out.confirmHref = confirmUi;
    } else if (answers.home === "static_tiles") {
      out.id = "id5";
      out.resultKey = "id5";
      out.confidence = "low";
      out.whyKey = "static_only";
      out.guideSet = "id5_id6";
      out.confirmHref = confirmUi;
    } else {
      out.id = "uncertain";
      out.resultKey = "uncertain";
      out.confidence = "low";
      out.whyKey = "fallback";
      out.guideSet = "nav_code";
    }

    out.eventBox = eventBoxFor(answers, out.id);
    if (out.eventBox === "A") {
      out.eventF10 = ["f10", "f11", "f07"].indexOf(answers.chassis) >= 0;
    }
    return out;
  }

  function eventBoxFor(answers, resultId) {
    var brand = answers.brand;
    var chassis = answers.chassis;
    var bmwC = ["f30", "f31", "f34", "f32", "f33", "f36"].indexOf(chassis) >= 0;
    var bmwF10family = ["f10", "f11", "f07"].indexOf(chassis) >= 0;
    var miniOk = ["f54", "f55", "f56"].indexOf(chassis) >= 0;
    var miniExcluded = chassis === "f57" || chassis === "f60";

    if (resultId === "nbt" && brand !== "mini") return "A";
    if ((resultId === "id5" || resultId === "id6") && brand === "mini") {
      if (miniExcluded) return null;
      if (answers.screen === "6_5") return null;
      if (lacksFactoryCarPlay(answers)) return null;
      if (!(miniOk || chassis === "unknown" || chassis === "other")) return null;
      return "B";
    }
    if (resultId === "id5" && brand !== "mini") {
      if (bmwF10family) return null;
      if (lacksFactoryCarPlay(answers)) return null;
      if (!(bmwC || chassis === "unknown" || chassis === "other")) return null;
      return "C";
    }
    return null;
  }

  function eventStillOpen(now) {
    var t = now ? new Date(now) : new Date();
    var cutoff = new Date("2027-01-05T23:59:59+09:00");
    return t.getTime() <= cutoff.getTime();
  }

  function guideList(guideSet, brand, t) {
    var g = t.guides;
    if (guideSet === "nbt") {
      return [
        { href: "posts/bmw-nbt-id4-nbt-aacp.html", label: g.nbt_aacp },
        { href: "posts/bmw-mini-idrive-version-check.html", label: g.version_check },
      ];
    }
    if (guideSet === "id5_id6") {
      var list = [
        { href: "posts/carplay-hud-faq.html", label: g.hud_faq },
        { href: "posts/f30-carplay-hud-windows-install.html", label: g.hud_win },
        { href: "posts/carplay-hud-patch.html", label: g.hud_mac },
        { href: "posts/carplay-voice-patch.html", label: g.voice },
      ];
      if (brand === "mini") {
        list.unshift({
          href: "posts/bmw-mini-idrive-version-check.html#ui",
          label: g.mini_hud_caution,
        });
      }
      return list;
    }
    if (guideSet === "evo_id4") {
      return [{ href: "posts/bmw-mini-idrive-version-check.html#ui", label: g.evo_id4 }];
    }
    if (guideSet === "cic_id7") {
      return [{ href: "posts/bmw-mini-idrive-version-check.html#guides", label: g.out_of_scope }];
    }
    return [{ href: "posts/bmw-mini-idrive-version-check.html#nav-code", label: g.nav_code }];
  }

  function createFinder(options) {
    options = options || {};
    var lang = options.lang === "en" ? "en" : "ko";
    var includeEvents = options.includeEvents !== undefined ? !!options.includeEvents : lang === "ko";
    var shareUrl = options.shareUrl || SHARE_URLS[lang];
    var t = I18N[lang];

    function chassisGroupsFor(brand) {
      var packs = t.chassisGroups;
      if (brand === "mini") return buildGroups(packs.mini);
      if (brand === "bmw") return buildGroups(packs.bmw);
      return buildGroups(packs.bmw).concat([
        { name: "MINI", options: packs.miniExtra.map(function (pair) { return O(pair[0], pair[1]); }) },
      ]);
    }

    function questionDefs(answers) {
      var groups = chassisGroupsFor(answers.brand);
      var q = t.questions;
      var unk = t.unknown;
      return {
        brand: {
          id: "brand",
          title: q.brand.title,
          help: q.brand.help,
          choices: [
            { value: "bmw", label: "BMW" },
            { value: "mini", label: "MINI" },
            { value: "unknown", label: unk },
          ],
        },
        chassis: {
          id: "chassis",
          title: q.chassis.title,
          help: q.chassis.help,
          groups: groups,
          choices: flattenGroups(groups),
        },
        map: {
          id: "map",
          title: q.map.title,
          help: q.map.help,
          choices: [
            { value: "premium_motion_move", label: "PREMIUM · MOTION · MOVE" },
            { value: "next", label: q.map.next },
            { value: "evo", label: q.map.evo },
            { value: "route", label: "ROUTE" },
            { value: "way", label: "WAY" },
            { value: "live", label: "LIVE" },
            { value: "unknown", label: unk },
          ],
        },
        version: {
          id: "version",
          title: q.version.title,
          help: q.version.help,
          choices: [
            { value: "nbt", label: "NBT_ …" },
            { value: "nbtevo", label: "NBTEvo_ … (NBTevo_)" },
            { value: "entry", label: "EntryNav / WAY_ …" },
            { value: "other", label: t.otherFormat },
            { value: "unknown", label: unk },
          ],
        },
        home: {
          id: "home",
          title: q.home.title,
          help: q.home.help,
          choices: [
            { value: "list", label: q.home.list },
            { value: "static_tiles", label: q.home.static_tiles },
            { value: "live_tiles", label: q.home.live_tiles },
            { value: "unknown", label: unk },
          ],
        },
        mini_hmi: {
          id: "mini_hmi",
          title: q.mini_hmi.title,
          help: q.mini_hmi.help,
          choices: [
            { value: "id5", label: lang === "en" ? "ID5_ … (e.g. ID5_1703…)" : "ID5_ … (예: ID5_1703…)" },
            { value: "id6", label: "ID6_ …" },
            { value: "unknown", label: unk },
          ],
        },
        year: {
          id: "year",
          title: q.year.title,
          help: q.year.help,
          choices: [
            { value: "pre_2016_07", label: q.year.pre_2016_07 },
            { value: "2016_07_2017_06", label: q.year["2016_07_2017_06"] },
            { value: "from_2017_07", label: q.year.from_2017_07 },
            { value: "unknown", label: unk },
          ],
        },
        screen: {
          id: "screen",
          title: q.screen.title,
          help: q.screen.help,
          choices: [
            { value: "8_8", label: q.screen["8_8"] },
            { value: "6_5", label: q.screen["6_5"] },
            { value: "unknown", label: unk },
          ],
        },
        hud: {
          id: "hud",
          title: q.hud.title,
          help: q.hud.help,
          choices: [
            { value: "yes", label: q.hud.yes },
            { value: "no", label: q.hud.no },
            { value: "unknown", label: unk },
          ],
        },
        carplay: {
          id: "carplay",
          title: q.carplay.title,
          help: q.carplay.help,
          choices: [
            { value: "half", label: q.carplay.half },
            { value: "full_or_yes", label: q.carplay.full_or_yes },
            { value: "no", label: q.carplay.no },
            { value: "unknown", label: unk },
          ],
        },
      };
    }

    function getQuestion(answers) {
      var id = nextQuestionId(answers || {});
      if (!id) return null;
      return questionDefs(answers || {})[id];
    }

    function localizeEvent(core) {
      if (!includeEvents || !core.eventBox || core.id === "uncertain") return null;
      if (!eventStillOpen()) return null;
      var href =
        core.eventBox === "A"
          ? "posts/event-2000-free-headunit-install.html#slot-a"
          : core.eventBox === "B"
            ? "posts/event-2000-free-headunit-install.html#slot-b"
            : "posts/event-2000-free-headunit-install.html#slot-c";
      var text;
      if (core.eventBox === "A") {
        text = t.event.a.replace("{f10}", core.eventF10 ? t.event.a_f10 : "");
      } else if (core.eventBox === "B") {
        text = t.event.b;
      } else {
        text = t.event.c;
      }
      return { box: core.eventBox, text: text, href: href };
    }

    function resolve(answers) {
      var core = resolveCore(answers || {});
      var base = t.results[core.resultKey] || t.results.uncertain;
      return {
        id: core.id,
        title: base.title,
        summary: base.summary,
        confidence: CONF[core.confidence][lang],
        confidenceKey: core.confidence,
        why: t.why[core.whyKey],
        whyKey: core.whyKey,
        confirmHref: core.confirmHref,
        confirmLabel: t.confirmLabel,
        guides: guideList(core.guideSet, (answers || {}).brand, t),
        event: localizeEvent(core),
        outOfScope: core.outOfScope ? t.outOfScope : null,
        _core: core,
      };
    }

    function eventNote(answers, resultId) {
      if (!includeEvents) return null;
      var box = eventBoxFor(answers || {}, resultId);
      if (!box) return null;
      var core = {
        id: resultId,
        eventBox: box,
        eventF10: box === "A" && ["f10", "f11", "f07"].indexOf((answers || {}).chassis) >= 0,
      };
      return localizeEvent(core);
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

    var RESULTS = {};
    Object.keys(t.results).forEach(function (k) {
      if (k === "entry") return;
      RESULTS[k] = { id: k, title: t.results[k].title, summary: t.results[k].summary };
    });

    return {
      lang: lang,
      includeEvents: includeEvents,
      RESULTS: RESULTS,
      SHARE_URL: shareUrl,
      getQuestion: getQuestion,
      nextQuestionId: nextQuestionId,
      resolve: resolve,
      resolveCore: resolveCore,
      runPath: runPath,
      eventStillOpen: eventStillOpen,
      eventNote: eventNote,
      questionDefs: questionDefs,
      chassisGroupsFor: chassisGroupsFor,
      previewResultId: previewResultId,
    };
  }

  function detectPageLang() {
    if (typeof document === "undefined" || !document.documentElement) return "ko";
    var el = document.documentElement;
    var raw = (el.getAttribute("data-finder-lang") || el.getAttribute("lang") || "ko").toLowerCase();
    if (raw.indexOf("en") === 0) return "en";
    return "ko";
  }

  var pageLang = detectPageLang();
  var defaultApi = createFinder({
    lang: pageLang,
    includeEvents: pageLang === "ko",
  });
  defaultApi.create = createFinder;
  defaultApi.detectPageLang = detectPageLang;
  defaultApi.SHARE_URLS = SHARE_URLS;
  defaultApi.resolveCore = resolveCore;
  defaultApi.nextQuestionId = nextQuestionId;
  defaultApi.previewResultId = previewResultId;
  defaultApi.eventStillOpen = eventStillOpen;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = defaultApi;
  }
  root.IDriveFinder = defaultApi;
})(typeof globalThis !== "undefined" ? globalThis : this);
