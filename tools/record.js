(function(){
var data = JSON.parse(document.getElementById('record-data').textContent);
var odo = data.odometer;
function fmt(n){ return n.toLocaleString('en-US'); }
function ymd(s){ var a=s.split('-'); return new Date(+a[0], +a[1]-1, +a[2]); }
function dots(s){ return s.replace(/-/g,'.')+'.'; }
var now = new Date(); var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
function days(a,b){ return Math.round((b-a)/86400000); }
function ago(start){
  var m = (today.getFullYear()-start.getFullYear())*12 + (today.getMonth()-start.getMonth());
  if (today.getDate() < start.getDate()) m--;
  if (m < 0) m = 0;
  var anchor = new Date(start.getFullYear(), start.getMonth()+m, start.getDate());
  var d = days(anchor, today);
  var y = Math.floor(m/12), rm = m%12, p=[];
  if (y) p.push(y+'년'); if (rm) p.push(rm+'개월'); if (d || !p.length) p.push(d ? d+'일' : '오늘');
  return p.join(' ');
}
document.getElementById('odo').innerHTML = fmt(odo)+' <small>km</small>';
document.getElementById('odo-date').textContent = dots(data.asOf)+' 기준';
if (data.note) document.getElementById('rec-note').textContent = data.note;
var out = [];
data.items.forEach(function(it){
  var last = it.last, since = '', pct = null, over = false, soon = false;
  var rows = [];
  if (last) {
    var start = ymd(last.date), dd = days(start, today);
    var kmSince = last.km != null ? odo - last.km : null;
    since = '<span class="lbl">이후</span>' + (kmSince != null ? fmt(kmSince)+' km' : '주행거리 기록 없음') + ' · ' + ago(start);
    var cands = [];
    if (it.cycleKm && kmSince != null) cands.push(kmSince/it.cycleKm);
    if (it.cycleDays) cands.push(dd/it.cycleDays);
    if (it.targetKm && last.km != null) cands.push(kmSince/(it.targetKm-last.km));
    if (cands.length) pct = Math.min(100, Math.round(Math.max.apply(null,cands)*100));
    rows.push(['최근 교환', dots(last.date)+' · '+(last.km != null ? fmt(last.km)+' km' : '주행거리 기록 없음')]);
  } else {
    rows.push(['최근 교환','기록 없음']);
  }
  if (it.targetKm) {
    var diff = it.targetKm - odo; over = diff <= 0;
    rows.push(['다음 목표', fmt(it.targetKm)+' km · '+fmt(Math.abs(diff))+' km '+(over?'지남':'남음')]);
  } else if (it.targetText) rows.push(['다음 목표', it.targetText]);
  else rows.push(['다음 목표','기록 없음']);
  if (it.cycle) rows.push(['주기', it.cycle]);
  if (!over && pct != null && pct >= 90) soon = true;
  var cls = 'mnt' + (over ? ' is-over' : soon ? ' is-soon' : '');
  var badge = over ? '<span class="badge over">교체 시기 지남</span>' : soon ? '<span class="badge soon">곧 교체</span>' : '';
  var h = '<article class="'+cls+'"><div class="mnt-top"><h2>'+it.name+'</h2>'+badge+'</div>';
  h += last ? '<p class="mnt-since" title="'+dd+'일">'+since+'</p>' : '<p class="mnt-since muted">이후 기록 없음</p>';
  if (pct != null) h += '<div class="bar" role="img" aria-label="주기 대비 '+pct+'%"><span style="width:'+pct+'%"></span></div>';
  h += '<dl class="mnt-dl">'+rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>';}).join('')+'</dl>';
  if (it.history) h += '<details><summary>이전 교환 기록</summary><p>'+it.history+'</p></details>';
  h += '</article>';
  out.push(h);
});
document.getElementById('mnt-list').innerHTML = out.join('');
})();
