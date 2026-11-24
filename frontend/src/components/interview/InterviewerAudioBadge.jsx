import { useState } from 'react';
import { Volume2, VolumeX, Square, Settings2, Sparkles } from 'lucide-react';

/**
 * InterviewerAudioBadge
 * Floating or embedded control for the AI Interviewer's Text-to-Speech (TTS) voice
 */
export function InterviewerAudioBadge({
  isSpeaking,
  ttsSupported,
  onSpeak,
  onStop,
  questionText,
  voices = [],
  selectedVoiceURI,
  onSelectVoice,
  speechRate,
  onChangeRate,
  autoRead,
  onToggleAutoRead,
}) {
  const [showSettings, setShowSettings] = useState(false);

  if (!ttsSupported) return null;

  return (
    <div className="relative inline-flex items-center gap-2">
      {isSpeaking ? (
        <button
          type="button"
          onClick={onStop}
          className="px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-300 text-xs font-medium flex items-center gap-2 transition-all shadow-sm animate-pulse"
          title="Click to stop speaking"
        >
          {/* Animated audio bars */}
          <div className="flex items-center gap-0.5 h-3">
            <span className="w-0.5 bg-indigo-400 rounded-full animate-[bounce_0.6s_ease-in-out_infinite] h-3" />
            <span className="w-0.5 bg-indigo-400 rounded-full animate-[bounce_0.6s_ease-in-out_0.2s_infinite] h-2" />
            <span className="w-0.5 bg-indigo-400 rounded-full animate-[bounce_0.6s_ease-in-out_0.4s_infinite] h-3.5" />
            <span className="w-0.5 bg-indigo-400 rounded-full animate-[bounce_0.6s_ease-in-out_0.1s_infinite] h-1.5" />
          </div>
          <span>Speaking... (Stop)</span>
          <Square className="w-3 h-3 fill-indigo-400" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onSpeak(questionText)}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-all shadow-sm group"
          title="Listen to interviewer read the question"
        >
          <Volume2 className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition-transform" />
          <span>Listen to Question</span>
        </button>
      )}

      {/* Voice Settings Gear Button */}
      <button
        type="button"
        onClick={() => setShowSettings(!showSettings)}
        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
        title="Voice & Speech Settings"
      >
        <Settings2 className="w-3.5 h-3.5" />
      </button>

      {/* Settings Dropdown */}
      {showSettings && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowSettings(false)}
          />
          <div className="absolute right-0 top-full mt-2 z-50 w-72 p-4 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl space-y-3.5 text-xs text-slate-300 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Interviewer Voice Settings
              </span>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            {/* Auto Read Toggle */}
            <label className="flex items-center justify-between cursor-pointer">
              <span>Auto-speak new questions</span>
              <input
                type="checkbox"
                checked={autoRead}
                onChange={(e) => onToggleAutoRead(e.target.checked)}
                className="rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
              />
            </label>

            {/* Speech Rate */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Reading Speed</span>
                <span className="text-white font-medium">{speechRate}x</span>
              </div>
              <input
                type="range"
                min="0.75"
                max="1.5"
                step="0.05"
                value={speechRate}
                onChange={(e) => onChangeRate(parseFloat(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0.75x (Calm)</span>
                <span>1.0x (Normal)</span>
                <span>1.5x (Fast)</span>
              </div>
            </div>

            {/* Voice Model Selector */}
            {voices.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-slate-400">Synthesizer Voice</label>
                <select
                  value={selectedVoiceURI}
                  onChange={(e) => onSelectVoice(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
