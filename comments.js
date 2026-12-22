/*!
 * 독썩매니악 블로그 댓글 (닉네임 + 비밀번호 작성/삭제, 관리자 비밀번호 삭제)
 *
 * 사용법: 글 페이지에 아래 두 줄만 넣으면 됩니다.
 *   <link rel="stylesheet" href="/comments.css">
 *   <section id="comments" data-slug="글-슬러그" data-api="https://<worker>.workers.dev"></section>
 *   <script src="/comments.js" defer><\/script>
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

  var form = el("form", "cmt-form");
  form.setAttribute("novalidate", "");
  var row = el("div", "cmt-row");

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

  var fAuthor = field("닉네임", "cmt-author", "text", { maxlength: "30", autocomplete: "nickname", required: "" });
  var fPw = field("비밀번호", "cmt-password", "password", { minlength: "4", maxlength: "64", autocomplete: "new-password", required: "" });
  var fContent = field("댓글 내용", "cmt-content", "textarea", { maxlength: "1000", rows: "4", placeholder: "댓글을 남겨 주세요.", required: "" });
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
  var hint = el("span", "cmt-hint", "비밀번호는 나중에 댓글을 지울 때 사용합니다.");
  var submit = el("button", "cmt-btn cmt-btn-primary", "댓글 등록");
  submit.type = "submit";
  actions.appendChild(hint);
  actions.appendChild(submit);
  var formMsg = el("p", "cmt-msg");
  formMsg.setAttribute("role", "alert");

  form.appendChild(row);
  form.appendChild(fContent.wrap);
  form.appendChild(hp);
  form.appendChild(actions);
  form.appendChild(formMsg);

  root.appendChild(head);
  root.appendChild(status);
  root.appendChild(list);
  root.appendChild(form);

  function setMsg(node, text, kind) {
    node.textContent = text || "";
    node.className = "cmt-msg" + (kind ? " is-" + kind : "");
  }

  // ---------- 목록 ----------
  function renderItem(c) {
    var li = el("li", "cmt-item");
    li.setAttribute("data-id", String(c.id));
    var meta = el("div", "cmt-meta");
    meta.appendChild(el("b", "cmt-author", c.author));
    if (c.is_admin === true) {
      var badge = el("span", "cmt-badge-admin", "작성자");
      badge.title = "블로그 작성자";
      meta.appendChild(badge);
    }
    var time = el("time", "cmt-time", fmtDate(c.created_at));
    if (c.created_at) time.setAttribute("datetime", c.created_at);
    meta.appendChild(time);
    var del = el("button", "cmt-del", "삭제");
    del.type = "button";
    del.setAttribute("aria-label", c.author + " 님의 댓글 삭제");
    meta.appendChild(del);
    li.appendChild(meta);

    var body = el("p", "cmt-body", c.content); // textContent: HTML 로 해석되지 않음
    li.appendChild(body);

    // 삭제 확인 영역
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
    return li;
  }

  function render(comments) {
    while (list.firstChild) list.removeChild(list.firstChild);
    comments.forEach(function (c) { list.appendChild(renderItem(c)); });
    count.textContent = comments.length ? String(comments.length) : "";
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

  // ---------- 작성 ----------
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var author = fAuthor.input.value.trim();
    var password = fPw.input.value;
    var content = fContent.input.value.trim();
    if (!author || author.length > 30) return setMsg(formMsg, "닉네임은 1~30자로 입력해 주세요.", "error");
    if (password.length < 4 || password.length > 64) return setMsg(formMsg, "비밀번호는 4~64자로 입력해 주세요.", "error");
    if (!content || content.length > 1000) return setMsg(formMsg, "댓글 내용은 1~1000자로 입력해 주세요.", "error");
    submit.disabled = true;
    setMsg(formMsg, "등록 중…");
    request("POST", "/api/comments", { slug: slug, author: author, password: password, content: content, website: hpInput.value })
      .then(function (r) {
        if (r.ok) {
          fContent.input.value = "";
          fPw.input.value = "";
          setMsg(formMsg, "댓글이 등록되었습니다.", "ok");
          return load();
        }
        setMsg(formMsg, (r.data && r.data.error) || "댓글을 등록하지 못했습니다.", "error");
      })
      .catch(function () { setMsg(formMsg, "서버에 연결할 수 없습니다.", "error"); })
      .then(function () { submit.disabled = false; });
  });

  if (!slug || !api) {
    status.textContent = "댓글 설정이 올바르지 않습니다.";
    return;
  }
  load();
})();
