/* SpeakWise Writing Lab: guided short-writing practice (20 exercise types).
   Each exercise has: the task, what to write, requirements the learner can self-check, offline rules that are
   evaluated in the browser, and a model answer that the unit tests verify against the same rules. */
(function () {
  'use strict';
  const Q = '[\\u0027\\u2019]';
  const CONTR = '\\w+n' + Q + 't\\b|\\bI' + Q + '(m|d|ll|ve)\\b|\\b(it|that|there|here|what|he|she)' + Q + 's\\b|\\b\\w+' + Q + '(re|ve|ll)\\b';
  /* Rule helpers. re: pattern, f: flags, min: minimum matches, not: must NOT match,
     num: at most N numbers, numMin: at least N numbers, sent / sentMin: sentence count, word + max: a word may appear at most max times. */
  const R = (l, re, f) => ({ l, re, f: f === undefined ? 'i' : f });
  const M = (l, re, min, f) => ({ l, re, min, f: f === undefined ? 'i' : f });
  const N = (l, re, f) => ({ l, re, not: true, f: f === undefined ? 'i' : f });
  const NUM = (l, max) => ({ l, num: max });
  const NUMMIN = (l, min) => ({ l, numMin: min });
  const SENT = (l, max, min) => ({ l, sent: max, sentMin: min });
  const WORD = (l, word, max) => ({ l, word, max });

  const P = {};
  P.types = {
    paraphrase1: { label: 'Paraphrase đề Task 1', task: 1, tip: 'Đổi động từ, danh từ chỉ số lượng và cụm thời gian nhưng giữ nguyên dữ liệu.' },
    paraphrase2: { label: 'Paraphrase đề Task 2', task: 2, tip: 'Đổi cấu trúc câu và từ vựng, giữ nguyên ý của đề.' },
    overview: { label: 'Viết overview', task: 1, tip: 'Nêu xu hướng chung và điểm nổi bật nhất, không đưa số liệu chi tiết.' },
    trend: { label: 'Mô tả xu hướng', task: 1, tip: 'Dùng đúng động từ, trạng từ, giới từ và thì quá khứ.' },
    compare: { label: 'So sánh số liệu', task: 1, tip: 'Dùng cấu trúc so sánh, xếp hạng và ước lượng.' },
    body1: { label: 'Đoạn thân bài Task 1', task: 1, tip: 'Nhóm số liệu, nêu xu hướng chung rồi dẫn số liệu chính và so sánh.' },
    process: { label: 'Mô tả quy trình', task: 1, tip: 'Present simple passive, từ nối thứ tự, không dùng I hoặc we.' },
    map: { label: 'Mô tả bản đồ', task: 1, tip: 'Past simple passive và từ chỉ vị trí.' },
    thesis: { label: 'Viết thesis', task: 2, tip: 'Nêu rõ quan điểm hoặc những gì bài sẽ bàn, kèm lý do chính.' },
    intro2: { label: 'Mở bài Task 2', task: 2, tip: 'Câu 1 paraphrase đề, câu 2 là thesis.' },
    peel: { label: 'Đoạn thân bài PEEL', task: 2, tip: 'Point, Explain, Example, Link.' },
    develop: { label: 'Phát triển ý', task: 2, tip: 'Giải thích vì sao, đưa ví dụ cụ thể, nêu hệ quả.' },
    conclusion: { label: 'Viết kết bài', task: 2, tip: 'Nhắc lại quan điểm và tóm tắt ý chính, không thêm ý mới.' },
    transform: { label: 'Viết lại bằng cấu trúc cho sẵn', task: 2, tip: 'Biến đổi câu đúng cấu trúc yêu cầu mà không đổi nghĩa.' },
    combine: { label: 'Nối câu thành câu phức', task: 2, tip: 'Nối các câu ngắn thành một câu mạch lạc bằng mệnh đề phụ hoặc quan hệ.' },
    cohesion: { label: 'Sửa liên kết ý', task: 2, tip: 'Dùng đại từ, từ thay thế và từ nối tự nhiên thay cho lặp từ.' },
    correct: { label: 'Tìm và sửa lỗi', task: 0, tip: 'Soát mạo từ, chủ ngữ và động từ, thì, dấu câu và cấu trúc.' },
    formal: { label: 'Viết lại trang trọng', task: 2, tip: 'Thay từ thân mật và viết tắt bằng văn phong học thuật.' },
    hedging: { label: 'Giảm khái quát hóa', task: 2, tip: 'Dùng từ giảm nhẹ để câu chính xác và đáng tin hơn.' },
    letter: { label: 'Viết đoạn thư', task: 1, tip: 'Chọn đúng giọng văn và đề cập đủ các gạch đầu dòng.' }
  };
  P.typeLessons = {
    paraphrase1: ['t1-intro'], paraphrase2: ['t2-intro'], overview: ['t1-overview'], trend: ['t1-trends'], compare: ['t1-compare'],
    body1: ['t1-structure', 't1-compare'], process: ['t1-process-map'], map: ['t1-process-map'], thesis: ['t2-intro', 't2-types'], intro2: ['t2-intro'],
    peel: ['t2-body'], develop: ['t2-ideas'], conclusion: ['t2-conclusion'], transform: ['t2-grammar'], combine: ['t2-grammar'],
    cohesion: ['t2-cohesion'], correct: ['t1-mistakes', 't2-mistakes', 'plan'], formal: ['t2-vocab'], hedging: ['t2-ideas'], letter: ['t1-letter']
  };
  P.levels = { 1: 'Cơ bản', 2: 'Trung bình', 3: 'Nâng cao' };

  const X = [];
  /* add(id, type, level, title, ask, stim, reqs, rules, words, model, hint, opts) */
  const add = (id, type, level, title, ask, stim, reqs, rules, words, model, hint, opts) => X.push({ id, type, level, title, ask, stim, reqs, rules, words, model, hint, noCopy: !!(opts && opts.noCopy), task: (opts && opts.task) || P.types[type].task || 1 });
  const text = s => ({ text: s });
  const tbl = (head, rows, unit) => ({ table: { head, rows, unit } });

  /* ---------- Paraphrase Task 1 ---------- */
  add('p01', 'paraphrase1', 1, 'Biểu đồ đường: truy cập internet', 'Viết lại câu đề bài dưới đây bằng từ và cấu trúc của riêng bạn (1 câu).',
    text('The graph below shows the percentage of households with internet access in three countries between 2000 and 2020.'),
    ['Đổi động từ “shows” bằng một động từ khác', 'Dùng từ khác thay cho “percentage of”', 'Giữ nguyên ba quốc gia và khoảng thời gian 2000 đến 2020', 'Không chép nguyên các cụm trong đề'],
    [R('Dùng động từ khác “shows” (illustrates, compares, presents...)', '\\b(illustrates?|compares?|presents?|gives? information|provides? information|depicts|outlines)\\b'),
     R('Dùng từ thay cho “percentage” (proportion, share, rate)', '\\b(proportion|share|rate)s?\\b'),
     R('Giữ mốc 2000 và 2020', '2000[\\s\\S]*2020'),
     R('Nhắc đến ba quốc gia', '\\b(three|3)\\s+(countries|nations|states)\\b')],
    [14, 45], 'The line graph compares the proportion of homes that had online access in three nations over a twenty-year period, from 2000 to 2020.',
    'Công thức: The [loại biểu đồ] + [động từ] + [what] + [where] + [when]. Đổi households thành homes, countries thành nations, between 2000 and 2020 thành over a twenty-year period.', { noCopy: true });
  add('p02', 'paraphrase1', 1, 'Biểu đồ cột: giờ học mỗi tuần', 'Viết lại câu đề bài dưới đây (1 câu).',
    text('The bar chart below shows the average number of hours that students spent studying each week in four countries in 2022.'),
    ['Đổi động từ chính', 'Diễn đạt lại “the average number of hours” bằng cấu trúc khác', 'Giữ nguyên bốn quốc gia và năm 2022'],
    [R('Đổi động từ “shows”', '\\b(illustrates?|compares?|presents?|gives? information|provides?|depicts|outlines)\\b'),
     R('Diễn đạt lại “number of hours” (how many hours, the time...)', '\\b(how (many|much)|amount of time|the time|hours? per week|weekly)\\b'),
     R('Giữ năm 2022', '2022'),
     R('Nhắc đến bốn quốc gia', '\\b(four|4)\\s+(countries|nations)\\b')],
    [14, 40], 'The bar chart compares how many hours per week students in four countries devoted to their studies in 2022.',
    'Thử đổi the number of hours thành how many hours, và spent studying thành devoted to their studies.', { noCopy: true });
  add('p03', 'paraphrase1', 2, 'Bảng: sinh viên quốc tế', 'Viết lại câu đề bài dưới đây (1 câu).',
    text('The table gives information about the number of international students at five universities in 2010 and 2020.'),
    ['Đổi cụm “gives information about”', 'Đổi “international students” bằng từ đồng nghĩa', 'Giữ năm 2010, 2020 và năm trường đại học'],
    [R('Đổi “gives information about” (presents, shows, provides...)', '\\b(presents|shows|illustrates|compares|provides|outlines|details|summari[sz]es|displays)\\b'),
     R('Đổi “international students” (overseas, foreign...)', '\\b(overseas|foreign|non-?domestic|students from abroad|students from other countries)\\b'),
     R('Giữ năm 2010 và 2020', '2010[\\s\\S]*2020'),
     R('Giữ số lượng trường: five universities', '\\b(five|5)\\s+universit')],
    [14, 45], 'The table presents data on how many overseas students were enrolled at five universities in 2010 and again in 2020.',
    'Đổi cụm danh từ the number of thành how many và dùng overseas hoặc foreign thay cho international.', { noCopy: true });
  add('p04', 'paraphrase1', 2, 'Sơ đồ: tái chế chai thủy tinh', 'Viết lại câu đề bài dưới đây (1 câu).',
    text('The diagram illustrates how glass bottles are recycled.'),
    ['Đổi động từ “illustrates”', 'Dùng danh từ như stages, steps hoặc process thay cho “how ... are recycled”', 'Giữ nội dung: chai thủy tinh'],
    [R('Đổi “illustrates” (shows, presents, outlines...)', '\\b(shows?|presents?|depicts|outlines|explains|describes|demonstrates)\\b'),
     R('Dùng stages / steps / process', '\\b(stages?|steps?|process|procedure|phases?)\\b'),
     R('Giữ nội dung glass bottles', 'glass bottles?')],
    [10, 40], 'The diagram shows the stages involved in turning used glass bottles into new products.',
    'Đổi cấu trúc how + bị động thành the stages / the process of + V-ing.', { noCopy: true });

  /* ---------- Paraphrase Task 2 ---------- */
  add('p05', 'paraphrase2', 1, 'Bảo tàng miễn phí', 'Viết lại câu dưới đây bằng cấu trúc và từ vựng khác (1 câu).',
    text('Some people think that museums should be free for everyone.'),
    ['Đổi động từ “think” bằng một động từ khác', 'Diễn đạt lại “free” (cost nothing, free of charge...)', 'Giữ nguyên ý: bảo tàng, miễn phí, mọi người'],
    [R('Dùng động từ thay cho “think” (argue, claim, believe...)', '\\b(argue[sd]?|claim(s|ed)?|maintain(s|ed)?|contend(s|ed)?|view|believe[sd]?|consider(s|ed)?|feel)\\b'),
     N('Không dùng lại “think”', '\\bthink(s)?\\b'),
     R('Diễn đạt lại “free”', '\\b(free of charge|no (charge|cost|fee)|cost nothing|without (charge|paying|a fee)|at no cost|admission|entry fees?)\\b'),
     R('Giữ ý bảo tàng', '\\bmuseums?\\b')],
    [10, 45], 'It is sometimes argued that entry to museums should cost nothing for the public.',
    'Thử cấu trúc bị động: It is argued that ... và thay free bằng cost nothing hoặc free of charge.', { noCopy: true });
  add('p06', 'paraphrase2', 1, 'Làm việc tại nhà', 'Viết lại câu dưới đây (1 câu).',
    text('Many people believe that working from home is better than working in an office.'),
    ['Đổi “many people” và “believe”', 'Diễn đạt lại “working from home”', 'Giữ nguyên phép so sánh'],
    [N('Không dùng lại “many people”', 'many people'), N('Không dùng lại “believe”', '\\bbelieve[sd]?\\b'),
     R('Diễn đạt lại “working from home” (remote work...)', '\\b(remote|telework|telecommut|home-based)\\w*\\b'),
     R('Giữ phép so sánh (preferable, better, superior...)', '\\b(better|preferable|superior|advantageous|more (beneficial|effective|productive))\\b|prefer')],
    [10, 45], 'A large number of individuals consider remote working to be preferable to office-based employment.',
    'Thay many people bằng a large number of individuals, believe bằng consider, working from home bằng remote working.', { noCopy: true });
  add('p07', 'paraphrase2', 2, 'Sống một mình', 'Viết lại câu dưới đây (1 câu).',
    text('In some countries, an increasing number of people are choosing to live alone.'),
    ['Đổi “an increasing number of”', 'Đổi “some countries”', 'Đổi “choosing”'],
    [R('Dùng từ thay “increasing” (growing, rising...)', '\\b(growing|rising|larger|greater|ever-increasing|climbing)\\b'),
     R('Đổi “some countries” (certain nations...)', '\\b(certain|several|a number of|particular|various)\\s+(countries|nations)\\b'),
     R('Đổi “choosing” (prefer, opt, decide...)', '\\b(opting|opt|prefer(s|ring)?|decid(e|es|ing)|elect|favour|favor)\\b')],
    [10, 45], 'A growing proportion of the population in certain nations now prefers to live on their own.',
    'Dùng a growing proportion of the population thay cho an increasing number of people.', { noCopy: true });
  add('p08', 'paraphrase2', 3, 'Đầu tư giao thông công cộng', 'Viết lại câu dưới đây (1 câu), có sử dụng danh hóa.',
    text('Governments should invest more in public transport than in building new roads.'),
    ['Đổi “governments”', 'Đổi “invest more in”', 'Dùng danh hóa cho “building new roads”', 'Giữ nội dung giao thông công cộng'],
    [R('Đổi “governments” (authorities, policymakers...)', '\\b(authorities|administrations|policymakers|public bodies|the state|ministries|officials)\\b'),
     R('Đổi “invest more in” (allocate, spend, fund...)', '\\b(spend(ing)?|allocate|funding|fund|prioriti[sz]e|devote|channel|resources)\\b'),
     R('Danh hóa “building new roads” (construction of...)', '\\b(construction|development|expansion)\\s+of\\b'),
     R('Giữ nội dung public transport', 'public transport')],
    [12, 45], 'Public authorities ought to allocate greater funding to public transport systems rather than to the construction of new roads.',
    'Chuyển building new roads thành the construction of new roads.', { noCopy: true });

  /* ---------- Overview ---------- */
  add('p09', 'overview', 2, 'Overview: truy cập internet', 'Viết overview (tối đa 2 câu) cho dữ liệu dưới đây. Không dùng quá 3 con số.',
    tbl(['Quốc gia', '2000', '2010', '2020'], [['Country A', 10, 45, 88], ['Country B', 5, 30, 80], ['Country C', 35, 55, 72]], 'Hộ gia đình có internet (%)'),
    ['Bắt đầu bằng Overall hoặc In general', 'Nêu xu hướng chung của cả ba quốc gia', 'Nêu điểm nổi bật nhất', 'Không đưa số liệu chi tiết', 'Tối đa 2 câu'],
    [R('Bắt đầu bằng Overall / In general / It is clear that', '^\\s*(overall|in general|it is (clear|evident|apparent)|as a general trend|generally)'),
     R('Nêu xu hướng tăng chung', '\\b(rose|increase[ds]?|grew|growth|upward|climbed|rise)\\b'),
     R('Nêu điểm nổi bật (most, highest, while, whereas, stable...)', '\\b(while|whereas|most|least|highest|lowest|fastest|slowest|dramatic|stable|stability)\\b'),
     NUM('Không quá 3 con số', 3), SENT('Tối đa 2 câu', 2)],
    [20, 60], 'Overall, internet access increased in all three countries over the period. Country A saw the most dramatic growth, whereas Country C started highest but grew the most slowly.',
    'Overall + xu hướng chung, while / whereas + điểm khác biệt chính. Không cần số liệu.');
  add('p10', 'overview', 2, 'Overview: chi tiêu hộ gia đình', 'Viết overview (tối đa 3 câu) cho bảng số liệu.',
    tbl(['Khoản chi', '2000', '2020'], [['Housing', 700, 1250], ['Food', 400, 520], ['Transport', 180, 340]], 'Đô la mỗi tháng'),
    ['Bắt đầu bằng Overall hoặc In general', 'Nêu khoản chi lớn nhất', 'Nêu xu hướng chung', 'Ít số liệu (chỉ nhắc năm nếu cần)'],
    [R('Bắt đầu bằng Overall / In general', '^\\s*(overall|in general|generally|it is (clear|evident|apparent))'),
     R('Nêu khoản chi lớn nhất (housing)', '\\bhousing\\b[\\s\\S]*\\b(largest|highest|biggest|most|greatest)\\b|\\b(largest|highest|biggest|greatest)\\b[\\s\\S]*\\bhousing\\b'),
     R('Nêu xu hướng chung (tăng)', '\\b(rose|increase[ds]?|grew|growth|rise|upward)\\b'),
     NUM('Không quá 4 con số (kể cả năm)', 4), SENT('Tối đa 3 câu', 3)],
    [20, 70], 'Overall, spending rose in every category between 2000 and 2020, with housing remaining the largest expense throughout. Transport costs grew the fastest in proportion, almost doubling.',
    'Housing lớn nhất ở cả hai năm. Transport tăng gần gấp đôi (180 lên 340), nhanh nhất theo tỉ lệ.');
  add('p11', 'overview', 3, 'Overview: nguồn năng lượng', 'Viết overview (tối đa 3 câu) cho hai biểu đồ tròn được tóm tắt trong bảng.',
    tbl(['Nguồn', '1990', '2020'], [['Coal', 45, 18], ['Oil', 25, 22], ['Gas', 15, 30], ['Nuclear', 10, 12], ['Renewables', 5, 18]], 'Phần trăm tổng năng lượng'),
    ['Bắt đầu bằng Overall hoặc In general', 'Nêu thay đổi lớn nhất giữa hai năm', 'Nêu nguồn ít thay đổi', 'Không liệt kê số liệu'],
    [R('Bắt đầu bằng Overall / In general', '^\\s*(overall|in general|generally|it is (clear|evident|apparent))'),
     R('Nêu thay đổi lớn nhất (coal giảm, gas / renewables tăng)', '\\b(gas|renewables?)\\b[\\s\\S]*\\b(increase|rose|grew|overtook|overtaken|more important|growth|expanded)|\\bcoal\\b[\\s\\S]*\\b(fell|declined|decreased|dropped|dominant|overtaken)'),
     NUM('Không quá 4 con số (kể cả năm)', 4), SENT('Tối đa 3 câu', 3)],
    [20, 75], 'Overall, coal was the dominant source in 1990, but by 2020 it had been overtaken by gas, and renewables had become far more important. The shares of oil and nuclear power changed relatively little.',
    'Điểm nổi bật: than đá từ 45% xuống 18%; khí đốt và năng lượng tái tạo tăng mạnh; dầu và hạt nhân ít đổi.');
  add('p12', 'overview', 2, 'Overview: quy trình', 'Viết overview (tối đa 2 câu) cho quy trình dưới đây.',
    { steps: ['Cocoa beans are harvested', 'The beans are fermented', 'The beans are dried in the sun', 'The beans are roasted', 'The roasted beans are ground into a paste', 'The paste is moulded into bars'] },
    ['Bắt đầu bằng Overall', 'Nêu số bước', 'Nêu điểm bắt đầu và điểm kết thúc'],
    [R('Bắt đầu bằng Overall / In general', '^\\s*(overall|in general|generally)'),
     R('Nêu số bước (six, 6, stages, steps)', '\\b(six|6)\\b|\\b(stages|steps)\\b'),
     R('Nêu điểm đầu và điểm cuối', '\\b(begin|beginning|starts?|starting|commenc\\w*|first)\\b[\\s\\S]*\\b(end|ending|ends|final|finally|last|finish\\w*)\\b'),
     NUM('Không quá 3 con số', 3), SENT('Tối đa 2 câu', 2)],
    [15, 55], 'Overall, the process has six stages, beginning with the harvesting of cocoa beans and ending with the production of bars.',
    'Overall, the process has + số bước + stages, beginning with ... and ending with ...');

  /* ---------- Trend ---------- */
  add('p13', 'trend', 2, 'Số lượng khách tham quan', 'Viết 2 câu mô tả xu hướng bằng thì quá khứ, có cấu trúc from ... to ...',
    tbl(['Năm', '2015', '2016', '2017', '2018'], [['Khách (nghìn)', 40, 55, 55, 30]]),
    ['Dùng thì quá khứ đơn', 'Mô tả có tăng, ổn định và giảm', 'Dùng from ... to ...', 'Giữ đúng số liệu 40, 55, 30'],
    [R('Có từ chỉ tăng', '\\b(rose|increased|grew|climbed|went up|rise|growth)\\b'),
     R('Có từ chỉ ổn định', '\\b(remained|stayed|stable|unchanged|steady|constant|levelled|leveled|plateau)\\b'),
     R('Có từ chỉ giảm', '\\b(fell|dropped|declined|decreased|went down|fall|decline|drop)\\b'),
     R('Có cấu trúc from ... to ...', '\\bfrom\\b[^.]*\\bto\\b'),
     R('Có số liệu 40, 55, 30 theo thứ tự', '\\b40\\b[\\s\\S]*\\b55\\b[\\s\\S]*\\b30\\b')],
    [20, 70], 'The number of visitors rose from 40,000 in 2015 to 55,000 in 2016 and then remained stable in 2017. After that, it fell sharply to 30,000 in 2018.',
    'rose from X to Y, remained stable, fell sharply to Z.');
  add('p14', 'trend', 2, 'Xe điện', 'Viết 1 câu mô tả mức tăng bằng trạng từ chỉ mức độ mạnh và cấu trúc from ... to ...',
    tbl(['Năm', '2010', '2015', '2020'], [['Xe điện (% doanh số)', 2, 6, 20]]),
    ['Dùng trạng từ mạnh (sharply, dramatically...)', 'Dùng from ... to ...', 'Giữ đúng số liệu cuối 20%'],
    [R('Dùng trạng từ mạnh', '\\b(sharply|dramatically|rapidly|significantly|considerably|substantially|steeply)\\b'),
     R('Cấu trúc from ... to ...', '\\bfrom\\b[^.]*\\bto\\b'),
     R('Số liệu cuối 20%', '20\\s?%|20 percent|twenty percent'), SENT('Tối đa 2 câu', 2)],
    [10, 40], 'The share of electric cars in total sales rose dramatically from 2% in 2010 to 20% in 2020.',
    'Chủ ngữ + rose + trạng từ + from X to Y.');
  add('p15', 'trend', 2, 'Tỉ lệ thất nghiệp', 'Viết 1 câu bằng cấu trúc There was a ... + danh từ + in ...',
    tbl(['Năm', '2012', '2016', '2020'], [['Thất nghiệp (%)', 9, 6, 5]]),
    ['Dùng There was', 'Có tính từ chỉ mức độ trước danh từ', 'Giữ số liệu 9 và 5'],
    [R('Dùng There was', '\\bthere was\\b'),
     R('Có tính từ + danh từ (steady decline, sharp fall...)', '\\b(steady|gradual|sharp|slight|significant|marked|dramatic|considerable|slow|rapid)\\s+(decline|fall|drop|decrease|reduction)\\b'),
     R('Có in the unemployment rate', '\\bin the (unemployment )?rate\\b|\\bin unemployment\\b'),
     R('Số liệu 9 và 5', '\\b9\\b[\\s\\S]*\\b5\\b')],
    [10, 40], 'There was a steady decline in the unemployment rate from 9% in 2012 to 5% in 2020.',
    'There was a + adj + noun + in + chủ thể + from X to Y.');
  add('p16', 'trend', 3, 'Dao động khách hàng', 'Viết 1 đến 2 câu mô tả dao động và nêu đỉnh cao nhất.',
    tbl(['Tháng', 'Jan', 'Feb', 'Mar', 'Apr', 'May'], [['Khách hàng', 200, 350, 250, 400, 300]]),
    ['Dùng fluctuate hoặc vary', 'Nêu đỉnh (peak)', 'Giữ đúng số liệu 400'],
    [R('Dùng fluctuate / vary / up and down', '\\b(fluctuat\\w*|varied|vary|went up and down|ups and downs)\\b'),
     R('Nêu đỉnh (peak / highest)', '\\b(peak\\w*|highest)\\b'),
     R('Số liệu đỉnh 400', '\\b400\\b'), SENT('Tối đa 2 câu', 2)],
    [15, 60], 'The number of customers fluctuated over the period, peaking at 400 in April before falling back to 300 in May.',
    'fluctuated, peaking at X in tháng, before falling back to Y.');

  /* ---------- Compare ---------- */
  add('p17', 'compare', 2, 'Than đá và dầu', 'Viết 1 câu so sánh hai số liệu, dùng cấu trúc “gấp đôi”.',
    text('Coal: 45% of energy use. Oil: 25% of energy use.'),
    ['Dùng nearly twice as ... as hoặc twice', 'Có cả hai số liệu 45 và 25', 'Nhắc đến coal và oil'],
    [R('Dùng cấu trúc gấp đôi', '\\b(twice|double|nearly twice|almost twice|nearly double|almost double)\\b'),
     R('Có cả hai số liệu 45 và 25', '\\b45\\b[\\s\\S]*\\b25\\b|\\b25\\b[\\s\\S]*\\b45\\b'),
     R('Nhắc đến coal và oil', 'coal[\\s\\S]*oil|oil[\\s\\S]*coal'), SENT('Tối đa 2 câu', 2)],
    [10, 40], 'Coal accounted for 45% of energy use, nearly twice as much as oil (25%).',
    '45 chia 25 bằng 1,8: nearly twice as much as.');
  add('p18', 'compare', 2, 'Xếp hạng chi tiêu', 'Viết 1 câu xếp hạng ba khoản chi bằng ranked first, followed by ...',
    tbl(['Khoản chi (2020)', 'Đô la/tháng'], [['Housing', 1250], ['Food', 520], ['Transport', 340]]),
    ['Dùng ranked hoặc followed by', 'Đúng thứ tự', 'Có số liệu'],
    [R('Dùng ranked / followed by', '\\b(followed by|ranked|came first|came second)\\b'),
     R('Đúng thứ tự housing, food, transport', 'housing[\\s\\S]*food[\\s\\S]*transport'),
     R('Có số liệu 1,250; 520; 340', '1,?250[\\s\\S]*520[\\s\\S]*340'), SENT('Tối đa 2 câu', 2)],
    [10, 40], 'Housing ranked first at 1,250 dollars per month, followed by food (520 dollars) and transport (340 dollars).',
    'X ranked first at ..., followed by Y and Z.');
  add('p19', 'compare', 3, 'Ước lượng và so sánh', 'Viết 1 câu: dùng ước lượng cho 39,8% và so sánh với 61,7%.',
    text('Respondents who cycle to work: 39.8%. Respondents who drive to work: 61.7%.'),
    ['Dùng ước lượng cho 39,8% (almost 40%)', 'Dùng cấu trúc so sánh với than', 'Nhắc đến cycling và driving'],
    [R('Ước lượng 39,8% thành khoảng 40%', '\\b(almost|nearly|just (under|below)|approximately|roughly|around)\\s+(40|forty)'),
     R('Cấu trúc so sánh với than', '\\b(higher|lower|more|less|fewer|greater|smaller|larger)\\b[^.]*\\bthan\\b'),
     R('Nhắc đến cycling và driving', 'cycl[\\s\\S]*(driv|drove)|(driv|drove)[\\s\\S]*cycl'), SENT('Tối đa 2 câu', 2)],
    [12, 45], 'Almost 40% of respondents cycled to work, which was considerably lower than the proportion who drove (approximately 62%).',
    'almost 40%, considerably lower than ..., approximately 62%.');

  /* ---------- Task 1 body paragraphs ---------- */
  add('p20', 'body1', 2, 'Thân bài: Country A và B', 'Viết 1 đoạn thân bài (3 đến 4 câu) mô tả Country A và Country B, có so sánh và ít nhất 4 số liệu.',
    tbl(['Năm', '2000', '2005', '2010', '2015', '2020'], [['Country A', 10, 30, 55, 75, 88], ['Country B', 5, 15, 40, 62, 80]], 'Hộ gia đình có internet (%)'),
    ['Có câu chủ đề nêu xu hướng chung', 'Dùng ít nhất 4 số liệu chính xác', 'So sánh hai quốc gia', 'Thì quá khứ đơn'],
    [NUMMIN('Có ít nhất 4 số liệu', 4),
     R('Có so sánh (whereas, while, than, respectively...)', '\\b(whereas|while|higher|lower|than|compared|respectively|both|by contrast|in contrast)\\b'),
     R('Đề cập cả hai nước', 'country a[\\s\\S]*country b|country b[\\s\\S]*country a'),
     R('Động từ quá khứ (rose, climbed, reached...)', '\\b(rose|climbed|grew|increased|reached|stood|soared|surged)\\b')],
    [50, 120], 'Country A and Country B both experienced a sharp rise in internet access. Country A started at 10% in 2000 and climbed steadily to reach 88% in 2020, whereas Country B began at only 5% before rising to 80% over the same period. Country B remained below Country A throughout, although the difference was never greater than 15 percentage points.',
    'Câu 1: xu hướng chung. Câu 2: điểm đầu và điểm cuối của từng nước. Câu 3: so sánh.');
  add('p21', 'body1', 3, 'Thân bài: nhóm tuổi', 'Viết 1 đoạn (3 đến 4 câu) so sánh nhóm trẻ nhất (16-24) và nhóm lớn tuổi nhất (55+) giữa 2005 và 2020.',
    tbl(['Nhóm tuổi', '2005', '2020'], [['16-24', 62, 55], ['25-34', 48, 52], ['35-44', 35, 46], ['45-54', 30, 41], ['55+', 25, 38]], 'Dùng phương tiện công cộng hàng tuần (%)'),
    ['Nhắc đến cả nhóm trẻ nhất và lớn tuổi nhất', 'Có đối lập (whereas, in contrast)', 'Nêu một nhóm giảm và một nhóm tăng', 'Ít nhất 4 số liệu'],
    [NUMMIN('Có ít nhất 4 số liệu', 4),
     R('Nhắc cả nhóm trẻ nhất và lớn tuổi nhất', '(16-24|youngest)[\\s\\S]*(55|oldest|older)|(55|oldest)[\\s\\S]*(16-24|youngest)'),
     R('Có đối lập', '\\b(whereas|while|in contrast|by contrast|conversely|but)\\b'),
     R('Nêu giảm và tăng', '\\b(fell|declined|dropped|decreased)\\b[\\s\\S]*\\b(rose|increased|grew)\\b|\\b(rose|increased|grew)\\b[\\s\\S]*\\b(fell|declined|dropped|decreased)\\b')],
    [50, 120], 'The youngest group was the most frequent user of public transport in both years, but the proportion fell slightly from 62% in 2005 to 55% in 2020. In contrast, usage among people aged 55 and over rose from 25% to 38%, so the gap between the oldest and youngest groups narrowed considerably.',
    'Nhóm trẻ giảm nhẹ (62 xuống 55), nhóm lớn tuổi tăng (25 lên 38), khoảng cách thu hẹp từ 37 xuống 17.');

  /* ---------- Process and map ---------- */
  add('p22', 'process', 2, 'Quy trình làm sữa chua', 'Viết 3 câu mô tả quy trình bằng present simple passive và từ nối thứ tự.',
    { steps: ['Fresh milk is collected from farms', 'The milk is heated to 72°C to kill bacteria', 'The milk is cooled to 40°C', 'A bacterial culture is added', 'The mixture is kept warm for several hours', 'The yoghurt is packed into pots'] },
    ['Dùng bị động ở thì hiện tại đơn', 'Dùng từ nối thứ tự', 'Không dùng I hoặc we'],
    [M('Ít nhất 3 cấu trúc bị động (is / are + V3)', '\\b(is|are)\\s+(\\w+ly\\s+)?\\w+(ed|en)\\b', 3),
     R('Dùng từ nối thứ tự', '\\b(first|firstly|then|next|after that|once|finally|subsequently|following this|before)\\b'),
     N('Không dùng I hoặc we', '\\b(i|we)\\b')],
    [30, 90], 'First, fresh milk is collected from farms and heated to 72°C to kill bacteria. Next, it is cooled to 40°C, and a bacterial culture is added. Finally, the mixture is kept warm for several hours before the yoghurt is packed into pots.',
    'First ... Next ... Finally ... và dùng is / are + V3.');
  add('p23', 'process', 3, 'Nối các bước', 'Nối ba câu thành 1 câu duy nhất bằng which is then / which are then / before being.',
    text('The plastic is washed. The plastic is shredded into flakes. The flakes are melted.'),
    ['Chỉ 1 câu', 'Dùng liên kết quy trình', 'Giữ đủ ba bước'],
    [R('Dùng which is then / before being / after which', '\\b(which is then|which are then|before being|after which|before they are|following which)\\b'),
     SENT('Chỉ 1 câu', 1), R('Giữ đủ ba bước (washed, shredded, melted)', 'wash[\\s\\S]*shred[\\s\\S]*melt')],
    [10, 40], 'The plastic is washed and shredded into flakes, which are then melted.',
    'Gộp hai bước đầu bằng and, nối bước ba bằng which are then.');
  add('p24', 'map', 2, 'Thay đổi của ngôi làng', 'Viết 3 câu mô tả thay đổi giữa 2000 và 2020, dùng bị động quá khứ và từ chỉ vị trí.',
    { points: ['2000: farmland in the north of the village → 2020: housing estate', '2000: small school in the centre → 2020: school extended, new playground added', '2000: pond beside the road → 2020: pond filled in, car park built there'] },
    ['Dùng bị động quá khứ (was / were + V3)', 'Dùng từ chỉ vị trí', 'Nhắc đến farmland, school và pond'],
    [M('Ít nhất 2 cấu trúc bị động quá khứ', '\\b(was|were)\\s+\\w+(ed|en|t)\\b', 2),
     R('Dùng từ chỉ vị trí', '\\b(north|south|east|west|centre|center|beside|next to|adjacent|near|in the middle|close to)\\b'),
     R('Nhắc đến farmland / housing', 'farmland|housing'), R('Nhắc đến school', 'school'), R('Nhắc đến pond / car park', 'pond|car park')],
    [30, 100], 'In the north of the village, the farmland was replaced by a housing estate. The school in the centre was extended and a new playground was added. The pond beside the road was filled in, and a car park was built in its place.',
    'was replaced by, was extended, was filled in, was built.');

  /* ---------- Thesis ---------- */
  add('p25', 'thesis', 1, 'Thesis: đại học miễn phí (Opinion)', 'Viết thesis (1 đến 2 câu): nêu rõ quan điểm và lý do chính.',
    text('Some people believe that university education should be free for all students. To what extent do you agree or disagree?'),
    ['Nêu rõ mức độ đồng ý', 'Có lý do chính', 'Không chỉ nhắc chủ đề', 'Không chép đề'],
    [R('Nêu quan điểm rõ ràng', '\\bI\\s+(strongly |firmly |partly |largely |completely |totally |fully )?(agree|disagree|believe|think|support|oppose)\\b|in my (opinion|view)|to a (large|certain|great|limited) extent'),
     R('Có lý do (because, since, as it...)', '\\b(because|since|as it|as this|due to|owing to|given that)\\b'),
     R('Nhắc đến chủ đề đại học', '\\b(universit\\w*|higher education|tuition|college)\\b')],
    [18, 60], 'I partly agree with this view, since free tuition promotes equal opportunity, although it may place a heavy burden on public finances.',
    'I (partly) agree/disagree that ..., because ...', { noCopy: true });
  add('p26', 'thesis', 2, 'Thesis: ngoại ngữ ở tiểu học (Discussion)', 'Viết thesis (1 đến 2 câu): nhắc đến hai quan điểm và nêu ý kiến riêng.',
    text('Some people think children should learn a foreign language at primary school, while others believe it is better to start at secondary school. Discuss both views and give your own opinion.'),
    ['Nhắc đến cả hai quan điểm', 'Nêu ý kiến riêng', 'Có lý do ngắn'],
    [R('Nhắc cả hai quan điểm (while, although, whereas...)', '\\b(while|although|whereas|though|both views|both perspectives|both sides)\\b'),
     R('Nêu ý kiến riêng', '\\bI\\s+(strongly |firmly |partly |largely )?(believe|think|agree|favour|favor|support|would argue|am convinced)\\b|in my (opinion|view)|personally'),
     R('Nhắc đến học ngoại ngữ', 'language')],
    [20, 70], 'While secondary school offers more mature learners, I believe that starting a foreign language in primary school is more beneficial, as young children acquire pronunciation and vocabulary more naturally.',
    'While + quan điểm đối lập, I believe + ý kiến của bạn, as + lý do.', { noCopy: true });
  add('p27', 'thesis', 2, 'Thesis: làm việc tại nhà (Outweigh)', 'Viết thesis (1 đến 2 câu): chọn bên nào nặng hơn bằng outweigh.',
    text('More people are choosing to work from home instead of in an office. Do the advantages of this trend outweigh the disadvantages?'),
    ['Dùng outweigh', 'Nêu quan điểm rõ ràng', 'Nhắc đến cả lợi và hại'],
    [R('Dùng outweigh', 'outweigh'),
     R('Nêu quan điểm (I believe, in my opinion...)', '\\bI\\s+(strongly |firmly |partly |largely )?(believe|think|agree|would argue|am convinced)\\b|in my (opinion|view)'),
     R('Nhắc đến cả lợi và hại', '\\b(advantages?|benefits?|flexibility|savings?)\\b[\\s\\S]*\\b(drawbacks?|disadvantages?|isolation|downsides?)\\b|\\b(drawbacks?|disadvantages?|isolation|downsides?)\\b[\\s\\S]*\\b(advantages?|benefits?|flexibility|savings?)\\b')],
    [20, 65], 'Although remote working has certain drawbacks such as isolation, I believe that its advantages, including flexibility and savings in commuting time, outweigh them.',
    'Although + mặt hại, I believe that + mặt lợi + outweigh them.', { noCopy: true });
  add('p28', 'thesis', 2, 'Thesis: ùn tắc giao thông (Problem and solution)', 'Viết thesis (1 đến 2 câu): nói bài sẽ bàn nguyên nhân và giải pháp.',
    text('In many cities, traffic congestion is becoming a serious problem. What are the causes, and what measures can be taken to solve it?'),
    ['Nói rõ bài sẽ bàn gì', 'Đề cập nguyên nhân', 'Đề cập giải pháp'],
    [R('Nêu sẽ bàn gì (This essay will...)', '\\b(this essay (will|aims)|i will|the main (causes|reasons))\\b'),
     R('Đề cập nguyên nhân', '\\b(cause|causes|reason|reasons|factor|factors)\\b'),
     R('Đề cập giải pháp', '\\b(measures?|solutions?|solve|tackle|address|suggest|steps)\\b')],
    [20, 70], 'This essay will examine the main causes of urban congestion, namely the growth in private car ownership and inadequate public transport, and suggest measures such as improved bus networks and congestion charges.',
    'This essay will examine the causes of ... and suggest measures such as ...', { noCopy: true });

  /* ---------- Introduction Task 2 ---------- */
  add('p29', 'intro2', 2, 'Mở bài: làm việc tại nhà', 'Viết mở bài 2 câu: câu 1 paraphrase đề, câu 2 là thesis.',
    text('More people are choosing to work from home instead of in an office. What are the advantages and disadvantages of this trend?'),
    ['Câu 1 paraphrase đề', 'Câu 2 nêu bài sẽ bàn cả hai mặt', 'Không chép đề'],
    [SENT('Từ 2 đến 3 câu', 3, 2),
     N('Không chép cụm “instead of in an office”', 'instead of in an office'),
     R('Thesis nêu hai mặt (benefits, drawbacks...)', '\\b(advantages?|benefits?|drawbacks?|disadvantages?|downsides?|both)\\b'),
     R('Nhắc đến làm việc từ xa', '\\b(remote|home|telework\\w*)\\b')],
    [25, 80], 'Remote working has become increasingly popular, with growing numbers of employees abandoning traditional offices. This essay will discuss both the benefits and the drawbacks of this development.',
    'Câu 1: bối cảnh paraphrase. Câu 2: This essay will discuss both ...', { noCopy: true });
  add('p30', 'intro2', 2, 'Mở bài: giao thông công cộng', 'Viết mở bài 2 câu: paraphrase và nêu quan điểm.',
    text('Governments should spend money on public transport rather than building new roads. To what extent do you agree or disagree?'),
    ['Paraphrase câu đầu của đề', 'Nêu quan điểm rõ ràng', 'Có lý do ngắn'],
    [SENT('Từ 2 đến 3 câu', 3, 2), R('Nêu quan điểm', '\\bI\\s+(strongly |firmly |partly |largely |completely )?(agree|disagree)\\b'),
     R('Danh hóa “building new roads”', '\\b(construction|development|expansion)\\b'),
     N('Không chép cụm “rather than building new roads”', 'rather than building new roads')],
    [35, 85], 'It is often argued that public funds ought to be directed towards public transport instead of new road construction. I strongly agree with this view, as improved bus and rail networks reduce congestion and pollution.',
    'It is often argued that ... I strongly agree with this view, as ...', { noCopy: true });
  add('p31', 'intro2', 3, 'Mở bài: mạng xã hội (hai câu hỏi)', 'Viết mở bài 2 đến 3 câu cho đề có hai câu hỏi.',
    text('Many young people spend a large amount of time on social media. Why do they do this? Is this a positive or negative development?'),
    ['Paraphrase câu đầu', 'Thesis đề cập lý do và đánh giá', 'Không chép đề'],
    [SENT('Từ 2 đến 3 câu', 3, 2), N('Không chép cụm “spend a large amount of time”', 'spend a large amount of time'),
     R('Thesis có lý do và đánh giá', '\\b(reasons?|explain|why)\\b[\\s\\S]*\\b(negative|positive|harmful|beneficial|largely|mostly|worrying)\\b')],
    [35, 85], 'A significant proportion of teenagers and young adults devote many hours each day to social networking platforms. This essay will explain the reasons for this trend and argue that it is a largely negative development.',
    'Dùng devote ... to thay spend ... on; thesis nêu reasons và đánh giá.', { noCopy: true });


  /* ---------- PEEL paragraphs ---------- */
  const PEEL_RULES = [
    R('Có phần giải thích (because, this means...)', '\\b(because|this means|this is because|in other words|since|as a result of)\\b'),
    R('Có ví dụ (for example, for instance, such as...)', '\\b(for (example|instance)|such as|a case in point|to illustrate)\\b'),
    R('Có câu liên kết cuối đoạn (therefore, consequently...)', '\\b(therefore|consequently|as a result|thus|this shows|this demonstrates|hence)\\b')];
  const PEEL_REQS = ['Câu chủ đề (Point) nêu ý chính', 'Giải thích (Explain) vì sao', 'Ví dụ cụ thể (Example)', 'Câu liên kết (Link) về câu hỏi của đề'];
  add('p32', 'peel', 2, 'PEEL: đại học miễn phí', 'Viết 1 đoạn thân bài (60 đến 130 từ) theo PEEL cho ý chính dưới đây.',
    text('Ý chính: Free university education promotes equal opportunity.'), PEEL_REQS, PEEL_RULES, [60, 130],
    'One major benefit of free university education is that it gives talented students from poor families a fair chance. This is because tuition fees often force them to choose between studying and earning a living. For instance, in countries where most public universities charge no tuition, a high proportion of graduates come from working-class backgrounds, which shows that cost is a real barrier elsewhere. Consequently, abolishing fees could strengthen social mobility across the whole country.',
    'Point → Explain (This is because...) → Example (For instance...) → Link (Consequently...).');
  add('p33', 'peel', 2, 'PEEL: làm việc từ xa', 'Viết 1 đoạn thân bài (60 đến 130 từ) theo PEEL.',
    text('Ý chính: Remote work reduces the time wasted on commuting.'), PEEL_REQS, PEEL_RULES, [60, 130],
    'A key advantage of remote work is that it removes the need for a daily commute. This matters because long journeys consume hours that employees could spend on productive work or rest. For example, a worker who travels ninety minutes each way in a large city regains around three hours every day by working from home. As a result, employees tend to be less tired and more productive, which benefits both individuals and companies.',
    'Chọn một ví dụ có số liệu hợp lý để đoạn văn thuyết phục.');
  add('p34', 'peel', 2, 'PEEL: túi nhựa', 'Viết 1 đoạn thân bài (60 đến 130 từ) theo PEEL.',
    text('Ý chính: Charging for plastic bags can reduce waste.'), PEEL_REQS, PEEL_RULES, [60, 130],
    'Charging customers for plastic bags is an effective way to reduce waste. This is because even a small fee makes shoppers think twice before taking a bag they do not need. For instance, after a modest charge was introduced in several European countries, the use of single-use bags fell sharply within a year. Therefore, such policies show that small financial incentives can change everyday habits.',
    'Dùng ví dụ về chính sách thực tế nhưng tránh con số bạn không chắc chắn.');
  add('p35', 'peel', 3, 'PEEL: án tù dài hạn', 'Viết 1 đoạn thân bài (60 đến 130 từ) theo PEEL, dùng từ giảm nhẹ khi nói chung chung.',
    text('Ý chính: Longer prison sentences may not reduce crime.'), PEEL_REQS, PEEL_RULES.concat([R('Dùng từ giảm nhẹ (may, often, tend to...)', '\\b(may|might|often|tend to|can|could|likely|suggests?)\\b')]), [60, 130],
    'Longer prison sentences may not be the most effective way to reduce crime. This is because many offenders do not consider the length of punishment before committing a crime, so the deterrent effect is limited. For example, research in criminology often suggests that the likelihood of being caught discourages crime more than the severity of the sentence. Consequently, governments may achieve better results by investing in policing and rehabilitation.',
    'Dùng may, often, suggests để tránh kết luận tuyệt đối.');

  /* ---------- Develop an idea ---------- */
  const DEV_RULES = [
    R('Có giải thích (because, since...)', '\\b(because|since|as|this is because|this happens because)\\b'),
    R('Có ví dụ (for instance, such as...)', '\\b(for (example|instance)|such as|a case in point)\\b'),
    R('Có hệ quả (as a result, which can lead to...)', '\\b(as a result|consequently|which (can|may|could|would) lead to|leading to|this can lead to|resulting in|therefore)\\b'),
    SENT('Ít nhất 3 câu', 6, 3)];
  const DEV_REQS = ['Câu 1: giải thích vì sao', 'Câu 2: ví dụ cụ thể', 'Câu 3: hệ quả'];
  add('p36', 'develop', 2, 'Phát triển ý: mạng xã hội', 'Phát triển ý dưới đây trong 3 câu: giải thích, ví dụ, hệ quả.',
    text('Ý: Social media can harm young people’s mental health.'), DEV_REQS, DEV_RULES, [35, 100],
    'This is because constant comparison with the carefully edited lives of others can make teenagers feel inadequate. For instance, a young person who sees friends’ holiday photos every day may start to believe that their own life is dull. As a result, they may suffer from anxiety or low self-esteem, which can affect their studies.',
    'Explain → Example → Consequence.');
  add('p37', 'develop', 2, 'Phát triển ý: làn đường xe đạp', 'Phát triển ý dưới đây trong 3 câu: giải thích, ví dụ, hệ quả.',
    text('Ý: Cities should invest in cycling lanes.'), DEV_REQS, DEV_RULES, [35, 100],
    'This would encourage more residents to cycle because safe, separate lanes remove the fear of traffic. For example, a commuter who currently drives a short distance to work might switch to cycling if a protected route were available. Consequently, congestion and air pollution would decline, which would improve public health.',
    'Dùng câu điều kiện hoặc would để nói về tác động giả định.');
  add('p38', 'develop', 3, 'Phát triển ý: thực phẩm lành mạnh', 'Phát triển ý dưới đây trong 3 đến 4 câu, dùng ít nhất một từ giảm nhẹ.',
    text('Ý: Governments should make healthy food cheaper.'), DEV_REQS.concat(['Dùng từ giảm nhẹ']), DEV_RULES.concat([R('Dùng từ giảm nhẹ (may, often, tend to...)', '\\b(may|might|often|tend to|can|could|likely)\\b')]), [40, 110],
    'This is because many low-income families tend to choose cheaper processed meals, even when they know that fresh fruit and vegetables are healthier. For instance, a family on a tight budget may buy a large packet of biscuits rather than fresh produce simply because it costs less. As a result, rates of obesity and related illnesses can rise, placing a heavy burden on healthcare systems.',
    'Nêu cơ chế rõ ràng: giá cao dẫn đến lựa chọn kém lành mạnh.');

  /* ---------- Conclusion ---------- */
  const CONC_START = R('Bắt đầu bằng In conclusion / To sum up', '^\\s*(in conclusion|to conclude|to sum up|in summary|overall|all in all)');
  add('p39', 'conclusion', 2, 'Kết bài: đại học miễn phí', 'Viết kết bài 2 đến 3 câu từ thông tin dưới đây.',
    text('Quan điểm: đồng ý một phần rằng đại học nên miễn phí. Hai ý chính: giúp công bằng cơ hội; tốn ngân sách nhà nước.'),
    ['Bắt đầu bằng In conclusion', 'Nhắc lại quan điểm', 'Tóm tắt cả hai ý', 'Không thêm ý mới'],
    [CONC_START, R('Nhắc lại quan điểm', '\\b(partly|partially|to some extent|largely|agree|support)\\b'),
     R('Nhắc đến cả hai ý (cơ hội và ngân sách)', '\\b(opportunit\\w*|equal\\w*|fair\\w*)\\b[\\s\\S]*\\b(cost|budget|finance\\w*|expens\\w*|burden)\\b'), SENT('Từ 2 đến 3 câu', 3, 2)],
    [25, 70], 'In conclusion, I partly agree that university education should be free, because it promotes equal opportunity. However, the high cost to public budgets means that governments must plan such a policy carefully.',
    'In conclusion + quan điểm + lý do; However + ý còn lại.');
  add('p40', 'conclusion', 2, 'Kết bài: học ngoại ngữ (Discussion)', 'Viết kết bài 2 đến 3 câu từ thông tin dưới đây.',
    text('Ý kiến của bạn: nên bắt đầu học ngoại ngữ từ tiểu học. Hai lý do: phát âm tự nhiên hơn; có nhiều năm hơn để luyện tập.'),
    ['Bắt đầu bằng To sum up hoặc In conclusion', 'Nhắc lại ý kiến riêng', 'Tóm tắt hai lý do'],
    [CONC_START, R('Nhắc lại ý kiến riêng', '\\b(i believe|i think|in my opinion|i agree|i favour|i favor)\\b'),
     R('Nhắc đến phát âm và thời gian luyện tập', '\\b(pronunciation|naturally)\\b[\\s\\S]*\\b(practi[sc]e|time|years)\\b'), SENT('Từ 2 đến 3 câu', 3, 2)],
    [25, 70], 'To sum up, although secondary school students learn grammar more quickly, I believe that primary school is the best time to start a foreign language. Younger children acquire pronunciation more naturally and have more years to practise.',
    'Giữ lập trường nhất quán với mở bài.');

  /* ---------- Sentence transformation ---------- */
  add('p41', 'transform', 2, 'Câu điều kiện loại 2', 'Viết lại thành 1 câu điều kiện loại 2 (If ... would ...).',
    text('Governments do not invest much in rail, so many people drive.'),
    ['Dùng If + quá khứ đơn, would + V', 'Chỉ 1 câu', 'Giữ nguyên ý'],
    [R('Dùng If ... would (hoặc Were ... to ... would)', '\\bif\\b[\\s\\S]*\\bwould\\b|\\bwere\\b[\\s\\S]*\\bto\\b[\\s\\S]*\\bwould\\b'), N('Không dùng will trong mệnh đề If', '\\bif\\b[^,.]*\\bwill\\b'), SENT('Chỉ 1 câu', 1)],
    [10, 40], 'If governments invested more in rail, fewer people would drive.', 'If + S + V2, S + would + V.');
  add('p42', 'transform', 2, 'Nhượng bộ với Despite', 'Nối thành 1 câu dùng Despite hoặc In spite of + danh từ.',
    text('The cost is high. Many families choose private schools.'),
    ['Dùng Despite hoặc In spite of', 'Không viết despite of', 'Giữ ý private schools'],
    [R('Dùng Despite / In spite of', '\\b(despite|in spite of)\\b'), N('Không dùng “despite of”', 'despite of'), R('Giữ ý private schools', 'private schools?'), SENT('Chỉ 1 câu', 1)],
    [8, 35], 'Despite the high cost, many families choose private schools.', 'Despite + the + danh từ, mệnh đề chính.');
  add('p43', 'transform', 2, 'Mệnh đề quan hệ không xác định', 'Nối thành 1 câu bằng mệnh đề quan hệ có dấu phẩy và which.',
    text('Online platforms are accessible anywhere. They have transformed education.'),
    ['Dùng , which', 'Có dấu phẩy đóng mệnh đề quan hệ', 'Chỉ 1 câu'],
    [R('Có , which', ',\\s*which\\b'), R('Có dấu phẩy sau mệnh đề quan hệ', 'which[^,]*,'), SENT('Chỉ 1 câu', 1)],
    [8, 35], 'Online platforms, which are accessible anywhere, have transformed education.', 'N, which + V, + động từ chính.');
  add('p44', 'transform', 2, 'Bị động khách quan', 'Viết lại bằng cấu trúc bị động khách quan (It is ... that ...).',
    text('Many people believe that early education shapes later success.'),
    ['Dùng It is widely believed that hoặc is believed to', 'Không dùng many people believe', 'Giữ ý'],
    [R('Dùng bị động khách quan', '\\bit is (widely |commonly |generally |often )?(believed|argued|claimed|thought|said|considered)\\b|\\bis (widely |commonly |generally )?(believed|thought|considered|said) to\\b'),
     N('Không dùng many people believe', 'many people believe'), R('Giữ ý early education và success', 'early[\\s\\S]*success'), SENT('Chỉ 1 câu', 1)],
    [8, 35], 'It is widely believed that early education shapes later success.', 'It is widely believed that + mệnh đề.');
  add('p45', 'transform', 3, 'Cụm phân từ', 'Nối thành 1 câu bắt đầu bằng Having + V3.',
    text('Many workers lost their jobs. They retrained in new fields.'),
    ['Bắt đầu bằng Having + V3', 'Có dấu phẩy sau cụm phân từ', 'Chỉ 1 câu'],
    [R('Bắt đầu bằng Having + V3', '^\\s*having\\s+\\w+'), R('Có dấu phẩy sau cụm phân từ', ',\\s*\\w+'), SENT('Chỉ 1 câu', 1)],
    [8, 35], 'Having lost their jobs, many workers retrained in new fields.', 'Having + V3 + tân ngữ, chủ ngữ + động từ.');
  add('p46', 'transform', 3, 'Danh hóa', 'Viết lại bằng danh hóa: The ... of ... has led to ...',
    text('More people use the internet, so many shops are closing.'),
    ['Dùng cụm danh từ như The growing use of', 'Dùng has led to hoặc has resulted in', 'Chỉ 1 câu'],
    [R('Có danh hóa (the growing use of...)', '\\bthe\\s+(growing|increasing|rising|widespread|greater)?\\s*(use|rise|growth|popularity|spread)\\s+of\\b'),
     R('Có has led to / has resulted in', '\\b(has|have)\\s+(led to|resulted in|caused|contributed to)\\b'),
     R('Nhắc đến cửa hàng đóng cửa', '\\bclosures?\\b|clos'), SENT('Chỉ 1 câu', 1)],
    [10, 40], 'The growing use of the internet has led to the closure of many shops.', 'The + adj + N + of + N + has led to + the + N + of + N.');
  add('p47', 'transform', 3, 'Đảo ngữ Not only', 'Viết lại bằng Not only ... but also ... (đảo ngữ).',
    text('Exercise improves health. It also reduces stress.'),
    ['Not only + trợ động từ + chủ ngữ', 'Có but also', 'Chỉ 1 câu'],
    [R('Có Not only + trợ động từ đảo ngữ', '\\bnot only\\s+(does|do|did|is|are|can|will|has|have)\\b'), R('Có but also', 'but\\s+(it\\s+)?also'), SENT('Chỉ 1 câu', 1)],
    [8, 35], 'Not only does exercise improve health, but it also reduces stress.', 'Not only + does + S + V, but S also + V.');
  add('p48', 'transform', 2, 'So sánh kép', 'Viết lại bằng cấu trúc The more ..., the ...',
    text('People rely more on cars. Congestion becomes worse.'),
    ['Dùng The more ..., the + so sánh hơn', 'Chỉ 1 câu'],
    [R('Có The more ..., the ...', '\\bthe\\s+more\\b[^,]*,\\s*the\\s+\\w+'), SENT('Chỉ 1 câu', 1)],
    [8, 30], 'The more people rely on cars, the worse congestion becomes.', 'The more + S + V, the + so sánh hơn + S + V.');

  /* ---------- Sentence combining ---------- */
  add('p49', 'combine', 2, 'Nối ba câu', 'Nối ba câu thành 1 câu hoàn chỉnh, giữ đủ ba ý.',
    text('Public transport is cheap. It is convenient. It reduces pollution.'),
    ['Chỉ 1 câu', 'Giữ đủ ba ý', 'Dùng liên kết (which, and...)'],
    [SENT('Chỉ 1 câu', 1), R('Giữ đủ ba ý (cheap, convenient, pollution)', 'cheap[\\s\\S]*convenient[\\s\\S]*pollution|convenient[\\s\\S]*cheap[\\s\\S]*pollution'),
     R('Dùng liên kết (which, and, while...)', '\\b(which|and|while|not only|as well as)\\b')],
    [10, 40], 'Public transport, which is both cheap and convenient, also reduces pollution.', 'Dùng mệnh đề quan hệ cho hai tính từ đầu.');
  add('p50', 'combine', 2, 'Sinh viên làm thêm', 'Nối ba câu thành 1 câu dùng which hoặc because.',
    text('Many students work part-time. They need to pay tuition fees. This reduces their study time.'),
    ['Chỉ 1 câu', 'Giữ ba ý', 'Dùng which, so hoặc because'],
    [SENT('Chỉ 1 câu', 1), R('Giữ ba ý (part-time, tuition, study)', 'part-time[\\s\\S]*tuition[\\s\\S]*(study|studying)'),
     R('Dùng which / so / because', '\\b(which|so|because|since|thereby|as a result)\\b')],
    [10, 45], 'Many students work part-time to pay their tuition fees, which reduces the time they can spend studying.', 'Dùng to + V để chỉ mục đích, which để nói hệ quả.');
  add('p51', 'combine', 3, 'Ô nhiễm không khí', 'Nối ba câu thành 1 câu bắt đầu bằng Since hoặc As.',
    text('Air pollution is increasing. It harms public health. Governments must act quickly.'),
    ['Bắt đầu bằng Since hoặc As', 'Giữ ba ý', 'Chỉ 1 câu'],
    [R('Bắt đầu bằng Since / As', '^\\s*(since|as|because|given that)\\b'), SENT('Chỉ 1 câu', 1), R('Giữ ba ý (pollution, health, act)', 'pollution[\\s\\S]*health[\\s\\S]*(act|action|quickly)')],
    [10, 45], 'Since air pollution is increasing and harming public health, governments must act quickly.', 'Since + hai mệnh đề, mệnh đề chính.');

  /* ---------- Cohesion ---------- */
  add('p52', 'cohesion', 2, 'Bớt lặp từ “cars”', 'Viết lại đoạn văn: bớt lặp “cars”, dùng đại từ và từ thay thế, thêm từ nối tương phản và kết quả.',
    text('Cars cause pollution. Cars cause noise. Cars are expensive. People still buy cars. Cars are convenient.'),
    ['Dùng “cars” tối đa 2 lần', 'Có ít nhất một từ nối tương phản', 'Có một từ nối kết quả', 'Dùng đại từ hoặc từ thay thế'],
    [WORD('Dùng “cars” tối đa 2 lần', 'cars', 2),
     R('Có từ nối tương phản (however, although...)', '\\b(however|nevertheless|nonetheless|although|though|despite|even so|yet)\\b'),
     R('Có từ nối kết quả (therefore, as a result...)', '\\b(therefore|as a result|consequently|thus|hence|so)\\b'),
     R('Dùng đại từ hoặc từ thay thế (they, these vehicles...)', '\\b(they|them|these|such|this mode|vehicles?|automobiles?)\\b')],
    [30, 90], 'Cars cause pollution and noise, and they are also expensive to own. However, people continue to buy these vehicles because they are so convenient. As a result, private transport remains popular despite its drawbacks.',
    'Thay cars bằng they, these vehicles, private transport; thêm However và As a result.');
  add('p53', 'cohesion', 2, 'Không dùng Firstly, Secondly', 'Viết lại thành 1 đoạn ngắn nối ý tự nhiên, không dùng Firstly, Secondly, Thirdly và dùng “exercise” tối đa 2 lần.',
    text('Firstly, exercise improves health. Secondly, exercise reduces stress. Thirdly, exercise helps people sleep better.'),
    ['Không dùng Firstly, Secondly, Thirdly', 'Dùng “exercise” tối đa 2 lần', 'Dùng từ nối tự nhiên'],
    [N('Không dùng Firstly / Secondly / Thirdly', '\\b(firstly|secondly|thirdly)\\b'), WORD('Dùng “exercise” tối đa 2 lần', 'exercise', 2),
     R('Dùng từ nối tự nhiên (in addition, another benefit...)', '\\b(moreover|in addition|furthermore|what is more|another|also|as well as|not only)\\b')],
    [15, 80], 'Regular exercise improves physical health and, in addition, reduces stress. Another benefit is that it helps people to sleep better.',
    'Dùng in addition, another benefit is that, và đại từ it.');

  /* ---------- Error correction ---------- */
  add('p54', 'correct', 2, 'Sửa lỗi: số lượng sinh viên', 'Tìm và sửa tất cả lỗi, rồi viết lại cả đoạn.',
    text('The number of student have increased in recent years, this is because education are becoming more important. Many peoples believe that a good education lead to better jobs.'),
    ['Hòa hợp chủ ngữ và động từ', 'Sửa dấu phẩy nối hai mệnh đề (comma splice)', 'Sửa danh từ số nhiều', 'Giữ nguyên nghĩa'],
    [R('Sửa: The number of students has', 'number of students has'),
     N('Không còn comma splice (years, this ...)', 'years,\\s*this'),
     R('Nối hai mệnh đề đúng (because, and, dấu chấm...)', 'years\\s+(because|as|since)\\b|years[,;]\\s*(and|as|which|because)|years\\.\\s*this'),
     R('Sửa: education is', 'education is'), R('Sửa: many people', 'many people\\b'), N('Không còn “peoples”', 'peoples'), R('Sửa: leads to', 'leads to')],
    [25, 80], 'The number of students has increased in recent years because education is becoming more important. Many people believe that a good education leads to better jobs.',
    '6 lỗi: number of students has / comma splice / education is / many people / leads / quá khứ phù hợp.', { task: 2 });
  add('p55', 'correct', 2, 'Sửa lỗi: doanh số (Task 1)', 'Tìm và sửa lỗi trong đoạn mô tả Task 1 dưới đây.',
    text('In 2005, the sales was 20 million, and then it is rise to 45 million in 2010. The percentage of women are higher than men.'),
    ['Hòa hợp chủ ngữ và động từ', 'Dùng thì quá khứ đúng', 'Giữ nguyên số liệu'],
    [R('Sửa: sales were', '\\bsales were\\b'), R('Sửa: rose to', '\\brose to\\b'), R('Sửa: percentage ... was', 'percentage of women (was|is)'), N('Không còn “is rise”', 'is rise'), R('Giữ số liệu 20 và 45', '\\b20\\b[\\s\\S]*\\b45\\b')],
    [15, 60], 'In 2005, sales were 20 million, and then they rose to 45 million in 2010. The percentage of women was higher than that of men.',
    'sales là danh từ số nhiều; rose to; percentage ... was.', { task: 1 });
  add('p56', 'correct', 2, 'Sửa lỗi: mạo từ và giới từ', 'Tìm và sửa lỗi trong hai câu dưới đây.',
    text('Education play important role in the society. Government should invests in school.'),
    ['Sửa mạo từ', 'Sửa chia động từ', 'Sửa danh từ số ít, số nhiều'],
    [R('Sửa: Education plays', 'education plays'), R('Sửa mạo từ: an important role', 'an important role'), N('Bỏ “the” trước society', 'the society'), R('Sửa: should invest', 'should invest\\b'), N('Không còn “invests”', '\\binvests\\b')],
    [10, 40], 'Education plays an important role in society. The government should invest in schools.', 'plays, an important role, in society, the government, invest in schools.', { task: 2 });
  add('p57', 'correct', 3, 'Sửa lỗi: cấu trúc câu', 'Tìm và sửa lỗi về cấu trúc câu trong đoạn dưới đây.',
    text('Although technology is useful, but it can cause problems. Because many people depends on it. Therefore they becomes lazy.'),
    ['Không dùng Although và but cùng lúc', 'Sửa câu bị tách rời bắt đầu bằng Because', 'Sửa chia động từ'],
    [N('Không dùng cả Although và but', 'although[^.]*\\bbut\\b'), R('Sửa: depend on', 'depend on\\b'), N('Không còn “depends on”', 'depends on'), R('Sửa: they become', 'they become'), N('Không còn câu rời “Because...”', '\\.\\s*because\\b')],
    [10, 45], 'Although technology is useful, it can cause problems because many people depend on it. Therefore, they become lazy.', 'Bỏ but; nối Because vào câu trước; depend; they become.', { task: 2 });

  /* ---------- Formal register ---------- */
  add('p58', 'formal', 2, 'Văn phong học thuật: trẻ em và điện thoại', 'Viết lại câu dưới đây bằng văn phong học thuật.',
    text('Kids spend a lot of time on their phones nowadays, which is really bad because they don’t do much stuff outside.'),
    ['Thay “kids”, “a lot of”, “really”, “stuff”', 'Không viết tắt', 'Giữ nguyên ý'],
    [N('Không dùng “kids”', '\\bkids\\b'), N('Không dùng “a lot of”', 'a lot of'), N('Không dùng “really”', '\\breally\\b'), N('Không dùng “stuff”', '\\bstuff\\b'), N('Không viết tắt', CONTR),
     R('Dùng từ trang trọng (children, young people...)', '\\b(children|young people|adolescents|teenagers|youngsters)\\b')],
    [15, 50], 'Nowadays, children spend a considerable amount of time on their mobile phones, which is harmful because they take part in fewer outdoor activities.',
    'a lot of → a considerable amount of; really bad → harmful; stuff → activities.', { noCopy: true });
  add('p59', 'formal', 2, 'Văn phong học thuật: công ty lớn', 'Viết lại câu dưới đây bằng văn phong học thuật.',
    text('A lot of people think that the government should do something about big companies that pay workers really badly.'),
    ['Thay “a lot of”, “do something”, “big”, “really”', 'Dùng từ trang trọng', 'Giữ nguyên ý'],
    [N('Không dùng “a lot of”', 'a lot of'), N('Không dùng “do something”', 'do something'), N('Không dùng “big”', '\\bbig\\b'), N('Không dùng “really”', '\\breally\\b'),
     R('Dùng từ trang trọng (action, corporations, employees, wages...)', '\\b(action|measures|corporations|employees|wages|salaries|regulate|intervene)\\b')],
    [15, 50], 'Many people argue that the government should take action against large corporations that pay their employees extremely low wages.',
    'do something → take action; big companies → large corporations; workers → employees.', { noCopy: true });
  add('p60', 'formal', 3, 'Từ thân mật sang thư trang trọng', 'Viết lại thành 2 câu trong một thư trang trọng.',
    text('Hi, I’m writing because your product broke after two days and it’s really annoying. Fix it fast!'),
    ['Không viết tắt, không dùng Hi', 'Dùng I am writing to ...', 'Dùng yêu cầu lịch sự (I would be grateful if...)'],
    [N('Không viết tắt', CONTR), N('Không dùng Hi', '\\bhi\\b'), R('Dùng I am writing to / regarding', '\\bi am writing (to|regarding|in connection|about)\\b'),
     R('Dùng yêu cầu lịch sự', '\\b(i would be grateful|i would appreciate|could you please|would you (please )?(be able|kindly))\\b')],
    [25, 75], 'I am writing to complain that the product I purchased stopped working after only two days. I would be grateful if you could repair or replace it as soon as possible.',
    'Bỏ cảm xúc thân mật, đổi Fix it fast! thành I would be grateful if you could ...');

  /* ---------- Hedging ---------- */
  add('p61', 'hedging', 1, 'Giảm khái quát: thanh thiếu niên', 'Viết lại cho chính xác hơn, không dùng all, every, always hay never.',
    text('All teenagers are addicted to social media.'),
    ['Không dùng all, every, always, never', 'Dùng từ giảm nhẹ'],
    [N('Không dùng all / every / always / never', '\\b(all|every|always|never|everyone)\\b'),
     R('Dùng từ giảm nhẹ (many, some, tend to, a significant proportion...)', '\\b(many|some|tend to|may|might|can|often|a (significant|large) (number|proportion)|the majority|most)\\b')],
    [8, 35], 'A significant proportion of teenagers appear to be addicted to social media.', 'Dùng a significant proportion of, many, some hoặc tend to.');
  add('p62', 'hedging', 2, 'Giảm khái quát: công nghệ', 'Viết lại cho chính xác hơn, không dùng every, all hay always.',
    text('Technology will solve every problem in the future.'),
    ['Không dùng every, all, always, never', 'Dùng can, could, may hoặc has the potential'],
    [N('Không dùng every / all / always / never', '\\b(every|all|always|never)\\b'),
     R('Dùng từ giảm nhẹ', '\\b(can|could|may|might|has the potential|is likely|many|some|tend)\\b')],
    [8, 35], 'Technology has the potential to solve many of the problems we face in the future.', 'has the potential to ..., many of the problems.');
  add('p63', 'hedging', 2, 'Giảm khái quát: án tù', 'Viết lại cho chính xác hơn, không dùng “at all”.',
    text('Prison does not work at all.'),
    ['Không dùng “at all”', 'Dùng từ giảm nhẹ (may, limited...)'],
    [N('Không dùng “at all”', 'at all'), R('Dùng từ giảm nhẹ (may, limited, often...)', '\\b(may|might|can|could|limited|some|often|tend|rarely|unlikely)\\b')],
    [8, 35], 'Imprisonment may have only a limited effect on reducing crime.', 'may have only a limited effect on ...');

  /* ---------- Letters ---------- */
  add('p64', 'letter', 2, 'Thư trang trọng: laptop hỏng', 'Viết đoạn mở thư và nêu vấn đề (50 đến 120 từ), giọng trang trọng.',
    { points: ['Bạn mua một laptop online tuần trước', 'Laptop đến nơi với màn hình bị nứt', 'Bạn muốn đổi hàng hoặc hoàn tiền'] },
    ['Bắt đầu bằng Dear Sir or Madam', 'Nêu lý do viết thư', 'Mô tả vấn đề', 'Không viết tắt'],
    [R('Bắt đầu bằng Dear Sir or Madam', '^\\s*dear (sir or madam|sir|madam)'), R('Nêu lý do viết thư (I am writing to...)', '\\bi am writing (to|regarding|about)\\b'), N('Không viết tắt', CONTR),
     R('Nêu vấn đề: laptop và màn hình nứt', 'laptop[\\s\\S]*(cracked|damaged|broken)|(cracked|damaged|broken)[\\s\\S]*laptop')],
    [50, 120], 'Dear Sir or Madam,\n\nI am writing to complain about a laptop that I purchased from your website last week. Unfortunately, the computer arrived with a cracked screen, which makes it impossible to use. I would be grateful if you could send me a replacement or issue a full refund as soon as possible.',
    'Dear Sir or Madam, → I am writing to ... → mô tả vấn đề → yêu cầu.');
  add('p65', 'letter', 2, 'Thư thân mật: mời bạn', 'Viết đoạn thư thân mật (50 đến 110 từ) từ các ý dưới đây.',
    { points: ['Bạn Sam sẽ đến thăm vào tháng sau', 'Gợi ý hai nơi nên đến', 'Đề nghị đón bạn ở sân bay'] },
    ['Bắt đầu bằng Dear + tên', 'Nói bạn vui khi được gặp', 'Gợi ý địa điểm', 'Đề nghị đón ở sân bay'],
    [R('Bắt đầu bằng Dear + tên', '^\\s*dear\\s+\\w+'), R('Nói vui về chuyến thăm (delighted, great, looking forward...)', '\\b(great|delighted|thrilled|pleased|looking forward|can.t wait|cannot wait|excited)\\b'),
     R('Đề nghị giúp đỡ (I could, shall I, I would be happy...)', '\\b(i could|i can|shall i|would you like me to|i.d be happy|i would be happy|i.ll|i will)\\b'), R('Nhắc đến sân bay', 'airport')],
    [50, 110], 'Dear Sam,\n\nI was delighted to hear that you are coming to visit next month! There are so many things to see here. I think you would love the old town and the lake, and it would be great to spend a day at each. Also, I would be happy to meet you at the airport, so just let me know your flight details.',
    'Giọng thân mật: delighted, it would be great to ..., I would be happy to ...');
  add('p66', 'letter', 3, 'Thư trang trọng: yêu cầu hành động', 'Viết đoạn nêu yêu cầu (35 đến 110 từ) với ít nhất 2 cấu trúc lịch sự.',
    { points: ['Bạn đặt một chiếc sofa, hẹn giao ngày 5 tháng 3', 'Sofa vẫn chưa đến', 'Đề nghị giao trong 7 ngày hoặc hoàn tiền'] },
    ['Ít nhất 2 cấu trúc lịch sự', 'Nêu thời hạn', 'Nhắc đến hoàn tiền', 'Không viết tắt'],
    [M('Ít nhất 2 cấu trúc lịch sự', '\\b(i would be grateful|i would appreciate|could you|would you be able|i would like to request|please)\\b', 2),
     R('Nêu thời hạn (within seven days...)', '\\b(within (seven|7)\\s+days|by\\s+\\w+|no later than)\\b'), R('Nhắc đến hoàn tiền', 'refund'), N('Không viết tắt', CONTR)],
    [35, 110], 'I ordered a sofa from your company, which was due to be delivered on 5 March; however, it has still not arrived. I would be grateful if you could arrange delivery within seven days. Otherwise, I would appreciate a full refund.',
    'I would be grateful if you could ... / I would appreciate ...');

  /* ---------- Offline checking ---------- */
  const countWords = t => String(t || '').trim().split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
  const sentences = t => String(t || '').trim().split(/(?<=[.!?])\s+(?=[A-Z0-9“"'(])/).map(x => x.trim()).filter(x => /[A-Za-z0-9]/.test(x));
  const numbersIn = t => (String(t).match(/\b\d[\d,.]*\b/g) || []).length;
  const stimText = ex => {
    const s = ex.stim || {}, out = [];
    if (s.text) out.push(s.text);
    if (s.table) out.push(s.table.head.join(' ') + ' ' + s.table.rows.map(r => r.join(' ')).join(' '));
    if (s.steps) out.push(s.steps.join(' '));
    if (s.points) out.push(s.points.join(' '));
    return out.join(' ');
  };
  const overlap = (answer, source) => {
    const tok = v => String(v).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    const a = tok(answer), b = tok(source), grams = new Set();
    for (let i = 0; i + 3 < b.length; i++) grams.add(b.slice(i, i + 4).join(' '));
    let hit = 0, total = 0;
    for (let i = 0; i + 3 < a.length; i++) { total++; if (grams.has(a.slice(i, i + 4).join(' '))) hit++; }
    return total ? hit / total : 0;
  };
  P.check = function (ex, answer) {
    const t = String(answer || '').trim(), words = countWords(t), items = [];
    items.push({ ok: words >= ex.words[0] && words <= ex.words[1], label: 'Độ dài ' + ex.words[0] + ' đến ' + ex.words[1] + ' từ (bài của bạn: ' + words + ' từ)' });
    if (ex.noCopy) { const r = overlap(t, stimText(ex)); items.push({ ok: r <= 0.3, label: 'Không chép lại đề (trùng ' + Math.round(r * 100) + '% cụm 4 từ)' }); }
    for (const rule of ex.rules) {
      let ok;
      if (rule.num != null) ok = numbersIn(t) <= rule.num;
      else if (rule.numMin != null) ok = numbersIn(t) >= rule.numMin;
      else if (rule.sent != null || rule.sentMin != null) { const n = sentences(t).length; ok = (rule.sent == null || n <= rule.sent) && (rule.sentMin == null || n >= rule.sentMin); }
      else if (rule.word) ok = (t.toLowerCase().match(new RegExp('\\b' + rule.word + '\\b', 'g')) || []).length <= rule.max;
      else { const n = (t.match(new RegExp(rule.re, String(rule.f || 'i').replace('g', '') + 'g')) || []).length; ok = rule.not ? n === 0 : n >= (rule.min || 1); }
      items.push({ ok, label: rule.l });
    }
    return { items, allOk: items.every(i => i.ok), words };
  };
  P.stimulusText = stimText;
  P.exercises = X;
  window.SpeakwiseWritingPractice = P;
})();

