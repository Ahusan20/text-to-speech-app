import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  AudioLines,
  Clock3,
  Heart,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Moon,
  Settings as SettingsIcon,
  Sparkles,
  Upload,
  User,
  Sun,
} from 'lucide-react';
import TextInput from '../components/TextInput.jsx';
import AboutPage from '../components/AboutPage.jsx';
import ContactPage from '../components/ContactPage.jsx';
import LibraryPage from '../components/LibraryPage.jsx';
import SettingsPage from '../components/SettingsPage.jsx';
import LanguageSelector from '../components/LanguageSelector.jsx';
import VoiceSelector from '../components/VoiceSelector.jsx';
import GenerateButton from '../components/GenerateButton.jsx';
import AudioPlayer from '../components/AudioPlayer.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import UsageDashboard from '../components/UsageDashboard.jsx';
import {
  getVoices,
  convertTextToSpeech,
  getBrowserVoices,
  enhanceTextWithAi,
  checkHealth,
} from '../services/api.js';
import { extractTextFromFile } from '../utils/documentParser.js';
import {
  getCurrentUser,
  signOutUser,
  fetchCloudHistory,
  saveCloudHistory,
  removeCloudHistory,
  clearCloudHistory,
  fetchCloudFavorites,
  addCloudFavorite,
  removeCloudFavorite,
  clearCloudFavorites,
  isSupabaseConfigured,
  recordUsageEvent,
  fetchMyUsage,
  fetchAdminUsage,
} from '../services/supabase.js';

const AuthModal = lazy(() => import('../components/AuthModal.jsx'));

const MAX_CHARACTERS = 500;
const hostname = window.location.hostname;
const hasConfiguredApi = Boolean(import.meta.env.VITE_API_BASE_URL);
const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';
const isGitHubPages = hostname.endsWith('github.io');
const hasBackend = !isGitHubPages && (isLocalHost || hasConfiguredApi);

function getSavedSettings() {
  try {
    return JSON.parse(localStorage.getItem('vox-settings') || '{}');
  } catch {
    return {};
  }
}

function getSystemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function Home() {
  const [activePage, setActivePage] = useState('studio');
  const [themeMode, setThemeMode] = useState(() => {
    const savedMode = getSavedSettings().themeMode;
    return ['system', 'light', 'dark'].includes(savedMode) ? savedMode : 'system';
  });
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const theme = themeMode === 'system' ? systemTheme : themeMode;
  const [text, setText] = useState('Hello! Welcome to the Text-to-Speech App.');
  const [language, setLanguage] = useState(() => getSavedSettings().language || 'en-US');
  const [voices, setVoices] = useState([]);
  const [voice, setVoice] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [audioFormat, setAudioFormat] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [error, setError] = useState('');
  const [browserMode, setBrowserMode] = useState(() => {
    const savedMode = getSavedSettings().browserMode;
    return isGitHubPages || (savedMode ?? (!isLocalHost && !hasConfiguredApi));
  });
  const [user, setUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vox-history') || '[]');
    } catch {
      return [];
    }
  });
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vox-favorites') || '[]');
    } catch {
      return [];
    }
  });
  const [usage, setUsage] = useState(null);
  const [adminUsage, setAdminUsage] = useState(null);
  const [dailyUsage, setDailyUsage] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('vox-daily-usage') || '{}');
      const today = new Date().toISOString().slice(0, 10);
      return stored.date === today ? Number(stored.count) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const DAILY_LIMIT = 10;
  const favorite = favorites.includes(text);

  useEffect(() => {
    localStorage.setItem('vox-settings', JSON.stringify({ language, browserMode, themeMode }));
  }, [language, browserMode, themeMode]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const updateSystemTheme = (event) => setSystemTheme(event.matches ? 'dark' : 'light');
    mediaQuery.addEventListener('change', updateSystemTheme);
    return () => mediaQuery.removeEventListener('change', updateSystemTheme);
  }, []);

  function toggleFavorite() {
    const nextFavorite = !favorite;
    const updated = favorite ? favorites.filter((item) => item !== text) : [text, ...favorites].slice(0, 20);
    setFavorites(updated);
    localStorage.setItem('vox-favorites', JSON.stringify(updated));

    if (user) {
      const syncFavorite = nextFavorite
        ? addCloudFavorite(user.id, text, voice)
        : removeCloudFavorite(user.id, text);
      syncFavorite.catch((syncError) => {
        setError(`Favorite was updated locally, but cloud sync failed: ${syncError.message}`);
      });
    }
  }

  useEffect(() => {
    let active = true;
    const loadBrowserVoices = () => {
      const available = getBrowserVoices();
      if (!active) return;
      setVoices(available);
      const defaultVoice = available.find((item) => item.language.toLowerCase().startsWith('en'));
      setVoice(defaultVoice?.id || available[0]?.id || '');
    };

    if (hasBackend) {
      checkHealth()
        .then((health) => {
          if (active) setAiAvailable(Boolean(health.aiEnhancementAvailable));
        })
        .catch(() => {
          if (active) setAiAvailable(false);
        });

      getVoices()
        .then((data) => {
          if (!active) return;
          setVoices(data);
          const defaultVoice = data.find((item) => item.language === 'en-US');
          setVoice(defaultVoice?.id || '');
        })
        .catch(() => {
          setBrowserMode(true);
          loadBrowserVoices();
        });
    } else {
      loadBrowserVoices();
    }
    window.speechSynthesis?.addEventListener('voiceschanged', loadBrowserVoices);

    getCurrentUser().then(async (currentUser) => {
      if (currentUser && active) {
        setUser(currentUser);
        try {
          const [cloudHistory, cloudFavs] = await Promise.all([
            fetchCloudHistory(currentUser.id),
            fetchCloudFavorites(currentUser.id),
          ]);
          if (cloudHistory.length > 0 && active) setHistory(cloudHistory);
          if (cloudFavs.length > 0 && active) setFavorites(cloudFavs);
          const [myUsage, adminUsageValue] = await Promise.all([
            fetchMyUsage(),
            currentUser.app_metadata?.role === 'admin'
              ? fetchAdminUsage()
              : Promise.resolve(null),
          ]);
          if (active) {
            setUsage(myUsage);
            if (adminUsageValue && !adminUsageValue.error) setAdminUsage(adminUsageValue);
          }
        } catch (e) {
          if (active) setError(`Cloud sync failed: ${e.message}`);
        }
      }
    }).catch((syncError) => {
      if (active) setError(`Cloud sync failed: ${syncError.message}`);
    });

    return () => {
      active = false;
      window.speechSynthesis?.removeEventListener('voiceschanged', loadBrowserVoices);
    };
  }, []);

  const languageVoices = useMemo(
    () => voices.filter((item) => item.language === language),
    [voices, language],
  );

  const availableLanguages = useMemo(
    () => [...new Set(voices.map((item) => item.language))],
    [voices],
  );

  async function handleGenerate() {
    setError('');

    if (!text.trim()) {
      setError('Please enter some text to convert.');
      return;
    }

    if (text.length > MAX_CHARACTERS) {
      setError(`Text must not exceed ${MAX_CHARACTERS} characters.`);
      return;
    }

    if (dailyUsage >= DAILY_LIMIT) {
      setError(`Daily TTS limit reached. Maximum ${DAILY_LIMIT} generations per day.`);
      return;
    }

    setLoading(true);
    setAudioUrl('');
    setAudioFormat('');

    try {
      if (window.location.hostname.endsWith('github.io') || browserMode) {
        if (!('speechSynthesis' in window)) {
          throw new Error('This browser does not support speech synthesis.');
        }
        window.speechSynthesis.cancel();
        setAudioUrl('browser-speech');
      } else {
        const data = await convertTextToSpeech({ text, language, voice });
        setAudioUrl(data.audioUrl);
        setAudioFormat(data.format);
        if (user && data.audioUrl) {
          try {
            await saveCloudHistory(user.id, { text, language, voice, audioUrl: data.audioUrl });
          } catch (syncError) {
            setError(`Speech was generated, but cloud history could not be saved: ${syncError.message}`);
          }
        }
      }
      const today = new Date().toISOString().slice(0, 10);
      const nextDailyUsage = dailyUsage + 1;
      setDailyUsage(nextDailyUsage);
      localStorage.setItem('vox-daily-usage', JSON.stringify({ date: today, count: nextDailyUsage }));
      if (user) {
        recordUsageEvent(user.id, {
          eventType: 'tts',
          language,
          characterCount: text.length,
          success: true,
        }).catch(() => {});
      }
      const nextHistory = [{ text, language, createdAt: Date.now() }, ...history].slice(0, 10);
      setHistory(nextHistory);
      localStorage.setItem('vox-history', JSON.stringify(nextHistory));
    } catch (requestError) {
      if ('speechSynthesis' in window) {
        setBrowserMode(true);
        setAudioUrl('browser-speech');
        setAudioFormat('');
        setError('Server speech was unavailable, so Vox Studio switched to free browser speech.');
      } else {
        setError(requestError.message || 'Failed to generate speech.');
      }
      if (user) {
        recordUsageEvent(user.id, {
          eventType: 'tts',
          language,
          characterCount: text.length,
          success: false,
        }).catch(() => {});
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAiEnhance(mode) {
    if (!text.trim()) {
      setError('Please enter some text before using AI enhancement.');
      return;
    }
    setError('');
    setAiLoading(true);
    try {
      const enhanced = await enhanceTextWithAi({ text, mode });
      setText(enhanced.slice(0, MAX_CHARACTERS));
      if (enhanced.length > MAX_CHARACTERS) {
        setError('Enhanced text was trimmed to fit the 500-character limit.');
      }
    } catch (err) {
      setError(err.message || 'AI text enhancement failed.');
    } finally {
      setAiLoading(false);
    }
  }

  function handleLanguageChange(nextLanguage) {
    setLanguage(nextLanguage);
    const nextVoice = voices.find((item) => item.language === nextLanguage);
    setVoice(nextVoice?.id || '');
  }

  async function handleFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setError('');
      const content = await extractTextFromFile(file);
      const cleanContent = content.trim();
      if (!cleanContent) {
        setError('No readable text found in the file.');
        return;
      }
      setText(cleanContent.slice(0, MAX_CHARACTERS));
      if (cleanContent.length > MAX_CHARACTERS) {
        setError('Loaded the first 500 characters (maximum allowed limit).');
      }
    } catch (err) {
      setError(err.message || 'Failed to extract text from document.');
    } finally {
      event.target.value = '';
    }
  }

  async function handleGenerateDownload() {
    if (audioUrl && audioUrl !== 'browser-speech') {
      return audioUrl;
    }
    if (browserMode || isGitHubPages) {
      setError('Browser speech is played directly and cannot be exported as an audio file without a server provider.');
      throw new Error('Browser speech download requires a server TTS provider.');
    }
    try {
      const data = await convertTextToSpeech({ text, language, voice });
      setAudioUrl(data.audioUrl);
      setAudioFormat(data.format);
      return data.audioUrl;
    } catch (err) {
      setError(`Audio download generation failed: ${err.message}`);
      throw err;
    }
  }

  function openLibraryItem(item) {
    setText(item.text);
    if (item.language) handleLanguageChange(item.language);
    setActivePage('studio');
  }

  async function removeLibraryItem(type, item) {
    try {
      if (type === 'history') {
        if (user && item.id) await removeCloudHistory(user.id, item.id);
        const nextHistory = history.filter((entry) => (
          item.id ? entry.id !== item.id : entry.createdAt !== item.createdAt
        ));
        setHistory(nextHistory);
        localStorage.setItem('vox-history', JSON.stringify(nextHistory));
      } else {
        const nextFavorites = favorites.filter((entry) => entry !== item.text);
        if (user) await removeCloudFavorite(user.id, item.text);
        setFavorites(nextFavorites);
        localStorage.setItem('vox-favorites', JSON.stringify(nextFavorites));
      }
    } catch (removeError) {
      setError(`Could not remove saved text: ${removeError.message}`);
    }
  }

  async function clearLibrary(type) {
    try {
      if (type === 'history') {
        if (user) await clearCloudHistory(user.id);
        setHistory([]);
        localStorage.setItem('vox-history', '[]');
      } else {
        if (user) await clearCloudFavorites(user.id);
        setFavorites([]);
        localStorage.setItem('vox-favorites', '[]');
      }
    } catch (clearError) {
      setError(`Could not clear saved text: ${clearError.message}`);
    }
  }

  return (
    <main className="app-shell" data-theme={theme}>
      <header className="topbar">
        <a className="brand" href={import.meta.env.BASE_URL} aria-label="Vox Studio home">
          <span className="brand-mark">
            <img src={`${import.meta.env.BASE_URL}vox-icon.svg`} alt="" />
          </span>
          <span>Vox Studio</span>
        </a>
        <div className="topbar-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setThemeMode(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <div className="status">
            <span /> System ready
          </div>
          {user ? (
            <div className="user-profile">
              <span className="user-badge" title={user.email}>
                <User size={13} /> {user.email?.split('@')[0] || 'User'}
              </span>
              <button
                className="auth-btn"
                type="button"
                onClick={async () => {
                  try {
                    await signOutUser();
                    setUser(null);
                  } catch (signOutError) {
                    setError(`Could not sign out: ${signOutError.message}`);
                  }
                }}
              >
                <LogOut size={13} /> Sign out
              </button>
            </div>
          ) : (
            <button
              className="auth-btn sign-in"
              type="button"
              onClick={() => setIsAuthOpen(true)}
              disabled={!isSupabaseConfigured}
              title={!isSupabaseConfigured ? 'Cloud sync is not configured for this deployment.' : undefined}
            >
              <LogIn size={13} /> {isSupabaseConfigured ? 'Sign in' : 'Cloud sync unavailable'}
            </button>
          )}
        </div>
      </header>

      <nav className="primary-nav" aria-label="Main navigation">
        {[
          { id: 'studio', label: 'Studio', Icon: LayoutDashboard },
          { id: 'history', label: 'History', Icon: Clock3, count: history.length },
          { id: 'favorites', label: 'Favorites', Icon: Heart, count: favorites.length },
          { id: 'settings', label: 'Settings', Icon: SettingsIcon },
        ].map(({ id, label, Icon, count }) => (
          <button
            type="button"
            className={`nav-item${activePage === id ? ' active' : ''}`}
            aria-current={activePage === id ? 'page' : undefined}
            key={id}
            onClick={() => {
              setError('');
              setActivePage(id);
            }}
          >
            <Icon size={16} />
            <span>{label}</span>
            {count > 0 && <span className="nav-count">{count}</span>}
          </button>
        ))}
        <span className="nav-context"><AudioLines size={14} /> Your voice workspace</span>
      </nav>

      {activePage !== 'studio' && error && (
        <div className="page-error"><ErrorMessage message={error} /></div>
      )}

      {activePage === 'studio' && <section className="workspace">
        <div className="heading">
          <p className="eyebrow">AI VOICE SYNTHESIS</p>
          <h1>Turn words into <em>speech.</em></h1>
        </div>

        <TextInput
          text={text}
          onChange={setText}
          onClear={() => {
            setText('');
            setError('');
          }}
          maxLength={MAX_CHARACTERS}
        />

        <div className="sample-prompts-bar">
          <span className="sample-title">Try:</span>
          <button
            type="button"
            className="sample-pill"
            onClick={() => setText('Welcome to Vox Studio! Experience natural, lifelike speech synthesis with multiple languages and accents.')}
          >
            Welcome greeting
          </button>
          <button
            type="button"
            className="sample-pill"
            onClick={() => setText('Your verification code is 4 8 2 9. This code will expire in ten minutes. Please do not share it.')}
          >
            Security OTP
          </button>
          <button
            type="button"
            className="sample-pill"
            onClick={() => setText('Thank you for contacting customer support. A representative will be with you shortly to assist you.')}
          >
            Customer support
          </button>
        </div>
        <div className="utility-row">
          <label className="upload-button" title="Upload TXT, PDF, or DOCX">
            <Upload size={15} /> Upload Doc
            <input type="file" accept=".txt,.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={handleFileUpload} />
          </label>
          <div
            className="ai-enhance-group"
            title={!aiAvailable ? 'AI enhancement is unavailable in this deployment.' : undefined}
          >
            <button
              className="ai-button"
              type="button"
              onClick={() => handleAiEnhance('conversational')}
              disabled={!aiAvailable || aiLoading || !text.trim()}
              title={aiAvailable ? 'Convert text into warm, conversational speech' : 'AI enhancement is unavailable in this deployment.'}
            >
              <Sparkles size={14} />
              {aiLoading ? 'Enhancing...' : 'Conversational'}
            </button>
            <button
              className="ai-sub-button"
              type="button"
              onClick={() => handleAiEnhance('summarize')}
              disabled={!aiAvailable || aiLoading || !text.trim()}
              title={aiAvailable ? 'Summarize text within limits' : 'AI enhancement is unavailable in this deployment.'}
            >
              Summarize
            </button>
            <button
              className="ai-sub-button"
              type="button"
              onClick={() => handleAiEnhance('grammar')}
              disabled={!aiAvailable || aiLoading || !text.trim()}
              title={aiAvailable ? 'Fix grammar and phrasing' : 'AI enhancement is unavailable in this deployment.'}
            >
              Fix Grammar
            </button>
            <button
              className="ai-sub-button"
              type="button"
              onClick={() => handleAiEnhance('rewrite')}
              disabled={!aiAvailable || aiLoading || !text.trim()}
              title={aiAvailable ? 'Rewrite text for clarity and spoken cadence' : 'AI enhancement is unavailable in this deployment.'}
            >
              Rewrite
            </button>
          </div>
          <label className="browser-mode-toggle">
            <input
              type="checkbox"
              checked={browserMode}
              onChange={(event) => setBrowserMode(event.target.checked)}
              disabled={!hasBackend}
              title={!hasBackend ? 'This deployment uses browser speech only.' : undefined}
            />
            Free browser speech
          </label>
          <button className={`favorite-button${favorite ? ' active' : ''}`} type="button" onClick={toggleFavorite} disabled={!text.trim()}>
            {favorite ? '★ Saved' : '☆ Favorite'}
          </button>
        </div>

        <ErrorMessage message={error} />

        <div className="controls-row">
          <LanguageSelector
            languages={availableLanguages}
            selectedLanguage={language}
            onChange={handleLanguageChange}
          />

          <VoiceSelector
            voices={languageVoices}
            selectedVoice={voice}
            onChange={setVoice}
          />

          <GenerateButton
            onClick={handleGenerate}
            loading={loading}
          />
        </div>

        <AudioPlayer
          key={`${audioUrl}-${audioFormat}`}
          audioUrl={audioUrl}
          audioFormat={audioFormat}
          speechMode={audioUrl === 'browser-speech'}
          text={text}
          voice={languageVoices.find((item) => item.id === voice)}
          onGenerateDownload={handleGenerateDownload}
        />
        <UsageDashboard
          usage={usage}
          dailyUsed={dailyUsage}
          dailyLimit={DAILY_LIMIT}
          adminUsage={adminUsage}
          isAdmin={Boolean(user?.app_metadata?.role === 'admin')}
        />
      </section>}

      {activePage === 'history' && (
        <LibraryPage
          type="history"
          items={history}
          synced={Boolean(user)}
          onOpen={openLibraryItem}
          onRemove={(item) => removeLibraryItem('history', item)}
          onClear={() => clearLibrary('history')}
        />
      )}
      {activePage === 'favorites' && (
        <LibraryPage
          type="favorites"
          items={favorites.map((item) => ({ text: item }))}
          synced={Boolean(user)}
          onOpen={openLibraryItem}
          onRemove={(item) => removeLibraryItem('favorites', item)}
          onClear={() => clearLibrary('favorites')}
        />
      )}
      {activePage === 'settings' && (
        <SettingsPage
          browserMode={browserMode}
          onBrowserModeChange={setBrowserMode}
          language={language}
          languages={availableLanguages}
          onLanguageChange={handleLanguageChange}
          dailyUsage={dailyUsage}
          dailyLimit={DAILY_LIMIT}
          usage={usage}
          adminUsage={adminUsage}
          isAdmin={Boolean(user?.app_metadata?.role === 'admin')}
          cloudEnabled={Boolean(user)}
          serverAvailable={hasBackend}
          themeMode={themeMode}
          onThemeModeChange={setThemeMode}
        />
      )}
      {activePage === 'about' && <AboutPage />}
      {activePage === 'contact' && <ContactPage />}

      <footer className="app-footer">
        <span>Vox Studio · Text to Speech</span>
        <nav className="footer-nav" aria-label="About and contact">
          <button
            type="button"
            className="footer-link"
            aria-current={activePage === 'about' ? 'page' : undefined}
            onClick={() => {
              setError('');
              setActivePage('about');
            }}
          >
            <Info size={14} /> About
          </button>
          <button
            type="button"
            className="footer-link"
            aria-current={activePage === 'contact' ? 'page' : undefined}
            onClick={() => {
              setError('');
              setActivePage('contact');
            }}
          >
            <Mail size={14} /> Contact us
          </button>
        </nav>
      </footer>

      {isAuthOpen && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            onAuthSuccess={(authenticatedUser) => setUser(authenticatedUser)}
          />
        </Suspense>
      )}
    </main>
  );
}
