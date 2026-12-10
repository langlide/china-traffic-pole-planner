(function () {
'use strict';
var C = window.LangCalc, D = null;
var $ = function (s) { return document.querySelector(s); };
function f2(x, n) { n = (n === undefined) ? 2 : n; return (x === null || x === undefined || isNaN(x)) ? '-' : Number(x).toFixed(n); }
function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function okb(b) { return b === null ? '<span class="warn">n/a (input missing)</span>' : (b ? '<span class="ok">PASS 通过</span>' : '<span class="ng">FAIL 不满足</span>'); }
function fileLinks(fs, keys) { return '<span class="files">' + keys.filter(function (k) { return fs[k]; }).map(function (k) { return '<a href="' + esc(fs[k]) + '" target="_blank" rel="noopener">' + k + '</a>'; }).join('') + '</span>'; }
function pageLinks(m) { return '<a href="' + esc(m.url_zh) + '" target="_blank" rel="noopener">产品页</a> · <a href="' + esc(m.url_en) + '" target="_blank" rel="noopener">EN page</a>'; }
// Terrain presets: DEFAULT values shown in editable fields. They are NOT project data - verify against GB 50009-2012 section 8.2.1 and your site.
var TERRAIN = { A: { K: 1.284, alpha: 0.24, zmin: 5 }, B: { K: 1.0, alpha: 0.30, zmin: 10 }, C: { K: 0.544, alpha: 0.44, zmin: 15 }, D: { K: 0.262, alpha: 0.60, zmin: 30 } };
function applyTerrain() { var t = TERRAIN[$('#terr').value]; $('#K').value = t.K; $('#alpha').value = t.alpha; $('#zmin').value = t.zmin; }

fetch('data/models.json').then(function (r) { return r.json(); }).then(function (d) { D = d; $('#gen').textContent = d.generation; applyTerrain(); run(); });
function run() { if (!D) return;
  var req = { type: $('#ty').value, arm: +$('#arm').value, area: +$('#area').value, v0: +$('#v0').value, K: +$('#K').value, alpha: +$('#alpha').value, zmin: +$('#zmin').value, bz: +$('#bz').value, ma: +$('#ma').value };
  var by = {}; D.poles.forEach(function (m) { by[m.code] = m; });
  var rows = C.evaluate(D.poles, req);
  $('#out').innerHTML = '<table><tr><th>型号 Model</th><th>类别</th><th>杆高 m</th><th>悬臂 m</th><th>壁厚 mm</th><th>设计风速 m/s</th><th>挂载迎风面积 m²</th><th>挂载风荷载弯矩 Mk kN·m</th><th>悬臂≥需求</th><th>风速≥需求</th><th>面积≤额定</th><th>基础预埋接口 Foundation embed</th><th>图纸 Files</th></tr>' +
  rows.map(function (r) { var m = by[r.code], p = m.p, s = m.structure || {};
    return '<tr><td><b>' + m.code + '</b><br>' + esc(m.name_zh) + '<br>' + pageLinks(m) + '</td><td>' + esc(m.category) + '</td><td>' + p.height + '</td><td>' + (p.arm === undefined ? '-' : p.arm) + '</td><td>' + (p.wall === undefined ? '-' : p.wall) + '</td><td>' + (p.wind === undefined ? '-' : p.wind) + '</td><td>' + (p.wind_area === undefined ? '-' : p.wind_area) + '</td><td>' + f2(r.Mk) + '</td><td>' + okb(r.cA) + '</td><td>' + okb(r.cW) + '</td><td>' + okb(r.cS) + '</td>' +
    '<td>法兰 ' + p.flange + ' mm；' + p.bolt_count + '×M' + p.bolt_dia + '，分布圆 ' + (p.bolt_circle === undefined ? '-' : p.bolt_circle) + ' mm；埋深 ' + (p.anchor_embed === undefined ? '-' : p.anchor_embed) + ' mm；' + esc(p.anchor_grade || '') + (s.foundW ? '；参考基础 ' + s.foundW + '×' + s.foundH + ' mm' : '') + '</td><td>' + fileLinks(m.files, ['anchor-template.dxf', 'outline.dxf', 'load-calc.xlsx', 'interface-spec.xlsx', 'zh.pdf']) + '</td></tr>'; }).join('') + '</table>' +
  '<h3>可挂载设备 Mountable devices (LLD-* from langlide.com)</h3><table><tr><th>型号</th><th>名称</th><th>标准</th><th>设计风速 m/s</th><th>迎风面积 m²</th><th>文件</th></tr>' +
  D.attachments.map(function (m) { return '<tr><td>' + m.code + '</td><td>' + esc(m.name_zh) + '<br>' + pageLinks(m) + '</td><td>' + esc(m.standard_zh) + '</td><td>' + (m.p.wind === undefined ? '-' : m.p.wind) + '</td><td>' + (m.p.wind_area === undefined ? '-' : m.p.wind_area) + '</td><td>' + fileLinks(m.files, ['outline.dxf', 'zh.pdf', 'load-calc.xlsx']) + '</td></tr>'; }).join('') + '</table>' +
  '<p class="warn">候选规则：悬臂、设计风速、挂载迎风面积三项均满足 langlide.com 公布参数。挂载风荷载按 GB 50009 初估；v0、地貌系数、βz、μs 均为用户输入。杆身与基础须按 JTG D81 / GB 50017 / GB 50007 由设计院复核。</p>'; }
document.addEventListener('change', function (e) { if (e.target.id === 'terr') applyTerrain(); run(); });
document.addEventListener('input', run);
})();
