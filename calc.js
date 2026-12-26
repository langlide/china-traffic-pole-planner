/* LANGLIDE China traffic pole planner - pure selection core (browser + node). Preliminary estimate only. */
(function (root) {
  'use strict';
  var VERSION = '1.1.15';
  function w0FromV(v) { return v * v / 1600; }               // GB 50009-2012 appendix E
  function muZ(z, K, alpha, zmin) { return K * Math.pow(Math.max(z, zmin) / 10, alpha); } // K, alpha, zmin are user inputs
  // poles: [{code, category, p:{height, arm, wind, wind_area}}]; req: {type, arm, area, v0, K, alpha, zmin, bz, ma}
  function evaluate(poles, req) {
    var w0 = w0FromV(req.v0);
    var rows = poles.filter(function (m) { return !req.type || req.type === 'all' || m.category === req.type; }).map(function (m) {
      var p = m.p, Fa = req.bz * req.ma * muZ(p.height, req.K, req.alpha, req.zmin) * w0 * req.area;
      var cA = (p.arm || 0) >= req.arm, cW = (p.wind || 0) >= req.v0, cS = req.area <= (p.wind_area || 0);
      return { code: m.code, Mk: Fa * p.height, Fa: Fa, cA: cA, cW: cW, cS: cS, all: cA && cW && cS, arm: p.arm || 0 };
    });
    rows.sort(function (a, b) { return (b.all - a.all) || (a.arm - b.arm) || (a.code < b.code ? -1 : 1); });
    return rows;
  }
  var api = { VERSION: VERSION, w0FromV: w0FromV, muZ: muZ, evaluate: evaluate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LangCalc = api;
})(typeof window !== 'undefined' ? window : this);
