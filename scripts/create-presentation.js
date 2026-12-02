import PptxGenJS from 'pptxgenjs';

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'Vox Studio Project';
pptx.subject = 'AI-Powered Text-to-Speech Application';
pptx.title = 'Vox Studio - AI-Powered Text-to-Speech';
pptx.company = 'Internship Project';
pptx.lang = 'en-US';
pptx.theme = {
  headFontFace: 'Aptos Display',
  bodyFontFace: 'Aptos',
  lang: 'en-US',
};
pptx.defineSlideMaster({
  title: 'MASTER',
  background: { color: 'F4F7F3' },
  objects: [
    { rect: { x: 0, y: 0, w: 0.16, h: 7.5, fill: { color: '1F7A67' }, line: { color: '1F7A67' } } },
    { text: { text: 'VOX STUDIO', options: { x: 0.55, y: 7.12, w: 2.2, h: 0.18, fontFace: 'Aptos', fontSize: 8, bold: true, color: '7C8B80', charSpacing: 1.5 } } },
  ],
  slideNumber: { x: 12.55, y: 7.1, w: 0.35, h: 0.2, fontFace: 'Aptos', fontSize: 9, color: '7C8B80', align: 'right' },
});

const C = {
  dark: '17251D',
  green: '1F7A67',
  green2: '2D987F',
  mint: 'E1EEE8',
  cream: 'F4F7F3',
  white: 'FFFFFF',
  gray: '667469',
  line: 'CDD8D1',
  blue: '3D67B1',
  gold: 'D39A45',
  red: 'C84B4B',
};

function title(slide, kicker, heading, subtitle = '') {
  slide.addText(kicker.toUpperCase(), {
    x: 0.62, y: 0.42, w: 4.8, h: 0.22,
    fontFace: 'Aptos', fontSize: 10.5, bold: true,
    color: C.green, charSpacing: 2.2,
  });
  slide.addText(heading, {
    x: 0.62, y: 0.72, w: 11.9, h: 0.58,
    fontFace: 'Aptos Display', fontSize: 30, bold: true,
    color: C.dark,
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.62, y: 1.31, w: 11.8, h: 0.38,
      fontFace: 'Aptos', fontSize: 13, color: C.gray,
    });
  }
}

function card(slide, x, y, w, h, heading, items, accent = C.green) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h,
    rectRadius: 0.08,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x, y, w: 0.08, h,
    fill: { color: accent },
    line: { color: accent },
  });
  slide.addText(heading, {
    x: x + 0.25, y: y + 0.16, w: w - 0.45, h: 0.36,
    fontFace: 'Aptos', fontSize: 16, bold: true, color: C.dark,
  });
  const runs = items.map((item) => ({
    text: item,
    options: { bullet: { indent: 15 }, breakLine: true, paraSpaceAfterPt: 3 },
  }));
  slide.addText(runs, {
    x: x + 0.24, y: y + 0.58, w: w - 0.42, h: h - 0.72,
    fontFace: 'Aptos', fontSize: 12.5, color: C.gray,
    margin: 0.02,
    breakLine: false,
  });
}

function metric(slide, x, y, w, value, label, accent = C.green) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h: 1.05,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
  });
  slide.addText(value, {
    x: x + 0.18, y: y + 0.12, w: w - 0.36, h: 0.42,
    fontFace: 'Aptos Display', fontSize: 25, bold: true,
    color: accent, align: 'center',
  });
  slide.addText(label, {
    x: x + 0.12, y: y + 0.64, w: w - 0.24, h: 0.22,
    fontFace: 'Aptos', fontSize: 10, bold: true,
    color: C.gray, align: 'center',
    margin: 0,
  });
}

function arrow(slide, x, y, w) {
  slide.addShape(pptx.ShapeType.chevron, {
    x, y, w, h: 0.42,
    fill: { color: C.mint },
    line: { color: C.green, width: 1 },
  });
}

// 1 - Cover
{
  const slide = pptx.addSlide();
  slide.background = { color: C.cream };
  slide.addShape(pptx.ShapeType.rect, { x: 8.9, y: 0, w: 4.43, h: 7.5, fill: { color: '173F35' }, line: { color: '173F35' } });
  slide.addShape(pptx.ShapeType.ellipse, { x: 9.5, y: 1.0, w: 2.9, h: 2.9, fill: { color: '245E50', transparency: 10 }, line: { color: '6AAE9C', width: 2 } });
  slide.addShape(pptx.ShapeType.ellipse, { x: 10.15, y: 1.65, w: 1.6, h: 1.6, fill: { color: C.white, transparency: 4 }, line: { color: C.white, width: 2 } });
  slide.addText('A', { x: 10.45, y: 1.86, w: 1.0, h: 0.75, fontFace: 'Aptos Display', fontSize: 42, bold: true, color: C.green, align: 'center' });
  slide.addText('INTERNSHIP PROJECT', { x: 0.75, y: 0.65, w: 3.2, h: 0.25, fontFace: 'Aptos', fontSize: 11, bold: true, color: C.green, charSpacing: 2 });
  slide.addText('Vox Studio', { x: 0.75, y: 1.55, w: 7.6, h: 0.75, fontFace: 'Aptos Display', fontSize: 42, bold: true, color: C.dark });
  slide.addText('AI-Powered Text-to-Speech', { x: 0.75, y: 2.35, w: 7.7, h: 0.55, fontFace: 'Aptos Display', fontSize: 26, color: C.green });
  slide.addText('React + Node.js + Express', { x: 0.78, y: 3.2, w: 5.5, h: 0.3, fontFace: 'Aptos', fontSize: 15, bold: true, color: C.gray });
  slide.addText('Multilingual voices  |  Browser speech  |  AI enhancement  |  Cloud sync', { x: 0.78, y: 4.15, w: 7.3, h: 0.55, fontFace: 'Aptos', fontSize: 14, color: C.gray });
  slide.addShape(pptx.ShapeType.line, { x: 0.78, y: 5.45, w: 7.2, h: 0, line: { color: C.line, width: 1 } });
  slide.addText('GitHub  |  GitHub Pages  |  Vercel  |  Supabase', { x: 0.78, y: 5.72, w: 7.4, h: 0.3, fontFace: 'Aptos', fontSize: 11, bold: true, color: C.green });
  slide.addText('December 2026', { x: 0.78, y: 6.35, w: 2.5, h: 0.22, fontFace: 'Aptos', fontSize: 10, color: C.gray });
}

// 2 - Problem and objectives
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '01 | Project Overview', 'Problem and learning objectives');
  card(slide, 0.62, 1.95, 5.95, 3.9, 'The problem', [
    'Large amounts of text can be difficult to read or consume',
    'Users need an accessible browser-based alternative',
    'The application converts text into understandable spoken audio',
  ], C.green);
  card(slide, 6.82, 1.95, 5.95, 3.9, 'What this project teaches', [
    'React UI and component architecture',
    'REST communication with Node.js and Express',
    'Provider integration and audio response handling',
    'Validation, security, testing, and deployment',
  ], C.blue);
}

// 3 - Feature map
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '02 | Product Scope', 'Core and advanced feature map');
  metric(slide, 0.62, 1.78, 2.25, '500', 'CHARACTER LIMIT');
  metric(slide, 3.05, 1.78, 2.25, '7', 'LANGUAGES');
  metric(slide, 5.48, 1.78, 2.25, '11', 'VOICE ENTRIES');
  metric(slide, 7.91, 1.78, 2.25, '5', 'SPEED OPTIONS');
  metric(slide, 10.34, 1.78, 2.25, '4', 'AI MODES');
  card(slide, 0.62, 3.15, 3.82, 3.2, 'Speech essentials', [
    'Text entry, clear and sample prompts',
    'Character and word counts',
    'Language and voice pairing',
    'Play, pause, seek, volume and download',
  ], C.green);
  card(slide, 4.62, 3.15, 3.82, 3.2, 'Content tools', [
    'TXT, PDF and DOCX import',
    'Summarize and grammar correction',
    'Conversational and polished rewriting',
  ], C.blue);
  card(slide, 8.62, 3.15, 3.82, 3.2, 'Cloud experience', [
    'Optional Supabase sign-in',
    'History and favorites',
    'Durable audio storage',
    'Protected admin analytics',
  ], C.gold);
}

// 4 - Text input
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '03 | Text Workspace', 'A complete text input and document workflow');
  card(slide, 0.62, 1.85, 3.7, 4.65, 'Input validation', [
    'Live character and word counts',
    '500-character backend and frontend limit',
    'Empty text cannot be generated',
    'Unsupported control characters are rejected',
  ], C.green);
  card(slide, 4.55, 1.85, 3.7, 4.65, 'Document import', [
    'TXT plain text extraction',
    'PDF text extraction with pdfjs-dist',
    'DOCX extraction with Mammoth',
    'First 500 characters loaded safely',
  ], C.blue);
  card(slide, 8.48, 1.85, 3.7, 4.65, 'Workspace controls', [
    'Clear or modify text',
    'Welcome, OTP and support prompts',
    'Favorite text saving',
    'Recent text history',
  ], C.gold);
  slide.addShape(pptx.ShapeType.roundRect, { x: 0.62, y: 6.55, w: 11.56, h: 0.52, fill: { color: C.mint }, line: { color: C.green } });
  slide.addText('Frontend validation improves UX; Express validation remains the security boundary.', { x: 0.85, y: 6.68, w: 11.1, h: 0.22, fontFace: 'Aptos', fontSize: 11, bold: true, color: C.green, align: 'center' });
}

// 5 - Languages
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '04 | Languages and Voices', 'The project supports seven languages and matched voice selection');
  const langs = [
    ['EN', 'English', 'en-US'],
    ['HI', 'Hindi', 'hi-IN'],
    ['GU', 'Gujarati', 'gu-IN'],
    ['MR', 'Marathi', 'mr-IN'],
    ['ES', 'Spanish', 'es-ES'],
    ['FR', 'French', 'fr-FR'],
    ['DE', 'German', 'de-DE'],
  ];
  langs.forEach((l, i) => {
    const x = 0.62 + (i % 4) * 3.05;
    const y = 1.95 + Math.floor(i / 4) * 1.55;
    slide.addShape(pptx.ShapeType.roundRect, { x, y, w: 2.75, h: 1.18, fill: { color: C.white }, line: { color: C.line, width: 1 } });
    slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.17, y: y + 0.23, w: 0.72, h: 0.72, fill: { color: i % 2 ? C.mint : 'DDE9F5' }, line: { color: i % 2 ? C.green : C.blue } });
    slide.addText(l[0], { x: x + 0.17, y: y + 0.42, w: 0.72, h: 0.22, fontFace: 'Aptos', fontSize: 13, bold: true, color: C.dark, align: 'center' });
    slide.addText(l[1], { x: x + 1.05, y: y + 0.27, w: 1.45, h: 0.28, fontFace: 'Aptos', fontSize: 14, bold: true, color: C.dark });
    slide.addText(l[2], { x: x + 1.05, y: y + 0.65, w: 1.45, h: 0.19, fontFace: 'Aptos', fontSize: 10, color: C.gray, margin: 0 });
  });
  card(slide, 9.78, 3.50, 2.58, 2.1, 'Voice rules', ['Female and male options', 'Voice belongs to selected language', 'Browser mode uses native system voices'], C.green);
}

// 6 - Architecture
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '05 | Architecture', 'End-to-end request flow');
  const boxes = [
    [0.62, 'React UI', 'Text, language, voice'],
    [3.05, 'Express API', 'Validation and routing'],
    [5.48, 'Provider', 'SAPI, Google or browser'],
    [7.91, 'Audio', 'MP3, WAV or data URL'],
    [10.34, 'React Player', 'Play, seek and download'],
  ];
  boxes.forEach((b, i) => {
    slide.addShape(pptx.ShapeType.roundRect, { x: b[0], y: 2.35, w: 1.95, h: 1.55, fill: { color: i === 2 ? C.mint : C.white }, line: { color: i === 2 ? C.green : C.line, width: 1.4 } });
    slide.addText(b[1], { x: b[0] + 0.12, y: 2.68, w: 1.71, h: 0.28, fontFace: 'Aptos', fontSize: 13, bold: true, color: C.dark, align: 'center' });
    slide.addText(b[2], { x: b[0] + 0.12, y: 3.1, w: 1.71, h: 0.38, fontFace: 'Aptos', fontSize: 10.5, color: C.gray, align: 'center' });
  });
  arrow(slide, 2.58, 2.92, 0.38);
  arrow(slide, 5.01, 2.92, 0.38);
  arrow(slide, 7.44, 2.92, 0.38);
  arrow(slide, 9.87, 2.92, 0.38);
  card(slide, 1.15, 4.55, 3.65, 1.55, 'Backend services', ['Gemini text enhancement', 'Supabase history and favorites'], C.blue);
  card(slide, 5.05, 4.55, 3.65, 1.55, 'Validation', ['JSON, text, language and voice checks'], C.green);
  card(slide, 8.95, 4.55, 3.65, 1.55, 'Storage', ['Local files or Supabase public URLs'], C.gold);
}

// 7 - Provider strategy
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '06 | TTS Providers', 'Free-first provider strategy');
  card(slide, 0.62, 1.95, 3.75, 4.25, '1. Windows SAPI', [
    'Available on compatible Windows systems',
    'Offline synthesis',
    'Produces downloadable WAV',
    'Matches culture and gender when available',
  ], C.green);
  card(slide, 4.62, 1.95, 3.75, 4.25, '2. Google TTS', [
    'Keyless cross-platform fallback',
    'Works on Linux and serverless hosts',
    'Produces MP3 audio',
    'No provider key required',
  ], C.blue);
  card(slide, 8.62, 1.95, 3.75, 4.25, '3. Optional ElevenLabs', [
    'Used only after free providers fail',
    'Paid provider credentials',
    'Model and voice ID configuration',
    'ElevenLabs absence does not block core TTS',
  ], C.gold);
  slide.addShape(pptx.ShapeType.roundRect, { x: 3.2, y: 6.45, w: 6.45, h: 0.5, fill: { color: C.mint }, line: { color: C.green } });
  slide.addText('Browser Web Speech remains available for static GitHub Pages deployments', { x: 3.4, y: 6.57, w: 6.05, h: 0.22, fontFace: 'Aptos', fontSize: 10.5, bold: true, color: C.green, align: 'center' });
}

// 8 - Player
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '07 | Audio Experience', 'Playback, seeking, volume and download');
  slide.addImage({ path: 'docs/ui-generated.png', x: 0.62, y: 1.72, w: 7.15, h: 4.45, sizing: { type: 'contain', x: 0.62, y: 1.72, w: 7.15, h: 4.45 } });
  card(slide, 8.05, 1.72, 4.25, 4.45, 'Player capabilities', [
    'Play and pause',
    'Seek server-generated audio',
    'Mute and adjust volume',
    'Speed: 0.75x, 1x, 1.25x, 1.5x, 2x',
    'Dynamic WAV or MP3 download',
  ], C.green);
  slide.addText('Browser mode adds pitch control and on-demand audio download.', { x: 8.05, y: 6.35, w: 4.25, h: 0.5, fontFace: 'Aptos', fontSize: 11, bold: true, color: C.blue, align: 'center' });
}

// 9 - AI and documents
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '08 | AI and Documents', 'Advanced text preparation before synthesis');
  card(slide, 0.62, 1.9, 5.95, 4.65, 'Document import', [
    'TXT plain text',
    'PDF text extraction',
    'DOCX extraction',
    'No readable text: clear frontend error',
    'Text automatically capped to 500 characters',
  ], C.blue);
  card(slide, 6.82, 1.9, 5.95, 4.65, 'Gemini AI modes', [
    'Summarize',
    'Fix grammar',
    'Conversational rewrite',
    'Polish and rewrite for spoken cadence',
    'HTTP 503 when Gemini credentials are unavailable',
  ], C.green);
}

// 10 - API
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '09 | Backend API', 'REST endpoints and request contract');
  const rows = [
    ['GET', '/api/health', 'Status and provider'],
    ['GET', '/api/voices', 'Available voices'],
    ['POST', '/api/tts', 'Generate speech'],
    ['POST', '/api/ai/enhance', 'Enhance text'],
    ['GET', '/api/admin/analytics', 'Protected analytics'],
  ];
  rows.forEach((row, i) => {
    const y = 1.9 + i * 0.78;
    slide.addShape(pptx.ShapeType.roundRect, { x: 0.62, y, w: 12.05, h: 0.58, fill: { color: i % 2 ? 'EEF3EF' : C.white }, line: { color: C.line } });
    slide.addShape(pptx.ShapeType.roundRect, { x: 0.78, y: y + 0.1, w: 0.85, h: 0.38, fill: { color: row[0] === 'POST' ? C.green : C.blue }, line: { color: row[0] === 'POST' ? C.green : C.blue } });
    slide.addText(row[0], { x: 0.78, y: y + 0.18, w: 0.85, h: 0.16, fontFace: 'Aptos', fontSize: 9.5, bold: true, color: C.white, align: 'center' });
    slide.addText(row[1], { x: 1.82, y: y + 0.14, w: 3.7, h: 0.3, fontFace: 'Courier New', fontSize: 13, bold: true, color: C.dark, margin: 0 });
    slide.addText(row[2], { x: 6.1, y: y + 0.14, w: 5.8, h: 0.3, fontFace: 'Aptos', fontSize: 13, color: C.gray, margin: 0 });
  });
  slide.addText('POST /api/tts body: { text, language, voice, speed }', { x: 0.62, y: 6.25, w: 12.05, h: 0.5, fontFace: 'Courier New', fontSize: 11, bold: true, color: C.green, align: 'center', fill: { color: C.mint } });
}

// 11 - Validation
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '10 | Validation and Reliability', 'Appropriate errors at every boundary');
  const statuses = [
    ['200', 'Success', C.green],
    ['400', 'Invalid request', C.blue],
    ['401', 'Authentication failed', C.gold],
    ['403', 'Forbidden', C.red],
    ['429', 'Rate or provider limit', C.gold],
    ['503', 'Provider unavailable', C.red],
  ];
  statuses.forEach((s, i) => {
    const x = 0.62 + (i % 3) * 4.05;
    const y = 1.95 + Math.floor(i / 3) * 1.55;
    slide.addShape(pptx.ShapeType.roundRect, { x, y, w: 3.72, h: 1.18, fill: { color: C.white }, line: { color: C.line } });
    slide.addText(s[0], { x: x + 0.2, y: y + 0.22, w: 0.75, h: 0.38, fontFace: 'Aptos Display', fontSize: 20, bold: true, color: s[2], align: 'center' });
    slide.addText(s[1], { x: x + 1.12, y: y + 0.31, w: 2.35, h: 0.32, fontFace: 'Aptos', fontSize: 12, bold: true, color: C.dark });
  });
  card(slide, 0.62, 5.25, 12.05, 1.55, 'Backend validation rules', [
    'Content-Type must be application/json',
    'Text is required, limited to 500 characters, and free of unsupported control characters',
    'Language must be supported and voice must belong to that language',
  ], C.green);
}

// 12 - Supabase
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '11 | Optional Cloud Features', 'Supabase authentication, history, favorites and storage');
  card(slide, 0.62, 1.95, 3.78, 4.55, 'Account', [
    'Email sign-in',
    'Signed-in user context',
    'Cloud sync only when configured',
  ], C.blue);
  card(slide, 4.62, 1.95, 3.78, 4.55, 'Personal data', [
    'Speech history',
    'Favorite text',
    'Row-Level Security',
    'Local device fallback',
  ], C.green);
  card(slide, 8.62, 1.95, 3.78, 4.55, 'Storage', [
    'Public Supabase speech-audio bucket',
    'Durable cloud audio URLs',
    'Vercel data URL fallback',
    'Temporary local file cleanup',
  ], C.gold);
}

// 13 - Usage
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '12 | Usage and Abuse Prevention', 'Limits protect users and external providers');
  metric(slide, 0.62, 1.95, 2.75, '10', 'TTS GENERATIONS / DAY');
  metric(slide, 3.62, 1.95, 2.75, 'DAILY', 'CONFIGURABLE LIMIT');
  metric(slide, 6.62, 1.95, 2.75, '429', 'RATE-LIMIT RESPONSE');
  metric(slide, 9.62, 1.95, 2.75, '403', 'PROTECTED ADMIN DATA');
  card(slide, 0.62, 3.45, 5.95, 2.85, 'Client and server tracking', [
    'Browser daily usage counter',
    'Express TTS daily limiter',
    'General API request limiter',
    'Success and character-count analytics',
  ], C.green);
  card(slide, 6.82, 3.45, 5.95, 2.85, 'Administrator reporting', [
    'X-Admin-Key authentication',
    'Protected analytics snapshot',
    'User-level usage with Supabase',
  ], C.blue);
}

// 14 - Security
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '13 | Security', 'Secrets remain on the backend');
  card(slide, 0.62, 1.95, 3.78, 4.45, 'Credential handling', [
    'TTS and Gemini keys stay in backend .env',
    'No provider secrets in React',
    'Supabase anon key is public client configuration',
  ], C.green);
  card(slide, 4.62, 1.95, 3.78, 4.45, 'Request protection', [
    'CORS allow-list',
    'JSON content validation',
    'Express and TTS rate limiting',
    'Input length and character validation',
  ], C.blue);
  card(slide, 8.62, 1.95, 3.78, 4.45, 'Data and file safety', [
    'Supabase RLS policies',
    'No permanent default audio retention',
    'Audio cleanup after 30 minutes',
    'Frontend never trusts provider credentials',
  ], C.gold);
}

// 15 - Testing
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '14 | Testing and Quality', 'Automated suites and live verification');
  metric(slide, 0.62, 1.85, 2.75, '4 / 4', 'FRONTEND TESTS');
  metric(slide, 3.62, 1.85, 2.75, '21 / 21', 'BACKEND TESTS');
  metric(slide, 6.62, 1.85, 2.75, 'PASS', 'BUILD AND LINT');
  metric(slide, 9.62, 1.85, 2.75, '11', 'VOICE CONFIGS');
  card(slide, 0.62, 3.35, 5.95, 3.05, 'Frontend coverage', [
    'Document parsing',
    'Plain text extraction',
    'Unsupported file rejection',
    'Audio filename and format behavior',
  ], C.blue);
  card(slide, 6.82, 3.35, 5.95, 3.05, 'Backend coverage', [
    'Health and voice discovery',
    'Empty, oversized and malformed input',
    'Language and voice mismatch',
    'AI, rate limiting and storage fallback',
  ], C.green);
}

// 16 - Deployment
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '15 | Deployment', 'Public frontend and backend deployments');
  card(slide, 0.62, 1.95, 3.78, 4.45, 'GitHub Pages', [
    'Zero-cost static frontend',
    'Browser Web Speech',
    'Local history and favorites',
    'Optional Supabase sign-in',
  ], C.green);
  card(slide, 4.62, 1.95, 3.78, 4.45, 'Vercel frontend', [
    'React and Vite build',
    'Backend API connection',
    'Public frontend configuration',
  ], C.blue);
  card(slide, 8.62, 1.95, 3.78, 4.45, 'Vercel backend', [
    'Express REST API',
    'Google TTS fallback',
    'Supabase storage optional',
    'Protected environment variables',
  ], C.gold);
  slide.addText('Live deployments return HTTP 200 and the backend health endpoint reports the active provider.', { x: 1.25, y: 6.55, w: 10.8, h: 0.42, fontFace: 'Aptos', fontSize: 11, bold: true, color: C.green, align: 'center' });
}

// 17 - Deliverables
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '16 | Submission Package', 'Code, documentation and presentation evidence');
  const items = [
    ['Source', 'React, Express and test suites'],
    ['Repository', 'Public GitHub project'],
    ['README', 'Setup, API and deployment'],
    ['Database', 'Supabase schema and RLS'],
    ['API', 'Postman collection'],
    ['Evidence', 'Desktop, mobile and generated UI screenshots'],
    ['Presentation', 'PPTX and narrated explanation video'],
    ['Demo', '55-second real application demonstration'],
  ];
  items.forEach((item, i) => {
    const x = 0.62 + (i % 4) * 3.05;
    const y = 1.95 + Math.floor(i / 4) * 2.05;
    slide.addShape(pptx.ShapeType.roundRect, { x, y, w: 2.75, h: 1.55, fill: { color: C.white }, line: { color: C.line } });
    slide.addText(item[0], { x: x + 0.18, y: y + 0.25, w: 2.39, h: 0.3, fontFace: 'Aptos', fontSize: 14, bold: true, color: C.green, align: 'center' });
    slide.addText(item[1], { x: x + 0.18, y: y + 0.69, w: 2.39, h: 0.62, fontFace: 'Aptos', fontSize: 11.5, color: C.gray, align: 'center', margin: 0.02 });
  });
}

// 18 - Live walkthrough
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '17 | Live Walkthrough', 'One complete speech-generation journey');
  const steps = [
    ['1', 'Enter or upload text'],
    ['2', 'Select language'],
    ['3', 'Select voice'],
    ['4', 'Generate speech'],
    ['5', 'Wait for completion'],
    ['6', 'Play and control'],
  ];
  steps.forEach((step, i) => {
    const x = 0.62 + i * 2.02;
    slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.45, y: 2.15, w: 0.8, h: 0.8, fill: { color: i % 2 ? C.mint : C.green }, line: { color: i % 2 ? C.green : C.green } });
    slide.addText(step[0], { x: x + 0.45, y: 2.38, w: 0.8, h: 0.25, fontFace: 'Aptos Display', fontSize: 16, bold: true, color: i % 2 ? C.green : C.white, align: 'center' });
    slide.addText(step[1], { x, y: 3.22, w: 1.7, h: 0.65, fontFace: 'Aptos', fontSize: 12, bold: true, color: C.dark, align: 'center' });
    if (i < steps.length - 1) arrow(slide, x + 1.25, 2.34, 0.55);
  });
  card(slide, 1.15, 4.55, 10.75, 1.55, 'Final audio controls', [
    'Pause, seek, mute and volume',
    'Playback speed and browser pitch',
    'MP3, WAV or browser download',
  ], C.green);
}

// 19 - Conclusion
{
  const slide = pptx.addSlide('MASTER');
  title(slide, '18 | Conclusion', 'Vox Studio is a complete full-stack TTS project');
  slide.addShape(pptx.ShapeType.roundRect, { x: 0.62, y: 1.85, w: 12.05, h: 4.55, fill: { color: '173F35' }, line: { color: '173F35' } });
  slide.addText('Complete', { x: 1.05, y: 2.35, w: 2.2, h: 0.45, fontFace: 'Aptos Display', fontSize: 23, bold: true, color: C.white });
  slide.addText('Text-to-speech application', { x: 1.05, y: 2.95, w: 5.2, h: 0.45, fontFace: 'Aptos', fontSize: 17, bold: true, color: 'BFD9CF' });
  slide.addText('Accessible', { x: 7.1, y: 2.35, w: 2.2, h: 0.45, fontFace: 'Aptos Display', fontSize: 23, bold: true, color: C.white });
  slide.addText('Multilingual and customizable', { x: 7.1, y: 2.95, w: 4.6, h: 0.45, fontFace: 'Aptos', fontSize: 17, bold: true, color: 'BFD9CF' });
  slide.addText('Tested', { x: 1.05, y: 4.35, w: 2.2, h: 0.45, fontFace: 'Aptos Display', fontSize: 23, bold: true, color: C.white });
  slide.addText('4/4 frontend, 21/21 backend', { x: 1.05, y: 4.95, w: 5.2, h: 0.45, fontFace: 'Aptos', fontSize: 17, bold: true, color: 'BFD9CF' });
  slide.addText('Deployed', { x: 7.1, y: 4.35, w: 2.2, h: 0.45, fontFace: 'Aptos Display', fontSize: 23, bold: true, color: C.white });
  slide.addText('GitHub Pages and Vercel', { x: 7.1, y: 4.95, w: 4.6, h: 0.45, fontFace: 'Aptos', fontSize: 17, bold: true, color: 'BFD9CF' });
}

await pptx.writeFile({ fileName: 'docs/project-presentation.pptx' });
