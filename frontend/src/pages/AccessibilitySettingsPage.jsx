import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import Navbar from '../components/ui/Navbar';
import api from '../services/api';
import toast from 'react-hot-toast';

const AccessibilitySettingsPage = () => {
  const { user, updateUser } = useAuth();
  const {
    fontSize, setFontSize, increaseFontSize, decreaseFontSize, resetFontSize,
    highContrast, setHighContrast,
    ttsEnabled, setTtsEnabled,
    autoRead, setAutoRead,
    ttsRate, setTtsRate,
    ttsPitch, setTtsPitch,
    availableVoices, ttsVoice, setTtsVoice,
    speak, isTtsSupported,
  } = useAccessibility();
  const navigate = useNavigate();

  const profile = user?.studentProfile;
  const [form, setForm] = useState({
    disabilityType: profile?.disabilityType || 'NONE',
    preferredInput: profile?.preferredInput || 'KEYBOARD',
    extraTimePercent: profile?.extraTimePercent || 0,
    ttsEnabled: profile?.ttsEnabled ?? ttsEnabled,
    sttEnabled: profile?.sttEnabled ?? false,
    highContrast: profile?.highContrast ?? highContrast,
    fontSize: profile?.fontSize || fontSize,
    autoReadQuestions: profile?.autoReadQuestions ?? autoRead,
    institution: profile?.institution || '',
    studentId: profile?.studentId || '',
  });
  const [saving, setSaving] = useState(false);

  const update = (key, value) => setForm(p => ({ ...p, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    // Apply settings immediately to UI
    setHighContrast(form.highContrast);
    setFontSize(parseInt(form.fontSize));
    setTtsEnabled(form.ttsEnabled);
    setAutoRead(form.autoReadQuestions);

    if (user?.role === 'STUDENT') {
      try {
        const { data } = await api.put('/users/me/accessibility', form);
        updateUser({ studentProfile: data.profile });
        toast.success('Accessibility settings saved!');
        speak('Your accessibility settings have been saved.');
      } catch {
        toast.error('Failed to save to server, but local settings are applied.');
      }
    } else {
      toast.success('Settings applied!');
    }
    setSaving(false);
  };

  const testTTS = () => speak('This is a test of the text-to-speech feature. If you can hear this, it is working correctly.');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main id="main-content" className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-primary-600 hover:text-primary-800 focus-visible:ring-2 focus-visible:ring-primary-500 rounded p-1" aria-label="Go back">
            ← Back
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Accessibility Settings</h1>
            <p className="text-gray-500 text-sm">Customize your exam experience</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Display */}
          <section className="card p-6" aria-labelledby="display-heading">
            <h2 id="display-heading" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span aria-hidden="true">🖥️</span> Display Settings
            </h2>
            <div className="space-y-5">
              {/* Font size */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Text Size: <span className="text-primary-700" aria-live="polite">{fontSize}px</span>
                </label>
                <div className="flex items-center gap-3">
                  <button onClick={decreaseFontSize} className="accessible-btn bg-gray-100 text-gray-700 hover:bg-gray-200 px-4" aria-label="Decrease text size">A−</button>
                  <div className="flex-1 bg-gray-100 rounded-full h-3">
                    <div className="bg-primary-600 h-3 rounded-full transition-all" style={{ width: `${((fontSize - 12) / (28 - 12)) * 100}%` }} aria-hidden="true" />
                  </div>
                  <button onClick={increaseFontSize} className="accessible-btn bg-gray-100 text-gray-700 hover:bg-gray-200 px-4" aria-label="Increase text size">A+</button>
                  <button onClick={resetFontSize} className="text-xs text-gray-500 hover:text-gray-700 underline focus-visible:ring-2 focus-visible:ring-gray-400 rounded" aria-label="Reset text size to default">Reset</button>
                </div>
                <p className="text-xs text-gray-400 mt-1">Range: 12px to 28px</p>
              </div>

              {/* High contrast */}
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-gray-800">High Contrast Mode</p>
                  <p className="text-sm text-gray-500">White text on black background for better visibility</p>
                </div>
                <button
                  role="switch"
                  aria-checked={highContrast}
                  onClick={() => { setHighContrast(!highContrast); update('highContrast', !highContrast); }}
                  className={`relative w-14 h-7 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-primary-500
                    ${highContrast ? 'bg-primary-600' : 'bg-gray-300'}`}
                  aria-label={`High contrast mode: ${highContrast ? 'on' : 'off'}`}
                >
                  <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${highContrast ? 'translate-x-7' : 'translate-x-0.5'}`} aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>

          {/* Text-to-speech */}
          <section className="card p-6" aria-labelledby="tts-heading">
            <h2 id="tts-heading" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span aria-hidden="true">🔊</span> Text-to-Speech (TTS)
            </h2>
            {!isTtsSupported ? (
              <p className="text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm" role="alert">
                Text-to-speech is not supported in this browser. Please use Google Chrome.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-800">Enable Text-to-Speech</p>
                    <p className="text-sm text-gray-500">Questions and instructions will be read aloud</p>
                  </div>
                  <button role="switch" aria-checked={ttsEnabled}
                    onClick={() => { setTtsEnabled(!ttsEnabled); update('ttsEnabled', !ttsEnabled); }}
                    className={`relative w-14 h-7 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-primary-500 ${ttsEnabled ? 'bg-primary-600' : 'bg-gray-300'}`}
                    aria-label={`Text-to-speech: ${ttsEnabled ? 'on' : 'off'}`}>
                    <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${ttsEnabled ? 'translate-x-7' : 'translate-x-0.5'}`} aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-800">Auto-Read Questions</p>
                    <p className="text-sm text-gray-500">Automatically read each question when you navigate to it</p>
                  </div>
                  <button role="switch" aria-checked={autoRead}
                    onClick={() => { setAutoRead(!autoRead); update('autoReadQuestions', !autoRead); }}
                    className={`relative w-14 h-7 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-primary-500 ${autoRead ? 'bg-primary-600' : 'bg-gray-300'}`}
                    aria-label={`Auto-read questions: ${autoRead ? 'on' : 'off'}`}>
                    <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${autoRead ? 'translate-x-7' : 'translate-x-0.5'}`} aria-hidden="true" />
                  </button>
                </div>

                <div>
                  <label htmlFor="tts-rate" className="block text-sm font-semibold text-gray-700 mb-1">
                    Reading Speed: <span className="text-primary-700" aria-live="polite">{ttsRate}x</span>
                  </label>
                  <input id="tts-rate" type="range" min="0.5" max="2" step="0.1"
                    value={ttsRate}
                    onChange={e => setTtsRate(parseFloat(e.target.value))}
                    className="w-full accent-primary-600"
                    aria-label={`Reading speed: ${ttsRate} times normal`} />
                  <div className="flex justify-between text-xs text-gray-400 mt-0.5">
                    <span>Slow</span><span>Normal (1x)</span><span>Fast</span>
                  </div>
                </div>

                {availableVoices.length > 0 && (
                  <div>
                    <label htmlFor="voice-select" className="block text-sm font-semibold text-gray-700 mb-1">Voice</label>
                    <select id="voice-select"
                      value={ttsVoice?.name || ''}
                      onChange={e => setTtsVoice(availableVoices.find(v => v.name === e.target.value))}
                      className="accessible-input">
                      {availableVoices.filter(v => v.lang.startsWith('en')).map(v => (
                        <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                      ))}
                    </select>
                  </div>
                )}

                <button onClick={testTTS} className="accessible-btn bg-blue-100 text-blue-800 hover:bg-blue-200 gap-2">
                  <span aria-hidden="true">🔊</span> Test Text-to-Speech
                </button>
              </div>
            )}
          </section>

          {/* Student profile */}
          {user?.role === 'STUDENT' && (
            <section className="card p-6" aria-labelledby="profile-heading">
              <h2 id="profile-heading" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span aria-hidden="true">♿</span> Disability Profile
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="disability-type" className="block text-sm font-semibold text-gray-700 mb-1.5">Disability Type</label>
                  <select id="disability-type" value={form.disabilityType} onChange={e => update('disabilityType', e.target.value)} className="accessible-input">
                    <option value="BLIND">Blind</option>
                    <option value="LOW_VISION">Low Vision</option>
                    <option value="AMPUTEE">Amputee</option>
                    <option value="HEARING_IMPAIRED">Hearing Impaired</option>
                    <option value="OTHER">Other</option>
                    <option value="NONE">None</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="preferred-input" className="block text-sm font-semibold text-gray-700 mb-1.5">Preferred Input</label>
                  <select id="preferred-input" value={form.preferredInput} onChange={e => update('preferredInput', e.target.value)} className="accessible-input">
                    <option value="KEYBOARD">Keyboard</option>
                    <option value="VOICE">Voice</option>
                    <option value="SCREEN_READER">Screen Reader</option>
                    <option value="MIXED">Mixed</option>
                  </select>
                </div>
              </div>
            </section>
          )}

          <button onClick={handleSave} disabled={saving} className="accessible-btn-primary w-full text-lg">
            {saving ? 'Saving...' : '✓ Save All Settings'}
          </button>
        </div>
      </main>
    </div>
  );
};

export default AccessibilitySettingsPage;
