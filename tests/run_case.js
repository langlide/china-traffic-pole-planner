'use strict';
module.exports = function (calc, c) { return { rows: calc.evaluate(c.poles, c.inputs).map(function (r) { return { code: r.code, all: r.all, cA: r.cA, cW: r.cW, cS: r.cS, Mk: r.Mk }; }) }; };
module.exports.assert = function (calc, a) { if (a.fn === 'w0FromV') return calc.w0FromV(a.args[0]); if (a.fn === 'muZ') return calc.muZ.apply(null, a.args); throw new Error('unknown ' + a.fn); };
