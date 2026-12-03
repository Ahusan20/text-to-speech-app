import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import test, { before, after } from 'node:test';
import { buildSapiVoiceSelectionScript } from '../services/ttsService.js';
import { createDailyTtsLimiter } from '../middleware/rateLimiter.js';

const baseUrl = 'http://127.0.0.1:5124';
let server;
let contactTestClient = 1;

function contactHeaders(contentType = 'application/json') {
  return {
    'Content-Type': contentType,
    'X-Forwarded-For': `192.0.2.${contactTestClient++}`,
  };
}

before(async () => {
  server = spawn(process.execPath, ['server.js'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PORT: '5124',
      CORS_ORIGIN: '*',
      GEMINI_API_KEY: '',
      GEMINI_MODEL: '',
      SUPPORT_EMAIL: '',
      SUPPORT_EMAIL_PASS: '',
    },
    stdio: 'ignore',
  });

  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('Test server did not start');
});

after(() => server?.kill());

test('Windows SAPI selection matches the requested culture and gender', () => {
  const script = buildSapiVoiceSelectionScript({
    language: 'hi-IN',
    gender: 'Female',
  });

  assert.match(script, /\$cultureName = 'hi-IN'/);
  assert.match(script, /VoiceInfo\.Culture\.Name -eq \$cultureName/);
  assert.match(script, /TwoLetterISOLanguageName -eq \$languageCode/);
  assert.match(script, /VoiceInfo\.Gender -eq \$desiredGender/);
  assert.match(script, /TTS_VOICE_UNAVAILABLE/);
});

test('GET /api/health returns healthy status', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(typeof body.aiEnhancementAvailable, 'boolean');
  assert.equal(typeof body.durableStorage, 'boolean');
});

test('daily TTS limiter allows 10 generations and rejects the 11th', () => {
  const limiter = createDailyTtsLimiter(10);
  const req = { ip: '127.0.0.1' };
  const headers = {};
  const res = {
    setHeader(name, value) {
      headers[name] = value;
    },
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  for (let attempt = 0; attempt < 10; attempt += 1) {
    assert.equal(limiter(req, res, () => 'next'), 'next');
  }
  limiter(req, res, () => 'next');
  assert.equal(res.statusCode, 429);
  assert.match(res.body.message, /10 generations per day/i);
});

test('GET /api/voices filters voices by language', async () => {
  const response = await fetch(`${baseUrl}/api/voices?language=en-US`);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.ok(body.voices.every((voice) => voice.language === 'en-US'));
});

test('POST /api/tts rejects empty text', async () => {
  const response = await fetch(`${baseUrl}/api/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: '', language: 'en-US', voice: 'sapi-female' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /Text is required/i);
});

test('POST /api/tts rejects oversized text', async () => {
  const response = await fetch(`${baseUrl}/api/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'x'.repeat(501), language: 'en-US', voice: 'sapi-female' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /500 characters/i);
});

test('POST /api/tts rejects invalid language', async () => {
  const response = await fetch(`${baseUrl}/api/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Hello', language: 'xx-XX', voice: 'bad' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /Unsupported language/i);
});

test('POST /api/tts rejects a voice that does not match the selected language', async () => {
  const response = await fetch(`${baseUrl}/api/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Hello', language: 'hi-IN', voice: 'sapi-female' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /does not belong to this language/i);
});

test('POST /api/tts rejects unprintable control characters', async () => {
  const response = await fetch(`${baseUrl}/api/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Hello\u0007', language: 'en-US', voice: 'sapi-female' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /control characters/i);
});

test('POST /api/tts requires an application/json content type', async () => {
  const response = await fetch(`${baseUrl}/api/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: 'Hello',
  });
  assert.equal(response.status, 415);
  assert.match((await response.json()).message, /Content-Type must be application\/json/i);
});

test('POST /api/ai/enhance rejects unsupported modes', async () => {
  const response = await fetch(`${baseUrl}/api/ai/enhance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Hello test', mode: 'translate' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /Unsupported AI enhancement mode/i);
});

test('POST /api/ai/enhance rejects oversized text', async () => {
  const response = await fetch(`${baseUrl}/api/ai/enhance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'x'.repeat(3001), mode: 'summarize' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /3000-character limit/i);
});

test('POST /api/ai/enhance rejects empty text', async () => {
  const response = await fetch(`${baseUrl}/api/ai/enhance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: '', mode: 'summarize' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /Text is required/i);
});

test('POST /api/ai/enhance falls back locally without GEMINI_API_KEY', async () => {
  const response = await fetch(`${baseUrl}/api/ai/enhance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Hello test for AI', mode: 'summarize' }),
  });
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.success, true);
  assert.equal(typeof data.enhancedText, 'string');
  assert.ok(data.enhancedText.length > 0);
});

test('POST /api/contact rejects missing required fields', async () => {
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: contactHeaders(),
    body: JSON.stringify({ name: 'A User', email: 'user@example.com' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /name, email, subject, and message are required/i);
});

test('POST /api/contact rejects invalid emails and overlong messages', async () => {
  const invalidEmail = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: contactHeaders(),
    body: JSON.stringify({
      name: 'A User',
      email: 'not-an-email',
      subject: 'Question',
      message: 'Hello',
    }),
  });
  assert.equal(invalidEmail.status, 400);
  assert.match((await invalidEmail.json()).message, /valid email/i);

  const longMessage = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: contactHeaders(),
    body: JSON.stringify({
      name: 'A User',
      email: 'user@example.com',
      subject: 'Question',
      message: 'x'.repeat(5001),
    }),
  });
  assert.equal(longMessage.status, 400);
  assert.match((await longMessage.json()).message, /5000 characters/i);
});

test('POST /api/contact rejects control characters in email headers', async () => {
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: contactHeaders(),
    body: JSON.stringify({
      name: 'A User',
      email: 'user@example.com',
      subject: 'Question\r\nBcc: other@example.com',
      message: 'Hello',
    }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /control characters/i);
});

test('POST /api/contact requires JSON and configured email delivery', async () => {
  const wrongContentType = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: contactHeaders('text/plain'),
    body: 'Hello',
  });
  assert.equal(wrongContentType.status, 415);

  const unconfigured = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: contactHeaders(),
    body: JSON.stringify({
      name: 'A User',
      email: 'user@example.com',
      subject: 'Question',
      message: 'Hello',
    }),
  });
  assert.equal(unconfigured.status, 503);
  assert.match((await unconfigured.json()).message, /temporarily unavailable/i);
});
