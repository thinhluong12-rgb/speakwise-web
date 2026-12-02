/* SpeakWise Writing Lab: IELTS Writing Task 1 and Task 2 techniques, drills, practice and AI feedback. */
(function () {
  'use strict';
  const D = window.SpeakwiseWritingData;
  if (!D) return;
  const PX = window.SpeakwiseWritingPractice || { exercises: [], types: {}, typeLessons: {}, levels: {}, check: () => ({ items: [], allOk: false, words: 0 }), stimulusText: () => '' };

  const app = () => window.SpeakwiseApp || {};
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rich = v => esc(v).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const icon = (name) => { try { return app().icon ? app().icon(name) : ''; } catch (_) { return ''; } };
  const $ = (sel, root) => (root || document).querySelector(sel);
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const DAY = 86400000;
  const BOX_DAYS = [0, 1, 3, 7, 14];

  /* ---------- state ---------- */
  const W = {
    tab: 'learn', task: 'all', lesson: null, drillSkill: 'all', session: null,
    pickTask: 1, pickKind: 'all', promptId: null, busy: false, result: null,
    pxTask: 'all', pxType: 'all', pxLesson: null, exId: null, exResult: null, exBusy: false,
    attemptId: null, timer: { left: 0, running: false, id: null, promptId: null }
  };

  function wdata() {
    const st = app().store ? app().store() : {};
    if (!st.writing || typeof st.writing !== 'object') st.writing = {};
    const w = st.writing;
    if (!w.lessonsDone || typeof w.lessonsDone !== 'object') w.lessonsDone = {};
    if (!w.drills || typeof w.drills !== 'object') w.drills = {};
    if (!Array.isArray(w.attempts)) w.attempts = [];
    if (!w.drafts || typeof w.drafts !== 'object') w.drafts = {};
    if (!w.checks || typeof w.checks !== 'object') w.checks = {};
    if (!w.exercises || typeof w.exercises !== 'object') w.exercises = {};
    if (!w.exAnswers || typeof w.exAnswers !== 'object') w.exAnswers = {};
    return w;
  }
  const persist = () => { try { app().save && app().save(); } catch (_) { /* ignore */ } };
  const tell = msg => { try { app().toast && app().toast(msg); } catch (_) { /* ignore */ } };
  const isActive = () => { try { return app().view && app().view() === 'writingLab'; } catch (_) { return false; } };
  const redraw = () => { try { app().render && app().render(); } catch (_) { /* ignore */ } };

  /* ---------- helpers ---------- */
  const allPrompts = () => [...D.task1.map(p => ({ ...p, task: 1 })), ...D.task2.map(p => ({ ...p, task: 2 }))];
  const findPrompt = id => allPrompts().find(p => p.id === id) || null;
  const countWords = t => String(t || '').trim().split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
  const fmtDate = iso => { try { return new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }); } catch (_) { return ''; } };
  const fmtTime = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const bandText = n => (Number.isFinite(n) ? (Math.round(n * 2) / 2).toFixed(1) : '–');

  /* ---------- charts ---------- */
  const PALETTE = ['#1d8a77', '#2c72b4', '#d9822b', '#8a5fbf', '#c0475b', '#5b8c3a'];
  function niceMax(v) {
    const exp = Math.pow(10, Math.floor(Math.log10(Math.max(1, v))));
    const f = v / exp;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * exp;
  }
  function axisChart(chart, kind) {
    const W0 = 640, H0 = 310, ml = 58, mr = 16, mt = 16, mb = 52;
    const iw = W0 - ml - mr, ih = H0 - mt - mb;
    const maxV = niceMax(Math.max(...chart.series.flatMap(s => s.values)) * 1.05);
    const y = v => mt + ih - (v / maxV) * ih;
    let out = '<svg viewBox="0 0 ' + W0 + ' ' + H0 + '" class="wl-chart-svg" role="img" aria-label="' + esc(chart.yLabel || 'Chart') + '">';
    for (let i = 0; i <= 5; i++) {
      const val = maxV * i / 5, yy = y(val);
      out += '<line x1="' + ml + '" y1="' + yy + '" x2="' + (W0 - mr) + '" y2="' + yy + '" stroke="#e1ebe7"/><text x="' + (ml - 8) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="12" fill="#6b8a80">' + (Math.round(val * 10) / 10) + '</text>';
    }
    const n = chart.x.length;
    if (kind === 'line') {
      const step = n > 1 ? iw / (n - 1) : iw;
      chart.series.forEach((s, si) => {
        const pts = s.values.map((v, i) => [ml + i * step, y(v)]);
        out += '<polyline fill="none" stroke="' + PALETTE[si % PALETTE.length] + '" stroke-width="2.6" stroke-linejoin="round" points="' + pts.map(p => p.join(',')).join(' ') + '"/>';
        pts.forEach(p => { out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.6" fill="#fff" stroke="' + PALETTE[si % PALETTE.length] + '" stroke-width="2"/>'; });
      });
      chart.x.forEach((label, i) => { out += '<text x="' + (ml + i * step) + '" y="' + (H0 - mb + 20) + '" text-anchor="middle" font-size="12.5" fill="#43625a">' + esc(label) + '</text>'; });
    } else {
      const group = iw / n, ns = chart.series.length, bw = Math.min(34, (group * 0.72) / ns);
      chart.x.forEach((label, gi) => {
        const gx = ml + gi * group + (group - bw * ns) / 2;
        chart.series.forEach((s, si) => {
          const v = s.values[gi], by = y(v);
          out += '<rect x="' + (gx + si * bw) + '" y="' + by + '" width="' + (bw - 2) + '" height="' + (mt + ih - by) + '" rx="3" fill="' + PALETTE[si % PALETTE.length] + '"/>';
        });
        out += '<text x="' + (ml + gi * group + group / 2) + '" y="' + (H0 - mb + 20) + '" text-anchor="middle" font-size="12.5" fill="#43625a">' + esc(label) + '</text>';
      });
    }
    out += '<text x="14" y="' + (mt + ih / 2) + '" font-size="12" fill="#6b8a80" transform="rotate(-90 14 ' + (mt + ih / 2) + ')" text-anchor="middle">' + esc(chart.yLabel || '') + '</text>';
    out += '</svg>';
    const legend = chart.series.length > 1 || kind === 'bar'
      ? '<div class="wl-legend">' + chart.series.map((s, i) => '<span><i style="background:' + PALETTE[i % PALETTE.length] + '"></i>' + esc(s.name) + '</span>').join('') + '</div>' : '';
    return out + legend;
  }
  function pieChart(chart) {
    return '<div class="wl-pies">' + chart.charts.map(c => {
      const total = c.slices.reduce((a, s) => a + s[1], 0);
      let angle = -Math.PI / 2, paths = '';
      c.slices.forEach((s, i) => {
        const a2 = angle + (s[1] / total) * Math.PI * 2, r = 80, cx = 100, cy = 100;
        const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle), x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
        paths += '<path d="M' + cx + ',' + cy + ' L' + x1 + ',' + y1 + ' A' + r + ',' + r + ' 0 ' + (a2 - angle > Math.PI ? 1 : 0) + ' 1 ' + x2 + ',' + y2 + ' Z" fill="' + PALETTE[i % PALETTE.length] + '" stroke="#fff" stroke-width="2"/>';
        angle = a2;
      });
      return '<figure class="wl-pie"><svg viewBox="0 0 200 200" role="img" aria-label="Pie chart ' + esc(c.title) + '">' + paths + '<circle cx="100" cy="100" r="34" fill="#fff"/></svg><figcaption><strong>' + esc(c.title) + '</strong>' +
        c.slices.map((s, i) => '<span><i style="background:' + PALETTE[i % PALETTE.length] + '"></i>' + esc(s[0]) + ' ' + s[1] + '%</span>').join('') + '</figcaption></figure>';
    }).join('') + '</div>';
  }
  function tableChart(chart) {
    return '<div class="wl-table-wrap"><table class="wl-table"><thead><tr>' + chart.head.map(x => '<th>' + esc(x) + '</th>').join('') + '</tr></thead><tbody>' +
      chart.rows.map(r => '<tr>' + r.map((c, i) => (i ? '<td>' : '<th scope="row">') + esc(c) + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</tbody></table></div>' +
      (chart.unit ? '<p class="wl-unit">Đơn vị: ' + esc(chart.unit) + '</p>' : '');
  }
  function processChart(chart) {
    return '<ol class="wl-process">' + chart.steps.map((s, i) => '<li><span>' + (i + 1) + '</span><p>' + esc(s) + '</p></li>').join('') + '</ol>';
  }
  function mapChart(chart) {
    return '<div class="wl-maps">' + chart.maps.map(m => '<div class="wl-map"><h4>' + esc(m.title) + '</h4><ul>' + m.features.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul></div>').join('<span class="wl-map-arrow" aria-hidden="true">→</span>') + '</div>';
  }
  function chartHtml(prompt) {
    const c = prompt.chart;
    if (!c) return '';
    if (c.type === 'line' || c.type === 'bar') return '<figure class="wl-chart">' + axisChart(c, c.type) + '</figure>';
    if (c.type === 'pie') return '<figure class="wl-chart">' + pieChart(c) + '</figure>';
    if (c.type === 'table') return '<figure class="wl-chart">' + tableChart(c) + '</figure>';
    if (c.type === 'process') return '<figure class="wl-chart">' + processChart(c) + '</figure>';
    if (c.type === 'map') return '<figure class="wl-chart">' + mapChart(c) + '</figure>';
    return '';
  }
  /* Plain-text description of the data. It is sent to the AI so that it can check the learner's accuracy. */
  function chartSummary(prompt) {
    const c = prompt.chart;
    if (!c) return '';
    if (c.type === 'line' || c.type === 'bar') return (c.yLabel || '') + '. Categories: ' + c.x.join(', ') + '. ' + c.series.map(s => s.name + ': ' + s.values.join(', ')).join('. ') + '.';
    if (c.type === 'pie') return c.charts.map(x => x.title + ': ' + x.slices.map(s => s[0] + ' ' + s[1] + '%').join(', ')).join('. ') + '.';
    if (c.type === 'table') return (c.unit ? c.unit + '. ' : '') + c.head.join(' | ') + '. ' + c.rows.map(r => r.join(' | ')).join('. ') + '.';
    if (c.type === 'map') return 'Map changes. ' + c.maps.map(m => m.title + ': ' + m.features.join('; ')).join('. ') + '.';
    if (c.type === 'process') return 'Process steps: ' + c.steps.map((s, i) => (i + 1) + ') ' + s).join('; ') + '.';
    return '';
  }

  /* ---------- quick offline analysis ---------- */
  const STOP = new Set('the a an and or but of to in on at for with by from as is are was were be been being it its this that these those there their they them he she his her we our you your i not no so if than then also can could may might will would should have has had do does did more most much many some any all other such into over under about between among through during per which who whom whose what when where while whereas although because since'.split(' '));
  const LINKERS = ['however', 'moreover', 'furthermore', 'in addition', 'additionally', 'nevertheless', 'therefore', 'consequently', 'as a result', 'thus', 'for instance', 'for example', 'in contrast', 'on the other hand', 'in conclusion', 'to sum up', 'overall', 'in general', 'what is more', 'admittedly', 'similarly', 'likewise', 'meanwhile', 'subsequently', 'finally', 'firstly', 'secondly', 'thirdly', 'in particular', 'by contrast'];
  const TREND_WORDS = ['rose', 'rise', 'rises', 'increase', 'increased', 'grew', 'growth', 'climbed', 'soared', 'surged', 'rocketed', 'fell', 'fall', 'declined', 'decline', 'dropped', 'decreased', 'plunged', 'remained', 'stable', 'fluctuated', 'peaked', 'levelled', 'leveled'];

  function analyze(text, prompt) {
    const checks = [];
    const add = (status, title, detail, crit) => checks.push({ status, title, detail, crit });
    const t = String(text || '').trim();
    const words = countWords(t);
    const lower = t.toLowerCase();
    let paras = t.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
    if (paras.length < 2) paras = t.split(/\n/).map(s => s.trim()).filter(Boolean);
    const sentences = t.split(/(?<=[.!?])\s+(?=[A-Z0-9“"'(])/).map(s => s.trim()).filter(s => countWords(s) > 0);
    const lens = sentences.map(countWords);
    const avgLen = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 0;
    const task = prompt.task, min = prompt.minWords || (task === 1 ? 150 : 250);
    const isLetter = prompt.kind === 'letter', isProcess = prompt.kind === 'process', isMap = prompt.kind === 'map';

    // length
    if (words < min) add('bad', 'Chưa đủ số từ', 'Bài có ' + words + ' từ, cần tối thiểu ' + min + ' từ. Thiếu từ sẽ bị trừ điểm Task ' + (task === 1 ? 'Achievement' : 'Response') + '.', 'ta');
    else if (words > min + (task === 1 ? 90 : 140)) add('warn', 'Bài khá dài', 'Bài có ' + words + ' từ. Viết dài hơn không được thêm điểm và tốn thời gian soát lỗi. Ưu tiên chất lượng.', 'ta');
    else add('ok', 'Số từ phù hợp', words + ' từ (tối thiểu ' + min + ').', 'ta');

    // paragraphs
    const wantMin = isLetter ? 3 : task === 1 ? 3 : 4, wantMax = isLetter ? 6 : task === 1 ? 5 : 6;
    if (paras.length < wantMin) add('bad', 'Chia đoạn chưa rõ', 'Bài có ' + paras.length + ' đoạn. Nên có ' + (isLetter ? 'ít nhất 3 đoạn' : task === 1 ? '4 đoạn (mở bài, overview, hai thân bài)' : '4 đến 5 đoạn') + ' và cách nhau bằng một dòng trống.', 'cc');
    else if (paras.length > wantMax) add('warn', 'Chia đoạn hơi vụn', 'Bài có ' + paras.length + ' đoạn. Hãy gộp các ý cùng chủ đề.', 'cc');
    else add('ok', 'Chia đoạn hợp lý', paras.length + ' đoạn.', 'cc');

    // intro copying
    if (!isLetter && paras.length && words >= 20) {
      const tok = s => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
      const grams = arr => { const g = new Set(); for (let i = 0; i + 3 < arr.length; i++) g.add(arr.slice(i, i + 4).join(' ')); return g; };
      const pg = grams(tok(prompt.question)), ig = grams(tok(paras[0]));
      let hit = 0; ig.forEach(g => { if (pg.has(g)) hit++; });
      const ratio = ig.size ? hit / ig.size : 0;
      if (ratio > 0.4) add('bad', 'Mở bài chép đề', 'Khoảng ' + Math.round(ratio * 100) + '% cụm trong mở bài trùng với đề. Hãy paraphrase bằng từ và cấu trúc khác. Phần chép lại không được tính vào điểm.', 'lr');
      else if (ratio > 0.2) add('warn', 'Mở bài còn gần với đề', 'Một phần đáng kể trùng với đề. Hãy đổi thêm từ vựng và cấu trúc.', 'lr');
      else add('ok', 'Mở bài đã paraphrase', 'Mở bài khác đề đủ nhiều.', 'lr');
    }

    if (isLetter) {
      if (!/^\s*dear\b/i.test(t)) add('bad', 'Thiếu lời chào mở thư', 'Thư cần bắt đầu bằng Dear ...,', 'cc');
      const closing = /(yours\s+(faithfully|sincerely|truly)|best wishes|kind regards|regards|warm wishes|see you soon|love)/i.test(t);
      if (!closing) add('bad', 'Thiếu lời kết thư', 'Hãy kết thư đúng giọng văn (Yours faithfully, Yours sincerely, Best wishes).', 'cc');
      else add('ok', 'Có lời chào và lời kết', 'Nhớ chọn đúng cặp: Dear Sir or Madam với Yours faithfully; Dear Mr Brown với Yours sincerely.', 'cc');
      if (/dear\s+(sir|madam)/i.test(t) && /yours\s+sincerely/i.test(t)) add('warn', 'Cặp mở và kết chưa khớp', 'Dear Sir or Madam đi với Yours faithfully.', 'cc');
      if (!/i\s+am\s+writing|i\s+wanted\s+to\s+write|i\s+am\s+writing\s+to|just\s+writing|thank\s+you\s+for|it\s+was\s+great/i.test(t)) add('warn', 'Chưa nêu rõ lý do viết thư', 'Câu đầu nên nói ngay mục đích (I am writing to ...).', 'ta');
    } else if (task === 1) {
      const overview = /\b(overall|in general|generally speaking|it is (clear|evident|apparent|noticeable|obvious) that|as a general trend|on the whole|in summary|to summari[sz]e|the most (striking|noticeable) (feature|point))\b/i.test(t);
      if (overview) add('ok', 'Có dấu hiệu của overview', 'Nhớ đảm bảo overview nêu xu hướng chính, không lặp số liệu chi tiết.', 'ta');
      else add('bad', 'Chưa thấy overview', 'Không thấy cụm như Overall, In general, It is clear that. Thiếu overview thường khiến Task Achievement bị giới hạn khoảng band 5.', 'ta');
      if (/\b(i think|in my opinion|i believe|i feel|i would say|i suggest|i recommend)\b/i.test(t)) add('bad', 'Có ý kiến cá nhân', 'Task 1 chỉ mô tả dữ liệu, không nêu ý kiến.', 'ta');
      if (!isProcess && /\b(because|due to|owing to|as a result of|this is because|the reason)\b/i.test(t)) add('warn', 'Có vẻ đang giải thích nguyên nhân', 'Task 1 không cần giải thích vì sao số liệu thay đổi, trừ khi đề cung cấp thông tin đó.', 'ta');
      if (isMap) {
        const passive = (t.match(/\b(was|were|had been)\s+\w+(ed|en|t)\b/gi) || []).length;
        const place = (lower.match(/\b(north|south|east|west|centre|center|beside|next to|adjacent|near|opposite|in the middle|corner)\b/g) || []).length;
        add(passive >= 3 ? 'ok' : 'warn', 'Câu bị động quá khứ', 'Có khoảng ' + passive + ' cấu trúc bị động quá khứ (was replaced, was built...). Nên dùng để mô tả thay đổi.', 'gra');
        add(place >= 3 ? 'ok' : 'warn', 'Từ chỉ vị trí', 'Có ' + place + ' từ chỉ vị trí (north, beside, in the centre...). Hãy nói rõ thay đổi diễn ra ở đâu.', 'lr');
      } else if (isProcess) {
        const passive = (t.match(/\b(is|are|was|were|be|been|being)\s+\w+(ed|en)\b/gi) || []).length;
        const seq = (lower.match(/\b(first|firstly|then|next|after that|subsequently|following this|once|finally|afterwards|before)\b/g) || []).length;
        add(passive >= 3 ? 'ok' : 'warn', 'Câu bị động', 'Có khoảng ' + passive + ' cấu trúc bị động. Mô tả quy trình nên dùng present simple passive.', 'gra');
        add(seq >= 3 ? 'ok' : 'warn', 'Từ nối thứ tự', 'Có ' + seq + ' từ chỉ thứ tự (First, Then, Finally...). Nên dùng đa dạng để nối các bước.', 'cc');
        if (/\b(i|we)\b/.test(lower.replace(/\bi\.e\./g, ''))) add('warn', 'Dùng I hoặc we', 'Mô tả quy trình nên dùng giọng khách quan, không dùng I hoặc we.', 'ta');
      } else {
        const nums = (t.match(/\b\d[\d,.]*\s?%?/g) || []).length;
        if (nums < 5) add('warn', 'Ít số liệu', 'Chỉ khoảng ' + nums + ' số liệu. Hãy nêu các số liệu chính để minh họa xu hướng.', 'ta');
        else if (nums > 26) add('warn', 'Có thể liệt kê quá nhiều số liệu', 'Khoảng ' + nums + ' số liệu. Hãy chọn lọc và nhóm các số liệu chính.', 'ta');
        else add('ok', 'Số liệu vừa phải', 'Khoảng ' + nums + ' số liệu.', 'ta');
        const trend = new Set((lower.match(/\b[a-z]+\b/g) || []).filter(w => TREND_WORDS.includes(w)));
        if (prompt.kind === 'line' || prompt.kind === 'bar' || prompt.kind === 'table') add(trend.size >= 3 ? 'ok' : 'warn', 'Từ chỉ xu hướng', 'Dùng ' + trend.size + ' từ chỉ xu hướng khác nhau. Nên có nhiều lựa chọn (rose, climbed, fell, remained stable...).', 'lr');
        if (!/(higher than|lower than|more than|less than|whereas|while|compared (with|to)|in contrast|by contrast|the highest|the lowest|the most|the least|twice|three times)/i.test(t)) add('warn', 'Ít so sánh', 'Hãy dùng cấu trúc so sánh (higher than, whereas, twice as...).', 'ta');
        if (!/(approximately|roughly|around|just (under|over)|nearly|almost|about|a quarter|a third|half|majority)/i.test(t)) add('warn', 'Chưa dùng ước lượng', 'Dùng approximately, just under, nearly giúp bài tự nhiên và chính xác hơn.', 'lr');
      }
    } else {
      const position = /\b(i (strongly |firmly |partly |largely |completely |totally )?(agree|disagree|believe|think|would argue|am convinced|support|favour|favor)|in my (opinion|view)|this essay (will|argues)|to a (large|certain|great|limited) extent|outweigh)\b/i.test(t);
      add(position ? 'ok' : 'warn', position ? 'Có dấu hiệu nêu quan điểm' : 'Chưa thấy quan điểm rõ', position ? 'Nhớ nêu quan điểm ngay mở bài và nhất quán đến hết bài.' : 'Không thấy cụm nêu quan điểm (I agree, In my opinion, outweigh...). Task Response cần một lập trường rõ ràng.', 'ta');
      const last = paras.length ? paras[paras.length - 1] : '';
      if (/^(in conclusion|to conclude|to sum up|in summary|overall|all in all|ultimately|in short)/i.test(last) || /(in conclusion|to sum up|to conclude)/i.test(last)) add('ok', 'Có kết bài', 'Kết bài nên nhắc lại quan điểm và không thêm ý mới.', 'ta');
      else add('warn', 'Chưa thấy kết bài rõ', 'Đoạn cuối nên bắt đầu bằng In conclusion hoặc To sum up và nhắc lại quan điểm.', 'ta');
      const examples = (lower.match(/\b(for example|for instance|such as|a case in point|to illustrate)\b/g) || []).length;
      add(examples >= 2 ? 'ok' : 'warn', 'Ví dụ minh họa', 'Có ' + examples + ' cụm dẫn ví dụ. Mỗi thân bài nên có ít nhất một ví dụ cụ thể.', 'ta');
    }

    // cohesion: linkers
    if (!isLetter) {
      const counts = {};
      LINKERS.forEach(l => { const m = lower.match(new RegExp('\\b' + l.replace(/ /g, '\\s+') + '\\b', 'g')); if (m) counts[l] = m.length; });
      const distinct = Object.keys(counts).length;
      const over = Object.entries(counts).filter(([, n]) => n >= 3).map(([l, n]) => l + ' (' + n + ' lần)');
      const mech = /\bfirstly\b/i.test(t) && /\bsecondly\b/i.test(t);
      if (over.length) add('warn', 'Lặp một từ nối nhiều lần', 'Dùng quá nhiều: ' + over.join(', ') + '. Hãy đa dạng hóa hoặc bỏ bớt.', 'cc');
      else if (distinct < 2 && words > 80) add('warn', 'Ít từ nối', 'Chỉ có ' + distinct + ' loại từ nối. Hãy nối các ý bằng đa dạng cách (xem bài Liên kết ý).', 'cc');
      else add('ok', 'Từ nối đa dạng vừa phải', distinct + ' loại từ nối.', 'cc');
      if (mech) add('warn', 'Dùng Firstly, Secondly máy móc', 'Thay bằng cách nối ý tự nhiên: One major reason is..., Another factor is...', 'cc');
    }

    // lexical: informal, contractions, repetition
    const contr = t.match(/\b\w+n['’]t\b|\b\w+['’](re|ve|ll|d|m)\b|\b(it|that|there|here|what|he|she)['’]s\b/gi) || [];
    if (contr.length) add('warn', 'Có viết tắt', 'Tìm thấy: ' + [...new Set(contr.map(x => x.toLowerCase()))].slice(0, 4).join(', ') + '. Hãy viết đầy đủ trong bài thi học thuật.', 'lr');
    const informal = ['a lot of', 'lots of', 'kids', 'stuff', 'guys', 'gonna', 'wanna', 'really', 'huge', 'pretty good'].filter(w => new RegExp('\\b' + w + '\\b', 'i').test(t));
    if (informal.length) add('warn', 'Từ ngữ thân mật', 'Nên thay: ' + informal.join(', ') + ' bằng từ trang trọng hơn.', 'lr');
    const freq = {};
    (lower.match(/[a-z']{4,}/g) || []).forEach(w => { if (!STOP.has(w)) freq[w] = (freq[w] || 0) + 1; });
    const repeated = Object.entries(freq).filter(([, n]) => n >= 6).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([w, n]) => w + ' (' + n + ')');
    if (repeated.length) add('warn', 'Lặp từ nhiều', 'Từ lặp nhiều: ' + repeated.join(', ') + '. Hãy paraphrase bằng từ đồng nghĩa hoặc đại từ.', 'lr');

    // grammar: variety
    if (sentences.length >= 4) {
      const complex = sentences.filter(s => /\b(which|who|whom|whose|where|whereas|although|though|even though|while|if|unless|because|since|so that|as a result of|despite|in spite of|having|being)\b/i.test(s)).length;
      const ratio = complex / sentences.length;
      add(ratio >= 0.4 ? 'ok' : 'warn', 'Câu phức', Math.round(ratio * 100) + '% câu có dấu hiệu câu phức. Mục tiêu hợp lý khoảng 40 đến 50% (xem bài Cấu trúc ngữ pháp).', 'gra');
      const long = lens.filter(n => n > 38).length;
      if (long) add('warn', 'Có câu quá dài', long + ' câu trên 38 từ. Câu quá dài dễ sai và khó theo dõi.', 'gra');
      if (avgLen && avgLen < 13) add('warn', 'Câu quá ngắn', 'Độ dài câu trung bình khoảng ' + Math.round(avgLen) + ' từ. Hãy nối ý bằng câu ghép và câu phức.', 'gra');
    }
    const splice = (t.match(/[a-z]\s*,\s+(it|this|they|he|she|we|there)\s+(is|are|was|were|has|have|can|will|would|also)\b/gi) || []).length;
    if (splice) add('warn', 'Có thể có comma splice', 'Có ' + splice + ' chỗ nối hai mệnh đề độc lập chỉ bằng dấu phẩy. Hãy dùng dấu chấm, dấu chấm phẩy hoặc liên từ.', 'gra');

    return { words, paragraphs: paras.length, sentences: sentences.length, avgLen: Math.round(avgLen * 10) / 10, checks: checks.filter(c => c.title) };
  }


  /* ---------- rendering: shared ---------- */
  const TASK_LABEL = { 0: 'Chung', 1: 'Task 1', 2: 'Task 2' };
  const LESSON_SKILLS = {
    't1-intro': ['paraphrase'], 't1-overview': ['overview'], 't1-structure': ['structure'], 't1-trends': ['trend'], 't1-compare': ['compare'],
    't1-tense': ['error'], 't1-process-map': ['process'], 't1-letter': ['letter'], 't1-mistakes': ['structure', 'error'],
    't2-types': ['position'], 't2-intro': ['paraphrase', 'position'], 't2-body': ['develop'], 't2-ideas': ['develop'], 't2-conclusion': ['structure'],
    't2-cohesion': ['cohesion'], 't2-grammar': ['grammar'], 't2-vocab': ['vocab'], 't2-mistakes': ['error', 'position'], criteria: [], plan: []
  };
  const lessonTaskFilter = l => W.task === 'all' || l.task === 0 || l.task === W.task;
  const chip = (cls, text) => '<span class="wl-chip ' + cls + '">' + esc(text) + '</span>';

  function taskFilterBar() {
    return '<div class="wl-filter" role="group" aria-label="Lọc theo task">' + [['all', 'Tất cả'], [1, 'Task 1'], [2, 'Task 2']].map(([v, label]) =>
      '<button type="button" class="' + (W.task === v ? 'active' : '') + '" data-wl="task" data-task="' + v + '">' + label + '</button>').join('') + '</div>';
  }

  /* ---------- rendering: learn ---------- */
  function blockHtml(b) {
    if (b.t === 'p') return '<p class="wl-p">' + rich(b.text) + '</p>';
    if (b.t === 'tip') return '<div class="wl-note tip"><b>Mẹo</b><p>' + rich(b.text) + '</p></div>';
    if (b.t === 'warn') return '<div class="wl-note warn"><b>Lưu ý</b><p>' + rich(b.text) + '</p></div>';
    if (b.t === 'list') return '<div class="wl-block">' + (b.title ? '<h4>' + esc(b.title) + '</h4>' : '') + '<ul class="wl-list">' + b.items.map(i => '<li>' + rich(i) + '</li>').join('') + '</ul></div>';
    if (b.t === 'ex') return '<div class="wl-block">' + (b.title ? '<h4>' + esc(b.title) + '</h4>' : '') + '<div class="wl-ex">' + b.items.map(i => '<div><span>' + esc(i.k) + '</span><p>' + rich(i.v) + '</p></div>').join('') + '</div></div>';
    if (b.t === 'table') return '<div class="wl-block">' + (b.title ? '<h4>' + esc(b.title) + '</h4>' : '') + '<div class="wl-table-wrap"><table class="wl-table"><thead><tr>' + b.head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
      b.rows.map(r => '<tr>' + r.map((c, i) => '<' + (i ? 'td' : 'th scope="row"') + '>' + rich(c) + '</' + (i ? 'td' : 'th') + '>').join('') + '</tr>').join('') + '</tbody></table></div></div>';
    return '';
  }
  function lessonView(l) {
    const done = !!wdata().lessonsDone[l.id], skills = LESSON_SKILLS[l.id] || [];
    const related = skills.length ? D.drills.filter(d => skills.includes(d.skill)).length : 0;
    const practice = exerciseCountForLesson(l.id);
    return '<article class="wl-lesson"><button type="button" class="wl-back" data-wl="backLessons">← Tất cả bài học</button>' +
      '<header><div class="wl-lesson-meta">' + chip('task' + l.task, TASK_LABEL[l.task]) + chip('', l.minutes + ' phút đọc') + (done ? chip('done', 'Đã học') : '') + '</div><h2>' + esc(l.title) + '</h2><p>' + esc(l.summary) + '</p></header>' +
      l.blocks.map(blockHtml).join('') +
      '<footer class="wl-lesson-foot"><button type="button" class="btn ' + (done ? 'btn-muted' : 'btn-primary') + '" data-wl="doneLesson" data-id="' + esc(l.id) + '">' + (done ? 'Bỏ đánh dấu đã học' : 'Đánh dấu đã học') + '</button>' +
      (related ? '<button type="button" class="btn btn-light-green" data-wl="lessonDrill" data-id="' + esc(l.id) + '">Luyện ' + related + ' câu trắc nghiệm</button>' : '') +
      (practice ? '<button type="button" class="btn btn-primary" data-wl="lessonPractice" data-id="' + esc(l.id) + '">Thực hành viết (' + practice + ' bài)</button>' : '') + '</footer></article>';
  }
  function learnView() {
    if (W.lesson) { const l = D.lessons.find(x => x.id === W.lesson); if (l) return lessonView(l); W.lesson = null; }
    const done = wdata().lessonsDone;
    const list = D.lessons.filter(lessonTaskFilter);
    const total = D.lessons.length, finished = D.lessons.filter(l => done[l.id]).length;
    const groups = ['Tổng quan', 'Task 1', 'Task 2'];
    return '<div class="wl-intro"><div><h2>Kỹ thuật viết IELTS</h2><p>Học công thức và cấu trúc cốt lõi cho Task 1 và Task 2, rồi luyện nhớ bằng bài tập và áp dụng vào bài viết.</p></div>' +
      '<div class="wl-progress"><strong>' + finished + '/' + total + '</strong><span>bài đã học</span><i><b style="width:' + Math.round(finished / total * 100) + '%"></b></i></div></div>' + taskFilterBar() +
      groups.map(g => {
        const items = list.filter(l => l.group === g);
        if (!items.length) return '';
        return '<section class="wl-group"><h3>' + esc(g) + '</h3><div class="wl-cards">' + items.map(l =>
          '<button type="button" class="wl-card" data-wl="openLesson" data-id="' + esc(l.id) + '"><div class="wl-card-top">' + chip('task' + l.task, TASK_LABEL[l.task]) + (done[l.id] ? '<span class="wl-check" aria-label="Đã học">✓</span>' : '') + '</div><strong>' + esc(l.title) + '</strong><p>' + esc(l.summary) + '</p><small>' + l.minutes + ' phút</small></button>').join('') + '</div></section>';
      }).join('');
  }

  /* ---------- rendering: drills ---------- */
  function drillStats() {
    const w = wdata(), now = Date.now();
    const recs = D.drills.map(d => w.drills[d.id]).filter(Boolean);
    const seen = recs.reduce((a, r) => a + (r.seen || 0), 0), correct = recs.reduce((a, r) => a + (r.correct || 0), 0);
    const due = D.drills.filter(d => w.drills[d.id] && Date.parse(w.drills[d.id].due) <= now).length;
    const mastered = recs.filter(r => r.box >= 3).length;
    const bySkill = Object.keys(D.skills).map(k => {
      const items = D.drills.filter(d => d.skill === k);
      return { key: k, total: items.length, mastered: items.filter(d => (w.drills[d.id] || {}).box >= 3).length, tried: items.filter(d => w.drills[d.id]).length };
    });
    return { seen, correct, acc: seen ? Math.round(correct / seen * 100) : 0, due, mastered, fresh: D.drills.length - recs.length, bySkill, total: D.drills.length };
  }
  function drillIdle() {
    const st = drillStats();
    const pool = D.drills.filter(d => (W.task === 'all' || d.task === W.task) && (W.drillSkill === 'all' || d.skill === W.drillSkill)).length;
    return '<div class="wl-intro"><div><h2>Luyện nhớ kỹ thuật</h2><p>Trả lời nhanh các câu hỏi trắc nghiệm về paraphrase, overview, cấu trúc, liên kết và ngữ pháp. Câu sai sẽ xuất hiện lại sớm hơn để bạn nhớ lâu.</p></div></div>' +
      '<div class="wl-stats"><div><strong>' + st.mastered + '/' + st.total + '</strong><span>câu đã nhớ vững</span></div><div><strong>' + st.acc + '%</strong><span>độ chính xác (' + st.seen + ' lượt)</span></div><div><strong>' + st.due + '</strong><span>câu cần ôn hôm nay</span></div><div><strong>' + st.fresh + '</strong><span>câu chưa làm</span></div></div>' +
      taskFilterBar() +
      '<div class="wl-drill-start"><label>Chủ đề kỹ năng<select data-wl-change="drillSkill"><option value="all">Tất cả kỹ năng</option>' + Object.entries(D.skills).map(([k, v]) => '<option value="' + k + '"' + (W.drillSkill === k ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select></label>' +
      '<button type="button" class="btn btn-primary" data-wl="drillStart"' + (pool ? '' : ' disabled') + '>Bắt đầu 10 câu</button><small>' + pool + ' câu phù hợp bộ lọc. Ưu tiên câu cần ôn và câu chưa làm.</small></div>' +
      '<section class="wl-skillbars"><h3>Tiến độ theo kỹ năng</h3>' + st.bySkill.map(s => '<div class="wl-skillbar"><span>' + esc(D.skills[s.key]) + '</span><i><b style="width:' + Math.round(s.mastered / s.total * 100) + '%"></b></i><small>' + s.mastered + '/' + s.total + '</small></div>').join('') + '</section>';
  }
  function drillQuestion() {
    const S = W.session, item = S.items[S.index], d = D.drills.find(x => x.id === item.id);
    const answered = S.picked != null;
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const opts = item.order.map((orig, disp) => {
      let cls = '';
      if (answered) cls = orig === d.answer ? 'right' : (disp === S.picked ? 'wrong' : 'dim');
      return '<button type="button" class="wl-opt ' + cls + '" data-wl="drillAnswer" data-i="' + disp + '"' + (answered ? ' disabled' : '') + '><b>' + letters[disp] + '</b><span>' + esc(d.options[orig]) + '</span></button>';
    }).join('');
    const last = S.index === S.items.length - 1;
    const right = answered && item.order[S.picked] === d.answer;
    return '<div class="wl-quiz"><div class="wl-quiz-top"><button type="button" class="wl-back" data-wl="drillExit">← Thoát</button><span>Câu ' + (S.index + 1) + '/' + S.items.length + '</span><i><b style="width:' + Math.round((S.index + (answered ? 1 : 0)) / S.items.length * 100) + '%"></b></i></div>' +
      '<div class="wl-quiz-card"><div class="wl-lesson-meta">' + chip('task' + d.task, TASK_LABEL[d.task]) + chip('', D.skills[d.skill]) + chip('crit', D.criteria[d.crit]) + '</div><h3>' + esc(d.q) + '</h3><div class="wl-opts">' + opts + '</div>' +
      (answered ? '<div class="wl-explain ' + (right ? 'right' : 'wrong') + '"><b>' + (right ? 'Chính xác!' : 'Chưa đúng') + '</b><p>' + esc(d.explain) + '</p>' + (right ? '' : '<p class="wl-correct">Đáp án đúng: ' + esc(d.options[d.answer]) + '</p>') +
        '<button type="button" class="btn btn-primary" data-wl="drillNext">' + (last ? 'Xem kết quả' : 'Câu tiếp theo') + '</button></div>' : '') + '</div></div>';
  }
  function drillResult() {
    const S = W.session, total = S.answers.length, ok = S.answers.filter(a => a.correct).length;
    const wrong = S.answers.filter(a => !a.correct);
    const skillMiss = {}; wrong.forEach(a => { const d = D.drills.find(x => x.id === a.id); skillMiss[d.skill] = (skillMiss[d.skill] || 0) + 1; });
    const weak = Object.entries(skillMiss).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => D.skills[k]);
    return '<div class="wl-quiz"><div class="wl-result-card"><h2>Kết quả: ' + ok + '/' + total + '</h2><i class="wl-meter"><b style="width:' + Math.round(ok / Math.max(1, total) * 100) + '%"></b></i>' +
      '<p>' + (ok === total ? 'Tuyệt vời! Bạn trả lời đúng tất cả.' : weak.length ? 'Nên ôn lại: ' + weak.join(', ') + '.' : 'Cố gắng tốt!') + '</p>' +
      (wrong.length ? '<div class="wl-wrong-list"><h4>Các câu cần xem lại</h4>' + wrong.map(a => { const d = D.drills.find(x => x.id === a.id); return '<div><p>' + esc(d.q) + '</p><b>' + esc(d.options[d.answer]) + '</b><small>' + esc(d.explain) + '</small></div>'; }).join('') + '</div>' : '') +
      '<div class="wl-lesson-foot">' + (wrong.length ? '<button type="button" class="btn btn-light-green" data-wl="drillAgain">Luyện lại câu sai</button>' : '') + '<button type="button" class="btn btn-primary" data-wl="drillStart">Phiên mới</button><button type="button" class="btn btn-muted" data-wl="drillExit">Thoát</button></div></div></div>';
  }
  function drillView() {
    if (!W.session) return drillIdle();
    return W.session.done ? drillResult() : drillQuestion();
  }

  /* ---------- rendering: write ---------- */
  const kindLabel = p => p.task === 1 ? (D.task1Kinds[p.kind] || 'Task 1') : (D.task2Types[p.type] || 'Task 2');
  function promptList() {
    const w = wdata();
    const kinds = W.pickTask === 1 ? D.task1Kinds : D.task2Types;
    let list = allPrompts().filter(p => p.task === W.pickTask);
    if (W.pickKind !== 'all') list = list.filter(p => (p.kind || p.type) === W.pickKind);
    const written = id => w.attempts.some(a => a.promptId === id);
    return '<div class="wl-intro"><div><h2>Luyện viết có phản hồi</h2><p>Chọn đề, viết bài trong khung thời gian, kiểm tra nhanh các lỗi kỹ thuật phổ biến và nhận phản hồi AI theo 4 tiêu chí chấm điểm.</p></div></div>' +
      '<div class="wl-filter" role="group">' + [[1, 'Task 1'], [2, 'Task 2']].map(([v, l]) => '<button type="button" class="' + (W.pickTask === v ? 'active' : '') + '" data-wl="pickTask" data-task="' + v + '">' + l + '</button>').join('') + '</div>' +
      '<div class="wl-kinds"><button type="button" class="' + (W.pickKind === 'all' ? 'active' : '') + '" data-wl="pickKind" data-kind="all">Tất cả</button>' + Object.entries(kinds).map(([k, v]) => '<button type="button" class="' + (W.pickKind === k ? 'active' : '') + '" data-wl="pickKind" data-kind="' + k + '">' + esc(v) + '</button>').join('') + '</div>' +
      '<div class="wl-cards">' + list.map(p => '<button type="button" class="wl-card" data-wl="openPrompt" data-id="' + esc(p.id) + '"><div class="wl-card-top">' + chip('task' + p.task, kindLabel(p)) + (written(p.id) ? '<span class="wl-check" aria-label="Đã viết">✓</span>' : '') + '</div><strong>' + esc(p.title || p.topic) + '</strong><p>' + esc(p.question.length > 130 ? p.question.slice(0, 127) + '…' : p.question) + '</p><small>' + p.minutes + ' phút · tối thiểu ' + p.minWords + ' từ</small></button>').join('') + '</div>';
  }
  function checklistFor(p) {
    if (p.task === 2) return D.checklists.task2;
    if (p.kind === 'letter') return D.checklists.letter;
    if (p.kind === 'process') return D.checklists.process;
    if (p.kind === 'map') return D.checklists.map;
    return D.checklists.academic;
  }
  function editorView(p) {
    const w = wdata(), draft = w.drafts[p.id] || '', checks = w.checks[p.id] || [];
    const words = countWords(draft), left = W.timer.promptId === p.id ? W.timer.left : p.minutes * 60;
    const hints = (p.focus || p.seeds || []);
    return '<div class="wl-editor"><button type="button" class="wl-back" data-wl="backPrompts">← Chọn đề khác</button>' +
      '<div class="wl-lesson-meta">' + chip('task' + p.task, kindLabel(p)) + chip('', p.minutes + ' phút') + chip('', 'Tối thiểu ' + p.minWords + ' từ') + '</div>' +
      '<div class="wl-prompt"><p>' + esc(p.question) + '</p></div>' + chartHtml(p) +
      (hints.length ? '<details class="wl-hints"><summary>Gợi ý hướng làm (không phải bài mẫu)</summary><ul>' + hints.map(h => '<li>' + esc(h) + '</li>').join('') + '</ul></details>' : '') +
      '<div class="wl-write-bar"><div class="wl-timer ' + (W.timer.running ? 'running' : '') + '"><span id="wlTimer">' + fmtTime(left) + '</span>' +
      '<button type="button" class="btn btn-muted" data-wl="timerToggle">' + (W.timer.running ? 'Tạm dừng' : 'Bắt đầu tính giờ') + '</button><button type="button" class="btn btn-muted" data-wl="timerReset">Đặt lại</button></div>' +
      '<div class="wl-count" id="wlCountWrap"><b id="wlCount">' + words + '</b> / ' + p.minWords + ' từ<i><b id="wlMeter" style="width:' + Math.min(100, Math.round(words / p.minWords * 100)) + '%"></b></i></div></div>' +
      '<textarea id="wlText" class="wl-text" rows="16" maxlength="6500" spellcheck="true" data-wl-input="text" placeholder="Viết bài bằng tiếng Anh. Để một dòng trống giữa các đoạn.">' + esc(draft) + '</textarea>' +
      '<details class="wl-checklist" open><summary>Danh sách kỹ thuật cần có</summary><ul>' + checklistFor(p).map((c, i) => '<li><label><input type="checkbox" data-wl-change="check" data-i="' + i + '"' + (checks[i] ? ' checked' : '') + '/> <span>' + esc(c) + '</span></label></li>').join('') + '</ul></details>' +
      '<div class="wl-actions"><button type="button" class="btn btn-light-green" data-wl="quick">Kiểm tra nhanh</button><button type="button" class="btn btn-primary" data-wl="ai"' + (W.busy ? ' disabled' : '') + '>' + (W.busy ? 'AI đang chấm bài…' : 'Nhận phản hồi từ AI') + '</button><button type="button" class="btn btn-muted" data-wl="clearText">Xóa bài viết</button></div>' +
      '<div id="wlResult">' + (W.result && W.result.promptId === p.id ? resultHtml(W.result) : '') + '</div></div>';
  }

  /* ---------- rendering: results ---------- */
  const STATUS_ICON = { ok: '✓', warn: '!', bad: '✕' };
  function quickHtml(q) {
    const order = { bad: 0, warn: 1, ok: 2 };
    const sorted = q.checks.slice().sort((a, b) => order[a.status] - order[b.status]);
    return '<section class="wl-result-block"><h3>Kiểm tra nhanh</h3><div class="wl-stat-chips">' + chip('', q.words + ' từ') + chip('', q.paragraphs + ' đoạn') + chip('', q.sentences + ' câu') + chip('', 'Câu trung bình ' + q.avgLen + ' từ') + '</div>' +
      '<ul class="wl-checks">' + sorted.map(c => '<li class="' + c.status + '"><i>' + STATUS_ICON[c.status] + '</i><div><b>' + esc(c.title) + '</b>' + (c.crit ? chip('crit', D.criteria[c.crit]) : '') + '<p>' + esc(c.detail) + '</p></div></li>').join('') + '</ul>' +
      '<p class="wl-disclaimer">Kiểm tra nhanh dựa trên quy tắc đơn giản nên không thay thế được người chấm. Một số cảnh báo có thể không áp dụng cho bài của bạn.</p></section>';
  }
  function aiHtml(ai) {
    const e = ai.estimate || {};
    const parts = [e.ta, e.cc, e.lr, e.gra].map(Number);
    const overall = Number.isFinite(e.overall) ? e.overall : (parts.every(Number.isFinite) ? Math.round(parts.reduce((a, b) => a + b, 0) / 4 * 2) / 2 : NaN);
    const tiles = [['Overall', overall], [D.criteria.ta, e.ta], [D.criteria.cc, e.cc], [D.criteria.lr, e.lr], [D.criteria.gra, e.gra]];
    const list = (items, fn) => (items && items.length ? '<ul class="wl-list">' + items.map(fn).join('') + '</ul>' : '');
    return '<section class="wl-result-block ai"><h3>Phản hồi AI</h3><div class="wl-bands">' + tiles.map((t, i) => '<div class="' + (i === 0 ? 'overall' : '') + '"><strong>' + bandText(t[1]) + '</strong><span>' + esc(t[0]) + '</span></div>').join('') + '</div>' +
      '<p class="wl-disclaimer">' + esc(e.note || 'Đây là ước tính tham khảo dựa trên tiêu chí công khai của IELTS, không phải điểm thi chính thức.') + '</p>' +
      (ai.summary ? '<p class="wl-p">' + esc(ai.summary) + '</p>' : '') +
      (ai.strengths && ai.strengths.length ? '<h4>Điểm mạnh</h4>' + list(ai.strengths, x => '<li>' + esc(x) + '</li>') : '') +
      (ai.priorities && ai.priorities.length ? '<h4>Ưu tiên cải thiện để tăng band</h4><div class="wl-prios">' + ai.priorities.map(x => '<div><div>' + chip('crit', x.criterion) + '</div><b>' + esc(x.issue) + '</b><p>' + esc(x.fix) + '</p></div>').join('') + '</div>' : '') +
      (ai.paraphrase && ai.paraphrase.comment ? '<h4>Paraphrase mở bài</h4><p class="wl-p">' + chip(ai.paraphrase.done ? 'ok' : 'bad', ai.paraphrase.done ? 'Đã paraphrase' : 'Cần paraphrase lại') + ' ' + esc(ai.paraphrase.comment) + '</p>' + (ai.paraphrase.betterIntro ? '<div class="wl-ex"><div><span>Gợi ý mở bài</span><p>' + esc(ai.paraphrase.betterIntro) + '</p></div></div>' : '') : '') +
      (ai.structure && ai.structure.length ? '<h4>Cấu trúc và nội dung</h4><ul class="wl-checks">' + ai.structure.map(x => '<li class="' + (STATUS_ICON[x.status] ? x.status : 'warn') + '"><i>' + (STATUS_ICON[x.status] || '!') + '</i><div><b>' + esc(x.item) + '</b><p>' + esc(x.comment) + '</p></div></li>').join('') + '</ul>' : '') +
      (ai.corrections && ai.corrections.length ? '<h4>Sửa lỗi từng câu</h4><div class="wl-corrections">' + ai.corrections.map(x => '<div><del>' + esc(x.original) + '</del><strong>' + esc(x.improved) + '</strong><small>' + esc(x.reason) + '</small></div>').join('') + '</div>' : '') +
      (ai.vocab && ai.vocab.length ? '<h4>Nâng cấp từ vựng</h4><div class="wl-corrections">' + ai.vocab.map(x => '<div><del>' + esc(x.original) + '</del><strong>' + esc(x.better) + '</strong><small>' + esc(x.why) + '</small></div>').join('') + '</div>' : '') +
      (ai.rewrite && ai.rewrite.paragraph ? '<h4>Đoạn viết lại gợi ý</h4><div class="wl-ex"><div><span>' + esc(ai.rewrite.note || 'Phiên bản cải thiện của đoạn yếu nhất') + '</span><p>' + esc(ai.rewrite.paragraph) + '</p></div></div>' : '') +
      (ai.nextSteps && ai.nextSteps.length ? '<h4>Bước tiếp theo</h4>' + list(ai.nextSteps, x => '<li>' + esc(x) + '</li>') : '') + '</section>';
  }
  function resultHtml(res) {
    return (res.quick ? quickHtml(res.quick) : '') + (res.ai ? aiHtml(res.ai) : '') + (res.error ? '<div class="wl-error" role="alert">' + esc(res.error) + '</div>' : '');
  }
  function writeView() {
    const p = W.promptId ? findPrompt(W.promptId) : null;
    if (!p) { W.promptId = null; return promptList(); }
    return editorView(p);
  }

  /* ---------- rendering: history ---------- */
  function historyView() {
    const w = wdata();
    if (W.attemptId) {
      const a = w.attempts.find(x => x.id === W.attemptId);
      if (a) {
        const p = findPrompt(a.promptId);
        return '<article class="wl-lesson"><button type="button" class="wl-back" data-wl="backHistory">← Tất cả bài đã viết</button><header><div class="wl-lesson-meta">' + chip('task' + a.task, p ? kindLabel(p) : 'Task ' + a.task) + chip('', fmtDate(a.at)) + chip('', a.words + ' từ') + '</div><h2>' + esc(a.title) + '</h2></header>' +
          (p ? '<div class="wl-prompt"><p>' + esc(p.question) + '</p></div>' : '') + '<h4>Bài viết của bạn</h4><div class="wl-saved-text">' + esc(a.text).replace(/\n/g, '<br>') + '</div>' + resultHtml({ quick: a.quick, ai: a.ai }) +
          '<footer class="wl-lesson-foot">' + (p ? '<button type="button" class="btn btn-light-green" data-wl="rewrite" data-id="' + esc(a.id) + '">Viết lại đề này từ bài đã lưu</button>' : '') + '<button type="button" class="btn btn-muted" data-wl="delAttempt" data-id="' + esc(a.id) + '">Xóa bài này</button></footer></article>';
      }
      W.attemptId = null;
    }
    const list = w.attempts;
    const trend = list.filter(a => a.ai && a.ai.estimate && Number.isFinite(a.ai.estimate.overall)).slice(0, 8).reverse();
    return '<div class="wl-intro"><div><h2>Bài đã viết</h2><p>Các bài đã nhận phản hồi AI được lưu trên thiết bị này (tối đa 15 bài gần nhất).</p></div></div>' +
      (trend.length > 1 ? '<div class="wl-trend"><b>Ước tính overall gần đây</b><div>' + trend.map(a => '<span title="' + esc(fmtDate(a.at)) + '"><i style="height:' + Math.round((a.ai.estimate.overall / 9) * 100) + '%"></i><small>' + bandText(a.ai.estimate.overall) + '</small></span>').join('') + '</div></div>' : '') +
      (list.length ? '<div class="wl-cards">' + list.map(a => '<button type="button" class="wl-card" data-wl="openAttempt" data-id="' + esc(a.id) + '"><div class="wl-card-top">' + chip('task' + a.task, 'Task ' + a.task) + '<small>' + fmtDate(a.at) + '</small></div><strong>' + esc(a.title) + '</strong><p>' + a.words + ' từ · ước tính ' + bandText(a.ai && a.ai.estimate && a.ai.estimate.overall) + '</p></button>').join('') + '</div>'
        : '<div class="wl-empty"><p>Chưa có bài nào. Hãy viết một bài trong tab Viết bài và nhận phản hồi AI.</p></div>');
  }

  /* ---------- rendering: guided short-writing practice ---------- */
  const VERDICT = { excellent: { label: 'Rất tốt', rank: 3 }, good: { label: 'Đạt', rank: 2 }, needs_work: { label: 'Cần cải thiện', rank: 1 } };
  const exTaskOk = ex => W.pxTask === 'all' || ex.task === W.pxTask;
  const exLessonOk = ex => !W.pxLesson || (PX.typeLessons[ex.type] || []).includes(W.pxLesson);
  const filteredExercises = () => PX.exercises.filter(ex => exTaskOk(ex) && exLessonOk(ex) && (W.pxType === 'all' || ex.type === W.pxType));
  const exerciseCountForLesson = id => PX.exercises.filter(ex => (PX.typeLessons[ex.type] || []).includes(id)).length;
  const levelDots = n => '<span class="wl-dots" title="' + esc(PX.levels[n] || '') + '">' + [1, 2, 3].map(i => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</span>';

  function stimulusHtml(st) {
    if (!st) return '';
    if (st.text) return '<blockquote class="wl-quote">' + esc(st.text) + '</blockquote>';
    if (st.table) return '<div class="wl-table-wrap"><table class="wl-table"><thead><tr>' + st.table.head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
      st.table.rows.map(r => '<tr>' + r.map((c, i) => (i ? '<td>' : '<th scope="row">') + esc(c) + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</tbody></table></div>' + (st.table.unit ? '<p class="wl-unit">Đơn vị: ' + esc(st.table.unit) + '</p>' : '');
    if (st.steps) return '<ol class="wl-process">' + st.steps.map((x, i) => '<li><span>' + (i + 1) + '</span><p>' + esc(x) + '</p></li>').join('') + '</ol>';
    if (st.points) return '<ul class="wl-list wl-points">' + st.points.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
    return '';
  }
  function practiceList() {
    const w = wdata(), all = PX.exercises, list = filteredExercises();
    const done = all.filter(ex => ((w.exercises[ex.id] || {}).best || '') && VERDICT[w.exercises[ex.id].best] && VERDICT[w.exercises[ex.id].best].rank >= 2).length;
    const typeCounts = {}; all.filter(ex => exTaskOk(ex) && exLessonOk(ex)).forEach(ex => { typeCounts[ex.type] = (typeCounts[ex.type] || 0) + 1; });
    const lessonName = W.pxLesson ? (D.lessons.find(l => l.id === W.pxLesson) || {}).title : '';
    const groups = Object.keys(PX.types).map(t => ({ t, items: list.filter(ex => ex.type === t) })).filter(g => g.items.length);
    return '<div class="wl-intro"><div><h2>Thực hành viết ngắn</h2><p>Mỗi bài là một đề viết thực tế cho một kỹ thuật cụ thể: paraphrase, overview, mô tả xu hướng, thesis, đoạn PEEL, sửa lỗi, văn phong trang trọng... Bạn tự viết, kiểm tra yêu cầu ngay, rồi nhận nhận xét và các phương án sửa từ AI.</p></div>' +
      '<div class="wl-progress"><strong>' + done + '/' + all.length + '</strong><span>bài đạt trở lên</span><i><b style="width:' + Math.round(done / Math.max(1, all.length) * 100) + '%"></b></i></div></div>' +
      taskFilterBarFor('pxTask', W.pxTask) +
      '<div class="wl-drill-start"><label>Dạng bài<select data-wl-change="pxType"><option value="all">Tất cả dạng bài (' + Object.values(typeCounts).reduce((a, b) => a + b, 0) + ')</option>' +
      Object.entries(PX.types).filter(([k]) => typeCounts[k]).map(([k, v]) => '<option value="' + k + '"' + (W.pxType === k ? ' selected' : '') + '>' + esc(v.label) + ' (' + typeCounts[k] + ')</option>').join('') + '</select></label>' +
      (W.pxLesson ? '<button type="button" class="btn btn-muted" data-wl="pxLessonClear">Bỏ lọc bài học: ' + esc(lessonName || W.pxLesson) + '</button>' : '') + '<small>' + list.length + ' bài phù hợp bộ lọc.</small></div>' +
      (groups.length ? groups.map(g => '<section class="wl-group"><h3>' + esc(PX.types[g.t].label) + ' <small class="wl-group-tip">' + esc(PX.types[g.t].tip) + '</small></h3><div class="wl-cards">' + g.items.map(ex => {
        const rec = w.exercises[ex.id] || {}, v = VERDICT[rec.best];
        return '<button type="button" class="wl-card" data-wl="openEx" data-id="' + esc(ex.id) + '"><div class="wl-card-top">' + chip('task' + ex.task, ex.task ? 'Task ' + ex.task : 'Chung') + levelDots(ex.level) + '</div><strong>' + esc(ex.title) + '</strong><p>' + esc(ex.ask) + '</p><small>' + ex.words[0] + ' đến ' + ex.words[1] + ' từ' + (v ? ' · ' + v.label : '') + '</small>' + (v && v.rank >= 2 ? '<span class="wl-check" aria-label="Đã đạt">✓</span>' : '') + '</button>';
      }).join('') + '</div></section>').join('') : '<div class="wl-empty"><p>Không có bài nào phù hợp bộ lọc.</p></div>');
  }
  function taskFilterBarFor(action, current) {
    return '<div class="wl-filter" role="group" aria-label="Lọc theo task">' + [['all', 'Tất cả'], [1, 'Task 1'], [2, 'Task 2']].map(([v, label]) =>
      '<button type="button" class="' + (current === v ? 'active' : '') + '" data-wl="' + action + '" data-task="' + v + '">' + label + '</button>').join('') + '</div>';
  }
  function exerciseView(ex) {
    const w = wdata(), draft = w.exAnswers[ex.id] || '', words = countWords(draft), res = W.exResult && W.exResult.id === ex.id ? W.exResult : null;
    const list = filteredExercises(), idx = list.findIndex(x => x.id === ex.id), next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
    const lessonId = (PX.typeLessons[ex.type] || [])[0];
    return '<div class="wl-editor"><button type="button" class="wl-back" data-wl="backEx">← Danh sách bài thực hành</button>' +
      '<div class="wl-lesson-meta">' + chip('task' + ex.task, ex.task ? 'Task ' + ex.task : 'Chung') + chip('', PX.types[ex.type].label) + chip('', PX.levels[ex.level] || '') + '</div>' +
      '<h2>' + esc(ex.title) + '</h2><div class="wl-prompt"><p>' + esc(ex.ask) + '</p></div>' + stimulusHtml(ex.stim) +
      '<div class="wl-reqs"><h4>Yêu cầu của bài</h4><ul class="wl-list">' + ex.reqs.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul></div>' +
      '<details class="wl-hints"><summary>Gợi ý kỹ thuật</summary><p class="wl-p">' + esc(ex.hint) + '</p>' + (lessonId ? '<button type="button" class="btn btn-muted" data-wl="exLesson" data-id="' + esc(lessonId) + '">Xem bài học liên quan</button>' : '') + '</details>' +
      '<div class="wl-write-bar"><div class="wl-count"><span><b id="wlExCount">' + words + '</b> từ (yêu cầu ' + ex.words[0] + ' đến ' + ex.words[1] + ')</span><i><b id="wlExMeter" style="width:' + Math.min(100, Math.round(words / ex.words[1] * 100)) + '%"></b></i></div></div>' +
      '<textarea id="wlExText" class="wl-text wl-text-short" rows="7" maxlength="1900" spellcheck="true" placeholder="Viết câu trả lời của bạn bằng tiếng Anh...">' + esc(draft) + '</textarea>' +
      '<div class="wl-actions"><button type="button" class="btn btn-light-green" data-wl="exQuick">Kiểm tra yêu cầu</button><button type="button" class="btn btn-primary" data-wl="exAi"' + (W.exBusy ? ' disabled' : '') + '>' + (W.exBusy ? 'AI đang chấm bài…' : 'Nhận phản hồi từ AI') + '</button><button type="button" class="btn btn-muted" data-wl="exModel">' + (res && res.showModel ? 'Ẩn đáp án gợi ý' : 'Xem đáp án gợi ý') + '</button><button type="button" class="btn btn-muted" data-wl="exClear">Xóa bài viết</button></div>' +
      '<div id="wlExResult">' + (res ? exResultHtml(ex, res) : '') + '</div>' +
      '<div class="wl-lesson-foot"><button type="button" class="btn btn-muted" data-wl="backEx">Về danh sách</button>' + (next ? '<button type="button" class="btn btn-primary" data-wl="nextEx" data-id="' + esc(next.id) + '">Bài tiếp theo</button>' : '') + '</div></div>';
  }
  function exOfflineHtml(o) {
    return '<section class="wl-result-block"><h3>Kiểm tra yêu cầu</h3><ul class="wl-checks">' + o.items.map(i => '<li class="' + (i.ok ? 'ok' : 'bad') + '"><i>' + (i.ok ? '✓' : '✕') + '</i><div><b>' + esc(i.label) + '</b></div></li>').join('') + '</ul>' +
      '<p class="wl-disclaimer">' + (o.allOk ? 'Bạn đã đáp ứng các yêu cầu cơ bản. Hãy nhận phản hồi AI để kiểm tra độ chính xác và tự nhiên.' : 'Một số yêu cầu chưa đạt. Hãy sửa rồi kiểm tra lại. Đây chỉ là kiểm tra bằng quy tắc đơn giản, có thể không bao quát mọi cách viết đúng.') + '</p></section>';
  }
  function exAiHtml(ai) {
    const v = VERDICT[ai.verdict] || VERDICT.good;
    const list = (items, fn) => (items && items.length ? '<ul class="wl-list">' + items.map(fn).join('') + '</ul>' : '');
    return '<section class="wl-result-block ai"><div class="wl-verdict ' + esc(ai.verdict) + '"><strong>' + esc(v.label) + '</strong>' + (Number.isFinite(ai.score) ? '<span>' + ai.score + '/10</span>' : '') + '</div>' +
      (ai.summary ? '<p class="wl-p">' + esc(ai.summary) + '</p>' : '') +
      (ai.requirementChecks && ai.requirementChecks.length ? '<h4>Đối chiếu với yêu cầu</h4><ul class="wl-checks">' + ai.requirementChecks.map(x => '<li class="' + (x.met ? 'ok' : 'bad') + '"><i>' + (x.met ? '✓' : '✕') + '</i><div><b>' + esc(x.requirement) + '</b>' + (x.comment ? '<p>' + esc(x.comment) + '</p>' : '') + '</div></li>').join('') + '</ul>' : '') +
      (ai.strengths && ai.strengths.length ? '<h4>Điểm tốt</h4>' + list(ai.strengths, x => '<li>' + esc(x) + '</li>') : '') +
      (ai.issues && ai.issues.length ? '<h4>Cần cải thiện</h4><div class="wl-prios">' + ai.issues.map(x => '<div><div>' + chip('crit', ({ grammar: 'Ngữ pháp', vocabulary: 'Từ vựng', cohesion: 'Liên kết', task: 'Yêu cầu bài', accuracy: 'Độ chính xác' })[x.type] || x.type) + '</div><b>' + esc(x.problem) + '</b><p>' + esc(x.fix) + '</p></div>').join('') + '</div>' : '') +
      (ai.corrections && ai.corrections.length ? '<h4>Sửa từng chỗ</h4><div class="wl-corrections">' + ai.corrections.map(x => '<div><del>' + esc(x.original) + '</del><strong>' + esc(x.improved) + '</strong><small>' + esc(x.reason) + '</small></div>').join('') + '</div>' : '') +
      (ai.improved ? '<h4>Bản của bạn sau khi sửa lỗi</h4><div class="wl-ex"><div><span>Giữ nguyên ý của bạn</span><p>' + esc(ai.improved).replace(/\n/g, '<br>') + '</p></div></div><button type="button" class="btn btn-muted wl-use" data-wl="useText" data-src="improved">Chép vào ô viết để chỉnh tiếp</button>' : '') +
      (ai.alternatives && ai.alternatives.length ? '<h4>Các phương án sửa</h4><div class="wl-alts">' + ai.alternatives.map((a, i) => '<div class="wl-alt"><span>' + esc(a.label) + '</span><p>' + esc(a.text).replace(/\n/g, '<br>') + '</p>' + (a.note ? '<small>' + esc(a.note) + '</small>' : '') + '<button type="button" class="btn btn-muted wl-use" data-wl="useText" data-src="alt' + i + '">Chép vào ô viết</button></div>').join('') + '</div>' : '') +
      (ai.tip ? '<div class="wl-note tip"><b>Mẹo</b><p>' + esc(ai.tip) + '</p></div>' : '') + '</section>';
  }
  function exResultHtml(ex, res) {
    return (res.offline ? exOfflineHtml(res.offline) : '') + (res.ai ? exAiHtml(res.ai) : '') +
      (res.showModel ? '<section class="wl-result-block"><h3>Đáp án gợi ý</h3><div class="wl-ex"><div><span>Một cách viết tốt</span><p>' + esc(ex.model).replace(/\n/g, '<br>') + '</p></div></div><p class="wl-disclaimer">Đây chỉ là một đáp án tham khảo. Nhiều cách viết khác cũng đúng.</p></section>' : '') +
      (res.error ? '<div class="wl-error" role="alert">' + esc(res.error) + '</div>' : '');
  }
  function practiceView() {
    const ex = W.exId ? PX.exercises.find(x => x.id === W.exId) : null;
    if (!ex) { W.exId = null; return practiceList(); }
    return exerciseView(ex);
  }

  /* ---------- page ---------- */
  function page() {
    const tabs = [['learn', 'Kỹ thuật'], ['drill', 'Luyện nhớ'], ['practice', 'Thực hành'], ['write', 'Viết bài'], ['history', 'Bài đã viết']];
    const body = W.tab === 'learn' ? learnView() : W.tab === 'drill' ? drillView() : W.tab === 'practice' ? practiceView() : W.tab === 'write' ? writeView() : historyView();
    return '<section class="wl"><nav class="wl-tabs" role="tablist" aria-label="Writing Lab">' + tabs.map(([k, l]) => '<button type="button" role="tab" aria-selected="' + (W.tab === k) + '" class="' + (W.tab === k ? 'active' : '') + '" data-wl="tab" data-tab="' + k + '">' + l + '</button>').join('') + '</nav><div class="wl-body">' + body + '</div></section>';
  }


  /* ---------- drill logic (spaced repetition) ---------- */
  function startSession(opts) {
    const w = wdata(), now = Date.now();
    let pool = D.drills.filter(d => (opts.task === 'all' || d.task === opts.task) && (!opts.skills || !opts.skills.length || opts.skills.includes(d.skill)));
    if (opts.ids) pool = D.drills.filter(d => opts.ids.includes(d.id));
    const due = [], fresh = [], rest = [];
    pool.forEach(d => { const r = w.drills[d.id]; if (!r) fresh.push(d); else if (Date.parse(r.due) <= now) due.push(d); else rest.push(d); });
    due.sort((a, b) => Date.parse(w.drills[a.id].due) - Date.parse(w.drills[b.id].due));
    const picked = [...due, ...shuffle(fresh), ...shuffle(rest)].slice(0, opts.count || 10);
    if (!picked.length) { tell('Không có câu hỏi phù hợp bộ lọc.'); return; }
    W.session = { items: shuffle(picked).map(d => ({ id: d.id, order: shuffle(d.options.map((_, i) => i)) })), index: 0, answers: [], picked: null, done: false };
  }
  function recordAnswer(id, correct) {
    const w = wdata(), r = w.drills[id] || { box: 0, seen: 0, correct: 0 };
    r.seen = (r.seen || 0) + 1;
    if (correct) { r.correct = (r.correct || 0) + 1; r.box = Math.min(BOX_DAYS.length - 1, (r.box || 0) + 1); } else r.box = 0;
    r.last = new Date().toISOString();
    r.due = new Date(Date.now() + BOX_DAYS[r.box] * DAY).toISOString();
    w.drills[id] = r;
    persist();
  }

  /* ---------- timer ---------- */
  function stopTimer() { if (W.timer.id) clearInterval(W.timer.id); W.timer.id = null; W.timer.running = false; }
  function paintTimer() { const el = $('#wlTimer'); if (el) el.textContent = fmtTime(W.timer.left); }
  function tick() {
    W.timer.left = Math.max(0, W.timer.left - 1);
    paintTimer();
    if (W.timer.left === 0) { stopTimer(); tell('Hết giờ. Hãy soát lỗi và hoàn thành bài viết.'); if (isActive()) redraw(); }
  }
  function startTimer(p) {
    if (W.timer.promptId !== p.id) { W.timer.promptId = p.id; W.timer.left = p.minutes * 60; }
    if (W.timer.left <= 0) W.timer.left = p.minutes * 60;
    stopTimer();
    W.timer.running = true;
    W.timer.id = setInterval(tick, 1000);
  }

  /* ---------- AI feedback ---------- */
  function workerBase() {
    let v = '';
    try { v = localStorage.getItem('speakwise-ai-endpoint-v2') || ''; } catch (_) { /* ignore */ }
    const u = v || ((location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1') ? new URL('/evaluate', location.origin).href : '');
    return u ? new URL(u, location.origin).origin : '';
  }
  async function askAi(prompt, text) {
    const token = window.SpeakwiseSync && window.SpeakwiseSync.getAccessToken ? await window.SpeakwiseSync.getAccessToken() : '';
    if (!token) throw new Error('Hãy đăng nhập SpeakWise để nhận phản hồi AI.');
    const base = workerBase();
    if (!base) throw new Error('Không tìm thấy Cloudflare Worker.');
    const response = await fetch(base + '/writing/feedback', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
      body: JSON.stringify({ task: prompt.task, kind: prompt.kind || prompt.type, tone: prompt.tone || '', question: prompt.question, chart: chartSummary(prompt), essay: text, minWords: prompt.minWords })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error((data.error || 'Worker request failed') + (data.detail ? ': ' + data.detail : ''));
    return data;
  }
  function saveAttempt(p, text, quick, ai) {
    const w = wdata();
    const attempt = { id: 'a' + Date.now().toString(36), promptId: p.id, task: p.task, title: p.title || p.topic, at: new Date().toISOString(), words: countWords(text), text: text.slice(0, 7000), quick: { words: quick.words, paragraphs: quick.paragraphs, sentences: quick.sentences, avgLen: quick.avgLen, checks: quick.checks }, ai };
    w.attempts.unshift(attempt);
    w.attempts = w.attempts.slice(0, 15);
    persist();
  }

  /* ---------- events ---------- */
  const toTop = () => { const m = document.querySelector('.main'); if (m && m.scrollTo) m.scrollTo(0, 0); window.scrollTo(0, 0); };
  const textValue = () => { const t = $('#wlText'); return t ? t.value : ''; };
  const saveDraft = () => { if (!W.promptId) return; wdata().drafts[W.promptId] = textValue(); persist(); };

  async function runAi() {
    const p = findPrompt(W.promptId); if (!p || W.busy) return;
    const text = textValue().trim();
    saveDraft();
    if (countWords(text) < 40) { W.result = { promptId: p.id, error: 'Bài viết còn quá ngắn để chấm. Hãy viết ít nhất khoảng 40 từ rồi thử lại.' }; redraw(); return; }
    const quick = analyze(text, p);
    W.busy = true; W.result = { promptId: p.id, quick, ai: null }; redraw();
    try {
      const ai = await askAi(p, text);
      W.result = { promptId: p.id, quick, ai };
      saveAttempt(p, text, quick, ai);
      tell('Đã nhận phản hồi AI và lưu bài viết.');
    } catch (err) {
      W.result = { promptId: p.id, quick, error: 'Không nhận được phản hồi AI: ' + (err && err.message ? err.message : err) };
    }
    W.busy = false;
    if (isActive()) { redraw(); const r = $('#wlResult'); if (r && r.scrollIntoView) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  /* ---------- practice exercises: AI feedback and progress ---------- */
  async function postWorker(path, body) {
    const token = window.SpeakwiseSync && window.SpeakwiseSync.getAccessToken ? await window.SpeakwiseSync.getAccessToken() : '';
    if (!token) throw new Error('Hãy đăng nhập SpeakWise để nhận phản hồi AI.');
    const base = workerBase();
    if (!base) throw new Error('Không tìm thấy Cloudflare Worker.');
    const response = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify(body) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error((data.error || 'Worker request failed') + (data.detail ? ': ' + data.detail : ''));
    return data;
  }
  const askExerciseAi = (ex, text) => postWorker('/writing/exercise-feedback', { type: PX.types[ex.type].label, task: ex.task, level: ex.level, ask: ex.ask, stimulus: PX.stimulusText(ex), requirements: ex.reqs, reference: ex.model, answer: text });
  const exText = () => { const t = $('#wlExText'); return t ? t.value : ''; };
  const saveExAnswer = () => { if (!W.exId) return; wdata().exAnswers[W.exId] = exText(); persist(); };
  function recordExercise(ex, ai) {
    const w = wdata(), old = w.exercises[ex.id] || {};
    const best = (VERDICT[ai.verdict] && (!VERDICT[old.best] || VERDICT[ai.verdict].rank > VERDICT[old.best].rank)) ? ai.verdict : (old.best || ai.verdict);
    w.exercises[ex.id] = { n: (old.n || 0) + 1, best, last: new Date().toISOString(), score: Number.isFinite(ai.score) ? ai.score : (old.score || 0) };
    persist();
  }
  async function runExerciseAi() {
    const ex = PX.exercises.find(x => x.id === W.exId); if (!ex || W.exBusy) return;
    const text = exText().trim();
    saveExAnswer();
    const offline = PX.check(ex, text);
    if (countWords(text) < 3) { W.exResult = { id: ex.id, error: 'Hãy viết câu trả lời trước khi nhận phản hồi.' }; redraw(); return; }
    W.exBusy = true; W.exResult = { id: ex.id, offline, ai: null }; redraw();
    try {
      const ai = await askExerciseAi(ex, text);
      W.exResult = { id: ex.id, offline, ai };
      recordExercise(ex, ai);
    } catch (err) {
      W.exResult = { id: ex.id, offline, error: 'Không nhận được phản hồi AI: ' + (err && err.message ? err.message : err) };
    }
    W.exBusy = false;
    if (isActive()) { redraw(); const r = $('#wlExResult'); if (r && r.scrollIntoView) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  document.addEventListener('click', e => {
    const el = e.target.closest ? e.target.closest('[data-wl]') : null;
    if (!el || !isActive()) return;
    const a = el.dataset.wl, id = el.dataset.id;
    const w = wdata();
    switch (a) {
      case 'tab': if (W.tab === 'write' && el.dataset.tab !== 'write') { saveDraft(); stopTimer(); } if (W.tab === 'practice' && el.dataset.tab !== 'practice') saveExAnswer(); W.tab = el.dataset.tab; redraw(); toTop(); break;
      case 'task': W.task = el.dataset.task === 'all' ? 'all' : Number(el.dataset.task); redraw(); break;
      case 'openLesson': W.lesson = id; redraw(); toTop(); break;
      case 'backLessons': W.lesson = null; redraw(); toTop(); break;
      case 'doneLesson': if (w.lessonsDone[id]) delete w.lessonsDone[id]; else w.lessonsDone[id] = new Date().toISOString(); persist(); redraw(); break;
      case 'lessonDrill': W.tab = 'drill'; W.lesson = null; startSession({ skills: LESSON_SKILLS[id] || [], task: 'all', count: 10 }); redraw(); toTop(); break;
      case 'drillStart': startSession({ skills: W.drillSkill === 'all' ? [] : [W.drillSkill], task: W.task, count: 10 }); redraw(); toTop(); break;
      case 'drillAnswer': {
        const S = W.session; if (!S || S.picked != null) break;
        const item = S.items[S.index], d = D.drills.find(x => x.id === item.id), disp = Number(el.dataset.i);
        const correct = item.order[disp] === d.answer;
        S.picked = disp; S.answers.push({ id: d.id, correct });
        recordAnswer(d.id, correct); redraw(); break;
      }
      case 'drillNext': { const S = W.session; if (!S) break; if (S.index >= S.items.length - 1) S.done = true; else { S.index++; S.picked = null; } redraw(); toTop(); break; }
      case 'drillAgain': { const ids = W.session ? W.session.answers.filter(x => !x.correct).map(x => x.id) : []; startSession({ ids, task: 'all', count: ids.length || 10 }); redraw(); toTop(); break; }
      case 'drillExit': W.session = null; redraw(); toTop(); break;
      case 'pickTask': W.pickTask = Number(el.dataset.task); W.pickKind = 'all'; redraw(); break;
      case 'pickKind': W.pickKind = el.dataset.kind; redraw(); break;
      case 'openPrompt': { const p = findPrompt(id); if (!p) break; stopTimer(); W.promptId = id; W.result = null; W.timer.promptId = id; W.timer.left = p.minutes * 60; redraw(); toTop(); break; }
      case 'backPrompts': saveDraft(); stopTimer(); W.promptId = null; W.result = null; redraw(); toTop(); break;
      case 'timerToggle': { const p = findPrompt(W.promptId); if (!p) break; if (W.timer.running) stopTimer(); else startTimer(p); redraw(); break; }
      case 'timerReset': { const p = findPrompt(W.promptId); if (!p) break; stopTimer(); W.timer.promptId = p.id; W.timer.left = p.minutes * 60; redraw(); break; }
      case 'quick': {
        const p = findPrompt(W.promptId); if (!p) break;
        const text = textValue().trim(); saveDraft();
        if (countWords(text) < 15) { W.result = { promptId: p.id, error: 'Hãy viết ít nhất vài câu rồi kiểm tra nhanh.' }; } else W.result = { promptId: p.id, quick: analyze(text, p) };
        redraw(); const r = $('#wlResult'); if (r && r.scrollIntoView) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
      }
      case 'ai': runAi(); break;
      case 'clearText': if (window.confirm('Xóa toàn bộ bài viết hiện tại?')) { w.drafts[W.promptId] = ''; w.checks[W.promptId] = []; W.result = null; persist(); redraw(); } break;
      case 'openAttempt': W.attemptId = id; redraw(); toTop(); break;
      case 'backHistory': W.attemptId = null; redraw(); toTop(); break;
      case 'delAttempt': if (window.confirm('Xóa bài viết này khỏi thiết bị?')) { w.attempts = w.attempts.filter(x => x.id !== id); W.attemptId = null; persist(); redraw(); } break;
      case 'rewrite': { const at = w.attempts.find(x => x.id === id); if (!at) break; w.drafts[at.promptId] = at.text; persist(); W.tab = 'write'; W.promptId = at.promptId; W.result = null; W.attemptId = null; const p = findPrompt(at.promptId); if (p) { W.timer.promptId = p.id; W.timer.left = p.minutes * 60; } redraw(); toTop(); break; }
      case 'pxTask': W.pxTask = el.dataset.task === 'all' ? 'all' : Number(el.dataset.task); W.pxType = 'all'; redraw(); break;
      case 'pxLessonClear': W.pxLesson = null; redraw(); break;
      case 'lessonPractice': W.pxLesson = id; W.pxType = 'all'; W.pxTask = 'all'; W.tab = 'practice'; W.lesson = null; W.exId = null; W.exResult = null; redraw(); toTop(); break;
      case 'exLesson': W.tab = 'learn'; W.lesson = id; saveExAnswer(); redraw(); toTop(); break;
      case 'openEx': W.exId = id; W.exResult = null; redraw(); toTop(); break;
      case 'backEx': saveExAnswer(); W.exId = null; W.exResult = null; redraw(); toTop(); break;
      case 'nextEx': saveExAnswer(); W.exId = id; W.exResult = null; redraw(); toTop(); break;
      case 'exQuick': {
        const ex = PX.exercises.find(x => x.id === W.exId); if (!ex) break;
        const text = exText().trim(); saveExAnswer();
        W.exResult = countWords(text) < 2 ? { id: ex.id, error: 'Hãy viết câu trả lời trước khi kiểm tra.' } : { id: ex.id, offline: PX.check(ex, text), ai: (W.exResult && W.exResult.id === ex.id) ? W.exResult.ai : null, showModel: !!(W.exResult && W.exResult.id === ex.id && W.exResult.showModel) };
        redraw(); const r = $('#wlExResult'); if (r && r.scrollIntoView) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
      }
      case 'exAi': runExerciseAi(); break;
      case 'exModel': {
        const ex = PX.exercises.find(x => x.id === W.exId); if (!ex) break;
        const had = W.exResult && W.exResult.id === ex.id ? W.exResult : null;
        if (!(had && had.showModel) && !exText().trim() && !window.confirm('Bạn nên thử viết trước để học hiệu quả hơn. Vẫn xem đáp án gợi ý?')) break;
        saveExAnswer();
        W.exResult = { ...(had || { id: ex.id }), id: ex.id, showModel: !(had && had.showModel) };
        redraw(); break;
      }
      case 'exClear': if (window.confirm('Xóa bài viết hiện tại?')) { wdata().exAnswers[W.exId] = ''; W.exResult = null; persist(); redraw(); } break;
      case 'useText': {
        const src = el.dataset.src, ai = W.exResult && W.exResult.ai; if (!ai || !W.exId) break;
        const text = src === 'improved' ? ai.improved : (ai.alternatives && ai.alternatives[Number(src.replace('alt', ''))] || {}).text;
        if (!text) break;
        wdata().exAnswers[W.exId] = text; persist(); W.exResult = { ...W.exResult, offline: null }; redraw(); toTop(); break;
      }
      default: break;
    }
  });

  document.addEventListener('change', e => {
    const el = e.target.closest ? e.target.closest('[data-wl-change]') : null;
    if (!el || !isActive()) return;
    if (el.dataset.wlChange === 'drillSkill') { W.drillSkill = el.value; redraw(); }
    else if (el.dataset.wlChange === 'pxType') { W.pxType = el.value; redraw(); }
    else if (el.dataset.wlChange === 'check') {
      const w = wdata(); const arr = w.checks[W.promptId] || []; arr[Number(el.dataset.i)] = el.checked; w.checks[W.promptId] = arr; persist();
    }
  });

  let draftTimer = null;
  document.addEventListener('input', e => {
    const t = e.target;
    if (t && t.id === 'wlExText' && isActive()) {
      const ex = PX.exercises.find(x => x.id === W.exId); if (!ex) return;
      const words = countWords(t.value), c = $('#wlExCount'), m = $('#wlExMeter');
      if (c) c.textContent = String(words);
      if (m) m.style.width = Math.min(100, Math.round(words / ex.words[1] * 100)) + '%';
      clearTimeout(draftTimer); draftTimer = setTimeout(saveExAnswer, 600);
      return;
    }
    if (!t || t.id !== 'wlText' || !isActive()) return;
    const p = findPrompt(W.promptId); if (!p) return;
    const words = countWords(t.value);
    const c = $('#wlCount'), m = $('#wlMeter');
    if (c) c.textContent = String(words);
    if (m) m.style.width = Math.min(100, Math.round(words / p.minWords * 100)) + '%';
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, 600);
  });

  function afterRender() {
    if (!isActive()) { stopTimer(); return; }
    paintTimer();
    if (!W.timer.running && W.timer.id) { clearInterval(W.timer.id); W.timer.id = null; }
  }
  function leave() { saveDraft(); saveExAnswer(); stopTimer(); }

  window.SpeakwiseWriting = { page, afterRender, leave, analyze };
})();


