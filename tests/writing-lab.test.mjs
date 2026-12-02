import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const indexHtml = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
const voiceJs = await readFile(new URL('../public/speaking-voice.js', import.meta.url), 'utf8');
const syncJs = await readFile(new URL('../public/sync.js', import.meta.url), 'utf8');
const contentSrc = await readFile(new URL('../public/writing-content.js', import.meta.url), 'utf8');
const practiceSrc = await readFile(new URL('../public/writing-practice.js', import.meta.url), 'utf8');
const labSrc = await readFile(new URL('../public/writing-lab.js', import.meta.url), 'utf8');
const wrangler = await readFile(new URL('../wrangler.toml', import.meta.url), 'utf8');

const win = {};
new Function('window', contentSrc)(win);
new Function('window', practiceSrc)(win);
const PX = win.SpeakwiseWritingPractice;
const D = win.SpeakwiseWritingData;
const labWin = { SpeakwiseWritingData: D, SpeakwiseWritingPractice: PX };
const noop = () => {};
new Function('window', 'document', 'location', 'localStorage', labSrc)(labWin, { addEventListener: noop, querySelector: () => null, getElementById: () => null }, { origin: 'https://x.example', protocol: 'https:', hostname: 'x.example' }, { getItem: () => null });
const { analyze } = labWin.SpeakwiseWriting;

test('Writing Lab content is complete and internally consistent', () => {
  assert.ok(D.lessons.length >= 18);
  assert.ok(D.drills.length >= 60);
  assert.equal(D.task1.length, 9);
  assert.equal(D.task2.length, 17);
  const ids = new Set();
  for (const d of D.drills) {
    assert.ok(!ids.has(d.id), 'duplicate drill ' + d.id); ids.add(d.id);
    assert.ok(d.options.length >= 2 && d.answer >= 0 && d.answer < d.options.length, d.id);
    assert.equal(new Set(d.options).size, d.options.length, 'duplicate option in ' + d.id);
    assert.ok(D.skills[d.skill] && D.criteria[d.crit] && (d.task === 1 || d.task === 2), d.id);
    assert.ok(d.explain && d.explain.length > 15, 'explanation for ' + d.id);
  }
  const lessonIds = new Set();
  for (const l of D.lessons) {
    assert.ok(!lessonIds.has(l.id)); lessonIds.add(l.id);
    assert.ok(l.title && l.summary && l.blocks.length >= 2, l.id);
    for (const b of l.blocks) if (b.t === 'table') for (const r of b.rows) assert.equal(r.length, b.head.length, l.id + ' table row width');
  }
  const kinds = new Set(D.task1.map(p => p.kind));
  for (const k of ['line', 'bar', 'pie', 'table', 'process', 'map', 'letter']) assert.ok(kinds.has(k), 'Task 1 kind ' + k);
  const types = new Set(D.task2.map(p => p.type));
  for (const k of Object.keys(D.task2Types)) assert.ok(types.has(k), 'Task 2 type ' + k);
  for (const p of D.task1.filter(x => x.chart)) assert.ok(p.chart.type, p.id);
  for (const needed of ['t1-overview', 't1-intro', 't1-trends', 't2-grammar', 't2-cohesion', 't2-body', 't2-types', 'criteria']) assert.ok(lessonIds.has(needed), needed);
});

test('line and bar chart data are valid (equal lengths, numbers only)', () => {
  for (const p of D.task1.filter(x => x.chart && (x.chart.type === 'line' || x.chart.type === 'bar'))) {
    for (const s of p.chart.series) { assert.equal(s.values.length, p.chart.x.length, p.id + ' ' + s.name); assert.ok(s.values.every(Number.isFinite)); }
  }
  for (const p of D.task1.filter(x => x.chart && x.chart.type === 'pie')) for (const c of p.chart.charts) assert.equal(c.slices.reduce((a, s) => a + s[1], 0), 100, p.id + ' ' + c.title);
});

const T1 = { ...D.task1[0], task: 1 };
const T2 = { ...D.task2[0], task: 2 };
const status = (res, title) => (res.checks.find(c => c.title === title) || {}).status;

test('quick check: Task 1 needs an overview, no opinions and no copied introduction', () => {
  const noOverview = 'The line graph compares household internet access in three nations from 2000 to 2020.\n\nIn 2000 Country A had 10 percent and Country B had 5 percent. In 2005 Country A had 30 percent and Country B had 15 percent.\n\nI think the internet is very important for everyone because it helps people.';
  const res = analyze(noOverview, T1);
  assert.equal(status(res, 'Chưa thấy overview'), 'bad');
  assert.equal(status(res, 'Có ý kiến cá nhân'), 'bad');
  assert.equal(status(res, 'Chưa đủ số từ'), 'bad');
  const copied = analyze(T1.question + '\n\nOverall, access rose.', T1);
  assert.equal(status(copied, 'Mở bài chép đề'), 'bad');
  const withOverview = analyze('The graph illustrates access.\n\nOverall, access rose in all three countries, while Country C stayed stable.\n\nCountry A rose from 10% to 88%.', T1);
  assert.equal(status(withOverview, 'Có dấu hiệu của overview'), 'ok');
});

test('quick check: Task 2 looks for a position, a conclusion, examples and informal language', () => {
  const essay = 'It is sometimes argued that governments should fund every degree. I partly agree with this view.\n\nOne benefit is equal opportunity. For instance, a talented student from a poor family can study without debt. However, the cost is high; however, taxes would rise; however, quality may fall.\n\nA second issue is cost. For example, kids from rich families often do not need help. A lot of people think it is unfair. It\'s a real problem.\n\nIn conclusion, I partly agree that free education helps society.';
  const res = analyze(essay, T2);
  assert.equal(status(res, 'Có dấu hiệu nêu quan điểm'), 'ok');
  assert.equal(status(res, 'Có kết bài'), 'ok');
  assert.equal(status(res, 'Ví dụ minh họa'), 'ok');
  assert.equal(status(res, 'Lặp một từ nối nhiều lần'), 'warn');
  assert.equal(status(res, 'Có viết tắt'), 'warn');
  assert.equal(status(res, 'Từ ngữ thân mật'), 'warn');
  assert.equal(res.paragraphs, 4);
  const noPosition = analyze('Education is important.\n\nMany people study.\n\nSchools exist.\n\nThat is all.', T2);
  assert.equal(status(noPosition, 'Chưa thấy quan điểm rõ'), 'warn');
  assert.equal(status(noPosition, 'Chưa đủ số từ'), 'bad');
});

test('quick check: letters need a greeting, a closing and a matching pair', () => {
  const letter = { ...D.task1.find(p => p.kind === 'letter' && p.tone === 'formal'), task: 1 };
  const good = analyze('Dear Sir or Madam,\n\nI am writing to complain about a damaged product that I bought last week.\n\nI would like a full refund.\n\nYours faithfully,\nAn Nguyen', letter);
  assert.equal(status(good, 'Có lời chào và lời kết'), 'ok');
  const mismatch = analyze('Dear Sir or Madam,\n\nI am writing to complain.\n\nYours sincerely,\nAn', letter);
  assert.equal(status(mismatch, 'Cặp mở và kết chưa khớp'), 'warn');
  const bare = analyze('I want my money back.', letter);
  assert.equal(status(bare, 'Thiếu lời chào mở thư'), 'bad');
});

test('Writing Lab is wired into navigation, routing, rendering and storage', () => {
  assert.match(indexHtml, /data-nav="writingLab"><span data-icon="edit"><\/span> Writing Lab/);
  assert.match(indexHtml, /<button type="button" data-nav="writingLab">/);
  assert.match(indexHtml, /if\(ui\.view==='writingLab'\)return '\/writing-lab'/);
  assert.match(indexHtml, /else if\(main==='writing-lab'\)\{goView\('writingLab'/);
  assert.match(indexHtml, /ui\.view==='writingLab'\?\(window\.SpeakwiseWriting\?window\.SpeakwiseWriting\.page\(\)/);
  assert.match(indexHtml, /window\.SpeakwiseWriting\.afterRender\(\)/);
  assert.match(indexHtml, /window\.SpeakwiseApp=\{store:/);
  assert.match(indexHtml, /writing:\(saved\.writing&&typeof saved\.writing==='object'/);
  assert.match(indexHtml, /<script src="writing-content\.js\?v=1"><\/script>\s*<script src="writing-practice\.js\?v=1"><\/script>\s*<script src="writing-lab\.js\?v=2"><\/script>/);
  assert.match(indexHtml, /\.sw-mobile-nav\{grid-template-columns:repeat\(5/);
});

test('Speaking Lab is voice only: no text chat, no Text/Voice switch, collocations stay', () => {
  for (const gone of ['speakingForm', 'startSpeakingChat', 'sendSpeakingTurn', 'startSpeakingConversation', 'speakSpeakingReply', 'speakingStarter']) assert.ok(!indexHtml.includes(gone), gone + ' should be removed');
  assert.ok(!indexHtml.includes('class="sw-sl-composer'), 'the text composer markup is gone');
  assert.ok(!voiceJs.includes('data-swv="text-mode"') && !voiceJs.includes('swv-switch'));
  assert.ok(!voiceJs.includes('Text Mode'));
  assert.match(voiceJs, /const s=\{mode:'voice',gated:false,/);
  assert.match(voiceJs, /data-swv="go-writing"|back\.dataset\.swv='go-writing'/);
  assert.match(voiceJs, /const gateAge=async\(\)=>/);
  assert.match(voiceJs, /const age=await ageState\(\);if\(!age\.verified\)/);
  assert.match(voiceJs, /SpeakwiseSpeaking\.newPractice\(\)/);
  assert.match(indexHtml, /<div class="sw-sl-chat-scroll" id="slChatScroll" hidden><\/div>/);
  assert.match(indexHtml, /Collocations Coach AI will help you use/);
});

test('Writing Lab calls the Worker with the learner token and the Worker route is registered', () => {
  assert.match(labSrc, /\/writing\/feedback/);
  assert.match(labSrc, /authorization: 'Bearer ' \+ token/);
  assert.match(syncJs, /getAccessToken/);
  assert.match(wrangler, /"\/writing\/feedback"/);
  assert.match(wrangler, /GEMINI_WRITING_MODEL/);
});

test('Writing Lab progress is saved and synced without the essays themselves', () => {
  assert.match(syncJs, /writing:\{\s*lessonsDone:/);
  assert.match(syncJs, /Writing Lab progress: a lesson stays learned/);
  const pushed = syncJs.slice(syncJs.indexOf('writing:{'), syncJs.indexOf('speakingUsed:Object.fromEntries'));
  assert.ok(!/attempts|drafts|\btext\b/.test(pushed), 'essays and drafts stay on the device');
});

test('spaced repetition: wrong answers return the same day, right answers go to longer boxes', () => {
  assert.match(labSrc, /const BOX_DAYS = \[0, 1, 3, 7, 14\]/);
  assert.match(labSrc, /else r\.box = 0;/);
  assert.match(labSrc, /r\.box = Math\.min\(BOX_DAYS\.length - 1, \(r\.box \|\| 0\) \+ 1\)/);
});

test('practice exercises: complete, unique, linked to lessons, and every model answer passes its own rules', () => {
  const X = PX.exercises;
  assert.ok(X.length >= 60);
  const types = new Set(X.map(e => e.type));
  assert.equal(types.size, Object.keys(PX.types).length, 'every exercise type has at least one exercise');
  const lessonIds = new Set(D.lessons.map(l => l.id));
  for (const [type, lessons] of Object.entries(PX.typeLessons)) { assert.ok(PX.types[type], type); for (const id of lessons) assert.ok(lessonIds.has(id), type + ' -> ' + id); }
  const ids = new Set();
  for (const ex of X) {
    assert.ok(!ids.has(ex.id), 'duplicate ' + ex.id); ids.add(ex.id);
    assert.ok(PX.types[ex.type] && PX.levels[ex.level] && [0, 1, 2].includes(ex.task), ex.id);
    assert.ok(ex.title && ex.ask && ex.hint && ex.model && ex.reqs.length >= 2 && ex.rules.length >= 2, ex.id + ' fields');
    assert.ok(Array.isArray(ex.words) && ex.words[0] < ex.words[1], ex.id + ' word range');
    for (const rule of ex.rules) { assert.ok(rule.l, ex.id + ' rule label'); if (rule.re) assert.doesNotThrow(() => new RegExp(rule.re, rule.f || 'i'), ex.id + ' ' + rule.l); }
    const res = PX.check(ex, ex.model);
    assert.ok(res.allOk, ex.id + ' model fails: ' + res.items.filter(i => !i.ok).map(i => i.label).join(' | '));
  }
});

test('practice checks reject untouched or copied text and accept other valid answers', () => {
  const get = id => PX.exercises.find(e => e.id === id);
  for (const ex of PX.exercises.filter(e => ['transform', 'combine', 'cohesion', 'correct', 'formal', 'hedging'].includes(e.type))) {
    assert.equal(PX.check(ex, PX.stimulusText(ex)).allOk, false, ex.id + ' must not pass when the given text is returned unchanged');
  }
  assert.equal(PX.check(get('p01'), get('p01').stim.text).allOk, false, 'copying the question fails');
  assert.ok(PX.check(get('p01'), 'The line chart illustrates how the share of households with internet access changed in three countries from 2000 until 2020.').allOk);
  assert.ok(PX.check(get('p09'), 'In general, all three countries saw a rise in internet access, while Country C was the highest at first but the slowest to grow.').allOk);
  assert.ok(PX.check(get('p41'), 'Were governments to invest more in rail, fewer people would drive.').allOk);
  assert.ok(PX.check(get('p42'), 'In spite of the high cost, many families choose private schools.').allOk);
  assert.equal(PX.check(get('p09'), 'Overall, in 2000 A had 10, in 2010 it had 45, in 2020 it had 88 and B went from 5 to 80.').allOk, false, 'too many numbers in an overview');
  assert.equal(PX.check(get('p42'), 'Despite of the high cost, many families choose private schools.').allOk, false);
});

test('Practice tab is wired: tab, lesson links, AI call, progress and sync', () => {
  assert.match(labSrc, /\['practice', 'Thực hành'\]/);
  assert.match(labSrc, /W\.tab === 'practice' \? practiceView\(\)/);
  assert.match(labSrc, /\/writing\/exercise-feedback/);
  assert.match(labSrc, /data-wl=\\"lessonPractice\\"|data-wl="lessonPractice"|lessonPractice/);
  assert.match(labSrc, /requirements: ex\.reqs, reference: ex\.model, answer: text/);
  assert.match(labSrc, /w\.exercises\[ex\.id\] = \{ n: /);
  assert.match(syncJs, /exercises:Object\.fromEntries/);
  assert.match(syncJs, /remoteWriting\.exercises/);
  const pushed = syncJs.slice(syncJs.indexOf('writing:{'), syncJs.indexOf('speakingUsed:Object.fromEntries'));
  assert.ok(!/exAnswers/.test(pushed), 'the learner\'s written answers stay on the device');
  assert.match(wrangler, /"\/writing\/exercise-feedback"/);
});

test('Task 1 map prompts are drawn from before/after data and get map-specific checks', () => {
  const map = D.task1.find(p => p.kind === 'map');
  assert.ok(map && map.chart.type === 'map' && map.chart.maps.length === 2);
  for (const m of map.chart.maps) assert.ok(m.title && m.features.length >= 3);
  assert.ok(D.checklists.map.length >= 4);
  assert.match(labSrc, /function mapChart\(chart\)/);
  assert.match(labSrc, /Map changes\. /);
  const res = analyze('The maps show a village in 2000 and 2020.\n\nOverall, the village became much more built up.\n\nIn the north, the farmland was replaced by a housing estate. The school in the centre was extended and a playground was added. The pond beside the road was filled in and a car park was built.', { ...map, task: 1 });
  assert.equal(status(res, 'Câu bị động quá khứ'), 'ok');
  assert.equal(status(res, 'Từ chỉ vị trí'), 'ok');
  assert.equal(status(res, 'Ít số liệu'), undefined, 'a map has no data points to count');
  assert.equal(status(res, 'Từ chỉ xu hướng'), undefined);
});

test('there are many essay prompts across all five Task 2 types', () => {
  const byType = {};
  for (const p of D.task2) byType[p.type] = (byType[p.type] || 0) + 1;
  for (const k of Object.keys(D.task2Types)) assert.ok(byType[k] >= 3, k + ' has at least 3 prompts');
  for (const p of D.task2) assert.ok(p.seeds && p.seeds.length >= 3 && p.question.length > 60, p.id);
});
