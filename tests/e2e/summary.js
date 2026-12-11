// test-results/results.json → GitHub Actions 요약(한국어 표). 사용: node summary.js
const fs = require('fs');
const r = JSON.parse(fs.readFileSync(__dirname + '/test-results/results.json', 'utf8'));
const rows = [];
const walk = (suite, trail) => {
  (suite.specs || []).forEach(sp => sp.tests.forEach(t => {
    const res = t.results[t.results.length - 1] || {};
    const st = t.status === 'skipped' ? '건너뜀' : (t.status === 'expected' ? '통과' : '실패');
    const ready = (t.annotations || []).concat(res.annotations || []).filter(a => /준비 시간/.test(a.type)).map(a => a.description)[0] || '';
    rows.push([t.projectName, [...trail, sp.title].filter(Boolean).join(' › '), st, ((res.duration || 0) / 1000).toFixed(1), ready]);
  }));
  (suite.suites || []).forEach(s => walk(s, [...trail, s.title.endsWith('.js') ? '' : s.title]));
};
r.suites.forEach(s => walk(s, []));
const n = k => rows.filter(x => x[2] === k).length;
console.log(`## 회귀 시험 결과\n\n통과 ${n('통과')} · 실패 ${n('실패')} · 건너뜀 ${n('건너뜀')}\n`);
console.log('| 화면 | 시험 | 결과 | 걸린 초 | 게임 준비(ms) |\n| --- | --- | --- | --- | --- |');
rows.filter(x => x[2] !== '건너뜀').forEach(x => console.log('| ' + x.join(' | ') + ' |'));
