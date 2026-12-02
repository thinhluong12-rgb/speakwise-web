# Writing Lab

IELTS Writing practice for Task 1 (Academic and General Training letters) and Task 2. It replaces the old text chat of the Speaking Lab,
which is now voice only.

## Tabs

| Tab | What it does |
| --- | --- |
| Kỹ thuật | 20 short lessons (Vietnamese explanations, English examples): the four assessment criteria, Task 1 paraphrase, overview, structure, trend and comparison language, tenses, process and map, letters, Task 2 question types, introductions, PEEL paragraphs, idea development, conclusions, cohesion, grammar for development, topic collocations, common mistakes, time management and proofreading. |
| Luyện nhớ | 70 multiple-choice drills across 13 skills. Spaced repetition (Leitner boxes 0, 1, 3, 7, 14 days): a wrong answer drops to box 0 and returns in the next session, a right answer moves up one box. Sessions are 10 questions, due items first, then unseen items. |
| Thực hành | 66 guided short-writing exercises in 20 types (paraphrase for Task 1 and 2, overview, trend, comparison, Task 1 body paragraph, process, map, thesis, Task 2 introduction, PEEL paragraph, developing an idea, conclusion, rewriting with a given structure, sentence combining, cohesion, error correction, formal register, hedging, letter paragraph). The learner writes, runs an instant requirement check, then asks the AI for a verdict, per-requirement feedback, sentence corrections, a minimally corrected version and two revision options ("Giữ ý, sửa lỗi" and "Nâng cao hơn"). A model answer can be revealed after trying. |
| Viết bài | 9 Task 1 prompts (line, bar, pie, table, process, map, formal and informal letter; the charts and maps are drawn from data in `public/writing-content.js`) and 17 Task 2 prompts covering the five essay types. Word counter, optional timer (20 or 40 minutes), a technique checklist, an offline quick check and AI feedback. |
| Bài đã viết | The last 15 essays that received AI feedback, with the saved text, the quick check and the AI report. |

## Short-writing practice

Exercises live in `public/writing-practice.js`. Each one has the task, what to write, requirements, offline rules and a model answer.
`SpeakwiseWritingPractice.check()` evaluates the rules in the browser (length, required structures, forbidden words, number of numbers or
sentences, copying from the question). `tests/writing-lab.test.mjs` verifies that every model answer passes its own rules, that returning the
given text unchanged never passes, and that a few alternative valid answers are accepted.

`POST /writing/exercise-feedback` (login required) returns `verdict` (excellent, good, needs_work), a 0 to 10 score in half steps,
per-requirement checks, strengths, issues, corrections (only kept if the quoted text is really in the answer), the minimally corrected answer,
two alternatives and a tip. The learner's answers stay on the device; the result (best verdict, attempts, score) is synced.

## Quick check (offline)

`analyze()` in `public/writing-lab.js` applies simple rules: word count, paragraphs, copied introduction (4-gram overlap with the question),
overview wording (Task 1), personal opinion in Task 1, position and conclusion wording (Task 2), examples, repeated linkers, mechanical
Firstly/Secondly, contractions, informal words, repeated words, complex-sentence ratio, long sentences, comma splices, letter greeting and
closing. It is a guide, not a score.

## AI feedback

`POST /writing/feedback` on the Worker (login required). The learner's essay, the question and a text description of the chart data are sent to
Gemini (`GEMINI_WRITING_MODEL`, default `gemini-3.8-flash`, then `GEMINI_MODEL`, then Workers AI). The Worker returns:

- band estimates for the four criteria in half-band steps and an overall estimate (the Worker computes the mean and rounds it to the nearest half band);
- Task Achievement/Response is capped at 5.0 when the essay is under the minimum word count;
- priorities, paraphrase check, structure check, sentence corrections, vocabulary upgrades, a rewrite of the weakest paragraph and next steps.

Corrections and vocabulary suggestions are kept only if the quoted "original" text really appears in the essay. The result is an estimate based on
the publicly described band descriptors, not an official IELTS score. The app says so next to every result.

## Data and privacy

- Essays, drafts and the 15 saved attempts stay in this browser (`store.writing`). They are not written to Supabase.
- Learning progress (lessons marked as learned and the spaced-repetition record of each drill) is synced with the other preferences in
  `speakwise_preferences`; the newest record of each drill wins.
- Essays sent for feedback are processed by the AI provider configured in the Worker.

## Editing the content

All lessons, drills and prompts live in `public/writing-content.js`. `tests/writing-lab.test.mjs` checks that ids are unique, every drill has a valid
answer index and distinct options, tables are rectangular, chart data are consistent and every Task 1 kind and Task 2 type is present.
