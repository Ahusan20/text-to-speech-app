/**
 * AI Text Enhancement Service using Google Gemini API
 * Section 14: AI Text Enhancement (Summarize, Correct grammar, Rewrite, Conversational)
 */

export async function enhanceTextWithGemini(text, mode = 'conversational') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return enhanceTextLocally(text, mode);
  }

  const prompts = {
    summarize: `Summarize the following text concisely within 450 characters so it can be converted to speech. Keep it clear, natural, and coherent. Return ONLY the summarized text with no extra commentary, quotes, or markdown:
${text}`,
    grammar: `Correct all grammatical errors, typos, and awkward phrasing in the following text to make it sound natural when spoken aloud. Return ONLY the corrected text with no extra commentary or quotes:
${text}`,
    conversational: `Rewrite the following text into warm, natural, conversational spoken speech suitable for a voice assistant. Keep the original meaning and keep within 450 characters. Return ONLY the rewritten text with no extra commentary:
${text}`,
    rewrite: `Rewrite and polish the following text for optimal clarity and auditory cadence when converted to speech. Return ONLY the polished text within 450 characters:
${text}`,
  };

  const selectedPrompt = prompts[mode] || prompts.conversational;

  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: selectedPrompt }]
        }],
        generationConfig: {
          maxOutputTokens: 250,
          temperature: 0.7,
        }
      }),
    });
  } catch (error) {
    console.warn(`Gemini request failed: ${error.message}; using local text enhancement.`);
    return enhanceTextLocally(text, mode);
  }

  if (!response.ok) {
    if ([400, 401, 403, 429].includes(response.status) || response.status >= 500) {
      console.warn(`Gemini unavailable with status ${response.status}; using local text enhancement.`);
      return enhanceTextLocally(text, mode);
    }
    const err = new Error(`Gemini API returned status ${response.status}`);
    err.status = response.status >= 500 ? 503 : 400;
    throw err;
  }

  const data = await response.json();
  const enhancedText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

  if (!enhancedText) {
    console.warn('Gemini did not return text; using local text enhancement.');
    return enhanceTextLocally(text, mode);
  }

  return enhancedText;
}

export function enhanceTextLocally(text, mode = 'conversational') {
  const cleaned = text
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim()
    .slice(0, 450);

  if (!cleaned) return '';

  if (mode === 'summarize') {
    const sentences = cleaned.match(/[^.!?]+[.!?]?/g) || [cleaned];
    const first = sentences[0]?.trim() || cleaned;
    const second = sentences.length > 1 ? sentences[1]?.trim() : '';
    return `${first}${second ? ` ${second}` : ''}`.slice(0, 450);
  }

  if (mode === 'grammar') {
    return cleaned
      .replace(/\bi\b/g, 'I')
      .replace(/\bteh\b/gi, 'the')
      .replace(/\brecieve\b/gi, 'receive')
      .replace(/\bseperate\b/gi, 'separate')
      .replace(/\balot\b/gi, 'a lot')
      .replace(/\bits\s+own\b/gi, 'its own')
      .replace(/\b(a)\s+([aeiou])/gi, 'an $2')
      .replace(/\ban\s+([bcdfghjklmnpqrstvwxyz])/gi, 'a $1');
  }

  if (mode === 'rewrite') {
    return cleaned
      .replace(/^hello,\s*/i, 'Hello. ')
      .replace(/^hi,\s*/i, 'Hello. ')
      .replace(/\bplease\s+to\b/gi, 'please')
      .replace(/\bvery\s+very\b/gi, 'very')
      .replace(/\s*,\s*/g, ', ')
      .replace(/\s*\.\s*/g, '. ')
      .trim();
  }

  const conversational = cleaned
    .replace(/\bplease\b/gi, 'kindly')
    .replace(/\byou\s+should\b/gi, 'you might want to')
    .replace(/\butilize\b/gi, 'use');
  if (/^(hello|hi)\b/i.test(conversational)) return conversational;
  return conversational;
}
