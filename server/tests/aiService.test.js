import assert from 'node:assert/strict';
import test from 'node:test';
import { enhanceTextWithGemini } from '../services/aiService.js';

const originalFetch = globalThis.fetch;
const originalApiKey = process.env.GEMINI_API_KEY;

function restoreEnvironment() {
  globalThis.fetch = originalFetch;
  if (originalApiKey === undefined) {
    delete process.env.GEMINI_API_KEY;
  } else {
    process.env.GEMINI_API_KEY = originalApiKey;
  }
}

test('Gemini enhancement sends each supported mode and returns generated text', async () => {
  const modes = ['summarize', 'grammar', 'conversational', 'rewrite'];
  const seenPrompts = [];
  process.env.GEMINI_API_KEY = 'test-key';
  globalThis.fetch = async (url, options) => {
    assert.match(url, /key=test-key/);
    assert.equal(options.method, 'POST');
    const requestBody = JSON.parse(options.body);
    seenPrompts.push(requestBody.contents[0].parts[0].text);
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: `result-${seenPrompts.length}` }] } }],
    }), { status: 200 });
  };

  try {
    for (let index = 0; index < modes.length; index += 1) {
      assert.equal(await enhanceTextWithGemini('sample text', modes[index]), `result-${index + 1}`);
    }
    assert.match(seenPrompts[0], /Summarize/);
    assert.match(seenPrompts[1], /Correct all grammatical errors/);
    assert.match(seenPrompts[2], /conversational spoken speech/);
    assert.match(seenPrompts[3], /Rewrite and polish/);
  } finally {
    restoreEnvironment();
  }
});

test('Gemini enhancement falls back locally when server credentials are missing', async () => {
  delete process.env.GEMINI_API_KEY;
  try {
    const result = await enhanceTextWithGemini('sample text.', 'rewrite');
    assert.equal(typeof result, 'string');
    assert.ok(result.length > 0);
  } finally {
    restoreEnvironment();
  }
});

test('Gemini rate limits fall back to local enhancement', async () => {
  process.env.GEMINI_API_KEY = 'test-key';
  globalThis.fetch = async () => new Response('{}', { status: 429 });
  try {
    const result = await enhanceTextWithGemini('sample text.', 'grammar');
    assert.equal(typeof result, 'string');
    assert.ok(result.length > 0);
  } finally {
    restoreEnvironment();
  }
});
