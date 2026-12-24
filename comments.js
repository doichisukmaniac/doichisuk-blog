/*!
 * 독썩매니악 블로그 댓글 (닉네임 + 비밀번호 작성/삭제, 관리자 비밀번호 삭제, 1단계 답글)
 *
 * 사용법: 글 페이지에 아래 두 줄만 넣으면 됩니다.
 *   <link rel="stylesheet" href="/comments.css">
 *   <section id="comments" data-slug="글-슬러그" data-api="https://<worker>.workers.dev"></section>
 *   <script src="/comments.js" defer><\/script>
 *
 * 답글: 원댓글마다 「답글」 버튼이 있고, 누르면 그 댓글 바로 아래에 답글 입력창이 열립니다.
 *   답글은 1단계까지만 달리며, 답글이 남은 원댓글이 삭제되면 "삭제된 댓글입니다." 자리만 남습니다.
 *
 * 보안: 사용자가 입력한 모든 텍스트는 textContent / createElement 로만 렌더링합니다 (innerHTML 사용 안 함).
 */
(function () {
  "use strict";

  var root = document.getElementById("comments");
  if (!root) return;

  var slug = root.getAttribute("data-slug") || "";
  var api = (root.getAttribute("data-api") || "").replace(/\/+$/, "");

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    try {
      return new Intl.DateTimeFormat("ko-KR", {
        timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hour12: false
      }).format(d).replace(/\.$/, "");
    } catch (e) { return d.toISOString().slice(0, 16).replace("T", " "); }
  }

  function request(method, path, body) {
    var opt = { method: method, headers: {}, credentials: "omit" };
    if (body !== undefined) {
      opt.headers["Content-Type"] = "application/json";
      opt.body = JSON.stringify(body);
    }
    return fetch(api + path, opt).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { ok: res.ok, status: res.status, data: data };
      });
    });
  }

  // ---------- 구조 ----------
  root.classList.add("cmt");
  var head = el("div", "cmt-head");
  var title = el("h2", "cmt-title", "댓글");
  var count = el("span", "cmt-count", "");
  head.appendChild(title);
  head.appendChild(count);

  var list = el("ol", "cmt-list");
  list.setAttribute("aria-live", "polite");
  var status = el("p", "cmt-status", "댓글을 불러오는 중…");

  var uid = 0;

  function field(labelText, id, type, attrs) {
    var wrap = el("label", "cmt-field");
    wrap.appendChild(el("span", "cmt-label", labelText));
    var input = document.createElement(type === "textarea" ? "textarea" : "input");
    if (type !== "textarea") input.type = type;
    input.id = id;
    input.name = id;
    Object.keys(attrs || {}).forEach(function (k) { input.setAttribute(k, attrs[k]); });
    wrap.appendChild(input);
    return { wrap: wrap, input: input };
  }

  // 댓글/답글 공용 입력 폼. parentId 가 있으면 답글 폼.
  function buildForm(parentId) {
    var isReply = parentId !== null && parentId !== undefined;
    var n = ++uid;
    var p = isReply ? "cmt-reply-" + n + "-" : "cmt-";
    var f = el("form", isReply ? "cmt-form cmt-reply-form" : "cmt-form");
    f.setAttribute("novalidate", "");
    var row = el("div", "cmt-row");

    var fAuthor = field("닉네임", p + "author", "text", { maxlength: "30", autocomplete: "nickname", required: "" });
    var fPw = field("비밀번호", p + "password", "password", { minlength: "4", maxlength: "64", autocomplete: "new-password", required: "" });
    var fContent = field(isReply ? "답글 내용" : "댓글 내용", p + "content", "textarea",
      { maxlength: "1000", rows: isReply ? "3" : "4", placeholder: isReply ? "답글을 남겨 주세요." : "댓글을 남겨 주세요.", required: "" });
    fContent.wrap.classList.add("cmt-field-full");
    row.appendChild(fAuthor.wrap);
    row.appendChild(fPw.wrap);

    // 허니팟 (사람에게는 보이지 않음)
    var hp = el("div", "cmt-hp");
    hp.setAttribute("aria-hidden", "true");
    var hpInput = document.createElement("input");
    hpInput.type = "text";
    hpInput.name = "website";
    hpInput.tabIndex = -1;
    hpInput.autocomplete = "off";
    hp.appendChild(hpInput);

    var actions = el("div", "cmt-actions");
    var hint = el("span", "cmt-hint", isReply ? "비밀번호는 나중에 답글을 지울 때 사용합니다." : "비밀번호는 나중에 댓글을 지울 때 사용합니다.");
    var submit = el("button", "cmt-btn cmt-btn-primary", isReply ? "답글 등록" : "댓글 등록");
    submit.type = "submit";
    var cancel = null;
    if (isReply) {
      cancel = el("button", "cmt-btn cmt-btn-ghost cmt-reply-cancel", "취소");
      cancel.type = "button";
    }
    actions.appendChild(hint);
    if (cancel) actions.appendChild(cancel);
    actions.appendChild(submit);
    var formMsg = el("p", "cmt-msg");
    formMsg.setAttribute("role", "alert");

    f.appendChild(row);
    f.appendChild(fContent.wrap);
    f.appendChild(hp);
    f.appendChild(actions);
    f.appendChild(formMsg);

    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var author = fAuthor.input.value.trim();
      var password = fPw.input.value;
      var content = fContent.input.value.trim();
      if (!author || author.length > 30) return setMsg(formMsg, "닉네임은 1~30자로 입력해 주세요.", "error");
      if (password.length < 4 || password.length > 64) return setMsg(formMsg, "비밀번호는 4~64자로 입력해 주세요.", "error");
      if (!content || content.length > 1000) return setMsg(formMsg, (isReply ? "답글" : "댓글") + " 내용은 1~1000자로 입력해 주세요.", "error");
      var payload = { slug: slug, author: author, password: password, content: content, website: hpInput.value };
      if (isReply) payload.parent_id = parentId;
      submit.disabled = true;
      setMsg(formMsg, "등록 중…");
      request("POST", "/api/comments", payload)
        .then(function (r) {
          if (r.ok) {
            fContent.input.value = "";
            fPw.input.value = "";
            if (isReply) openReplyFor = null;
            setMsg(formMsg, isReply ? "답글이 등록되었습니다." : "댓글이 등록되었습니다.", "ok");
            return load();
          }
          if (isReply && r.status === 404) { setMsg(formMsg, "답글을 달 댓글이 삭제되었습니다.", "error"); return load(); }
          setMsg(formMsg, (r.data && r.data.error) || (isReply ? "답글을 등록하지 못했습니다." : "댓글을 등록하지 못했습니다."), "error");
        })
        .catch(function () { setMsg(formMsg, "서버에 연결할 수 없습니다.", "error"); })
        .then(function () { submit.disabled = false; });
    });

    return { form: f, author: fAuthor.input, content: fContent.input, cancel: cancel, msg: formMsg };
  }

  var mainForm = buildForm(null);
  var form = mainForm.form;

  root.appendChild(head);
  root.appendChild(status);
  root.appendChild(list);
  root.appendChild(form);

  function setMsg(node, text, kind) {
    node.textContent = text || "";
    node.className = "cmt-msg" + (kind ? " is-" + kind : "");
  }

  // 새로고침(load) 뒤에도 열려 있던 답글 입력창을 복원하기 위한 상태
  var openReplyFor = null;

  // ---------- 목록 ----------
  function renderItem(c, isReply, topId) {
    var deleted = c.is_deleted === true;
    var li = el("li", "cmt-item" + (isReply ? " cmt-reply" : "") + (deleted ? " is-deleted" : ""));
    li.setAttribute("data-id", String(c.id));
    var meta = el("div", "cmt-meta");
    if (isReply) {
      var mark = el("span", "cmt-reply-mark", "↳");
      mark.setAttribute("aria-hidden", "true");
      meta.appendChild(mark);
    }
    if (deleted) {
      meta.appendChild(el("b", "cmt-author cmt-author-deleted", "(삭제)"));
    } else {
      meta.appendChild(el("b", "cmt-author", c.author));
      if (c.is_admin === true) {
        var badge = el("span", "cmt-badge-admin", "작성자");
        badge.title = "블로그 작성자";
        meta.appendChild(badge);
      }
    }
    var time = el("time", "cmt-time", fmtDate(c.created_at));
    if (c.created_at) time.setAttribute("datetime", c.created_at);
    meta.appendChild(time);

    var tools = el("span", "cmt-tools");
    var replyBtn = null;
    if (!isReply) {
      replyBtn = el("button", "cmt-reply-btn", "답글");
      replyBtn.type = "button";
      replyBtn.setAttribute("aria-expanded", "false");
      replyBtn.setAttribute("aria-label", (deleted ? "삭제된 댓글" : c.author + " 님의 댓글") + "에 답글 달기");
      tools.appendChild(replyBtn);
    }
    var del = null;
    if (!deleted) {
      del = el("button", "cmt-del", "삭제");
      del.type = "button";
      del.setAttribute("aria-label", c.author + " 님의 " + (isReply ? "답글" : "댓글") + " 삭제");
      tools.appendChild(del);
    }
    meta.appendChild(tools);
    li.appendChild(meta);

    var body = el("p", "cmt-body", deleted ? "삭제된 댓글입니다." : c.content); // textContent: HTML 로 해석되지 않음
    li.appendChild(body);

    // 삭제 확인 영역
    if (del) {
      var box = el("form", "cmt-delbox");
      box.hidden = true;
      var pw = document.createElement("input");
      pw.type = "password";
      pw.autocomplete = "off";
      pw.maxLength = 128;
      pw.placeholder = "비밀번호 (작성자 또는 관리자)";
      pw.setAttribute("aria-label", "삭제 비밀번호");
      var ok = el("button", "cmt-btn cmt-btn-small", "삭제 확인");
      ok.type = "submit";
      var cancel = el("button", "cmt-btn cmt-btn-small cmt-btn-ghost", "취소");
      cancel.type = "button";
      var dmsg = el("p", "cmt-msg");
      dmsg.setAttribute("role", "alert");
      box.appendChild(pw);
      box.appendChild(ok);
      box.appendChild(cancel);
      box.appendChild(dmsg);
      li.appendChild(box);

      del.addEventListener("click", function () {
        box.hidden = !box.hidden;
        setMsg(dmsg, "");
        if (!box.hidden) pw.focus();
      });
      cancel.addEventListener("click", function () {
        box.hidden = true;
        pw.value = "";
        setMsg(dmsg, "");
      });
      box.addEventListener("submit", function (ev) {
        ev.preventDefault();
        if (!pw.value) { setMsg(dmsg, "비밀번호를 입력해 주세요.", "error"); return; }
        ok.disabled = true;
        request("DELETE", "/api/comments/" + encodeURIComponent(c.id), { password: pw.value })
          .then(function (r) {
            pw.value = "";
            if (r.ok) { load(); return; }
            if (r.status === 403) setMsg(dmsg, "비밀번호가 일치하지 않습니다.", "error");
            else if (r.status === 404) { setMsg(dmsg, "이미 삭제된 댓글입니다.", "error"); load(); }
            else setMsg(dmsg, (r.data && r.data.error) || "삭제하지 못했습니다.", "error");
          })
          .catch(function () { setMsg(dmsg, "서버에 연결할 수 없습니다.", "error"); })
          .then(function () { ok.disabled = false; });
      });
    }

    // 답글 입력창 (원댓글 바로 아래)
    if (replyBtn) {
      var rf = buildForm(topId);
      rf.form.hidden = true;
      li.appendChild(rf.form);
      var setOpen = function (open, focus) {
        rf.form.hidden = !open;
        replyBtn.setAttribute("aria-expanded", open ? "true" : "false");
        replyBtn.textContent = open ? "답글 취소" : "답글";
        openReplyFor = open ? topId : (openReplyFor === topId ? null : openReplyFor);
        if (open && focus) rf.content.focus();
      };
      replyBtn.addEventListener("click", function () {
        var open = rf.form.hidden;
        if (open) {
          // 다른 댓글의 답글 입력창은 닫기
          var others = list.querySelectorAll(".cmt-reply-form");
          for (var i = 0; i < others.length; i++) {
            if (others[i] !== rf.form && !others[i].hidden) {
              others[i].hidden = true;
              var ob = others[i].parentNode.querySelector(".cmt-reply-btn");
              if (ob) { ob.setAttribute("aria-expanded", "false"); ob.textContent = "답글"; }
            }
          }
        }
        setOpen(open, true);
      });
      rf.cancel.addEventListener("click", function () {
        setOpen(false, false);
        replyBtn.focus();
      });
      if (openReplyFor === topId) setOpen(true, false);
    }
    return li;
  }

  function render(comments) {
    while (list.firstChild) list.removeChild(list.firstChild);
    var byId = {};
    comments.forEach(function (c) { byId[String(c.id)] = c; });
    var tops = [];
    var replies = {};
    comments.forEach(function (c) {
      var pid = c.parent_id;
      if (pid !== null && pid !== undefined && byId[String(pid)] && (byId[String(pid)].parent_id === null || byId[String(pid)].parent_id === undefined)) {
        (replies[String(pid)] = replies[String(pid)] || []).push(c);
      } else {
        tops.push(c);
      }
    });
    tops.forEach(function (c) {
      var li = renderItem(c, false, c.id);
      var rs = replies[String(c.id)] || [];
      if (rs.length) {
        var sub = el("ol", "cmt-replies");
        sub.setAttribute("aria-label", "답글 " + rs.length + "개");
        rs.forEach(function (r) { sub.appendChild(renderItem(r, true, c.id)); });
        li.appendChild(sub);
      }
      list.appendChild(li);
    });
    var visible = comments.filter(function (c) { return c.is_deleted !== true; }).length;
    count.textContent = visible ? String(visible) : "";
    if (comments.length) { status.hidden = true; status.textContent = ""; }
    else { status.hidden = false; status.textContent = "아직 댓글이 없습니다. 첫 댓글을 남겨 보세요."; }
  }

  function load() {
    return request("GET", "/api/comments?slug=" + encodeURIComponent(slug))
      .then(function (r) {
        if (!r.ok || !Array.isArray(r.data)) throw new Error("bad");
        render(r.data);
      })
      .catch(function () {
        status.hidden = false;
        status.textContent = "댓글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
      });
  }

  if (!slug || !api) {
    status.textContent = "댓글 설정이 올바르지 않습니다.";
    return;
  }
  load();
})();
