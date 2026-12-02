/* SpeakWise Writing Lab content: IELTS Writing Task 1 and Task 2 techniques, drills and practice prompts.
   Explanations are in Vietnamese, examples in English. Content is original teaching material that summarises
   the publicly described IELTS Writing assessment criteria; it is not an official IELTS score sheet. */
(function () {
  'use strict';
  const D = {};

  /* Block types: p (paragraph), list, table, ex (label/value examples), tip, warn. **bold** is allowed inside text. */
  D.lessons = [
    {
      id: 'criteria', task: 0, group: 'Tổng quan', title: '4 tiêu chí chấm điểm Writing',
      summary: 'Hiểu giám khảo chấm gì để luyện đúng chỗ.', minutes: 6,
      blocks: [
        { t: 'p', text: 'Mỗi bài Writing được chấm theo **4 tiêu chí, mỗi tiêu chí chiếm 25%**. **Task 2 có trọng số gấp đôi Task 1** trong điểm Writing chung, vì vậy hãy dành khoảng 20 phút cho Task 1 và 40 phút cho Task 2.' },
        { t: 'table', title: 'Giám khảo nhìn vào điều gì', head: ['Tiêu chí', 'Giám khảo xem xét', 'Muốn đạt band 7 trở lên'], rows: [
          ['Task Achievement (Task 1) / Task Response (Task 2)', 'Trả lời đúng yêu cầu của đề. Task 1: có overview rõ và chọn đúng số liệu chính. Task 2: có quan điểm rõ, ý được giải thích và có ví dụ.', 'Task 1: overview rõ ràng, số liệu chọn lọc và chính xác. Task 2: trả lời đủ mọi phần của đề, giữ một lập trường nhất quán từ đầu đến cuối.'],
          ['Coherence & Cohesion', 'Bố cục, chia đoạn, mạch ý, từ nối và cách tham chiếu.', 'Mỗi đoạn có một ý chính. Dùng nhiều kiểu từ nối nhưng không lạm dụng. Dùng this, these, such để tham chiếu ý trước.'],
          ['Lexical Resource', 'Vốn từ, độ chính xác, collocation, chính tả, dạng từ.', 'Dùng collocation tự nhiên, paraphrase thay vì lặp từ, rất ít lỗi chính tả.'],
          ['Grammatical Range & Accuracy', 'Độ đa dạng của cấu trúc, độ chính xác và dấu câu.', 'Kết hợp câu đơn, câu ghép và câu phức. Nhiều câu không có lỗi. Kiểm soát tốt thì và mạo từ.']
        ] },
        { t: 'list', title: 'Mốc cần nhớ', items: [
          'Task 1 cần tối thiểu **150 từ**, Task 2 tối thiểu **250 từ**. Thiếu từ sẽ bị trừ điểm. Viết dài hơn không được thêm điểm nếu ý không tốt hơn.',
          'Task 1 không có overview rõ ràng thường bị giới hạn ở khoảng **band 5** về Task Achievement.',
          'Bài học thuộc lòng, không bám sát đề, bị đánh giá thấp. Hãy học **công thức và cấu trúc**, không học thuộc cả bài mẫu.',
          'Điểm được chấm theo thang 0.5. Điểm Writing chung được làm tròn từ hai bài.'
        ] },
        { t: 'tip', text: 'Phản hồi AI trong Writing Lab chỉ là **ước tính tham khảo** dựa trên tiêu chí công khai, không phải điểm thi chính thức.' }
      ]
    },
    {
      id: 't1-intro', task: 1, group: 'Task 1', title: 'Paraphrase đề Task 1 (mở bài)',
      summary: 'Viết lại đề bằng từ và cấu trúc của riêng bạn trong 1 đến 2 câu.', minutes: 6,
      blocks: [
        { t: 'p', text: 'Mở bài Task 1 chỉ cần **một câu** (tối đa hai): nói lại đề bằng cách khác. Không chép nguyên văn từ đề.' },
        { t: 'ex', title: 'Công thức', items: [
          { k: 'Công thức', v: 'The [line graph / bar chart / table / pie charts / diagram] + [shows / illustrates / compares / gives information about] + [what] + [where] + [when].' },
          { k: 'Đề', v: 'The graph below shows the percentage of households with internet access in three countries between 2000 and 2020.' },
          { k: 'Paraphrase', v: 'The line graph compares the proportion of homes that had online access in three nations over a twenty-year period from 2000 to 2020.' }
        ] },
        { t: 'table', title: 'Cách thay đổi đề', head: ['Cách làm', 'Đề gốc', 'Viết lại'], rows: [
          ['Thay động từ', 'shows', 'illustrates / compares / gives information about / presents data on'],
          ['Thay danh từ chỉ số lượng', 'the percentage of', 'the proportion of / the share of'],
          ['Thay danh từ chỉ số lượng', 'the number of people', 'how many people / the figure for people'],
          ['Thay từ chỉ người, nơi chốn', 'households / countries', 'homes / nations'],
          ['Thay cụm thời gian', 'between 2000 and 2020', 'over a twenty-year period from 2000 to 2020'],
          ['Đổi loại từ', 'the number of visitors increased', 'there was an increase in the number of visitors']
        ] },
        { t: 'warn', text: 'Giữ nguyên **số liệu, đơn vị và mốc thời gian**. Không thêm thông tin không có trong đề.' },
        { t: 'tip', text: 'Chỉ gọi đúng loại biểu đồ: line graph, bar chart, pie chart, table, diagram (process), map. Nếu có hai biểu đồ, viết The two pie charts / The charts.' }
      ]
    },
    {
      id: 't1-overview', task: 1, group: 'Task 1', title: 'Overview: đoạn quan trọng nhất của Task 1',
      summary: 'Nêu 2 xu hướng hoặc điểm khác biệt lớn nhất, không đưa số liệu chi tiết.', minutes: 7,
      blocks: [
        { t: 'p', text: '**Overview** là phần tóm tắt các đặc điểm nổi bật nhất. Nó thể hiện bạn **hiểu biểu đồ**, không chỉ chép số. Viết **2 câu**, đặt ngay sau mở bài (hoặc đầu thân bài).' },
        { t: 'list', title: 'Overview cần có gì', items: [
          'Line graph: xu hướng chung (tăng, giảm, dao động) và đối tượng cao nhất hoặc thấp nhất.',
          'Bar chart / Table: mục lớn nhất, nhỏ nhất và sự khác biệt chính giữa các nhóm.',
          'Pie chart: thay đổi lớn nhất giữa các năm hoặc phần chiếm tỉ lệ lớn nhất.',
          'Process: số bước và điểm bắt đầu, kết thúc.',
          'Map: thay đổi chung (khu vực được xây dựng thêm, mất đi, hay đổi chức năng).'
        ] },
        { t: 'ex', title: 'Công thức mở đầu', items: [
          { k: 'Mẫu 1', v: 'Overall, it is clear that + [xu hướng chính], while + [điểm tương phản].' },
          { k: 'Mẫu 2', v: 'In general, [A] saw a significant rise, whereas [B] fell steadily.' },
          { k: 'Mẫu 3', v: 'It is noticeable that [A] was consistently higher than [B] throughout the period.' }
        ] },
        { t: 'ex', title: 'Ví dụ hoàn chỉnh', items: [
          { k: 'Đề', v: 'Internet access in three countries, 2000 to 2020.' },
          { k: 'Overview', v: 'Overall, internet access rose in all three countries over the period. Country A experienced the most dramatic growth, while Country C remained the most stable.' }
        ] },
        { t: 'warn', text: 'Không đưa nhiều số liệu vào overview. Không giải thích nguyên nhân hay nêu ý kiến cá nhân.' }
      ]
    },
    {
      id: 't1-structure', task: 1, group: 'Task 1', title: 'Cấu trúc 4 đoạn và chọn lọc số liệu',
      summary: 'Bố cục chuẩn và cách nhóm số liệu để viết gọn, rõ.', minutes: 7,
      blocks: [
        { t: 'table', title: 'Bố cục 4 đoạn (khoảng 160 đến 190 từ)', head: ['Đoạn', 'Nội dung', 'Độ dài'], rows: [
          ['1. Mở bài', 'Paraphrase đề', '1 đến 2 câu'],
          ['2. Overview', 'Xu hướng chính và điểm khác biệt lớn nhất', '2 câu'],
          ['3. Thân bài 1', 'Nhóm số liệu thứ nhất, có so sánh', '3 đến 4 câu'],
          ['4. Thân bài 2', 'Nhóm số liệu thứ hai, có so sánh', '3 đến 4 câu']
        ] },
        { t: 'list', title: 'Cách chọn và nhóm số liệu', items: [
          'Không mô tả tất cả số liệu. Chọn **điểm bắt đầu, điểm kết thúc, đỉnh, đáy** và những thay đổi lớn.',
          'Nhóm theo **xu hướng giống nhau** (các đường cùng tăng đi chung một đoạn).',
          'Hoặc nhóm theo **loại** (nhóm tuổi trẻ và nhóm tuổi lớn) hoặc theo **thời điểm** (giai đoạn đầu và cuối).',
          'Mỗi thân bài có một chủ đề rõ. Có thể mở đầu đoạn bằng câu nêu chủ đề.'
        ] },
        { t: 'tip', text: 'Task 1 không cần đoạn kết luận. Overview đã làm vai trò tóm tắt.' }
      ]
    },
    {
      id: 't1-trends', task: 1, group: 'Task 1', title: 'Ngôn ngữ xu hướng (line graph)',
      summary: 'Động từ, trạng từ, danh từ và cấu trúc để mô tả thay đổi.', minutes: 8,
      blocks: [
        { t: 'table', title: 'Từ vựng chính', head: ['Xu hướng', 'Động từ', 'Danh từ'], rows: [
          ['Tăng', 'rise, grow, increase, climb, go up', 'a rise, a growth, an increase, an upward trend'],
          ['Tăng mạnh', 'soar, rocket, surge, shoot up', 'a surge, a sharp increase'],
          ['Giảm', 'fall, decline, decrease, drop, go down', 'a fall, a decline, a decrease, a drop'],
          ['Giảm mạnh', 'plunge, plummet, slump, collapse', 'a sharp fall, a dramatic decline'],
          ['Ổn định', 'remain stable, stay constant, level off, plateau', 'a period of stability, a plateau'],
          ['Dao động', 'fluctuate, vary, go up and down', 'a fluctuation, fluctuations'],
          ['Đỉnh và đáy', 'peak at, reach a peak of, hit a low of, bottom out at', 'a peak, a low, the lowest point']
        ] },
        { t: 'table', title: 'Trạng từ và tính từ chỉ mức độ', head: ['Mức độ', 'Trạng từ', 'Tính từ'], rows: [
          ['Lớn, nhanh', 'sharply, dramatically, rapidly, significantly, considerably', 'sharp, dramatic, rapid, significant, considerable'],
          ['Vừa phải, đều', 'steadily, gradually, moderately', 'steady, gradual, moderate'],
          ['Nhỏ', 'slightly, marginally, modestly', 'slight, marginal, modest']
        ] },
        { t: 'ex', title: 'Hai cấu trúc câu cơ bản', items: [
          { k: 'Chủ ngữ là số liệu', v: 'The proportion of households with internet access rose sharply from 10% to 55% between 2000 and 2010.' },
          { k: 'There was + danh từ', v: 'There was a sharp rise in the proportion of households with internet access, from 10% to 55%, between 2000 and 2010.' }
        ] },
        { t: 'list', title: 'Giới từ thường dùng', items: [
          '**rise from X to Y**: tăng từ X lên Y. **rise by X**: tăng thêm X.',
          '**reach a peak of X / peak at X**: đạt đỉnh X. **stand at X**: ở mức X.',
          '**in 2010**, **by 2020**, **between 2000 and 2010**, **over the period**.'
        ] },
        { t: 'warn', text: 'Lỗi hay gặp: dùng sai giới từ (rise to by), nhầm **increase by 20%** (tăng thêm 20%) với **increase to 20%** (tăng lên mức 20%).' }
      ]
    },
    {
      id: 't1-compare', task: 1, group: 'Task 1', title: 'So sánh, ước lượng và nói về tỉ lệ',
      summary: 'Cụm từ nâng band cho bar chart, table, pie chart.', minutes: 7,
      blocks: [
        { t: 'table', title: 'Cấu trúc so sánh', head: ['Ý muốn nói', 'Cấu trúc', 'Ví dụ'], rows: [
          ['Hơn kém nhẹ', 'slightly higher / lower than', 'Rent was slightly higher than food costs.'],
          ['Gấp nhiều lần', 'twice / three times as + adj + as', 'Housing cost twice as much as food.'],
          ['Giống nhau', 'the same as / similar to', 'Spending on transport was similar to that on leisure.'],
          ['Cao nhất, thấp nhất', 'the highest / the lowest / by far the largest', 'Coal was by far the largest source of energy.'],
          ['Xếp hạng', 'X ranked first, followed by Y and Z', 'Housing ranked first, followed by food and transport.'],
          ['Tương phản', 'whereas / while / in contrast', 'Coal fell sharply, whereas gas rose.']
        ] },
        { t: 'table', title: 'Ước lượng số liệu (tự nhiên hơn là chép số chính xác)', head: ['Dạng', 'Cụm từ'], rows: [
          ['Gần bằng', 'approximately, roughly, around, about'],
          ['Sát mức', 'just under 40%, just over 40%, nearly 40%, almost 40%'],
          ['Phân số', 'a quarter, a third, half, three quarters, one in five'],
          ['Phần lớn, thiểu số', 'the majority of, a significant proportion of, a small minority of']
        ] },
        { t: 'tip', text: 'Dùng ước lượng cho vài số liệu và giữ số chính xác cho điểm quan trọng nhất. Cách này giúp bài ngắn gọn mà vẫn chính xác.' }
      ]
    },
    {
      id: 't1-tense', task: 1, group: 'Task 1', title: 'Thì và cụm chỉ thời gian',
      summary: 'Chọn thì đúng theo mốc thời gian của biểu đồ.', minutes: 5,
      blocks: [
        { t: 'table', title: 'Chọn thì theo thời gian của dữ liệu', head: ['Dữ liệu', 'Thì dùng', 'Ví dụ'], rows: [
          ['Quá khứ (2000 đến 2020)', 'Past simple', 'The figure rose to 60% in 2010.'],
          ['Điều xảy ra trước một mốc quá khứ', 'Past perfect', 'By 2010, the figure had already doubled.'],
          ['Hiện tại, không có mốc thời gian', 'Present simple', 'Housing accounts for the largest share.'],
          ['Dự đoán tương lai', 'will, is predicted to, is expected to', 'The figure is expected to reach 90% by 2030.'],
          ['Process, quy trình có thật', 'Present simple (passive)', 'The bottles are collected and then sorted.']
        ] },
        { t: 'list', title: 'Cụm chỉ thời gian', items: [
          '**from 2000 to 2020**, **between 2000 and 2020**, **over the 20-year period**.',
          '**in the first decade**, **in the final year**, **by the end of the period**.',
          '**Since 2000** chỉ dùng với present perfect khi dữ liệu kéo dài đến hiện tại.'
        ] },
        { t: 'warn', text: 'Đừng trộn thì vô lý trong cùng một đoạn. Nếu biểu đồ có mốc quá khứ, hãy dùng past simple xuyên suốt.' }
      ]
    },
    {
      id: 't1-process-map', task: 1, group: 'Task 1', title: 'Process và Map',
      summary: 'Ngôn ngữ cho sơ đồ quy trình và bản đồ thay đổi.', minutes: 8,
      blocks: [
        { t: 'list', title: 'Process (quy trình)', items: [
          'Dùng **present simple passive**: The bottles **are collected**, then **are sorted** by type.',
          'Từ nối thứ tự: First, Next, After that, Subsequently, Once this is done, Finally.',
          'Nối hai bước: **, which is then**; **, after which**; **before being**.',
          'Overview: nói có **bao nhiêu bước**, bắt đầu từ đâu, kết thúc ra sao.',
          'Không viết I hay we. Không giải thích thêm kiến thức bên ngoài sơ đồ.'
        ] },
        { t: 'ex', title: 'Ví dụ câu nối bước', items: [
          { k: 'Hai bước', v: 'The bottles are transported to a recycling plant, where they are sorted by colour and type.' },
          { k: 'Chuỗi bước', v: 'Once sorted, the plastic is washed and shredded into small flakes, which are then melted and formed into pellets.' }
        ] },
        { t: 'list', title: 'Map (bản đồ)', items: [
          'Dùng **past simple** cho thay đổi (was demolished, was replaced by, was converted into) và **present perfect** nếu so với hiện tại.',
          'Vị trí: **to the north of**, **in the south-east corner**, **adjacent to**, **in the vicinity of**, **opposite**.',
          'Thay đổi: **was knocked down**, **was built**, **was extended**, **remained unchanged**.',
          'Overview: nói thay đổi chung (khu vực trở nên đô thị hơn) và điểm không đổi.'
        ] }
      ]
    },
    {
      id: 't1-letter', task: 1, group: 'Task 1', title: 'Task 1 General Training: viết thư',
      summary: 'Dành cho thí sinh thi General Training: giọng văn và cấu trúc thư.', minutes: 6,
      blocks: [
        { t: 'table', title: 'Chọn giọng văn theo người nhận', head: ['Người nhận', 'Giọng văn', 'Mở thư', 'Kết thư'], rows: [
          ['Không biết tên (công ty, cơ quan)', 'Trang trọng', 'Dear Sir or Madam,', 'Yours faithfully,'],
          ['Biết tên (quản lý, chủ nhà)', 'Trang trọng hoặc bán trang trọng', 'Dear Mr Brown,', 'Yours sincerely,'],
          ['Bạn bè, người thân', 'Thân mật', 'Dear Sam,', 'Best wishes, / See you soon,']
        ] },
        { t: 'list', title: 'Cấu trúc', items: [
          'Câu mở: nêu **lý do viết thư** (I am writing to complain about / to ask for / to thank you for).',
          'Thân thư: **đề cập đủ cả 3 gạch đầu dòng** của đề, mỗi ý một đoạn ngắn có chi tiết.',
          'Câu kết: nêu **mong muốn hoặc hành động tiếp theo** (I would appreciate a reply as soon as possible).'
        ] },
        { t: 'ex', title: 'Cụm hữu ích', items: [
          { k: 'Phàn nàn', v: 'I am writing to express my dissatisfaction with... / I would be grateful if you could...' },
          { k: 'Yêu cầu', v: 'I would like to request... / Could you please let me know whether...' },
          { k: 'Thân mật', v: 'Thanks so much for... / I was wondering if you could... / It would be great to...' }
        ] },
        { t: 'warn', text: 'Không dùng từ viết tắt (don\'t, I\'d) trong thư trang trọng. Không bỏ sót gạch đầu dòng nào của đề.' }
      ]
    },
    {
      id: 't1-mistakes', task: 1, group: 'Task 1', title: 'Lỗi thường gặp ở Task 1',
      summary: 'Những lỗi làm mất điểm Task Achievement và Grammar.', minutes: 5,
      blocks: [
        { t: 'list', title: 'Tránh những lỗi sau', items: [
          '**Không có overview**, hoặc viết overview chỉ bằng số liệu chi tiết.',
          '**Liệt kê mọi con số** thay vì chọn và nhóm số liệu chính.',
          '**Giải thích nguyên nhân hoặc nêu ý kiến** (I think, because of the economy). Task 1 chỉ mô tả.',
          '**Chép nguyên văn đề** ở mở bài.',
          '**Sai đơn vị hoặc số liệu** (percent với số lượng, sai năm).',
          '**Sai thì** hoặc đổi thì lung tung trong cùng đoạn.',
          'Viết **dưới 150 từ**, hoặc dài quá mức làm mất thời gian cho Task 2.'
        ] },
        { t: 'tip', text: 'Trước khi nộp, hỏi bản thân: Mình đã có overview chưa? Mỗi thân bài đã có một chủ đề rõ chưa? Số liệu đã đúng chưa?' }
      ]
    },
    {
      id: 't2-types', task: 2, group: 'Task 2', title: 'Phân tích đề và 5 dạng bài',
      summary: 'Nhận ra dạng đề để trả lời đủ mọi phần.', minutes: 8,
      blocks: [
        { t: 'p', text: 'Task Response bị trừ điểm khi **bỏ sót một phần của đề**. Trước khi viết, hãy gạch chân **từ khóa chủ đề** và **từ lệnh** (agree, discuss, outweigh, causes, solutions).' },
        { t: 'table', title: '5 dạng đề thường gặp', head: ['Dạng', 'Dấu hiệu trong đề', 'Việc cần làm', 'Dàn ý gợi ý'], rows: [
          ['Opinion', 'To what extent do you agree or disagree?', 'Nêu mức độ đồng ý ngay mở bài và giữ nhất quán.', 'Intro với position / Body 1 lý do 1 / Body 2 lý do 2 / Conclusion'],
          ['Discussion', 'Discuss both views and give your opinion.', 'Phân tích **cả hai quan điểm** và nêu ý kiến riêng.', 'Intro / Body 1 view A / Body 2 view B (và ý kiến) / Conclusion'],
          ['Advantages and disadvantages', 'What are the advantages and disadvantages? Do the advantages outweigh...?', 'Nói cả lợi và hại. Nếu có outweigh thì phải chọn một bên.', 'Intro / Body 1 advantages / Body 2 disadvantages / Conclusion'],
          ['Problem and solution', 'What are the causes? What can be done?', 'Nêu nguyên nhân (hoặc vấn đề) và giải pháp cụ thể.', 'Intro / Body 1 problems or causes / Body 2 solutions / Conclusion'],
          ['Two-part question', 'Why...? Is this a positive or negative development?', 'Trả lời **từng câu hỏi** riêng.', 'Intro / Body 1 trả lời câu 1 / Body 2 trả lời câu 2 / Conclusion']
        ] },
        { t: 'tip', text: 'Nếu đề có hai câu hỏi, mỗi đoạn thân bài nên trả lời trọn một câu để giám khảo thấy bạn đã trả lời đủ.' }
      ]
    },
    {
      id: 't2-intro', task: 2, group: 'Task 2', title: 'Mở bài: paraphrase và thesis',
      summary: 'Hai câu mở bài rõ ràng: nói lại đề và nêu quan điểm.', minutes: 7,
      blocks: [
        { t: 'ex', title: 'Công thức 2 câu', items: [
          { k: 'Câu 1', v: 'Paraphrase đề, có thể mở rộng bối cảnh chung.' },
          { k: 'Câu 2', v: 'Thesis: nêu quan điểm (Opinion) hoặc nêu những gì bài sẽ bàn (Discussion, Problem).' }
        ] },
        { t: 'table', title: 'Thesis theo dạng đề', head: ['Dạng', 'Mẫu thesis'], rows: [
          ['Opinion', 'I strongly agree that... because... / I partly agree with this view, since...'],
          ['Discussion', 'While some argue that..., I believe that... / This essay will discuss both views before explaining why I favour...'],
          ['Adv / Disadv', 'This development has both benefits and drawbacks, but I believe the advantages outweigh the disadvantages.'],
          ['Problem / Solution', 'This essay will examine the main causes of... and suggest measures to tackle the problem.'],
          ['Two-part', 'There are several reasons for this trend, and I consider it a largely positive development.']
        ] },
        { t: 'ex', title: 'Ví dụ', items: [
          { k: 'Đề', v: 'Some people believe that university education should be free for all students. To what extent do you agree or disagree?' },
          { k: 'Mở bài', v: 'It is sometimes argued that governments should cover the full cost of higher education. I partly agree with this view, as free tuition promotes equal opportunity, although it may place a heavy burden on public finances.' }
        ] },
        { t: 'warn', text: 'Không chép đề. Không dùng câu sáo rỗng học thuộc kiểu In this day and age. Không để mở bài quá dài.' }
      ]
    },
    {
      id: 't2-body', task: 2, group: 'Task 2', title: 'Thân bài: mô hình PEEL',
      summary: 'Mỗi đoạn một ý chính, có giải thích và ví dụ.', minutes: 7,
      blocks: [
        { t: 'table', title: 'PEEL cho mỗi đoạn thân bài (khoảng 90 đến 110 từ)', head: ['Bước', 'Vai trò', 'Cụm gợi ý'], rows: [
          ['Point', 'Câu chủ đề nêu ý chính của đoạn', 'One major advantage is that... / A key reason is that...'],
          ['Explain', 'Giải thích vì sao và như thế nào', 'This is because... / In other words... / This means that...'],
          ['Example', 'Ví dụ cụ thể, có thật hoặc hợp lý', 'For instance,... / A case in point is... / In countries such as...'],
          ['Link', 'Liên hệ lại với câu hỏi của đề', 'Therefore,... / This shows that... / As a result,...']
        ] },
        { t: 'ex', title: 'Ví dụ đoạn thân bài', items: [
          { k: 'Point', v: 'One key benefit of free university education is that it gives talented students from poor families a fair chance.' },
          { k: 'Explain', v: 'Without tuition fees, these students do not have to choose between studying and earning a living.' },
          { k: 'Example', v: 'For instance, in Germany, where most public universities charge no tuition, a high proportion of graduates come from working-class backgrounds.' },
          { k: 'Link', v: 'Consequently, free access can strengthen social mobility across the whole country.' }
        ] },
        { t: 'warn', text: 'Ví dụ cần **cụ thể và liên quan**. Tránh ví dụ mơ hồ kiểu My friend or Many people. Tránh nhiều ý trong cùng một đoạn nhưng không phát triển ý nào.' }
      ]
    },
    {
      id: 't2-ideas', task: 2, group: 'Task 2', title: 'Tìm và phát triển ý',
      summary: 'Cách lập ý nhanh và mở rộng ý cho đến khi thuyết phục.', minutes: 7,
      blocks: [
        { t: 'list', title: 'Tìm ý trong 3 phút', items: [
          'Hỏi **Ai?** (cá nhân, gia đình, chính phủ, doanh nghiệp), **Tại sao?**, **Điều gì xảy ra tiếp theo?**',
          'Dùng các **khía cạnh**: kinh tế, xã hội, môi trường, sức khỏe, giáo dục, công nghệ.',
          'Chọn **hai ý mạnh nhất** có thể giải thích và lấy ví dụ. Không cần nhiều ý.'
        ] },
        { t: 'table', title: 'Cách phát triển một ý', head: ['Kỹ thuật', 'Cụm dùng', 'Ví dụ'], rows: [
          ['Giải thích lý do', 'because, since, as, owing to', 'Many people prefer remote work because it removes long commutes.'],
          ['Nêu hệ quả', 'as a result, consequently, which leads to', 'Employees save time, which leads to higher productivity.'],
          ['Đưa ví dụ', 'for instance, a case in point is', 'A case in point is the growth of freelancing platforms.'],
          ['Nhượng bộ', 'admittedly, although, despite', 'Admittedly, some jobs cannot be done from home.'],
          ['Giả định', 'if, were to, provided that', 'If more cities invested in cycling lanes, congestion would fall.']
        ] },
        { t: 'warn', text: 'Tránh khái quát hóa tuyệt đối: all people, everyone, always. Dùng **hedging** như tend to, may, can, is likely to để câu chính xác hơn.' }
      ]
    },
    {
      id: 't2-conclusion', task: 2, group: 'Task 2', title: 'Kết bài',
      summary: '2 đến 3 câu: nhắc lại quan điểm và tóm tắt ý chính.', minutes: 4,
      blocks: [
        { t: 'ex', title: 'Cấu trúc', items: [
          { k: 'Câu 1', v: 'In conclusion, / To sum up, + nhắc lại quan điểm bằng từ ngữ khác.' },
          { k: 'Câu 2', v: 'Tóm tắt hai ý chính, có thể thêm một nhận định hoặc đề xuất ngắn.' }
        ] },
        { t: 'ex', title: 'Ví dụ', items: [
          { k: 'Kết bài', v: 'In conclusion, although free higher education may strain public budgets, its role in promoting equal opportunity makes it a worthwhile investment for society.' }
        ] },
        { t: 'warn', text: 'Không đưa ý mới ở kết bài. Không chép lại nguyên câu của mở bài.' }
      ]
    },
    {
      id: 't2-cohesion', task: 2, group: 'Task 2', title: 'Liên kết ý (cohesion)',
      summary: 'Từ nối theo chức năng, tham chiếu và cách tránh lạm dụng.', minutes: 7,
      blocks: [
        { t: 'table', title: 'Từ nối theo chức năng', head: ['Chức năng', 'Từ và cụm từ'], rows: [
          ['Thêm ý', 'in addition, furthermore, moreover, what is more'],
          ['Đối lập', 'however, nevertheless, on the other hand, in contrast'],
          ['Nhượng bộ', 'although, even though, while, despite, admittedly'],
          ['Nguyên nhân', 'because, since, due to, owing to'],
          ['Kết quả', 'therefore, consequently, as a result, thus'],
          ['Ví dụ', 'for instance, for example, such as, a case in point is'],
          ['Kết luận', 'in conclusion, to sum up, overall']
        ] },
        { t: 'list', title: 'Tham chiếu và thay thế', items: [
          'Dùng **this, these, such, the latter, the former** để nhắc lại ý trước. Ví dụ: This trend, Such measures.',
          'Dùng **từ đồng nghĩa hoặc danh từ khái quát** thay vì lặp từ: cars, vehicles, this mode of transport.',
          'Chủ động nối ý giữa các đoạn bằng câu đầu đoạn gắn với đoạn trước.'
        ] },
        { t: 'warn', text: 'Đừng lạm dụng từ nối. Dùng **Firstly, Secondly, Thirdly** máy móc hoặc lặp **However** nhiều lần làm bài mất tự nhiên. Chỉ dùng từ nối khi quan hệ giữa hai ý thật sự cần nó.' },
        { t: 'ex', title: 'Dấu câu với từ nối', items: [
          { k: 'Đầu câu', v: 'However, the cost remains high.' },
          { k: 'Giữa câu', v: 'The cost is high; however, demand continues to grow.' },
          { k: 'Liên từ', v: 'The cost is high, but demand continues to grow.' }
        ] }
      ]
    },
    {
      id: 't2-grammar', task: 2, group: 'Task 2', title: 'Cấu trúc ngữ pháp để triển khai ý',
      summary: 'Các cấu trúc phức đáng dùng và mẫu câu để nâng điểm Grammar.', minutes: 10,
      blocks: [
        { t: 'p', text: 'Để đạt band 7 trở lên, cần **nhiều câu phức chính xác**. Ưu tiên **độ chính xác trước, độ đa dạng sau**. Một cấu trúc sai nhiều lần còn tệ hơn không dùng.' },
        { t: 'table', title: 'Cấu trúc và mẫu câu', head: ['Cấu trúc', 'Mẫu', 'Ví dụ'], rows: [
          ['Mệnh đề quan hệ', 'N + which / who / where + V', 'Online platforms, which are accessible anywhere, have transformed education.'],
          ['Mệnh đề quan hệ rút gọn', 'N + V-ing / V-ed', 'A policy aimed at reducing emissions was introduced.'],
          ['Điều kiện loại 2', 'If + past simple, would + V', 'If governments invested more in rail, fewer people would drive.'],
          ['Điều kiện đảo ngữ', 'Were + S + to V, S would V', 'Were governments to ban plastic bags, waste would fall.'],
          ['Nhượng bộ', 'Although / While / Despite + N hoặc V-ing', 'Despite the high cost, many families choose private schools.'],
          ['Bị động khách quan', 'It is widely believed that + clause', 'It is widely believed that early education shapes later success.'],
          ['Cụm phân từ', 'V-ing / Having + V3, S + V', 'Having lost their jobs, many workers retrained in new fields.'],
          ['Danh hóa', 'the + N + of + N', 'The rise of remote work has reduced the demand for office space.'],
          ['Cấu trúc nhấn mạnh', 'It is + N / adv + that + clause', 'It is education that gives people the greatest chance to escape poverty.'],
          ['So sánh kép', 'The more..., the more...', 'The more people rely on cars, the worse congestion becomes.'],
          ['Đảo ngữ (dùng ít)', 'Not only + auxiliary + S..., but also...', 'Not only does exercise improve health, but it also reduces stress.']
        ] },
        { t: 'tip', text: 'Mục tiêu hợp lý: viết ít nhất 40 đến 50% câu là câu phức, và nhiều câu không có lỗi ngữ pháp.' }
      ]
    },
    {
      id: 't2-vocab', task: 2, group: 'Task 2', title: 'Từ vựng và collocation theo chủ đề',
      summary: 'Nhóm từ thường gặp và cách nâng cấp từ đơn giản.', minutes: 8,
      blocks: [
        { t: 'table', title: 'Collocation theo chủ đề', head: ['Chủ đề', 'Collocation'], rows: [
          ['Education', 'acquire practical skills, access to higher education, tuition fees, a well-rounded education, lifelong learning, academic performance'],
          ['Technology', 'technological advances, rely heavily on, digital literacy, privacy concerns, automate repetitive tasks, bridge the digital divide'],
          ['Environment', 'carbon emissions, renewable energy, raise public awareness, tackle climate change, protect biodiversity, plastic pollution'],
          ['Health', 'a sedentary lifestyle, a balanced diet, public health campaigns, place a burden on healthcare systems, mental well-being'],
          ['Work', 'work-life balance, job security, career prospects, remote working, meet tight deadlines, boost productivity'],
          ['Society and crime', 'reduce crime rates, a deterrent effect, rehabilitate offenders, social inequality, community cohesion, law enforcement'],
          ['Government', 'allocate public funds, introduce strict regulations, invest in infrastructure, public spending, implement policies, impose taxes']
        ] },
        { t: 'table', title: 'Nâng cấp từ quen thuộc', head: ['Từ đơn giản', 'Lựa chọn tốt hơn'], rows: [
          ['people', 'individuals, citizens, the public, residents, the younger generation'],
          ['problem', 'issue, challenge, drawback, difficulty'],
          ['important', 'crucial, vital, essential, significant'],
          ['a lot of / lots of', 'a great deal of, a large number of, numerous, considerable'],
          ['good / bad', 'beneficial / harmful, advantageous / detrimental, positive / adverse'],
          ['show', 'demonstrate, indicate, reveal, highlight']
        ] },
        { t: 'warn', text: 'Tránh từ không trang trọng: kids, stuff, things, guys, gonna. Chỉ dùng từ khó khi bạn chắc về nghĩa và cách kết hợp, vì dùng sai bị trừ điểm.' }
      ]
    },
    {
      id: 't2-mistakes', task: 2, group: 'Task 2', title: 'Lỗi thường gặp ở Task 2',
      summary: 'Những lỗi hay làm mất điểm Task Response, Cohesion và Grammar.', minutes: 5,
      blocks: [
        { t: 'list', title: 'Tránh những lỗi sau', items: [
          '**Không có quan điểm rõ** hoặc đổi ý giữa bài.',
          '**Bỏ sót một phần của đề** (Discussion nhưng chỉ nói một phía).',
          '**Ý chung chung, không có ví dụ** hoặc khái quát quá mức (everyone, all).',
          '**Học thuộc bài mẫu** rồi gắn vào mọi đề, lạc đề.',
          '**Lạm dụng từ nối** và liệt kê Firstly, Secondly, Thirdly một cách máy móc.',
          '**Nối hai câu bằng dấu phẩy** (comma splice): The cost is high, demand is growing.',
          '**Viết tắt và từ thân mật** (don\'t, kids, a lot of).',
          '**Không chia đoạn** hoặc chia đoạn quá vụn.',
          'Viết **dưới 250 từ**.'
        ] },
        { t: 'tip', text: 'Sau khi viết, đọc lại **chỉ để tìm lỗi mạo từ, chia động từ, số ít và số nhiều, dấu câu**. Đây là những lỗi dễ sửa nhất khi soát bài.' }
      ]
    },
    {
      id: 'plan', task: 0, group: 'Tổng quan', title: 'Quản lý thời gian và soát lỗi',
      summary: 'Phân bổ 60 phút và danh sách kiểm tra trước khi nộp.', minutes: 5,
      blocks: [
        { t: 'table', title: 'Phân bổ thời gian', head: ['Bài', 'Lập dàn ý', 'Viết', 'Soát lỗi'], rows: [
          ['Task 1 (20 phút)', '3 phút đọc đề và xác định xu hướng chính', '14 phút', '3 phút'],
          ['Task 2 (40 phút)', '5 phút phân tích đề, chọn quan điểm và 2 ý chính', '30 phút', '5 phút']
        ] },
        { t: 'list', title: 'Danh sách soát lỗi', items: [
          'Mạo từ **a, an, the** và danh từ số ít, số nhiều.',
          'Hòa hợp **chủ ngữ và động từ**, và thì đã nhất quán chưa.',
          'Dấu chấm, dấu phẩy, tránh **comma splice**.',
          'Chính tả của các từ khóa và từ trong đề.',
          'Không dùng **viết tắt**. Số từ đã đủ chưa.'
        ] },
        { t: 'tip', text: 'Nếu hết giờ, ưu tiên có **kết bài hoặc overview** và đủ số từ hơn là cố sửa từng lỗi nhỏ.' }
      ]
    }
  ];


  /* Drill format: [id, task (1|2), skill, criterion, question, options, index of the correct option, explanation].
     Options are shuffled when shown. */
  D.skills = {
    paraphrase: 'Paraphrase', overview: 'Overview', trend: 'Xu hướng', compare: 'So sánh & số liệu', process: 'Process & Map',
    structure: 'Cấu trúc bài', position: 'Quan điểm & dạng đề', develop: 'Phát triển ý', cohesion: 'Liên kết ý',
    grammar: 'Ngữ pháp', vocab: 'Từ vựng & collocation', error: 'Sửa lỗi', letter: 'Thư (GT)'
  };
  D.criteria = { ta: 'Task Achievement / Response', cc: 'Coherence & Cohesion', lr: 'Lexical Resource', gra: 'Grammar' };
  const drillRows = [
    ['d01', 1, 'paraphrase', 'lr', 'Chọn cách paraphrase tốt nhất cho: “The graph shows the number of tourists visiting Spain from 2000 to 2010.”', ['The line graph illustrates how many tourists travelled to Spain over the ten-year period from 2000 to 2010.', 'The graph shows the number of tourists visiting Spain from 2000 to 2010.', 'The graph explains why tourists like to visit Spain between 2000 and 2010.', 'The graph shows tourists in Spain in 2000.'], 0, 'Đáp án đúng đổi từ vựng và cấu trúc nhưng giữ đủ nội dung và mốc thời gian. Một đáp án chép nguyên đề, một đáp án thêm lý do không có trong đề, một đáp án bỏ mất mốc thời gian.'],
    ['d02', 1, 'paraphrase', 'lr', 'Cụm nào thay được “the percentage of” mà giữ nguyên nghĩa?', ['the proportion of', 'the amount of', 'the number of', 'the reason for'], 0, 'Percentage, proportion và share đều nói về tỉ lệ. Number và amount nói về số lượng, nghĩa khác.'],
    ['d03', 1, 'paraphrase', 'lr', 'Cụm nào paraphrase đúng cho “between 2005 and 2015”?', ['over a ten-year period from 2005 to 2015', 'in 2005 and 2015 only', 'since 2005 until now', 'before 2015'], 0, 'Cách làm hay: đổi thành khoảng thời gian (a ten-year period) và giữ nguyên hai mốc.'],
    ['d04', 2, 'paraphrase', 'lr', 'Chọn paraphrase tốt nhất cho: “Some people believe that technology has made our lives easier.”', ['It is argued by some that advances in technology have simplified modern life.', 'Some people believe technology has made our lives easier.', 'Everyone agrees that technology has ruined modern life.', 'Technology is easy for some people.'], 0, 'Đáp án đúng đổi cấu trúc (bị động), đổi từ (believe → argue, easier → simplified) mà giữ nguyên nghĩa. Các đáp án khác chép đề hoặc đổi nghĩa.'],
    ['d05', 2, 'paraphrase', 'lr', 'Từ nào phù hợp để thay “children” (trang trọng, đúng nghĩa)?', ['young people', 'kids', 'childs', 'babies'], 0, 'Kids quá thân mật. Childs sai dạng số nhiều. Babies thu hẹp nghĩa.'],
    ['d06', 1, 'paraphrase', 'gra', 'Chọn câu paraphrase đúng ngữ pháp cho “The number of cars increased.”', ['There was a rise in the number of cars.', 'The cars increased number.', 'Cars is going up.', 'The number of cars is increase.'], 0, 'Đổi động từ increased thành danh từ a rise và dùng cấu trúc There was.'],
    ['d07', 1, 'paraphrase', 'lr', 'Cụm nào KHÔNG giữ nghĩa của “a significant increase”?', ['a slight increase', 'a considerable rise', 'a marked growth', 'a substantial upward trend'], 0, 'Slight là “nhẹ”, trái nghĩa mức độ với significant.'],
    ['d08', 2, 'paraphrase', 'lr', 'Đề: “Some people think children should learn a foreign language at primary school.” Câu mở bài nào tốt nhất?', ['It is sometimes claimed that pupils ought to begin studying another language in their early school years.', 'Some people think children should learn a foreign language at primary school.', 'Children learn languages in primary school every day.', 'Foreign languages are difficult for primary pupils.'], 0, 'Đáp án đúng giữ ý của đề bằng từ và cấu trúc khác. Các đáp án khác chép đề hoặc đổi nội dung.'],
    ['d09', 1, 'overview', 'ta', 'Câu nào là overview tốt cho line graph về truy cập internet của 3 quốc gia (2000 đến 2020)?', ['Overall, internet access rose in all three countries, with Country A showing the most dramatic growth.', 'In 2000, Country A had 10% and Country B had 5%.', 'I think the internet is very useful for people.', 'In conclusion, the internet is good.'], 0, 'Overview nêu xu hướng chung và điểm nổi bật nhất, không đưa số liệu chi tiết hay ý kiến cá nhân.'],
    ['d10', 1, 'overview', 'ta', 'Overview thường được đặt ở đâu trong bài Task 1?', ['Ngay sau mở bài (hoặc đầu thân bài)', 'Ở giữa thân bài 2', 'Trước mở bài', 'Không cần viết nếu số liệu đã chính xác'], 0, 'Đặt overview sớm giúp giám khảo thấy bạn hiểu biểu đồ. Thiếu overview thường bị giới hạn điểm Task Achievement.'],
    ['d11', 1, 'overview', 'ta', 'Overview tốt cho hai biểu đồ tròn về nguồn năng lượng 1990 và 2020 (than đá giảm mạnh, khí đốt và năng lượng tái tạo tăng) là:', ['Overall, coal dominated in 1990 but was overtaken by gas and renewables by 2020.', 'Coal was 45% in 1990 and 18% in 2020, oil was 25% and 22%.', 'Energy is important for every country.', 'This pie chart is about energy.'], 0, 'Overview nêu thay đổi lớn nhất, không liệt kê số.'],
    ['d12', 1, 'overview', 'ta', 'Điều nào KHÔNG nên có trong overview?', ['Mọi số liệu cụ thể của từng năm', 'Xu hướng chung của dữ liệu', 'Điểm khác biệt lớn nhất giữa các nhóm', 'Đối tượng cao nhất hoặc thấp nhất'], 0, 'Số liệu chi tiết thuộc về thân bài.'],
    ['d13', 1, 'overview', 'ta', 'Overview tốt cho sơ đồ tái chế chai nhựa 6 bước là:', ['Overall, the process has six stages, beginning with the collection of used bottles and ending with the production of new items.', 'First, bottles are collected. Next, they are sorted.', 'Recycling is good for the environment.', 'I will describe the process now.'], 0, 'Với process, overview nêu số bước, điểm bắt đầu và kết thúc.'],
    ['d14', 1, 'overview', 'ta', 'Bảng chi tiêu hộ gia đình: nhà ở luôn cao nhất, hầu hết hạng mục tăng, riêng giải trí giảm nhẹ năm cuối. Overview tốt nhất là:', ['Overall, housing was the largest expense throughout, and spending rose in most categories, except entertainment, which dipped slightly at the end.', 'Housing was 700 dollars, food was 400 dollars and transport was 180 dollars in 2000.', 'Households spend money on many things.', 'I believe housing is too expensive.'], 0, 'Overview tổng hợp so sánh chính và ngoại lệ, không lặp số liệu.'],
    ['d15', 1, 'trend', 'gra', 'Chọn dạng đúng: “Sales ___ sharply from 20% to 45% between 2005 and 2010.”', ['rose', 'rise', 'rising', 'has rose'], 0, 'Dữ liệu quá khứ nên dùng past simple: rose.'],
    ['d16', 1, 'trend', 'gra', 'Câu nào dùng đúng giới từ?', ['The figure rose from 10% to 25%.', 'The figure rose to 10% from 25%.', 'The figure rose in 10% to 25%.', 'The figure rose of 10% to 25%.'], 0, 'Rise from X to Y là cấu trúc đúng.'],
    ['d17', 1, 'trend', 'lr', 'Từ nào mô tả mức tăng RẤT mạnh?', ['rocketed', 'edged up', 'rose slightly', 'remained steady'], 0, 'Rocket, soar, surge dùng cho mức tăng rất mạnh.'],
    ['d18', 1, 'trend', 'lr', 'Cụm nào mô tả mức không thay đổi?', ['remained stable', 'plummeted', 'surged', 'peaked at'], 0, 'Remain stable, stay constant, level off là các cách nói ổn định.'],
    ['d19', 1, 'trend', 'lr', 'Chọn trạng từ phù hợp nhất: “Prices increased ___ (tăng rất nhẹ).”', ['marginally', 'dramatically', 'sharply', 'rapidly'], 0, 'Marginally, slightly, modestly chỉ mức tăng nhỏ.'],
    ['d20', 1, 'trend', 'gra', 'Câu nào đúng ngữ pháp?', ['There was a sharp decline in unemployment.', 'There was sharp declined in unemployment.', 'There were a sharp decline in unemployment.', 'It was a sharp decline unemployment.'], 0, 'There was + a + tính từ + danh từ + giới từ.'],
    ['d21', 1, 'trend', 'ta', '“Sales increased by 20%” có nghĩa là gì?', ['Doanh số tăng thêm 20% so với trước', 'Doanh số tăng lên mức 20%', 'Doanh số giảm 20%', 'Doanh số gấp 20 lần'], 0, 'By chỉ mức chênh lệch. To chỉ giá trị cuối.'],
    ['d22', 1, 'trend', 'gra', 'Câu nào đúng khi nói số liệu đạt đỉnh?', ['The figure peaked at 85,000 in August.', 'The figure peaking 85,000 in August.', 'The figure peak in 85,000 August.', 'The figure is peaked by August.'], 0, 'Peak at + giá trị, đúng thì quá khứ.'],
    ['d23', 1, 'compare', 'ta', '“almost 40%” có nghĩa là:', ['Hơi thấp hơn 40% (ví dụ 39%)', 'Hơi cao hơn 40%', 'Đúng 40%', 'Khoảng 14%'], 0, 'Almost, nearly, just under đều chỉ mức gần sát nhưng chưa tới.'],
    ['d24', 1, 'compare', 'ta', 'Chi tiêu nhà ở là 700 đô, thực phẩm là 400 đô. Câu nào chính xác nhất?', ['Housing cost nearly twice as much as food.', 'Housing cost three times as much as food.', 'Food cost twice as much as housing.', 'Housing and food cost the same.'], 0, '700 chia 400 bằng 1,75 nên “nearly twice as much” là hợp lý.'],
    ['d25', 1, 'compare', 'lr', '“the vast majority of” gần nghĩa nhất với:', ['khoảng 90% trở lên', 'khoảng 10%', 'đúng một nửa', 'không ai'], 0, 'Vast majority chỉ phần áp đảo.'],
    ['d26', 1, 'compare', 'gra', 'Câu xếp hạng nào tự nhiên và đúng?', ['Coal ranked first, followed by oil and gas.', 'Coal ranked first, following by oil and gas.', 'Coal is rank first, follow oil and gas.', 'Coal first ranking, and then oil.'], 0, 'X ranked first, followed by Y and Z.'],
    ['d27', 1, 'process', 'gra', 'Chọn câu đúng ngữ pháp để mô tả quy trình:', ['The bottles are collected and then transported to a recycling plant.', 'The bottles collect and then transport to a recycling plant.', 'The bottles are collecting and then transporting.', 'We collect the bottles and we transport them.'], 0, 'Quy trình dùng present simple passive, không dùng we hay I.'],
    ['d28', 1, 'process', 'cc', 'Cụm nào KHÔNG phù hợp để nối các bước của quy trình?', ['In my opinion', 'Subsequently', 'Once this is done', 'After that'], 0, 'Task 1 không đưa ý kiến cá nhân.'],
    ['d29', 1, 'process', 'gra', 'Công viên được thay bằng trung tâm mua sắm. Câu nào đúng?', ['The park was replaced by a shopping centre.', 'The park replaced a shopping centre.', 'A shopping centre was replaced the park.', 'The park is replace by shopping centre.'], 0, 'Bị động past simple: was replaced by.'],
    ['d30', 1, 'structure', 'cc', 'Một bài Task 1 Academic nên có mấy đoạn?', ['4 đoạn: mở bài, overview, hai thân bài', '2 đoạn', '5 đoạn và kết luận dài', '1 đoạn liền'], 0, 'Bố cục 4 đoạn rõ ràng giúp điểm Coherence & Cohesion.'],
    ['d31', 1, 'structure', 'ta', 'Mục nào KHÔNG cần trong Task 1?', ['Ý kiến cá nhân về nguyên nhân', 'Paraphrase đề', 'Overview', 'Số liệu được chọn lọc'], 0, 'Task 1 chỉ mô tả, không giải thích nguyên nhân hay nêu ý kiến.'],
    ['d32', 1, 'structure', 'cc', 'Cách nhóm số liệu tốt nhất cho line graph có 3 quốc gia là:', ['Nhóm các quốc gia có xu hướng giống nhau vào một đoạn', 'Mỗi năm một đoạn', 'Mô tả tất cả số liệu theo thứ tự', 'Chỉ mô tả quốc gia đầu tiên'], 0, 'Nhóm theo xu hướng giúp bài gọn và có logic.'],
    ['d33', 2, 'position', 'ta', 'Đề Opinion (To what extent do you agree or disagree?). Thesis nào rõ nhất?', ['I strongly agree that governments should prioritise public transport because it reduces congestion and pollution.', 'There are many views on this topic.', 'Some people agree and some disagree.', 'This essay is about transport.'], 0, 'Thesis tốt nêu rõ quan điểm và lý do chính.'],
    ['d34', 2, 'position', 'ta', 'Đề Discussion (Discuss both views and give your opinion) yêu cầu bạn:', ['Phân tích cả hai quan điểm và nêu ý kiến riêng', 'Chỉ bảo vệ ý kiến của mình', 'Chỉ trình bày một quan điểm', 'Liệt kê lợi ích mà không giải thích'], 0, 'Bỏ sót một quan điểm là lỗi Task Response.'],
    ['d35', 2, 'position', 'ta', 'Đề hỏi “Do the advantages outweigh the disadvantages?”. Bạn cần:', ['Chọn rõ bên nào nặng hơn và giải thích', 'Chỉ nêu lợi ích', 'Không chọn bên nào', 'Chỉ nêu bất lợi'], 0, 'Outweigh đòi hỏi bạn đưa ra nhận định cuối cùng.'],
    ['d36', 2, 'position', 'ta', 'Câu nào là thesis KHÔNG tốt?', ['In this essay, I will talk about education.', 'I firmly believe that free tuition benefits society.', 'While some argue otherwise, I support longer school days.', 'I partly agree, since the benefits depend on cost.'], 0, 'Câu này chỉ nhắc chủ đề, không nêu quan điểm.'],
    ['d37', 2, 'position', 'ta', 'Đề có hai câu hỏi (Why...? Is this positive or negative?). Cách sắp xếp tốt nhất là:', ['Mỗi đoạn thân bài trả lời trọn một câu hỏi', 'Chỉ trả lời câu thứ nhất', 'Trộn hai câu trả lời trong mọi đoạn', 'Bỏ qua câu thứ hai'], 0, 'Trả lời đủ từng câu hỏi để không mất điểm Task Response.'],
    ['d38', 2, 'develop', 'ta', 'Câu nào là câu chủ đề (Point) tốt cho đoạn thân bài?', ['One major benefit of remote work is that it removes the need for a daily commute.', 'My cousin works from home.', 'Technology is everywhere.', 'For example, a company allows remote work.'], 0, 'Câu chủ đề nêu ý chính của cả đoạn.'],
    ['d39', 2, 'develop', 'ta', 'Ví dụ nào cụ thể và phù hợp nhất?', ['For instance, a student who starts learning English at seven will typically have far more listening practice by sixteen than one who starts at twelve.', 'For example, many people do this.', 'For example, my friend learned English.', 'For example, languages are important.'], 0, 'Ví dụ tốt cụ thể, hợp lý và minh họa đúng ý.'],
    ['d40', 2, 'develop', 'ta', 'Câu nào dùng hedging (giảm mức tuyệt đối) phù hợp?', ['Young people tend to spend more time online than older adults.', 'All young people are addicted to phones.', 'Everyone spends too much time online.', 'Old people never use the internet.'], 0, 'Tend to, may, can giúp câu chính xác, tránh khái quát hóa.'],
    ['d41', 2, 'develop', 'cc', 'Cụm nào dùng để mở đầu một ví dụ?', ['A case in point is', 'On the contrary,', 'Nevertheless,', 'In conclusion,'], 0, 'A case in point, for instance, for example dùng để nêu ví dụ.'],
    ['d42', 2, 'structure', 'ta', 'Kết bài Task 2 cần:', ['Nhắc lại quan điểm và tóm tắt ý chính', 'Đưa ra ý hoàn toàn mới', 'Chép nguyên mở bài', 'Xin lỗi vì bài ngắn'], 0, 'Kết bài khép lại, không thêm ý mới.'],
    ['d43', 2, 'cohesion', 'cc', 'Chọn từ nối: “Public transport is cheap; ___, it reduces pollution.”', ['moreover', 'however', 'for instance', 'in contrast'], 0, 'Hai ý cùng chiều nên dùng từ nối thêm ý.'],
    ['d44', 2, 'cohesion', 'cc', 'Chọn từ nối: “The policy is popular. ___, it has been criticised for its cost.”', ['However', 'Moreover', 'Therefore', 'For example'], 0, 'Hai ý đối lập nên dùng however.'],
    ['d45', 2, 'cohesion', 'cc', 'Chọn từ nối: “Many people work remotely. ___, city-centre offices are less crowded.”', ['As a result', 'In contrast', 'Although', 'Nevertheless'], 0, 'Câu sau là kết quả của câu trước.'],
    ['d46', 2, 'cohesion', 'lr', 'Cách nào tránh lặp từ “cars” tốt nhất?', ['Dùng vehicles, this mode of transport, they và đại từ', 'Lặp lại cars trong mọi câu', 'Xóa chủ ngữ', 'Chỉ dùng thêm từ nối'], 0, 'Thay thế và tham chiếu giúp liên kết tự nhiên và tăng điểm Lexical Resource.'],
    ['d47', 2, 'cohesion', 'gra', 'Câu nào dùng dấu câu đúng với however?', ['The cost is high; however, demand keeps growing.', 'The cost is high, however demand keeps growing.', 'The cost is high however, demand keeps growing.', 'The cost is high. However demand keeps growing.'], 0, 'Dùng dấu chấm phẩy trước however và dấu phẩy sau nó. Dấu phẩy đơn nối hai mệnh đề là comma splice.'],
    ['d48', 2, 'cohesion', 'cc', 'Cách nối ý hiệu quả nhất giữa các đoạn là:', ['Câu đầu đoạn tham chiếu ý trước (This trend...) và dùng từ nối vừa đủ', 'Bắt đầu mọi câu bằng một từ nối', 'Không dùng từ nối nào', 'Chỉ dùng And và But'], 0, 'Tham chiếu và từ nối vừa đủ thể hiện mạch ý.'],
    ['d49', 2, 'grammar', 'gra', 'Chọn câu điều kiện loại 2 đúng:', ['If governments invested more in rail, fewer people would drive.', 'If governments will invest more in rail, fewer people would drive.', 'If governments invest more in rail, fewer people would drove.', 'If governments would invest more in rail, fewer people drive.'], 0, 'Loại 2: If + past simple, would + V.'],
    ['d50', 2, 'grammar', 'gra', 'Câu nhượng bộ nào đúng?', ['Despite the high cost, many families choose private schools.', 'Despite of the high cost, many families choose private schools.', 'Although the high cost, many families choose private schools.', 'In spite the high cost, many families choose private schools.'], 0, 'Despite + danh từ, không có of. In spite of + danh từ.'],
    ['d51', 2, 'grammar', 'gra', 'Câu nào dùng mệnh đề quan hệ đúng?', ['Online platforms, which are accessible anywhere, have transformed education.', 'Online platforms, that are accessible anywhere, have transformed education.', 'Online platforms which they are accessible anywhere have transformed education.', 'Online platforms, who are accessible anywhere, have transformed education.'], 0, 'Mệnh đề không xác định dùng which, có dấu phẩy, và không dùng that.'],
    ['d52', 2, 'grammar', 'gra', 'Câu nào dùng bị động khách quan đúng?', ['It is widely believed that early education shapes later success.', 'It widely believes that early education shapes later success.', 'It is widely believe that early education shapes later success.', 'It is widely believing that early education shapes later success.'], 0, 'It is + V3 + that + mệnh đề.'],
    ['d53', 2, 'grammar', 'lr', 'Viết lại bằng danh hóa: “Many people use the internet more, so shops are closing.”', ['The growing use of the internet has led to the closure of many shops.', 'The internet is use growing closing shops.', 'Many shops closing the internet.', 'Internet more shops closed.'], 0, 'Danh hóa biến mệnh đề thành cụm danh từ (the growing use, the closure) giúp văn phong học thuật.'],
    ['d54', 2, 'grammar', 'gra', 'Điền từ: “Not only ___ exercise improve health, but it also reduces stress.”', ['does', 'do', 'is', 'did'], 0, 'Sau Not only đảo trợ động từ: does exercise.'],
    ['d55', 2, 'grammar', 'gra', 'Câu so sánh kép nào đúng?', ['The more people rely on cars, the worse congestion becomes.', 'The more people rely on cars, the congestion becomes worse.', 'More people rely on cars, more congestion becomes.', 'The most people rely on cars, the worst congestion.'], 0, 'The + so sánh hơn, the + so sánh hơn.'],
    ['d56', 2, 'vocab', 'lr', 'Collocation nào đúng?', ['tackle climate change', 'make climate change', 'do climate change', 'break climate change'], 0, 'Tackle a problem hoặc an issue là collocation tự nhiên.'],
    ['d57', 2, 'vocab', 'lr', 'Collocation nào đúng?', ['raise public awareness', 'rise public awareness', 'lift public awareness', 'up public awareness'], 0, 'Raise awareness (ngoại động từ). Rise là nội động từ.'],
    ['d58', 2, 'vocab', 'lr', 'Từ nào trang trọng và phù hợp để thay “kids” trong bài viết?', ['children', 'guys', 'little ones', 'stuff'], 0, 'Dùng children hoặc young people trong văn viết học thuật.'],
    ['d59', 2, 'vocab', 'lr', 'Collocation nào đúng?', ['pay tuition fees', 'make tuition fees', 'do tuition fees', 'take tuition fees'], 0, 'Pay tuition fees.'],
    ['d60', 2, 'vocab', 'gra', 'Chọn dạng từ đúng: “Rapid urban ___ puts pressure on housing.”', ['growth', 'grow', 'grown', 'growing up'], 0, 'Cần một danh từ: urban growth.'],
    ['d61', 2, 'vocab', 'lr', 'Từ nào có nghĩa “gây hại”?', ['detrimental', 'beneficial', 'advantageous', 'constructive'], 0, 'Detrimental = harmful.'],
    ['d62', 2, 'error', 'gra', 'Câu nào đúng?', ['The number of students has increased.', 'The number of students have increased.', 'The numbers of student has increased.', 'Number of students are increased.'], 0, 'The number of + danh từ số nhiều đi với động từ số ít.'],
    ['d63', 2, 'error', 'gra', 'Câu nào đúng?', ['Traffic congestion is a serious problem in many cities.', 'Traffic congestions are serious problem in many city.', 'The traffic congestion are a serious problem.', 'Traffic congestion is serious problems.'], 0, 'Congestion không đếm được nên dùng số ít.'],
    ['d64', 2, 'error', 'cc', 'Câu nào SAI về dấu câu?', ['Public transport is cheap, it is also convenient.', 'Public transport is cheap, and it is also convenient.', 'Public transport is cheap; it is also convenient.', 'Public transport is cheap. It is also convenient.'], 0, 'Nối hai mệnh đề độc lập chỉ bằng dấu phẩy là comma splice.'],
    ['d65', 2, 'error', 'gra', 'Câu nào dùng mạo từ đúng?', ['Education plays a vital role in society.', 'The education plays a vital role in the society.', 'An education plays vital role in society.', 'Education plays vital role in a society.'], 0, 'Danh từ chung không đếm được dùng không mạo từ. Role là danh từ đếm được nên cần a.'],
    ['d66', 2, 'error', 'gra', 'Câu nào đúng về hòa hợp chủ ngữ và động từ?', ['The impact of social media on teenagers is significant.', 'The impact of social media on teenagers are significant.', 'The impacts of social media on teenagers is significant.', 'Impact social media teenagers significant.'], 0, 'Chủ ngữ chính là impact (số ít).'],
    ['d67', 1, 'error', 'gra', 'Biểu đồ nói về năm 2010. Câu nào đúng thì?', ['In 2010, sales reached 5 million units.', 'In 2010, sales reach 5 million units.', 'In 2010, sales will reach 5 million units.', 'In 2010, sales have reached 5 million units.'], 0, 'Mốc quá khứ xác định dùng past simple.'],
    ['d68', 1, 'error', 'gra', 'Câu nào đúng?', ['The proportion of elderly people is expected to rise by 2050.', 'The proportion of elderly people expected rising by 2050.', 'The proportion of elderly people is expecting rise by 2050.', 'The proportion of elderly people expect to rising by 2050.'], 0, 'Dự đoán tương lai: is expected to + V.'],
    ['d69', 1, 'letter', 'cc', 'Thư gửi công ty không biết tên người nhận. Cặp mở và kết thư nào đúng?', ['Dear Sir or Madam, ... Yours faithfully,', 'Dear Sir or Madam, ... Yours sincerely,', 'Dear Mr Brown, ... Yours faithfully,', 'Hi, ... Yours faithfully,'], 0, 'Không biết tên: Dear Sir or Madam với Yours faithfully. Biết tên: Yours sincerely.'],
    ['d70', 1, 'letter', 'lr', 'Câu nào phù hợp với thư phàn nàn trang trọng?', ['I am writing to express my dissatisfaction with the service I received.', 'I am super angry about your rubbish service!', 'Your service was bad so fix it now.', 'Hey, listen up about the service.'], 0, 'Thư trang trọng dùng giọng lịch sự, rõ ràng.']
  ];
  D.drills = drillRows.map(r => ({ id: r[0], task: r[1], skill: r[2], crit: r[3], q: r[4], options: r[5], answer: r[6], explain: r[7] }));


  /* ---------- Practice prompts ---------- */
  D.task1Kinds = { line: 'Line graph', bar: 'Bar chart', pie: 'Pie charts', table: 'Table', process: 'Process', map: 'Map', letter: 'Letter (GT)' };
  D.task2Types = { opinion: 'Opinion', discussion: 'Discussion', advdis: 'Advantages & disadvantages', problem: 'Problem & solution', twopart: 'Two-part question' };

  D.task1 = [
    { id: 'w1-line-internet', kind: 'line', title: 'Household internet access', minWords: 150, minutes: 20,
      question: 'The graph below shows the percentage of households with internet access in three countries between 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      chart: { type: 'line', yLabel: 'Households with internet access (%)', x: ['2000', '2005', '2010', '2015', '2020'], series: [
        { name: 'Country A', values: [10, 30, 55, 75, 88] }, { name: 'Country B', values: [5, 15, 40, 62, 80] }, { name: 'Country C', values: [35, 50, 62, 70, 72] }] },
      focus: ['Cả ba nước đều tăng; A và B tăng mạnh nhất, C tăng chậm dần.', 'C dẫn đầu năm 2000 nhưng A và B vượt lên.', 'Gợi ý nhóm: A và B (tăng mạnh) trong một đoạn, C (tăng chậm, ổn định) trong đoạn còn lại.'] },
    { id: 'w1-bar-transport', kind: 'bar', title: 'Weekly public transport use by age', minWords: 150, minutes: 20,
      question: 'The bar chart below shows the percentage of people in five age groups who used public transport at least once a week in 2005 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      chart: { type: 'bar', yLabel: 'People using public transport weekly (%)', x: ['16-24', '25-34', '35-44', '45-54', '55+'], series: [
        { name: '2005', values: [62, 48, 35, 30, 25] }, { name: '2020', values: [55, 52, 46, 41, 38] }] },
      focus: ['Nhóm 16-24 cao nhất ở cả hai năm nhưng giảm nhẹ.', 'Các nhóm lớn tuổi hơn tăng, nhất là 35-44 và 55+.', 'Khoảng cách giữa nhóm trẻ nhất và lớn tuổi nhất thu hẹp lại.'] },
    { id: 'w1-pie-energy', kind: 'pie', title: 'Sources of energy', minWords: 150, minutes: 20,
      question: 'The pie charts below show the sources of energy used in one country in 1990 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      chart: { type: 'pie', charts: [
        { title: '1990', slices: [['Coal', 45], ['Oil', 25], ['Gas', 15], ['Nuclear', 10], ['Renewables', 5]] },
        { title: '2020', slices: [['Coal', 18], ['Oil', 22], ['Gas', 30], ['Nuclear', 12], ['Renewables', 18]] }] },
      focus: ['Than đá từ nguồn lớn nhất (45%) xuống còn 18%.', 'Khí đốt và năng lượng tái tạo tăng mạnh.', 'Dầu và hạt nhân thay đổi ít.'] },
    { id: 'w1-table-spending', kind: 'table', title: 'Household spending', minWords: 150, minutes: 20,
      question: 'The table below shows the average monthly spending of households in one city on four categories in 2000, 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      chart: { type: 'table', unit: 'US dollars per month', head: ['Category', '2000', '2010', '2020'], rows: [['Housing', 700, 900, 1250], ['Food', 400, 450, 520], ['Transport', 180, 260, 340], ['Entertainment', 120, 200, 190]] },
      focus: ['Nhà ở luôn là khoản lớn nhất và tăng gần gấp đôi.', 'Giao thông tăng nhanh nhất theo tỉ lệ.', 'Lưu ý: giải trí là khoản duy nhất giảm nhẹ ở năm cuối.'] },
    { id: 'w1-line-museum', kind: 'line', title: 'Museum visitors by month', minWords: 150, minutes: 20,
      question: 'The graph below shows the number of visitors to a museum in each month of one year. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      chart: { type: 'line', yLabel: 'Visitors (thousands)', x: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], series: [
        { name: 'Visitors', values: [20, 22, 30, 38, 45, 60, 78, 85, 55, 40, 28, 35] }] },
      focus: ['Một đường duy nhất: nói về mô hình theo mùa.', 'Đỉnh vào tháng 8, thấp nhất vào tháng 1.', 'Gợi ý chia: tăng dần từ tháng 1 đến 8 và giảm rồi hồi nhẹ từ tháng 9 đến 12.'] },
    { id: 'w1-process-recycling', kind: 'process', title: 'Recycling plastic bottles', minWords: 150, minutes: 20,
      question: 'The diagram below shows how plastic bottles are recycled. Summarise the information by selecting and reporting the main features.',
      chart: { type: 'process', steps: ['Used plastic bottles are collected from recycling bins', 'The bottles are transported to a recycling plant', 'Workers and machines sort the bottles by type and colour', 'The bottles are washed and shredded into small flakes', 'The flakes are melted and formed into pellets', 'The pellets are used to make new products such as containers and fibre for clothing'] },
      focus: ['Quy trình tuyến tính 6 bước.', 'Dùng present simple passive và từ nối thứ tự.', 'Overview: nói số bước, điểm đầu và điểm cuối.'] },
    { id: 'w1-map-village', kind: 'map', title: 'Village development', minWords: 150, minutes: 20,
      question: 'The maps below show a village in 2000 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      chart: { type: 'map', maps: [
        { title: '2000', features: ['Farmland in the north of the village', 'A small school in the centre', 'A pond beside the main road', 'A few houses along the river'] },
        { title: '2020', features: ['A housing estate in the north, built on the former farmland', 'The school extended, with a new playground', 'The pond filled in and replaced by a car park', 'More houses along the river and a new supermarket beside the main road'] }] },
      focus: ['Thay đổi chung: làng trở nên đô thị hóa hơn.', 'Dùng bị động quá khứ (was replaced, was extended, was built) và từ chỉ vị trí.', 'Gợi ý nhóm: phía bắc và trung tâm trong một đoạn, khu vực ven đường và ven sông trong đoạn còn lại.'] },
    { id: 'w1-letter-formal', kind: 'letter', title: 'Letter: a damaged product', minWords: 150, minutes: 20, tone: 'formal',
      question: 'You recently bought a product online but it arrived damaged. Write a letter to the company. In your letter: describe what is wrong with the product; explain what you would like the company to do; say when you need the problem to be solved.',
      focus: ['Không biết tên người nhận: Dear Sir or Madam, ... Yours faithfully,', 'Mỗi gạch đầu dòng một đoạn ngắn có chi tiết.', 'Giọng trang trọng, không viết tắt.'] },
    { id: 'w1-letter-informal', kind: 'letter', title: 'Letter: inviting a friend', minWords: 150, minutes: 20, tone: 'informal',
      question: 'A friend from another country is planning to visit your city next month. Write a letter to your friend. In your letter: say how pleased you are about the visit; suggest places to visit and things to do; offer to help with travel arrangements.',
      focus: ['Biết tên người nhận: Dear Sam, ... Best wishes,', 'Giọng thân mật, có thể dùng cụm như It would be great to...', 'Đề cập đủ cả 3 gạch đầu dòng.'] }
  ];

  D.task2 = [
    { id: 'w2-opinion-university', type: 'opinion', topic: 'Education', minWords: 250, minutes: 40,
      question: 'Some people believe that university education should be free for all students. To what extent do you agree or disagree?',
      seeds: ['Ý ủng hộ: công bằng cơ hội, giảm nợ sinh viên, xã hội có thêm lao động trình độ cao.', 'Ý phản đối: gánh nặng ngân sách, giảm chất lượng, người không học đại học cũng đóng thuế.', 'Có thể chọn đồng ý một phần: miễn phí cho ngành thiếu nhân lực hoặc sinh viên khó khăn.'] },
    { id: 'w2-discussion-language', type: 'discussion', topic: 'Education', minWords: 250, minutes: 40,
      question: 'Some people think children should begin learning a foreign language at primary school, while others believe it is better to start at secondary school. Discuss both views and give your own opinion.',
      seeds: ['Quan điểm 1: trẻ nhỏ tiếp thu phát âm tốt, có nhiều thời gian luyện tập.', 'Quan điểm 2: học sinh lớn hiểu ngữ pháp tốt hơn, tiểu học nên tập trung kỹ năng nền tảng.', 'Ý kiến riêng cần rõ ràng ở mở bài và nhắc lại ở kết bài.'] },
    { id: 'w2-advdis-remote', type: 'advdis', topic: 'Work and technology', minWords: 250, minutes: 40,
      question: 'More people are choosing to work from home instead of in an office. What are the advantages and disadvantages of this trend?',
      seeds: ['Lợi: tiết kiệm thời gian đi lại, linh hoạt, giảm chi phí.', 'Hại: cô lập, khó tách công việc và đời sống, khó phối hợp nhóm.', 'Nếu không có “outweigh” trong đề, chỉ cần cân bằng cả hai.'] },
    { id: 'w2-problem-traffic', type: 'problem', topic: 'Cities and transport', minWords: 250, minutes: 40,
      question: 'In many cities, traffic congestion is becoming a serious problem. What are the causes, and what measures can be taken to solve it?',
      seeds: ['Nguyên nhân: tăng số xe cá nhân, giao thông công cộng yếu, đô thị hóa nhanh.', 'Giải pháp: đầu tư giao thông công cộng, thu phí vào trung tâm, khuyến khích làm việc linh hoạt.', 'Mỗi giải pháp cần giải thích cách nó giải quyết nguyên nhân.'] },
    { id: 'w2-twopart-social', type: 'twopart', topic: 'Media and society', minWords: 250, minutes: 40,
      question: 'Many young people spend a large amount of time on social media. Why do they do this? Is this a positive or negative development?',
      seeds: ['Câu 1 (lý do): kết nối bạn bè, giải trí, áp lực xã hội, thuật toán gây nghiện.', 'Câu 2 (đánh giá): chọn một lập trường, ví dụ phần lớn tiêu cực nếu ảnh hưởng đến học tập và sức khỏe tinh thần.', 'Mỗi đoạn thân bài trả lời trọn một câu hỏi.'] },
    { id: 'w2-opinion-transport', type: 'opinion', topic: 'Government spending', minWords: 250, minutes: 40,
      question: 'Governments should spend money on public transport rather than building new roads. To what extent do you agree or disagree?',
      seeds: ['Ủng hộ: giảm ùn tắc dài hạn, giảm ô nhiễm, công bằng cho người không có xe.', 'Lưu ý: đường mới vẫn cần ở khu vực thiếu hạ tầng.', 'Có thể nêu quan điểm cân bằng nhưng vẫn phải rõ ràng.'] },
    { id: 'w2-discussion-museums', type: 'discussion', topic: 'Culture', minWords: 250, minutes: 40,
      question: 'Some people believe that museums and historical sites should be free to enter, while others think visitors should pay. Discuss both views and give your own opinion.',
      seeds: ['Miễn phí: tiếp cận văn hóa công bằng, tăng giáo dục cộng đồng.', 'Thu phí: có kinh phí bảo tồn, giảm quá tải, giá trị được trân trọng hơn.', 'Giải pháp trung gian: miễn phí cho học sinh, công dân địa phương.'] },
    { id: 'w2-advdis-ai', type: 'advdis', topic: 'Technology', minWords: 250, minutes: 40,
      question: 'Many companies now use artificial intelligence to make decisions that were once made by humans. Do the advantages of this development outweigh the disadvantages?',
      seeds: ['Lợi: nhanh, nhất quán, xử lý dữ liệu lớn, giảm chi phí.', 'Hại: thiên kiến dữ liệu, mất việc, thiếu trách nhiệm giải trình.', 'Có “outweigh” nên phải kết luận bên nào nặng hơn.'] },
    { id: 'w2-problem-plastic', type: 'problem', topic: 'Environment', minWords: 250, minutes: 40,
      question: 'Plastic pollution is damaging oceans and wildlife. What are the main causes of this problem, and what can governments and individuals do to reduce it?',
      seeds: ['Nguyên nhân: nhựa dùng một lần, quản lý rác kém, thiếu lựa chọn thay thế.', 'Chính phủ: cấm hoặc đánh thuế túi nhựa, hỗ trợ tái chế.', 'Cá nhân: giảm dùng, phân loại rác, chọn sản phẩm có thể tái sử dụng.'] },
    { id: 'w2-discussion-crime', type: 'discussion', topic: 'Crime', minWords: 250, minutes: 40,
      question: 'Some people say that the best way to reduce crime is to give longer prison sentences. Others believe there are better alternatives. Discuss both views and give your own opinion.',
      seeds: ['Hình phạt nặng: răn đe, bảo vệ xã hội.', 'Giải pháp khác: giáo dục, việc làm, cải tạo, phòng ngừa.', 'Nêu ý kiến riêng với lý do và ví dụ cụ thể.'] },
    { id: 'w2-twopart-alone', type: 'twopart', topic: 'Society', minWords: 250, minutes: 40,
      question: 'In some countries, a growing number of people choose to live alone. What are the reasons for this? Is this a positive or negative trend?',
      seeds: ['Lý do: độc lập tài chính, kết hôn muộn, ưu tiên sự nghiệp, quyền riêng tư.', 'Tích cực: tự lập, phát triển cá nhân. Tiêu cực: cô đơn, giảm gắn kết cộng đồng.', 'Chọn một đánh giá tổng thể rõ ràng.'] },
    { id: 'w2-opinion-elderly', type: 'opinion', topic: 'Family', minWords: 250, minutes: 40,
      question: 'Young people today spend too little time with older family members. To what extent do you agree or disagree?',
      seeds: ['Nguyên nhân gốc: sống xa, bận học và làm việc, thiết bị số.', 'Hệ quả: mất kết nối giữa các thế hệ, mất kinh nghiệm sống.', 'Có thể đồng ý một phần và nêu cách cải thiện.'] },
    { id: 'w2-advdis-tourism', type: 'advdis', topic: 'Tourism', minWords: 250, minutes: 40,
      question: 'International tourism has grown rapidly in recent decades. What are the advantages and disadvantages for the countries that receive large numbers of tourists?',
      seeds: ['Lợi: tạo việc làm và nguồn thu ngoại tệ, thúc đẩy bảo tồn di sản.', 'Hại: quá tải hạ tầng, ô nhiễm, giá cả tăng với người dân địa phương.', 'Mỗi đoạn thân bài một mặt, có ví dụ cụ thể.'] },
    { id: 'w2-discussion-online', type: 'discussion', topic: 'Education', minWords: 250, minutes: 40,
      question: 'Some people believe that online learning is as effective as classroom teaching, while others disagree. Discuss both views and give your own opinion.',
      seeds: ['Ủng hộ: linh hoạt thời gian, tiết kiệm chi phí, tiếp cận được nhiều khóa học.', 'Phản đối: thiếu tương tác trực tiếp, khó giữ động lực, hạn chế thực hành.', 'Ý kiến riêng có thể là kết hợp cả hai (blended learning) nhưng vẫn cần lập trường rõ.'] },
    { id: 'w2-problem-obesity', type: 'problem', topic: 'Health', minWords: 250, minutes: 40,
      question: 'Obesity rates are rising in many countries. What are the causes of this problem, and what can be done to reduce it?',
      seeds: ['Nguyên nhân: thức ăn chế biến sẵn rẻ, lối sống ít vận động, quảng cáo.', 'Giải pháp: giáo dục dinh dưỡng, thuế đồ uống có đường, quy hoạch không gian vận động.', 'Mỗi giải pháp nên gắn với một nguyên nhân.'] },
    { id: 'w2-twopart-rural', type: 'twopart', topic: 'Society', minWords: 250, minutes: 40,
      question: 'In many countries, young people are leaving rural areas to live in cities. Why is this happening? What problems can it cause?',
      seeds: ['Lý do: cơ hội việc làm, giáo dục, dịch vụ và lối sống đô thị.', 'Vấn đề: nông thôn thiếu lao động, dân số già hóa; thành phố quá tải, nhà ở đắt đỏ.', 'Đoạn 1 trả lời Why, đoạn 2 trả lời What problems.'] },
    { id: 'w2-opinion-lifeskills', type: 'opinion', topic: 'Education', minWords: 250, minutes: 40,
      question: 'Schools should spend less time on exams and more time teaching practical life skills. To what extent do you agree or disagree?',
      seeds: ['Ủng hộ: kỹ năng tài chính, giao tiếp, giải quyết vấn đề hữu ích cho cuộc sống.', 'Lưu ý: kỳ thi vẫn cần để đo kiến thức và bảo đảm công bằng.', 'Có thể đồng ý một phần và nêu cách cân bằng.'] }
  ];

  /* Technique checklists shown while writing. */
  D.checklists = {
    academic: ['Mở bài paraphrase đề (không chép nguyên văn)', 'Có overview 1 đến 2 câu nêu xu hướng hoặc điểm khác biệt chính', 'Số liệu được chọn lọc và nhóm hợp lý (không liệt kê hết)', 'Dùng từ chỉ xu hướng và so sánh đa dạng', 'Dùng ước lượng cho vài số liệu (approximately, just under)', 'Thì nhất quán và không nêu ý kiến cá nhân'],
    map: ['Mở bài paraphrase đề', 'Overview nêu thay đổi chung (khu vực đô thị hóa hơn, thêm hay mất gì)', 'Dùng bị động quá khứ (was replaced, was built, was extended)', 'Dùng từ chỉ vị trí (to the north of, beside, in the centre)', 'Nhóm thay đổi theo khu vực, không liệt kê lan man'],
    process: ['Mở bài paraphrase đề', 'Overview nêu số bước, điểm bắt đầu và điểm kết thúc', 'Dùng present simple passive', 'Từ nối thứ tự đa dạng (First, Next, Subsequently, Finally)', 'Không dùng I hoặc we và không nêu ý kiến'],
    letter: ['Mở thư và kết thư đúng giọng văn', 'Nêu lý do viết thư ở câu đầu', 'Đề cập đủ cả 3 gạch đầu dòng, mỗi ý có chi tiết', 'Không dùng viết tắt (thư trang trọng)', 'Câu kết nêu mong muốn hoặc hành động tiếp theo'],
    task2: ['Mở bài: paraphrase đề và nêu rõ quan điểm', 'Trả lời đủ mọi phần của đề', 'Mỗi thân bài một ý chính (Point), có giải thích và ví dụ cụ thể', 'Từ nối đa dạng, không lạm dụng Firstly, Secondly', 'Có câu phức, câu điều kiện, mệnh đề quan hệ chính xác', 'Collocation tự nhiên và không dùng từ thân mật', 'Kết bài nhắc lại quan điểm, không thêm ý mới']
  };

  window.SpeakwiseWritingData = D;
})();


