#!/usr/bin/env node
// Golden regression tests. Fixtures (model parameters + inputs + frozen expected outputs) live in golden.json.
// Run: node tests/golden.test.js   (exit code 1 on any mismatch)
'use strict';
var fs = require('fs'), path = require('path');
var calc = require('../calc.js'), G = JSON.parse(fs.readFileSync(path.join(__dirname, 'golden.json'), 'utf8'));
var fail = 0, pass = 0;
function close(a, b) { if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)); return a === b; }
function cmp(a, b, p) {
  if (a !== null && typeof a === 'object' && b !== null && typeof b === 'object') {
    var ks = Object.keys(b); for (var i = 0; i < ks.length; i++) { if (!cmp(a[ks[i]], b[ks[i]], p + '.' + ks[i])) return false; }
    return Array.isArray(b) ? a.length === b.length : true;
  }
  if (!close(a, b)) { console.log('  MISMATCH ' + p + ': got ' + JSON.stringify(a) + ' expected ' + JSON.stringify(b)); return false; }
  return true;
}
function run(c) { return require('./run_case.js')(calc, c); }
if (calc.VERSION !== G.version) { console.log('FAIL version ' + calc.VERSION + ' != ' + G.version); fail++; }
G.cases.forEach(function (c) { var ok = cmp(run(c), c.expected, c.name); console.log((ok ? 'PASS ' : 'FAIL ') + c.name); ok ? pass++ : fail++; });
G.assertions.forEach(function (a) { var got = require('./run_case.js').assert(calc, a); var ok = close(got, a.expected); console.log((ok ? 'PASS ' : 'FAIL ') + 'assert ' + a.name + (ok ? '' : ' got ' + got)); ok ? pass++ : fail++; });
console.log('golden tests: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
