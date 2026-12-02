$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$work = Join-Path $root 'docs/.presentation-video'
$output = Join-Path $root 'docs/project-presentation-comprehensive.mp4'
New-Item -ItemType Directory -Force -Path $work | Out-Null

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Speech

$slides = @(
    @{ title='Vox Studio'; kicker='AI-POWERED TEXT-TO-SPEECH APPLICATION'; body=@('React + Node.js + Express','Free browser and server speech','Multilingual, accessible, downloadable'); narration='Welcome to Vox Studio, an AI powered text to speech application built with React, Node, Express, and optional cloud services.' },
    @{ title='Problem Statement'; kicker='PROJECT INTRODUCTION'; body=@('Large amounts of text can be difficult to consume','Vox Studio converts written text into speech','Users can listen, play, seek, and download audio'); narration='The problem is that large amounts of written text can be difficult to consume. Vox Studio provides an accessible alternative by converting text into spoken audio.' },
    @{ title='Project Objectives'; kicker='LEARNING OUTCOMES'; body=@('Frontend and backend communication','REST APIs and JSON','TTS provider integration','Input validation and API security','Responsive React interface'); narration='The project objectives include frontend and backend communication, REST APIs, TTS provider integration, validation, security, and a responsive React interface.' },
    @{ title='Core Text Features'; kicker='TEXT INPUT'; body=@('Character and word counts','500-character maximum','Live character budget','Clear and edit workflow','TXT, PDF, and DOCX upload'); narration='Users can enter or upload text. The interface shows character and word counts, enforces a 500 character limit, supports clearing and editing, and extracts text from TXT, PDF, and DOCX documents.' },
    @{ title='Language and Voice Selection'; kicker='MULTILINGUAL AUDIO'; body=@('English, Hindi, Gujarati, Marathi','Spanish, French, and German','Female and male server voices','Browser-native voices','Voice and language pairing validation'); narration='Users can select seven supported languages and matching voices. Server voices include male and female options, while browser deployments expose native browser voices. Invalid voice and language pairs are rejected.' },
    @{ title='Speech Generation and Playback'; kicker='AUDIO EXPERIENCE'; body=@('Generate Speech API request','Play and pause','Seek server-generated audio','Volume control','0.75x, 1x, 1.25x, 1.5x, and 2x speed','1.25x browser pitch'); narration='Speech generation sends the text and configuration to the backend. Generated audio supports play, pause, seeking, volume, playback speed, and browser pitch controls.' },
    @{ title='TTS Provider Strategy'; kicker='FREE-FIRST ARCHITECTURE'; body=@('Windows SAPI for free offline synthesis','Google TTS for keyless cloud fallback','Browser Web Speech for static deployments','ElevenLabs only as an optional paid fallback'); narration='The provider strategy is free first. Windows SAPI is preferred locally, Google TTS provides keyless fallback, browser speech serves static deployments, and ElevenLabs is optional only after free providers fail.' },
    @{ title='Document and AI Features'; kicker='ADVANCED CONTENT'; body=@('Summarize text','Fix grammar','Convert to conversational speech','Rewrite for spoken clarity','Enhanced text remains speech-ready'); narration='Document import and AI enhancement support summarization, grammar correction, conversational rewriting, and polished spoken text. Results remain within the speech limit.' },
    @{ title='Authentication and Personalization'; kicker='SUPABASE OPTIONAL'; body=@('Email authentication','Personal speech history','Favorite text lists','Per-user Row-Level Security','Cloud and local usage reporting'); narration='Supabase provides optional email authentication, cloud history, favorites, Row-Level Security, and usage reporting. Features also have useful local fallbacks.' },
    @{ title='Usage Limits and Analytics'; kicker='ABUSE PREVENTION'; body=@('10 generations per day by default','Server limit configurable with DAILY_TTS_LIMIT','API rate limiting','Protected administrator analytics','Success and character usage events'); narration='The application includes a ten-generation daily limit, configurable server limits, API rate limiting, analytics events, and protected administrator reporting.' },
    @{ title='System Architecture'; kicker='REQUEST FLOW'; body=@('React frontend','Express REST API','TTS provider','Generated audio','React audio player','Optional Gemini and Supabase services'); narration='The request flow starts in React, passes through the Express REST API, reaches the selected TTS provider, returns generated audio, and then renders in the React player.' },
    @{ title='API Contract'; kicker='BACKEND ENDPOINTS'; body=@('GET /api/health','GET /api/voices','POST /api/tts','POST /api/ai/enhance','GET /api/admin/analytics','JSON Content-Type validation'); narration='The backend exposes health, voice discovery, text-to-speech, AI enhancement, and administrator analytics endpoints.' },
    @{ title='Validation and Error Handling'; kicker='RELIABILITY'; body=@('Empty and oversized text rejected','Unsupported control characters rejected','Unsupported languages rejected','Voice must belong to selected language','Clear 400, 401, 403, 429, and 503 responses','Frontend network and API errors surfaced'); narration='The backend rejects empty text, oversized text, control characters, unsupported languages, mismatched voices, and invalid requests. Appropriate HTTP errors are returned and displayed clearly.' },
    @{ title='Security and Storage'; kicker='CREDENTIAL AND DATA SAFETY'; body=@('Credentials stay in ignored .env files','CORS is explicitly configured','Server and daily rate limits','Supabase Row-Level Security','Temporary local audio cleanup','No VITE secrets for provider credentials'); narration='Security includes ignored environment files, CORS, rate limits, Row-Level Security, temporary audio cleanup, and never exposing provider secrets through frontend variables.' },
    @{ title='Testing Evidence'; kicker='QUALITY ASSURANCE'; body=@('Frontend tests: 4 of 4 passing','Backend tests: 21 of 21 passing','Frontend build and lint passing','All 11 voice configurations tested','Postman collection provided','Live health, voice, and TTS calls verified'); narration='The quality evidence includes four passing frontend tests, twenty-one passing backend tests, passing lint and build, all voice configurations tested, and a complete Postman collection.' },
    @{ title='Deployment'; kicker='LIVE PROJECT'; body=@('GitHub Pages: browser speech frontend','Vercel frontend','Vercel backend API','Supabase: optional authentication and storage','HTTPS, public URLs, and deployment documentation'); narration='The project is deployed across GitHub Pages and Vercel. Supabase remains optional for cloud authentication and storage.' },
    @{ title='Live Demonstration'; kicker='WALKTHROUGH'; body=@('Enter or upload text','Select language and voice','Generate speech','Wait for playback to finish','Change style, speed, or pitch','Play, seek, and download'); narration='In the live walkthrough, enter or upload text, select language and voice, generate speech, wait for audio completion, then test play, seek, speed, pitch, volume, and download.' },
    @{ title='Conclusion'; kicker='FINAL SUMMARY'; body=@('Basic and advanced specification covered','Free-first TTS providers','Multilingual speech and customization','AI, document, authentication, storage, limits','Tested, documented, and deployed'); narration='Vox Studio delivers the basic and advanced project specification with free-first providers, multilingual speech, customization, AI, document upload, authentication, storage, testing, documentation, and deployment.' }
)

$fontTitle = New-Object System.Drawing.Font('Segoe UI',36,[System.Drawing.FontStyle]::Bold)
$fontKicker = New-Object System.Drawing.Font('Segoe UI',15,[System.Drawing.FontStyle]::Bold)
$fontBody = New-Object System.Drawing.Font('Segoe UI',24,[System.Drawing.FontStyle]::Regular)
$fontFooter = New-Object System.Drawing.Font('Segoe UI',12,[System.Drawing.FontStyle]::Regular)
$brushText = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(35,45,38))
$brushMuted = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(112,132,118))
$brushAccent = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(42,125,105))
$brushWhite = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$brushPanel = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(248,249,245))
$bg = [System.Drawing.Color]::FromArgb(238,241,233)
$format = New-Object System.Drawing.StringFormat
$format.Alignment = [System.Drawing.StringAlignment]::Near
$format.LineAlignment = [System.Drawing.StringAlignment]::Near

$concat = @()
$speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer
if ($speaker.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Name -eq 'Microsoft Zira Desktop' }) {
    $speaker.SelectVoice('Microsoft Zira Desktop')
}
$speaker.Rate = 0
$speaker.Volume = 100

for ($i = 0; $i -lt $slides.Count; $i++) {
    $slide = $slides[$i]
    $number = '{0:D2}' -f ($i + 1)
    $png = Join-Path $work ($number + '.png')
    $wav = Join-Path $work ($number + '.wav')
    $mp4 = Join-Path $work ($number + '.mp4')

    $bmp = New-Object System.Drawing.Bitmap(1920,1080)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
    $g.Clear($bg)
    $g.FillRectangle($brushAccent, 0, 0, 28, 1080)
    $borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::LightGray)
    $g.DrawRectangle($borderPen, 80, 70, 1760, 940)
    $g.FillRectangle($brushPanel, 80, 70, 1760, 940)

    $g.DrawString($slide.kicker, $fontKicker, $brushAccent, (New-Object System.Drawing.RectangleF(150,125,1620,45)), $format)
    $g.DrawString($slide.title, $fontTitle, $brushText, (New-Object System.Drawing.RectangleF(150,190,1620,100)), $format)

    $bodyY = 330
    foreach ($line in $slide.body) {
        $g.FillEllipse($brushAccent, 165, ($bodyY + 12), 16, 16)
        $g.DrawString($line, $fontBody, $brushText, (New-Object System.Drawing.RectangleF(205, $bodyY, 1500, 75)), $format)
        $bodyY += 78
    }

    $g.DrawString("Vox Studio  |  $number / $($slides.Count)", $fontFooter, $brushMuted, (New-Object System.Drawing.RectangleF(150,950,1620,30)), $format)
    $bmp.Save($png, [System.Drawing.Imaging.ImageFormat]::Png)

    $g.Dispose()
    $bmp.Dispose()

    $speaker.SetOutputToWaveFile($wav)
    $speaker.Speak($slide.narration)
    $speaker.SetOutputToDefaultAudioDevice()

    & ffmpeg -y -loop 1 -i $png -i $wav -c:v libx264 -tune stillimage -c:a aac -b:a 192k -pix_fmt yuv420p -shortest $mp4
    $concat += "file '$mp4'"
}

$list = Join-Path $work 'concat.txt'
Set-Content -Encoding ascii -Path $list -Value $concat
& ffmpeg -y -f concat -safe 0 -i $list -c copy $output
Write-Output $output
