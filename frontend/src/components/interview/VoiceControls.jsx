import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Radio, Sparkles, Trash2, AlertCircle } from 'lucide-react';

/**
 * VoiceControls Component
 * Provides speech-to-text dictation, live audio decibel waveform,
 * interim speech ticker, and candidate voice controls.
 */
export function VoiceControls({
  isListening,
  sttSupported,
  micPermissionDenied,
  audioLevel = 0,
  interimTranscript = '',
  onToggleListening,
  onClearAnswer,
  hasAnswerText = false,
}) {
  if (!sttSupported) {
    return (
      <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          Voice dictation requires Web Speech API (supported on Chrome, Edge, and Safari). You can type your answer in the box below.
        </span>
      </div>
    );
  }

  // Generate 12 dynamic visualizer bars
  const bars = Array.from({ length: 12 }, (_, i) => {
    if (!isListening) return 15;
    // Calculate simulated or decibel-adjusted height with organic jitter
    const wave = Math.sin((i / 12) * Math.PI) * (audioLevel * 0.85);
    const jitter = Math.sin(i * 1.9 + audioLevel * 0.15) * 7.5;
    return Math.max(12, Math.min(100, wave + jitter + 20));
  });

  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-3.5 space-y-3 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Mic Action Button & Live Status */}
        <div className="flex items-center gap-3">
          <div className="relative">
            {isListening && (
              <span className="absolute -inset-1 rounded-full bg-rose-500/30 animate-ping" />
            )}
            <button
              type="button"
              onClick={onToggleListening}
              className={`relative px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-md ${
                isListening
                  ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/25 animate-pulse'
                  : 'bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white shadow-indigo-500/25'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4" />
                  <span>Stop Dictating</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>Dictate with Voice</span>
                </>
              )}
            </button>
          </div>

          {/* Active Audio Waveform Bars */}
          {isListening && (
            <div className="flex items-center gap-1 h-6 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-rose-500/30">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse mr-1" />
              <div className="flex items-end gap-0.5 h-full">
                {bars.map((h, idx) => (
                  <motion.div
                    key={idx}
                    className="w-1 bg-gradient-to-t from-rose-500 to-amber-400 rounded-full"
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 0.1, ease: 'linear' }}
                  />
                ))}
              </div>
              <span className="text-[11px] font-mono text-rose-300 ml-1.5 uppercase font-bold tracking-wider">
                Rec
              </span>
            </div>
          )}

          {!isListening && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400">
              <Radio className="w-3.5 h-3.5 text-indigo-400" />
              <span>Voice recognition ready</span>
            </div>
          )}
        </div>

        {/* Right: Auxiliary Controls */}
        <div className="flex items-center gap-2">
          {hasAnswerText && (
            <button
              type="button"
              onClick={onClearAnswer}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-400 hover:text-rose-400 text-xs flex items-center gap-1.5 transition-colors"
              title="Clear current text"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}

          <span className="text-[11px] text-slate-500 hidden md:inline">
            Speech automatically streams to live interviewer
          </span>
        </div>
      </div>

      {/* Mic Permission Warning */}
      {micPermissionDenied && (
        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>
            Microphone access was blocked. Please click the camera/mic icon in your browser URL bar to allow access.
          </span>
        </div>
      )}

      {/* Interim Real-time Speech Transcription Ticker */}
      <AnimatePresence>
        {isListening && interimTranscript && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-2 rounded-lg bg-indigo-950/40 border border-indigo-500/30 text-xs flex items-start gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5 animate-spin" />
            <div className="flex-1">
              <span className="text-indigo-400 font-semibold mr-1.5">Listening:</span>
              <span className="text-slate-200 italic font-medium">"{interimTranscript}"</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
