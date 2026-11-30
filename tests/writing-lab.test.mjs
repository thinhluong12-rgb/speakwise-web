import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const indexHtml = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
const voiceJs = await readFile(new URL('../public/speaking-voice.js', import.meta.url), 'utf8');
const syncJs = await readFile(new URL('../public/sync.js', import.meta.url), 'utf8');
const contentSrc = await readFile(new URL('../public/writing-content.js', import.meta.url), 'utf8');
const labSrc = await readFile(new URL('../public/writing-lab.js', import.meta.url), 'utf8');
const wrangler = await readFile(new URL('../wrangler.toml', import.meta.url), 'utf8');

const win = {};
new Function('window', contentSrc)(win);
const D = win.SpeakwiseWritingData;
const labWin = { SpeakwiseWritingData: D };
const noop = () => {};
new Function('window', 'document', 'location', 'localStorage', labSrc)(labWin, { addEventListener: noop, querySelector: () => null, getElementById: () => null }, { origin: 'https://x.example', protocol: 'https:', hostname: 'x.example' }, { getItem: () => null });
const { analyze } = labWin.SpeakwiseWriting;

test('Writing Lab content is complete and internally consistent', () => {
  assert.ok(D.lessons.length >= 18);
  assert.ok(D.drills.length >= 60);
  assert.equal(D.task1.length, 8);
  assert.equal(D.task2.length, 12);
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
  for (const k of ['line', 'bar', 'pie', 'table', 'process', 'letter']) assert.ok(kinds.has(k), 'Task 1 kind ' + k);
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
  assert.match(indexHtml, /<script src="writing-content\.js\?v=1"><\/script>\s*<script src="writing-lab\.js\?v=1"><\/script>/);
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
