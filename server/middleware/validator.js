import { MAX_CHARACTERS, supportedLanguages, voices } from '../utils/constants.js';

export function validateJsonContentType(req, res, next) {
  if (!req.is('application/json')) {
    return res.status(415).json({
      success: false,
      message: 'Content-Type must be application/json.',
    });
  }
  return next();
}

export function validateTtsRequest(req, res, next) {
  const { text, language, voice } = req.body || {};

  if (typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Text is required.',
    });
  }

  if (text.length > MAX_CHARACTERS) {
    return res.status(400).json({
      success: false,
      message: `Text must not exceed ${MAX_CHARACTERS} characters.`,
    });
  }

  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/u.test(text)) {
    return res.status(400).json({
      success: false,
      message: 'Text contains unsupported control characters.',
    });
  }

  if (!supportedLanguages.includes(language)) {
    return res.status(400).json({
      success: false,
      message: 'Unsupported language.',
    });
  }

  const selectedVoice = voices.find((item) => item.id === voice);
  if (!selectedVoice || selectedVoice.language !== language) {
    return res.status(400).json({
      success: false,
      message: 'The selected voice does not belong to this language.',
    });
  }

  req.selectedVoice = selectedVoice;
  return next();
}

export function validateContactRequest(req, res, next) {
  const { name, email, subject, message } = req.body || {};
  const fields = { name, email, subject, message };

  if (Object.values(fields).some((value) => typeof value !== 'string' || !value.trim())) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, subject, and message are required.',
    });
  }

  const contact = Object.fromEntries(
    Object.entries(fields).map(([field, value]) => [field, value.trim()]),
  );
  const limits = { name: 100, email: 254, subject: 160, message: 5000 };

  for (const [field, maxLength] of Object.entries(limits)) {
    if (contact[field].length > maxLength) {
      return res.status(400).json({
        success: false,
        message: `${field[0].toUpperCase()}${field.slice(1)} must not exceed ${maxLength} characters.`,
      });
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(contact.email)) {
    return res.status(400).json({
      success: false,
      message: 'Enter a valid email address.',
    });
  }

  if (/[\u0000-\u001F\u007F]/u.test(contact.name + contact.email + contact.subject)
    || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(contact.message)) {
    return res.status(400).json({
      success: false,
      message: 'Contact details contain unsupported control characters.',
    });
  }

  req.contactMessage = contact;
  return next();
}
