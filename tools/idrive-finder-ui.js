/**
 * Shared finder page chrome. Configure via window.IDriveFinderUI before load.
 * { finder, shareUrl, strings, eventDeadlineLabel }
 * Language always follows <html lang> / data-finder-lang — never localStorage.
 */
(function () {
  "use strict";
  var cfg = window.IDriveFinderUI || {};

  function pageLang() {
    var el = document.documentElement;
    var raw = (el.getAttribute("data-finder-lang") || el.getAttribute("lang") || "ko").toLowerCase();
    return raw.indexOf("en") === 0 ? "en" : "ko";
  }

  function finderForPage() {
    var lang = pageLang();
    var base = window.IDriveFinder;
    var chosen = cfg.finder;
    if (chosen && chosen.lang === lang) return chosen;
    if (base && typeof base.create === "function") {
      return base.create({ lang: lang, includeEvents: lang === "ko" });
    }
    return chosen || base;
  }

  var F = finderForPage();
  if (!F) return;

  var S = cfg.strings || {};
  var root = document.getElementById("finder-root");
  var toastEl = document.getElementById("finder-toast");
  if (!root) return;

  var answers = {};
  var history = [];
  var TOTAL_HINT = 8;
  var SHARE_URL = cfg.shareUrl || F.SHARE_URL;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    setTimeout(function () {
      toastEl.classList.remove("show");
    }, 1800);
  }

  function progressPct() {
    var answered = Object.keys(answers).length;
    var q = F.getQuestion(answers);
    if (!q) return 100;
    return Math.min(95, Math.round((answered / TOTAL_HINT) * 100));
  }

  function href(path) {
    if (!path) return "#";
    if (path.indexOf("http") === 0) return path;
    return "../" + path.replace(/^\//, "");
  }

  function isMutedChoice(c) {
    if (c.value === "unknown") return true;
    var label = c.label || "";
    return label.indexOf("모르") === 0 || label.indexOf("Not sure") === 0;
  }

  function choiceButton(c) {
    var muted = isMutedChoice(c) ? " muted" : "";
    return (
      '<li><button type="button" class="finder-choice' +
      muted +
      '" data-value="' +
      c.value +
      '">' +
      c.label +
      "</button></li>"
    );
  }

  function renderQuestion(q) {
    var html = "";
    html += '<div class="finder-toolbar">';
    html +=
      '<button type="button" class="finder-btn-text" id="btn-back"' +
      (history.length ? "" : " disabled") +
      ">" +
      (S.back || "← Back") +
      "</button>";
    html += '<span class="spacer"></span>';
    html +=
      '<button type="button" class="finder-btn-text" id="btn-restart">' +
      (S.restart || "Start over") +
      "</button>";
    html += "</div>";
    html +=
      '<div class="finder-progress" aria-hidden="true"><span style="width:' +
      progressPct() +
      '%"></span></div>';
    html += '<h2 class="finder-q">' + q.title + "</h2>";
    if (q.help) html += '<p class="finder-help">' + q.help + "</p>";
    if (q.groups && q.groups.length) {
      q.groups.forEach(function (g) {
        html += '<div class="finder-group"><span class="finder-group-title">' + g.name + "</span>";
        html += '<ul class="finder-choices">';
        g.options.forEach(function (c) {
          html += choiceButton(c);
        });
        html += "</ul></div>";
      });
    } else {
      html += '<ul class="finder-choices">';
      q.choices.forEach(function (c) {
        html += choiceButton(c);
      });
      html += "</ul>";
    }
    root.innerHTML = html;
    root.querySelectorAll(".finder-choice").forEach(function (btn) {
      btn.addEventListener("click", function () {
        history.push({ id: q.id, answers: JSON.parse(JSON.stringify(answers)) });
        answers[q.id] = btn.getAttribute("data-value");
        paint();
      });
    });
    wireChrome();
  }

  function renderResult(r) {
    var html = "";
    html += '<div class="finder-toolbar">';
    html +=
      '<button type="button" class="finder-btn-text" id="btn-back">' +
      (S.back || "← Back") +
      "</button>";
    html += '<span class="spacer"></span>';
    html +=
      '<button type="button" class="finder-btn-text" id="btn-restart">' +
      (S.restart || "Start over") +
      "</button>";
    html += "</div>";
    html += '<div class="finder-progress" aria-hidden="true"><span style="width:100%"></span></div>';
    html += '<div class="finder-result">';
    html +=
      '<span class="finder-badge">' +
      (S.confidencePrefix || "Confidence") +
      " " +
      r.confidence +
      "</span>";
    html += "<h2>" + r.title + "</h2>";
    html += "<p>" + r.summary + "</p>";
    html += '<p class="why">' + r.why + "</p>";
    if (r.outOfScope) html += "<p><b>" + r.outOfScope + "</b></p>";
    html +=
      "<p><b>" +
      (S.confirmHeading || "Confirm 100%:") +
      '</b> <a href="' +
      href(r.confirmHref) +
      '">' +
      r.confirmLabel +
      "</a></p>";
    if (r.guides && r.guides.length) {
      html += "<p><b>" + (S.guidesHeading || "Related posts") + "</b></p><ul class=\"finder-links\">";
      r.guides.forEach(function (g) {
        html += "<li><a href=\"" + href(g.href) + "\">" + g.label + "</a></li>";
      });
      html += "</ul>";
    }
    if (r.event && F.eventStillOpen()) {
      html +=
        '<div class="finder-event" id="event-note"><b>' +
        (S.eventBoxPrefix || "Event box") +
        " " +
        r.event.box +
        "</b> — " +
        r.event.text +
        ' <a href="' +
        href(r.event.href) +
        '">' +
        (S.eventLink || "See notice") +
        "</a>" +
        (cfg.eventDeadlineLabel ? " (" + cfg.eventDeadlineLabel + ")" : "") +
        "</div>";
    }
    html += '<div class="finder-actions">';
    html +=
      '<button type="button" class="finder-primary" id="btn-share">' +
      (S.share || "Share result") +
      "</button>";
    html +=
      '<button type="button" class="finder-secondary" id="btn-restart-2">' +
      (S.restart2 || "Diagnose again") +
      "</button>";
    html += "</div></div>";
    root.innerHTML = html;
    wireChrome();
    var shareBtn = document.getElementById("btn-share");
    if (shareBtn) shareBtn.addEventListener("click", shareResult);
    var r2 = document.getElementById("btn-restart-2");
    if (r2) r2.addEventListener("click", restart);
  }

  function wireChrome() {
    var back = document.getElementById("btn-back");
    var restartBtn = document.getElementById("btn-restart");
    if (back) back.addEventListener("click", goBack);
    if (restartBtn) restartBtn.addEventListener("click", restart);
  }

  function goBack() {
    if (!history.length) return;
    var prev = history.pop();
    answers = prev.answers;
    paint();
  }

  function restart() {
    answers = {};
    history = [];
    paint();
  }

  function shareResult() {
    var r = F.resolve(answers);
    var text = (S.shareTextPrefix || "iDrive diagnosis: ") + r.title + " (" + (S.confidencePrefix || "Confidence") + " " + r.confidence + ") — 독썩매니악";
    var url = SHARE_URL;
    if (navigator.share) {
      navigator
        .share({ title: S.shareTitle || "iDrive version finder", text: text, url: url })
        .catch(function () {});
      return;
    }
    var payload = text + "\n" + url;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(payload)
        .then(function () {
          toast(S.copied || "Link copied");
        })
        .catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
    function fallbackCopy() {
      var ta = document.createElement("textarea");
      ta.value = payload;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        toast(S.copied || "Link copied");
      } catch (e) {
        toast(url);
      }
      document.body.removeChild(ta);
    }
  }

  function paint() {
    var q = F.getQuestion(answers);
    if (q) renderQuestion(q);
    else renderResult(F.resolve(answers));
  }

  paint();
})();
