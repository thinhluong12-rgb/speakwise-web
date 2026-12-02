import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../ai-worker.js';

const baseEnv = {
  OPENAI_API_KEY: 'test-only-placeholder',
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'test-publishable-placeholder',
  ALLOWED_ORIGIN: 'https://speakwise.example'
};

const request = (path, body = {}, token = 'test-user-token') => new Request('https://speakwise.example' + path, {
  method: 'POST',
  headers: {
    origin: 'https://speakwise.example',
    'content-type': 'application/json',
    ...(token ? { authorization: 'Bearer ' + token } : {})
  },
  body: JSON.stringify(body)
});

const json = (value, status = 200) => new Response(JSON.stringify(value), {
  status,
  headers: { 'content-type': 'application/json' }
});

test('Voice session rejects missing authentication before contacting OpenAI', async t => {
  let openAiCalls = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('/auth/v1/user')) return json({ message: 'invalid token' }, 401);
    if (String(url).includes('api.openai.com')) openAiCalls++;
    throw new Error('Unexpected network request: ' + url);
  });

  const response = await worker.fetch(request('/voice/session', {}, null), baseEnv);
  assert.equal(response.status, 401);
  assert.equal(openAiCalls, 0);
});

test('Voice session rejects accounts without server-controlled adult verification', async t => {
  let openAiCalls = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('/auth/v1/user')) {
      return json({ id: 'user-1', app_metadata: { adult_verified: false } });
    }
    if (String(url).includes('api.openai.com')) openAiCalls++;
    throw new Error('Unexpected network request: ' + url);
  });

  const response = await worker.fetch(request('/voice/session'), baseEnv);
  assert.equal(response.status, 403);
  assert.equal(openAiCalls, 0);
});

test('provider failure does not create a database session or consume a session quota row', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    calls.push(target);
    if (target.includes('/auth/v1/user')) {
      return json({ id: 'adult-user', app_metadata: { adult_verified: true } });
    }
    if (target.includes('api.openai.com/v1/realtime/client_secrets')) {
      return json({ error: { message: 'simulated provider outage' } }, 503);
    }
    throw new Error('Unexpected network request: ' + target);
  });

  const response = await worker.fetch(request('/voice/session'), baseEnv);
  assert.equal(response.status, 502);
  assert.equal(calls.some(url => url.includes('/rpc/start_speakwise_voice_session')), false);
});

test('a database error while creating a session is reported as a generic 503, there is no daily-cap branch', async t => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'adult-user', app_metadata: { adult_verified: true } });
    if (target.includes('api.openai.com/v1/realtime/client_secrets')) return json({ value: 'short-lived-test-secret', expires_at: 1234567890 });
    if (target.includes('/rpc/start_speakwise_voice_session')) return json({ code: 'P0001', message: 'SOMETHING_ELSE' }, 400);
    throw new Error('Unexpected network request: ' + target);
  });
  const response = await worker.fetch(request('/voice/session'), baseEnv);
  assert.equal(response.status, 503);
});

test('analysis endpoint rejects a session owned by another user', async t => {
  let turnsCalls = 0;
  const env = { ...baseEnv, AI: { run: async () => { throw new Error('AI must not run'); } } };
  t.mock.method(globalThis, 'fetch', async url => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) {
      return json({ id: 'signed-in-user', app_metadata: { adult_verified: true } });
    }
    if (target.includes('/rest/v1/speakwise_voice_sessions')) {
      return json([{ id: '11111111-1111-4111-8111-111111111111', owner_id: 'different-user', topic: 'Travel', cefr_level: 'B1' }]);
    }
    if (target.includes('/rest/v1/speakwise_voice_turns')) turnsCalls++;
    throw new Error('Unexpected network request: ' + target);
  });

  const response = await worker.fetch(request('/voice/analyze', {
    sessionId: '11111111-1111-4111-8111-111111111111'
  }), env);
  assert.equal(response.status, 404);
  assert.equal(turnsCalls, 0);
});

test('Voice endpoints enforce the configured origin and POST method', async () => {
  const wrongOrigin = new Request('https://speakwise.example/voice/session', {
    method: 'POST',
    headers: { origin: 'https://attacker.example', 'content-type': 'application/json' },
    body: '{}'
  });
  assert.equal((await worker.fetch(wrongOrigin, baseEnv)).status, 403);

  const wrongMethod = new Request('https://speakwise.example/voice/session', {
    method: 'GET',
    headers: { origin: 'https://speakwise.example' }
  });
  assert.equal((await worker.fetch(wrongMethod, baseEnv)).status, 405);
});


test('Gemini Live token endpoint rejects unauthenticated and unverified accounts before contacting Google', async t => {
  let googleCalls = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'minor-user', app_metadata: { adult_verified: false } });
    if (target.includes('generativelanguage.googleapis.com')) googleCalls++;
    throw new Error('Unexpected network request: ' + target);
  });
  const env = { ...baseEnv, GEMINI_API_KEY: 'gemini-test-placeholder' };
  const response = await worker.fetch(request('/voice/gemini-token'), env);
  assert.equal(response.status, 403);
  assert.equal(googleCalls, 0);
});

test('Gemini Live endpoint issues a short-lived constrained token for verified adult accounts and creates a session', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    calls.push({ target, options });
    if (target.includes('/auth/v1/user')) {
      return json({ id: 'verified-adult', app_metadata: { adult_verified: true } });
    }
    if (target.includes('generativelanguage.googleapis.com/v1alpha/auth_tokens')) {
      const payload = JSON.parse(options.body);
      assert.equal(payload.authToken, undefined, 'Gemini auth_tokens expects the token fields at the top level');
      assert.equal(payload.uses, 1);
      assert.equal(payload.bidiGenerateContentSetup.model, 'models/gemini-3.8-live');
      assert.deepEqual(payload.bidiGenerateContentSetup.generationConfig.responseModalities, ['AUDIO']);
      assert.ok(payload.bidiGenerateContentSetup.inputAudioTranscription);
      assert.ok(payload.bidiGenerateContentSetup.outputAudioTranscription);
      assert.equal(options.headers['x-goog-api-key'], 'gemini-test-placeholder');
      return json({ name: 'ephemeral-test-token', expireTime: '2026-11-17T16:00:00Z' });
    }
    if (target.includes('/rpc/start_speakwise_voice_session')) {
      return json('11111111-1111-4111-8111-111111111111');
    }
    throw new Error('Unexpected network request: ' + target);
  });
  const env = { ...baseEnv, GEMINI_API_KEY: 'gemini-test-placeholder' };
  const response = await worker.fetch(request('/voice/gemini-token'), env);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.provider, 'gemini');
  assert.equal(body.ephemeralToken, 'ephemeral-test-token');
  assert.equal(body.sessionId, '11111111-1111-4111-8111-111111111111');
  assert.equal(body.model, 'gemini-3.8-live');
  assert.ok(calls.some(x => x.target.includes('/rpc/start_speakwise_voice_session')));
});

test('Gemini Live coach receives the learner\'s target collocations and natural-correction instructions', async t => {
  let setup;
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'verified-adult', app_metadata: { adult_verified: true } });
    if (target.includes('generativelanguage.googleapis.com/v1alpha/auth_tokens')) {
      setup = JSON.parse(options.body).bidiGenerateContentSetup;
      return json({ name: 'ephemeral-test-token', expireTime: '2026-11-17T16:00:00Z' });
    }
    if (target.includes('/rpc/start_speakwise_voice_session')) return json('11111111-1111-4111-8111-111111111111');
    throw new Error('Unexpected network request: ' + target);
  });
  const env = { ...baseEnv, GEMINI_API_KEY: 'gemini-test-placeholder' };
  const many = Array.from({ length: 30 }, (_, i) => ({ phrase: 'filler phrase ' + i, meaning: 'meaning ' + i }));
  const response = await worker.fetch(request('/voice/gemini-token', {
    topic: 'Daily Life',
    targetPhrases: [{ phrase: 'take a break', meaning: 'nghỉ ngơi' }, 'catch up on sleep', { phrase: '   ' }, 42, ...many]
  }), env);
  assert.equal(response.status, 200);
  const text = setup.systemInstruction.parts[0].text;
  assert.match(text, /NATURAL CORRECTIVE FEEDBACK/);
  assert.match(text, /at most one correction per turn/i);
  assert.match(text, /"take a break" \(nghỉ ngơi\)/);
  assert.match(text, /"catch up on sleep"/);
  assert.equal((text.match(/filler phrase/g) || []).length, 10, 'only the first 12 target entries are used (2 real + 10 filler)');
});

test('Gemini Live coach still works without a target list', async t => {
  let setup;
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'verified-adult', app_metadata: { adult_verified: true } });
    if (target.includes('generativelanguage.googleapis.com/v1alpha/auth_tokens')) {
      setup = JSON.parse(options.body).bidiGenerateContentSetup;
      return json({ name: 'ephemeral-test-token' });
    }
    if (target.includes('/rpc/start_speakwise_voice_session')) return json('11111111-1111-4111-8111-111111111111');
    throw new Error('Unexpected network request: ' + target);
  });
  const response = await worker.fetch(request('/voice/gemini-token', { topic: 'Food & Dining' }), { ...baseEnv, GEMINI_API_KEY: 'x' });
  assert.equal(response.status, 200);
  assert.match(setup.systemInstruction.parts[0].text, /No target list was supplied/);
});

const SESSION_ID = '11111111-1111-4111-8111-111111111111';
const geminiEnv = { ...baseEnv, GEMINI_API_KEY: 'gemini-test-placeholder' };

test('Gemini Live first connection asks for compression and resumption so sessions can run long', async t => {
  let setup;
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: { adult_verified: true } });
    if (target.includes('/v1alpha/auth_tokens')) { setup = JSON.parse(options.body).bidiGenerateContentSetup; return json({ name: 'tok' }); }
    if (target.includes('/rpc/start_speakwise_voice_session')) return json(SESSION_ID);
    throw new Error('Unexpected network request: ' + target);
  });
  const response = await worker.fetch(request('/voice/gemini-token', { topic: 'Daily Life' }), geminiEnv);
  assert.equal(response.status, 200);
  assert.deepEqual(setup.contextWindowCompression, { slidingWindow: {} });
  assert.deepEqual(setup.sessionResumption, {});
});

test('Gemini Live falls back to the plain setup if the long-session fields are rejected', async t => {
  const setups = [];
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: { adult_verified: true } });
    if (target.includes('/v1alpha/auth_tokens')) {
      setups.push(JSON.parse(options.body).bidiGenerateContentSetup);
      return setups.length === 1 ? json({ error: { status: 'INVALID_ARGUMENT', message: 'Unknown field' } }, 400) : json({ name: 'tok2' });
    }
    if (target.includes('/rpc/start_speakwise_voice_session')) return json(SESSION_ID);
    throw new Error('Unexpected network request: ' + target);
  });
  const response = await worker.fetch(request('/voice/gemini-token', { topic: 'Daily Life' }), geminiEnv);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.ephemeralToken, 'tok2');
  assert.equal(setups.length, 2);
  assert.equal(setups[1].contextWindowCompression, undefined);
  assert.equal(setups[1].sessionResumption, undefined);
});

test('resuming a Gemini Live session reuses the existing session row and never counts a new session', async t => {
  let setup; let inserts = 0;
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: { adult_verified: true } });
    if (target.includes('/rest/v1/speakwise_voice_sessions?')) return json([{ id: SESSION_ID, owner_id: 'u1', status: 'active' }]);
    if (target.includes('/v1alpha/auth_tokens')) { setup = JSON.parse(options.body).bidiGenerateContentSetup; return json({ name: 'resume-tok' }); }
    if (target.includes('/rpc/start_speakwise_voice_session')) inserts++;
    throw new Error('Unexpected network request: ' + target);
  });
  const response = await worker.fetch(request('/voice/gemini-token', { topic: 'Daily Life', resumeSessionId: SESSION_ID, resumptionHandle: 'opaque-handle-123' }), geminiEnv);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.sessionId, SESSION_ID);
  assert.equal(body.resumed, true);
  assert.deepEqual(setup.sessionResumption, { handle: 'opaque-handle-123' });
  assert.equal(inserts, 0);
});

test('resuming is refused for a session that belongs to someone else or is no longer active', async t => {
  for (const row of [{ id: SESSION_ID, owner_id: 'someone-else', status: 'active' }, { id: SESSION_ID, owner_id: 'u1', status: 'completed' }]) {
    let tokenCalls = 0;
    const mock = t.mock.method(globalThis, 'fetch', async (url) => {
      const target = String(url);
      if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: { adult_verified: true } });
      if (target.includes('/rest/v1/speakwise_voice_sessions?')) return json([row]);
      if (target.includes('/v1alpha/auth_tokens')) tokenCalls++;
      throw new Error('Unexpected network request: ' + target);
    });
    const response = await worker.fetch(request('/voice/gemini-token', { resumeSessionId: SESSION_ID, resumptionHandle: 'h' }), geminiEnv);
    assert.equal(response.status, 404);
    assert.equal(tokenCalls, 0);
    mock.mock.restore();
  }
});

test('Gemini Live coach is told which collocations the learner already used successfully', async t => {
  let setup;
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: { adult_verified: true } });
    if (target.includes('/v1alpha/auth_tokens')) { setup = JSON.parse(options.body).bidiGenerateContentSetup; return json({ name: 'tok' }); }
    if (target.includes('/rpc/start_speakwise_voice_session')) return json('11111111-1111-4111-8111-111111111111');
    throw new Error('Unexpected network request: ' + target);
  });
  const response = await worker.fetch(request('/voice/gemini-token', {
    topic: 'Work & Business',
    targetPhrases: [{ id: 'e1', phrase: 'handle a heavy workload', meaning: 'xử lý', used: false }, { id: 'e2', phrase: 'meet tight deadlines', meaning: 'kịp hạn', used: true }]
  }), { ...baseEnv, GEMINI_API_KEY: 'x' });
  assert.equal(response.status, 200);
  const text = setup.systemInstruction.parts[0].text;
  assert.match(text, /"meet tight deadlines" \(kịp hạn\) \[already used successfully before\]/);
  assert.doesNotMatch(text, /"handle a heavy workload" \(xử lý\) \[already used/);
  assert.match(text, /low priority/);
});

/* ---------- Writing Lab feedback ---------- */
const ESSAY = 'The line graph compares the proportion of homes with online access in three nations between 2000 and 2020. Overall, access rose in every country, whereas Country C remained the most stable. In 2000 Country C led with 35 percent. By 2020 Country A had climbed sharply to 88 percent, which was considerably higher than the other two.';
const ESSAY_LONG = ESSAY + ' Country B, by contrast, began at only 5 percent but rose steadily to 80 percent by the end of the period. Taken together, the figures show that the gap between the three countries narrowed considerably over the two decades, even though Country C stayed ahead until about 2010.';
const writingBody = (extra = {}) => ({ task: 1, kind: 'line', question: 'The graph shows internet access in three countries from 2000 to 2020.', chart: 'Country A: 10, 30, 55, 75, 88.', essay: ESSAY_LONG, minWords: 100, ...extra });
const geminiOk = payload => json({ candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }] });
const aiPayload = (over = {}) => ({
  estimate: { ta: 7, cc: 6.5, lr: 6.5, gra: 6, note: '' },
  summary: 'Tóm tắt', strengths: ['Có overview'], priorities: [{ criterion: 'ta', issue: 'Thiếu số liệu', fix: 'Thêm số liệu chính.' }],
  paraphrase: { done: true, comment: 'Tốt', betterIntro: 'The graph illustrates...' }, structure: [{ item: 'Overview', status: 'ok', comment: 'Rõ' }],
  corrections: [{ original: 'Country C led with 35 percent', improved: 'Country C led, at 35 percent', reason: 'Dấu phẩy' }, { original: 'a sentence the learner never wrote', improved: 'x', reason: 'bịa' }],
  vocab: [{ original: 'sharply', better: 'dramatically', why: 'đa dạng' }, { original: 'never written word', better: 'y', why: 'bịa' }],
  rewrite: { paragraph: 'Improved paragraph.', note: 'Đoạn yếu nhất' }, nextSteps: ['Luyện overview'], ...over
});

test('Writing feedback requires a signed-in learner', async t => {
  let aiCalls = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('/auth/v1/user')) return json({ message: 'invalid' }, 401);
    if (String(url).includes('generativelanguage')) aiCalls++;
    throw new Error('Unexpected network request: ' + url);
  });
  const response = await worker.fetch(request('/writing/feedback', writingBody()), { ...baseEnv, GEMINI_API_KEY: 'x' });
  assert.equal(response.status, 401);
  assert.equal(aiCalls, 0);
});

test('Writing feedback validates the request before calling the AI', async t => {
  let aiCalls = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: {} });
    if (String(url).includes('generativelanguage')) aiCalls++;
    throw new Error('Unexpected network request: ' + url);
  });
  const env = { ...baseEnv, GEMINI_API_KEY: 'x' };
  assert.equal((await worker.fetch(request('/writing/feedback', writingBody({ task: 3 })), env)).status, 400);
  assert.equal((await worker.fetch(request('/writing/feedback', writingBody({ question: '' })), env)).status, 400);
  assert.equal((await worker.fetch(request('/writing/feedback', writingBody({ essay: 'Too short to assess.' })), env)).status, 400);
  assert.equal(aiCalls, 0);
});

test('Writing feedback is cleaned: bands in half steps, overall computed, invented quotes removed', async t => {
  let prompt = '';
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: {} });
    if (target.includes('generativelanguage')) { prompt = JSON.parse(options.body).contents[0].parts[0].text; return geminiOk(aiPayload({ estimate: { ta: 7.3, cc: 6.5, lr: 6.5, gra: 6, note: '' } })); }
    throw new Error('Unexpected network request: ' + target);
  });
  const response = await worker.fetch(request('/writing/feedback', writingBody()), { ...baseEnv, GEMINI_API_KEY: 'x' });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.deepEqual([body.estimate.ta, body.estimate.cc, body.estimate.lr, body.estimate.gra], [7.5, 6.5, 6.5, 6]);
  assert.equal(body.estimate.overall, 6.5, 'mean 6.625 rounds to the nearest half band');
  assert.equal(body.corrections.length, 1, 'a correction that quotes text the learner never wrote is dropped');
  assert.equal(body.vocab.length, 1);
  assert.equal(body.priorities[0].criterion, 'Task Achievement / Task Response');
  assert.match(prompt, /DATA FOR THE TASK/);
  assert.match(prompt, /Country A: 10, 30, 55, 75, 88\./);
  assert.match(prompt, /Vietnamese/);
  assert.match(prompt, /Do not inflate bands/);
});

test('Writing feedback caps Task Achievement when the response is under the word limit', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: {} });
    if (target.includes('generativelanguage')) return geminiOk(aiPayload({ estimate: { ta: 8, cc: 7, lr: 7, gra: 7, note: '' } }));
    throw new Error('Unexpected network request: ' + target);
  });
  const body = await (await worker.fetch(request('/writing/feedback', writingBody({ essay: ESSAY, minWords: 150 })), { ...baseEnv, GEMINI_API_KEY: 'x' })).json();
  assert.equal(body.estimate.ta, 5);
  assert.equal(body.estimate.overall, 6.5);
  assert.match(body.estimate.note, /chưa đủ 150 từ/);
});

test('Writing feedback falls back to the second Gemini model and reports provider errors', async t => {
  const models = [];
  t.mock.method(globalThis, 'fetch', async url => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: {} });
    if (target.includes('generativelanguage')) { models.push(target.match(/models\/([^:]+):/)[1]); return models.length === 1 ? json({ error: { message: 'overloaded' } }, 503) : geminiOk(aiPayload()); }
    throw new Error('Unexpected network request: ' + target);
  });
  const ok = await worker.fetch(request('/writing/feedback', writingBody()), { ...baseEnv, GEMINI_API_KEY: 'x', GEMINI_WRITING_MODEL: 'gemini-3.8-flash', GEMINI_MODEL: 'gemini-3.5-flash-lite' });
  assert.equal(ok.status, 200);
  assert.deepEqual(models, ['gemini-3.8-flash', 'gemini-3.5-flash-lite']);

  t.mock.restoreAll();
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: {} });
    return json({ error: { message: 'quota' } }, 429);
  });
  const failed = await worker.fetch(request('/writing/feedback', writingBody()), { ...baseEnv, GEMINI_API_KEY: 'x' });
  assert.equal(failed.status, 503);
});

test('Voice analysis forwards the learner token to Supabase unchanged (no doubled Bearer prefix)', async t => {
  const seen = [];
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: { adult_verified: true } });
    if (target.includes('/rest/v1/')) { seen.push(options.headers.authorization); return json([]); }
    throw new Error('Unexpected network request: ' + target);
  });
  await worker.fetch(request('/voice/analyze', { sessionId: '11111111-1111-4111-8111-111111111111' }, 'abc.def.ghi'), { ...baseEnv, GEMINI_API_KEY: 'x' });
  assert.ok(seen.length >= 1);
  for (const header of seen) assert.equal(header, 'Bearer abc.def.ghi');
});

/* ---------- Writing Lab short exercise feedback ---------- */
const exBody = (extra = {}) => ({
  type: 'Paraphrase đề Task 1', task: 1, level: 1, ask: 'Viết lại câu đề bài (1 câu).', stimulus: 'The graph shows the percentage of households with internet access.',
  requirements: ['Đổi động từ shows', 'Đổi percentage'], reference: 'The line graph compares the proportion of homes online.',
  answer: 'The line graph compares the percentage of homes with internet access.', ...extra
});
const exAi = (over = {}) => ({
  verdict: 'good', score: 7.3, summary: 'Tốt', requirementChecks: [{ requirement: 'Đổi động từ shows', met: true, comment: 'OK' }, { requirement: 'Đổi percentage', met: false, comment: 'Chưa đổi' }],
  strengths: ['a', 'b', 'c', 'd'], issues: [{ type: 'vocabulary', problem: 'Chưa đổi percentage', fix: 'Dùng proportion' }, { type: 'weird', problem: 'x', fix: 'y' }],
  corrections: [{ original: 'the percentage of homes', improved: 'the proportion of homes', reason: 'đa dạng' }, { original: 'text never written', improved: 'z', reason: 'bịa' }],
  improved: 'The line graph compares the percentage of homes with internet access.',
  alternatives: [{ label: 'Giữ ý, sửa lỗi', text: 'A', note: 'n' }, { label: 'Nâng cao hơn', text: 'B', note: 'm' }, { label: 'thừa', text: 'C', note: '' }], tip: 'Mẹo', ...over
});

test('Exercise feedback requires login and validates the request', async t => {
  let aiCalls = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('/auth/v1/user')) return json({ message: 'bad' }, 401);
    if (String(url).includes('generativelanguage')) aiCalls++;
    throw new Error('Unexpected network request: ' + url);
  });
  assert.equal((await worker.fetch(request('/writing/exercise-feedback', exBody()), { ...baseEnv, GEMINI_API_KEY: 'x' })).status, 401);
  t.mock.restoreAll();
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: {} });
    if (String(url).includes('generativelanguage')) aiCalls++;
    throw new Error('Unexpected network request: ' + url);
  });
  const env = { ...baseEnv, GEMINI_API_KEY: 'x' };
  assert.equal((await worker.fetch(request('/writing/exercise-feedback', exBody({ requirements: [] })), env)).status, 400);
  assert.equal((await worker.fetch(request('/writing/exercise-feedback', exBody({ answer: 'Hi' })), env)).status, 400);
  assert.equal((await worker.fetch(request('/writing/exercise-feedback', exBody({ ask: '' })), env)).status, 400);
  assert.equal((await worker.fetch(request('/writing/exercise-feedback', exBody({ answer: 'a '.repeat(430) })), env)).status, 400);
  assert.equal(aiCalls, 0);
});

test('Exercise feedback is cleaned: verdict, half-step score, no invented quotes, two alternatives', async t => {
  let prompt = '';
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: {} });
    if (target.includes('generativelanguage')) { prompt = JSON.parse(options.body).contents[0].parts[0].text; return geminiOk(exAi()); }
    throw new Error('Unexpected network request: ' + target);
  });
  const response = await worker.fetch(request('/writing/exercise-feedback', exBody()), { ...baseEnv, GEMINI_API_KEY: 'x' });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.verdict, 'good');
  assert.equal(body.score, 7.5);
  assert.equal(body.strengths.length, 3);
  assert.equal(body.issues[1].type, 'task', 'unknown issue types fall back to task');
  assert.equal(body.corrections.length, 1, 'a correction quoting text that is not in the answer is dropped');
  assert.equal(body.alternatives.length, 2);
  assert.equal(body.requirementChecks[1].met, false);
  assert.match(prompt, /SHORT practice exercise/);
  assert.match(prompt, /REQUIREMENTS THE LEARNER WAS ASKED TO MEET:\n- Đổi động từ shows\n- Đổi percentage/);
  assert.match(prompt, /ONE POSSIBLE GOOD ANSWER/);
  assert.match(prompt, /Giữ ý, sửa lỗi/);
});

test('Exercise feedback derives the verdict from the score and falls back to a second model', async t => {
  const models = [];
  t.mock.method(globalThis, 'fetch', async url => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return json({ id: 'u1', app_metadata: {} });
    if (target.includes('generativelanguage')) { models.push(target.match(/models\/([^:]+):/)[1]); return models.length === 1 ? json({ error: { message: 'busy' } }, 503) : geminiOk(exAi({ verdict: 'whatever', score: 9 })); }
    throw new Error('Unexpected network request: ' + target);
  });
  const body = await (await worker.fetch(request('/writing/exercise-feedback', exBody()), { ...baseEnv, GEMINI_API_KEY: 'x', GEMINI_WRITING_MODEL: 'gemini-3.8-flash', GEMINI_MODEL: 'gemini-3.5-flash-lite' })).json();
  assert.equal(body.verdict, 'excellent');
  assert.deepEqual(models, ['gemini-3.8-flash', 'gemini-3.5-flash-lite']);
});
