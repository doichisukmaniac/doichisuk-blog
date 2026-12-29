#!/usr/bin/env python3
"""Rebuilds every page of the local blog copy.
posts: content/<slug>.html + META below.  record page: placeholder until review.
Run:  python3 tools/build.py"""
import json, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAG = "2018 BMW F30 320d를 좋아해서 남기는 기록입니다."
THEME_JS = "try{var q=new URLSearchParams(location.search.slice(1)).get('theme')||(location.hash.match(/theme=(dark|light)/)||[])[1];var t=q||localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}"
BTN = '<button class="theme" type="button" aria-label="밝게/어둡게 전환" onclick="var d=document.documentElement;var n=d.dataset.theme===\'dark\'?\'light\':\'dark\';d.dataset.theme=n;try{localStorage.setItem(\'theme\',n)}catch(e){}"><svg class="light-only" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="dark-only" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>'

# public posts (newest first). slug, title, date, category, reel, description
# Known category labels (posts.html filter pills order; new cats go last):
#   헤드유닛 소프트웨어 수정 · 유지비 기록 · 경정비 · 셀프 정비 · 소개 · 이벤트·테스트 차량 모집
POSTS = []  # 글은 사용자 검토 후에 추가
DRAFTS = []
RELATED = {  # slug -> (label, href relative to site root)
 "maintenance-cost": ("정비 항목별 상태는 기록에서 볼 수 있습니다", "record.html"),
 "fuel-review": None, "diesel-leak": None, "common-issues-1": None, "common-issues-2": None,
}

def esc(s): return html.escape(s, quote=True)

def head(title, rel, desc="", extra=""):
    t = esc(title)
    d = '<meta name="description" content="%s">\n' % esc(desc) if desc else ""
    return f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#fbfaf7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#141414" media="(prefers-color-scheme: dark)">
{d}<title>{t}</title>
<script>{THEME_JS}</script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="icon" href="{rel}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{rel}style.css">
{extra}</head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="site-head">
  <div class="wrap head-row">
    {BTN}
  </div>
</header>
'''

def mast(rel, active, home=False):
    def a(key, href, label):
        cur = ' aria-current="page"' if key == active else ""
        return f'<a href="{rel}{href}"{cur}>{label}</a>'
    nav = '<nav class="nav mast-nav" aria-label="주요">' + a("home","index.html","홈") + a("posts","posts.html","글") + a("record","record.html","기록") + a("about","about.html","어떻게") + '</nav>'
    mid = (f'<div class="hero">\n  <h1>독썩매니악</h1>\n  <p class="tagline">{TAG}</p>\n</div>' if home else
           f'<a class="mast-name" href="{rel}index.html">독썩매니악</a>\n  <p class="mast-tag">{TAG}</p>')
    return f'''<div class="wrap mast">
  <a class="mast-profile" href="{rel}index.html" aria-label="독썩매니악 홈">
    <img class="mast-icon light-only" src="{rel}assets/icon_light.svg" alt="DSC OFF 아이콘, F30 후면">
    <img class="mast-icon dark-only" src="{rel}assets/icon_dark.svg" alt="DSC OFF 아이콘, F30 후면">
  </a>
  {mid}
  {nav}
  <div class="mstripe" aria-hidden="true"></div>
</div>
'''

def foot():
    return '''<footer class="site-foot"><div class="wrap"><span>독썩매니악</span><span class="foot-links"><a href="https://www.instagram.com/doichisuk_maniac/" rel="noopener">Instagram</a><span aria-hidden="true">·</span><a href="https://www.youtube.com/@doichisuk_maniac" rel="noopener">YouTube</a></span></div></footer>
</body>
</html>
'''

def fmtdate(d): return d.replace("-", ".")

def list_items(posts, rel):
    out = []
    for p in posts:
        dt = (f'<time datetime="{p["date"]}">{fmtdate(p["date"])}</time>' if p["date"] else '<span>공개일 미정</span>')
        out.append(f'<li><a href="{rel}{p["href"]}"><span class="p-title">{esc(p["title"])}</span><span class="p-meta">{dt}<span class="p-cat">{esc(p["cat"])}</span></span></a></li>')
    return '<ul class="post-list">' + "".join(out) + '</ul>'

def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, "w", encoding="utf-8").write(text)

def reel_url(code): return f"https://www.instagram.com/reel/{code}/"

def post_page(p, rel, prev=None, nxt=None, draft=False):
    body = open(os.path.join(ROOT, "content", p["slug"] + ".html"), encoding="utf-8").read()
    banner = ""
    meta = ""
    if draft:
        banner = ('<div class="draft-banner"><b>미공개 초안 미리보기.</b> 릴스를 올리기 전까지 글 목록과 홈에는 나오지 않습니다. '
                  '공개하기 전까지는 noindex라서 검색에도 잡히지 않습니다.</div>')
        meta = f'<p class="p-meta"><span>공개일 미정</span><span class="p-cat">{esc(p["cat"])}</span></p>'
        back = f'<p class="back"><a href="{rel}drafts/index.html">← 초안</a></p>'
    else:
        meta = f'<p class="p-meta"><time datetime="{p["date"]}">{fmtdate(p["date"])}</time><span class="p-cat">{esc(p["cat"])}</span></p>'
        back = f'<p class="back"><a href="{rel}posts.html">← 글</a></p>'
    foot_links = []
    if p.get("reel"):
        foot_links.append(f'<a href="{reel_url(p["reel"])}" rel="noopener">인스타그램에서 릴스 보기 ↗</a>')
    elif draft:
        foot_links.append('<span>릴스 공개 후 이 자리에 링크를 넣습니다.</span>')
    rel_item = RELATED.get(p["slug"])
    if rel_item: foot_links.append(f'<a href="{rel}{rel_item[1]}">{rel_item[0]} →</a>')
    pf = '<div class="post-foot">' + "".join(foot_links) + '</div>' if foot_links else ""
    pn = ""
    if prev or nxt:
        pa = f'<a class="prev" href="{rel}{prev["href"]}"><span>이전 글</span><b>{esc(prev["title"])}</b></a>' if prev else ""
        na = f'<a class="next" href="{rel}{nxt["href"]}"><span>다음 글</span><b>{esc(nxt["title"])}</b></a>' if nxt else ""
        pn = f'<nav class="pn" aria-label="이전 글, 다음 글">{pa}{na}</nav>'
    title_tag = esc(p["title"]) + (' <span class="draft-tag">초안</span>' if draft else "")
    return (head(p["title"] + " · 독썩매니악", rel, p["desc"]) + mast(rel, "posts") +
        f'''<main class="wrap" id="main">
<article class="post">
  {back}
  {banner}
  <header class="post-head"><h1>{title_tag}</h1>{meta}</header>
  <div class="prose">
{body}  </div>
  {pf}
</article>
{pn}
</main>
''' + foot())

def main():
    # chronological order for prev/next: oldest first. maintenance-cost = first reel (12-06), then common-issues-1
    chron = list(reversed(POSTS))
    for p in POSTS: p["href"] = f'posts/{p["slug"]}.html'
    for i, p in enumerate(chron):
        prev = chron[i-1] if i > 0 else None
        nxt = chron[i+1] if i+1 < len(chron) else None
        write(f'posts/{p["slug"]}.html', post_page(p, "../", prev, nxt))
    # home
    write("index.html", head("독썩매니악", "", TAG) + mast("", "home", home=True) + f'''<main class="wrap" id="main">

<section class="recent">
  <div class="sec-head"><h2>최근 글</h2>{('<a href="posts.html">전체 보기</a>' if POSTS else '')}</div>
  {list_items(POSTS[:5], "") if POSTS else '<p class="empty">글을 준비하고 있습니다.</p>'}
</section>
</main>
''' + foot())
    # posts list
    lst = list_items(POSTS, "") if POSTS else '<p class="empty">글을 준비하고 있습니다.</p>'
    write("posts.html", head("글 · 독썩매니악", "", "독썩매니악 글 목록") + mast("", "posts") + f'''<main class="wrap" id="main">

<section class="page-head"><h1>글</h1><p>올린 릴스와 함께 정리한 글입니다.</p></section>
{lst}
</main>
''' + foot())
    # about
    write("about.html", head("어떻게 · 독썩매니악", "", "이 기록을 남기는 방식") + mast("", "about") + '''<main class="wrap" id="main">

<section class="page-head"><h1>어떻게</h1><p>이 기록을 남기는 방식입니다.</p></section>
<article class="prose">
<h2>블로그</h2>
<p>인스타그램과 유튜브에 올린 릴스를 글로 조금 더 자세히 정리합니다. 아직 올리지 않은 릴스는 여기에 적지 않습니다.</p>
<h2>기록</h2>
<p>엔진오일, 미션오일, 디퍼런셜 오일처럼 주기적으로 확인하는 정비 항목을 적어 둡니다. 마지막 교환 뒤 얼마나 지났는지, 다음 목표는 언제인지 한눈에 볼 수 있게 정리합니다.</p>
<h2>코딩</h2>
<p>BMW 코딩은 장비를 갖추고 직접 해 본 뒤, 그 과정을 글로 남길 예정입니다.</p>
<h2>문의</h2>
<p class="contact">협업·문의는 <a href="mailto:doichisukmaniac@gmail.com">doichisukmaniac@gmail.com</a>으로 보내 주세요.</p>
<p class="note">정비 금액은 차량과 업체에 따라 달라질 수 있습니다.</p>
</article>
</main>
''' + foot())
    # record: held until review
    write("record.html", head("기록 · 독썩매니악", "", "정비 기록") + mast("", "record") + '''<main class="wrap" id="main">

<section class="page-head"><h1>기록</h1><p>정비 상태를 정리한 페이지입니다.</p></section>
<p class="empty">기록을 준비하고 있습니다.</p>
</main>
''' + foot())
    write("404.html", head("찾을 수 없는 페이지 · 독썩매니악", "", "") + mast("", "none") + '''<main class="wrap" id="main">
<section class="page-head"><h1>찾을 수 없는 페이지</h1><p>주소가 바뀌었거나 아직 올리지 않은 글일 수 있습니다. <a href="posts.html">글 목록</a>으로 돌아가 보세요.</p></section>
</main>
''' + foot())
    print("built", len(POSTS), "posts")

main()
