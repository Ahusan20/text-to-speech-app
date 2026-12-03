# Vox Studio - Text-to-Speech Application

A full-stack React and Express text-to-speech application.

## Features

- Text input with character and word counts
- Language and voice selection
- Text validation and API error handling
- Browser audio playback, seeking, volume, and download
- Free browser speech mode, local history, and favorites
- Dedicated Studio, searchable History, Favorites, Settings, About, and Contact views
- Contact page with a direct email link
- System-matched theme by default, with persistent light/dark overrides
- Custom Vox Studio waveform-V brand icon and favicon
- TXT, DOCX, and PDF import
- Speech rate, pitch, and volume controls in browser mode
- Free Windows SAPI and Google TTS providers, with optional ElevenLabs fallback
- Optional Gemini enhancement: summarize, fix grammar, conversational, and rewrite
- Local AI enhancement fallback remains available when Gemini is missing, unavailable, or quota-limited
- Automatic browser-speech fallback when server speech providers are unavailable
- Optional Supabase authentication, history/favorites sync, and durable audio storage
- Daily usage limits and server/client analytics, with protected admin reporting
- Rate limiting and temporary audio-file cleanup

## Setup

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- Git
- Windows Speech SAPI is optional and is available only for local Windows development

### Frontend

```powershell
cd client
npm.cmd install
npm.cmd run dev
```

The frontend runs at `http://localhost:5173`.

### Backend

```powershell
cd server
npm.cmd install
npm.cmd run dev
```

The API runs at `http://localhost:5000`.

## Free public demo

Source: [GitHub repository](https://github.com/Ahusan20/text-to-speech-app).
Live frontend: [GitHub Pages](https://ahusan20.github.io/text-to-speech-app/).
It uses the browser's built-in speech synthesis and stores recent texts and favorites
locally on the current device. When Supabase is configured for the Pages deployment,
users can sign in and sync favorites; browser-mode speech history remains local.
Speech playback, volume, and on-demand audio download are available. Native seeking
is only available for server-generated WAV/MP3 audio; use the local Windows SAPI or
cloud backend for downloadable server audio.

## Environment

Copy `.env.example` to `.env`. ElevenLabs is optional; free providers are preferred:

```text
TTS_API_KEY=your_elevenlabs_api_key
ELEVENLABS_VOICE_ID=your_voice_id
ELEVENLABS_MODEL_ID=eleven_multilingual_v2
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.8-flash
SUPPORT_EMAIL=shajithahusan8@gmail.com
SUPPORT_EMAIL_PASS=your_gmail_app_password
PORT=5000
CORS_ORIGIN=http://localhost:5173
DAILY_TTS_LIMIT=10
ADMIN_API_KEY=generate-a-long-random-secret
```

The server uses Windows Speech SAPI on Windows when available, then falls back to
keyless Google TTS. ElevenLabs is used only if a paid key is configured and the
free providers fail. Gemini and Supabase are optional and require their own
configuration before those cloud features are available.

When Gemini is missing or exhausted, the AI controls use a built-in local text
enhancement fallback. When a backend TTS provider or network request fails in a
browser with Web Speech support, the UI automatically switches to free browser
speech. Supabase authentication and cloud storage also remain optional; local
history and favorites continue to work without Supabase.

### Backend environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `PORT` | No | Local Express server port; defaults to `5000` |
| `CORS_ORIGIN` | Recommended | Allowed frontend origin |
| `DAILY_TTS_LIMIT` | No | Per-day TTS request limit; defaults to `10` |
| `ADMIN_API_KEY` | For analytics | Secret required by the `X-Admin-Key` header |
| `TTS_API_KEY` | No | Optional ElevenLabs API key |
| `ELEVENLABS_VOICE_ID` | No | Optional ElevenLabs voice override |
| `ELEVENLABS_MODEL_ID` | No | ElevenLabs model; defaults to `eleven_multilingual_v2` |
| `GEMINI_API_KEY` | No | Enables AI text enhancement |
| `GEMINI_MODEL` | No | Gemini model; defaults to `gemini-3.8-flash` |
| `SUPPORT_EMAIL` | For contact form | Gmail address used to send and receive contact messages |
| `SUPPORT_EMAIL_PASS` | For contact form | Gmail App Password; backend only, never expose in frontend |
| `SUPABASE_URL` | No | Supabase project URL for server-side storage |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Legacy server-only Supabase service role key |
| `SUPABASE_SECRET_KEY` | No | New server-only Supabase secret key |
| `SUPABASE_STORAGE_BUCKET` | No | Audio storage bucket; defaults to `speech-audio` |

Never put a backend key or service-role credential in a `VITE_` variable.

### Optional cloud configuration

- Copy `client/.env.example` to `client/.env` for local frontend configuration.
- Set `VITE_API_BASE_URL` to the backend origin when the frontend and API are hosted
  separately. Leave it empty for local development (the Vite proxy is used) or the
  browser-only GitHub Pages demo.
- Set `VITE_CONTACT_API_BASE_URL` to the backend origin when enabling contact form
  delivery from a static deployment. GitHub Pages uses the Vox Studio API URL in its workflow.
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the frontend only if
  enabling Supabase sign-in and cloud sync.
- The GitHub Pages workflow reads these values from the repository's Actions
  variables with the same names. The public demo uses browser speech; speech history
  remains local there, while signed-in users can sync favorites.
- Keep `GEMINI_API_KEY`, `GEMINI_MODEL`, `SUPABASE_SERVICE_ROLE_KEY`, and `TTS_API_KEY` on the
  backend. Never put these secrets in a `VITE_` variable.
- To enable Supabase Auth/history/favorites, run [`supabase/schema.sql`](./supabase/schema.sql)
  in the Supabase SQL Editor. See [DEPLOYMENT.md](./DEPLOYMENT.md) for the full setup.

## API

### `GET /api/health`

Returns API health and the active provider.

### `GET /api/voices`

Returns available voices. Pass `?language=en-US` to filter by language.

### `POST /api/tts`

Request:

```json
{
  "text": "Hello, welcome.",
  "language": "en-US",
  "voice": "sapi-female"
}
```

Response:

```json
{
  "success": true,
  "audioUrl": "/audio/generated-file.wav",
  "format": "audio/wav"
}
```

### `POST /api/ai/enhance` (optional Gemini)

Request:

```json
{
  "text": "Text to improve",
  "mode": "rewrite"
}
```

Supported modes are `summarize`, `grammar`, `conversational`, and `rewrite`.
The server returns HTTP 503 when `GEMINI_API_KEY` is not configured. The default
model is `gemini-3.8-flash` and can be overridden with `GEMINI_MODEL`.

Response:

```json
{
  "success": true,
  "enhancedText": "Polished speech-ready text",
  "mode": "rewrite"
}
```

## Postman

Import `postman_collection.json` to test health, voice discovery, speech generation, and validation errors.

### API Summary

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Returns server status and the active TTS provider |
| `GET` | `/api/voices` | Returns available voices, optionally filtered by language |
| `POST` | `/api/tts` | Validates text and voice configuration, then returns generated audio |
| `POST` | `/api/ai/enhance` | Optionally summarizes, fixes grammar, rewrites, or conversationalizes text |
| `GET` | `/api/admin/analytics` | Returns protected server analytics when `X-Admin-Key` matches `ADMIN_API_KEY` |

The TTS endpoint requires JSON and accepts `text`, `language`, and `voice`.
The AI endpoint requires JSON and accepts `text` and one of `summarize`, `grammar`,
`conversational`, or `rewrite`. HTTP 503 is returned when Gemini is not configured.

### HTTP status codes

| Status | Meaning |
|---:|---|
| `200` | Request completed successfully |
| `400` | Invalid JSON or invalid request data |
| `401` | Missing or invalid authentication where authentication is required |
| `403` | Authenticated but not authorized |
| `404` | Route or audio resource was not found |
| `413` | Request body is larger than the server limit |
| `415` | Content-Type is not `application/json` |
| `429` | Daily TTS limit or request rate limit exceeded |
| `500` | Unexpected server error |
| `503` | Optional external service or provider is unavailable or unconfigured |

## Final Project Deliverables

The submission package is documented in [docs/FINAL_DELIVERABLES.md](./docs/FINAL_DELIVERABLES.md).

| Deliverable | Location |
|---|---|
| Source code | [Repository](https://github.com/Ahusan20/text-to-speech-app) |
| Database schema | [supabase/schema.sql](./supabase/schema.sql) |
| API documentation | This README and [Postman collection](./postman_collection.json) |
| UI screenshots | [docs/ui-desktop.png](./docs/ui-desktop.png), [docs/ui-generated.png](./docs/ui-generated.png), [docs/ui-dark-theme.png](./docs/ui-dark-theme.png), [docs/ui-browser-speech.png](./docs/ui-browser-speech.png) |
| Deployment documentation | [DEPLOYMENT.md](./DEPLOYMENT.md) |
| Project presentation | [docs/Vox-Studio.pptx](./docs/Vox-Studio.pptx) |
| Presentation video | [docs/Vox Studio AI Powered Text To Speech presentation.mp4](./docs/Vox%20Studio%20AI%20Powered%20Text%20To%20Speech%20presentation.mp4) |
| Project demonstration | [docs/project-demonstration.webm](./docs/project-demonstration.webm) |

### Deployment URLs

- GitHub Pages demo: https://ahusan20.github.io/text-to-speech-app/
- Vercel frontend: https://text-to-speech-app-pi.vercel.app/
- Backend API: https://vox-studio-api.vercel.app/

The GitHub Pages deployment uses browser Web Speech and local speech history, with
Supabase sign-in and cloud favorites enabled by its Actions variables. The Vercel
deployment connects to the backend API and optional Supabase configuration.

## Specification Coverage

- Core text input, character/word counts, 500-character limit, clear/edit workflow
- English, Hindi, Gujarati, Marathi, Spanish, French, and German language support
- Voice discovery and language/voice validation
- Browser playback, seek, volume, and download when a provider supplies downloadable audio
- TXT, PDF, and DOCX text extraction
- Windows SAPI and keyless Google TTS with browser Web Speech; ElevenLabs is optional
- Optional Gemini text enhancement
- Optional Supabase authentication, history, favorites, and audio storage
- 10-generation-per-day usage limit, configurable with `DAILY_TTS_LIMIT`
- Protected server analytics and Supabase account/admin usage reporting
- Backend validation, rate limiting, CORS, credential protection, and temporary audio cleanup

## Testing

Run the smallest relevant suites from the repository root:

```powershell
cd client
npm.cmd test
npm.cmd run build
npm.cmd run lint

cd ..\server
npm.cmd test
```

Current verification: frontend tests pass 4/4, backend tests pass 21/21, and the
production frontend build and lint complete successfully.

Test coverage includes:

- Frontend: TXT import, unsupported document formats, and audio MIME/filename handling
- Backend: health and voice discovery, TTS validation, daily limits, Gemini modes,
  Windows SAPI selection, Supabase storage, and inline/serverless audio fallback

## Troubleshooting

- **Frontend cannot reach the backend:** set `VITE_API_BASE_URL` to the deployed API
  origin, or leave it empty so the local Vite proxy is used.
- **CORS error:** set the backend `CORS_ORIGIN` to the exact frontend origin, without
  a trailing slash.
- **AI controls are disabled:** configure `GEMINI_API_KEY` on the backend.
- **Contact messages cannot be sent:** configure `SUPPORT_EMAIL` and
  `SUPPORT_EMAIL_PASS` in the backend environment using a Gmail App Password.
- **Sign-in or cloud favorites do not work:** configure the public Supabase URL and
  anon key in the frontend and run `supabase/schema.sql`.
- **Audio storage uploads fail:** add `SUPABASE_URL` and a valid server-side storage
  key to the backend. The application will fall back to inline audio when storage is
  unavailable.
- **Port conflict:** stop the process using port `5000`, or change `PORT`.
- **Windows SAPI is unavailable on a hosted server:** hosted deployments use cloud
  keyless Google TTS or the optional ElevenLabs fallback.
## Project Structure

```text
text-to-speech/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AboutPage.jsx
│   │   │   ├── AudioPlayer.jsx
│   │   │   ├── AuthModal.jsx
│   │   │   ├── ContactPage.jsx
│   │   │   ├── DownloadButton.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   ├── GenerateButton.jsx
│   │   │   ├── LibraryPage.jsx
│   │   │   ├── LanguageSelector.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   ├── TextInput.jsx
│   │   │   ├── UsageDashboard.jsx
│   │   │   └── VoiceSelector.jsx
│   │   ├── pages/
│   │   │   └── Home.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   ├── audioFormat.js
│   │   │   └── documentParser.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/
│   └── package.json
├── server/
│   ├── controllers/
│   │   └── ttsController.js
│   │   └── aiController.js
│   ├── routes/
│   │   └── ttsRoutes.js
│   ├── services/
│   │   ├── aiService.js
│   │   ├── storageService.js
│   │   └── ttsService.js
│   ├── middleware/
│   │   ├── rateLimiter.js
│   │   └── validator.js
│   ├── utils/
│   │   └── constants.js
│   ├── tests/
│   ├── server.js
│   └── package.json
├── .env.example
├── .gitignore
├── postman_collection.json
├── DEPLOYMENT.md
├── supabase/
├── docs/
└── README.md
```

## Security

- Keep API credentials in `.env`
- `.env` and generated audio are excluded from Git
- Incoming text is limited to 500 characters
- API routes are rate limited
- Generated audio expires after 30 minutes
