import { useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';

/**
 * useVoiceInterview Hook
 * Provides bidirectional Speech-to-Text (STT) for the candidate
 * and Text-to-Speech (TTS) for the AI interviewer using Web Speech APIs.
 */
export function useVoiceInterview({
  onTranscriptChange,
  onSpeechChunk,
  initialAutoRead = false,
} = {}) {
  // ── Speech Recognition (STT) States ─────────────────────────────────────────
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [sttSupported] = useState(() =>
    typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
  const [micPermissionDenied, setMicPermissionDenied] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0); // 0 to 100 for visualizer

  // ── Speech Synthesis (TTS) States ───────────────────────────────────────────
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsSupported] = useState(() =>
    typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [speechRate, setSpeechRate] = useState(1.0);
  const [autoReadQuestions, setAutoReadQuestions] = useState(initialAutoRead);

  // ── Refs ────────────────────────────────────────────────────────────────────
  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const onTranscriptChangeRef = useRef(onTranscriptChange);
  const onSpeechChunkRef = useRef(onSpeechChunk);
  const selectedVoiceURIRef = useRef(selectedVoiceURI);

  useEffect(() => {
    onTranscriptChangeRef.current = onTranscriptChange;
    onSpeechChunkRef.current = onSpeechChunk;
    selectedVoiceURIRef.current = selectedVoiceURI;
  }, [onTranscriptChange, onSpeechChunk, selectedVoiceURI]);

  const stopAudioAnalyser = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch {}
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  // ── Check Browser Support on Mount ──────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setMicPermissionDenied(false);
      };

      recognition.onresult = (event) => {
        let currentInterim = '';
        let currentFinal = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPiece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            currentFinal += transcriptPiece + ' ';
          } else {
            currentInterim += transcriptPiece;
          }
        }

        setInterimTranscript(currentInterim);

        if (currentFinal) {
          onTranscriptChangeRef.current?.(currentFinal.trim());
          onSpeechChunkRef.current?.(currentFinal.trim(), true);
        } else if (currentInterim) {
          onSpeechChunkRef.current?.(currentInterim, false);
        }
      };

      recognition.onerror = (event) => {
        console.warn('[useVoiceInterview] STT error:', event.error);
        if (event.error === 'not-allowed') {
          setMicPermissionDenied(true);
          setIsListening(false);
          shouldListenRef.current = false;
          toast.error('Microphone access was denied. Please allow microphone permissions in your browser.');
        } else if (event.error === 'network') {
          toast.error('Speech recognition network error. Please check your connection.');
        }
      };

      recognition.onend = () => {
        if (shouldListenRef.current) {
          try {
            recognition.start();
          } catch {}
        } else {
          setIsListening(false);
          setInterimTranscript('');
          stopAudioAnalyser();
        }
      };

      recognitionRef.current = recognition;
    }

    if ('speechSynthesis' in window) {
      const updateVoices = () => {
        const available = window.speechSynthesis.getVoices();
        const englishVoices = available.filter((v) =>
          v.lang.toLowerCase().startsWith('en')
        );
        const voiceList = englishVoices.length > 0 ? englishVoices : available;
        setVoices(voiceList);

        if (!selectedVoiceURIRef.current && voiceList.length > 0) {
          const preferred =
            voiceList.find((v) => v.name.includes('Google') || v.name.includes('Natural')) ||
            voiceList.find((v) => v.default) ||
            voiceList[0];
          if (preferred) setSelectedVoiceURI(preferred.voiceURI);
        }
      };

      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }

    return () => {
      shouldListenRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      stopAudioAnalyser();
    };
  }, [stopAudioAnalyser]);

  // ── Web Audio Analyser (Real Decibel Waveform) ─────────────────────────────
  const startAudioAnalyser = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) return;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
        animFrameRef.current = requestAnimationFrame(tick);
      };

      tick();
    } catch (err) {
      console.warn('[useVoiceInterview] Web Audio visualizer fallback:', err.message);
      // Fallback synthetic wave simulation
      const interval = setInterval(() => {
        if (!shouldListenRef.current) {
          clearInterval(interval);
          setAudioLevel(0);
          return;
        }
        setAudioLevel(Math.floor(20 + Math.random() * 65));
      }, 150);
    }
  };

  // ── Candidate STT Controls ──────────────────────────────────────────────────
  const startListening = useCallback(async () => {
    if (!sttSupported || !recognitionRef.current) {
      toast.error('Speech recognition is not supported in this browser. Try Chrome, Edge, or Safari.');
      return;
    }

    // If interviewer TTS is currently speaking, stop it so it doesn't echo into mic
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    try {
      shouldListenRef.current = true;
      recognitionRef.current.start();
      startAudioAnalyser();
      toast.success('Microphone active. Speak your answer clearly.', { icon: '🎙️' });
    } catch (err) {
      if (err.name === 'InvalidStateError') {
        // Already active
        setIsListening(true);
      } else {
        console.error('[useVoiceInterview] Start listening error:', err);
      }
    }
  }, [sttSupported]);

  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsListening(false);
    setInterimTranscript('');
    stopAudioAnalyser();
  }, [stopAudioAnalyser]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // ── AI Interviewer TTS Controls ─────────────────────────────────────────────
  const speakText = useCallback(
    (text) => {
      if (!ttsSupported || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        toast.error('Text-to-speech is not supported in this browser.');
        return;
      }

      // Stop candidate microphone if active to avoid recording interviewer voice
      if (isListening) {
        stopListening();
      }

      window.speechSynthesis.cancel();

      if (!text || !text.trim()) return;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate;

      if (selectedVoiceURI && voices.length > 0) {
        const voiceObj = voices.find((v) => v.voiceURI === selectedVoiceURI);
        if (voiceObj) utterance.voice = voiceObj;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
      };

      utterance.onerror = (e) => {
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
          console.warn('[useVoiceInterview] TTS error:', e);
        }
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    },
    [ttsSupported, speechRate, selectedVoiceURI, voices, isListening, stopListening]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  return {
    // STT State & Controls
    isListening,
    interimTranscript,
    sttSupported,
    micPermissionDenied,
    audioLevel,
    startListening,
    stopListening,
    toggleListening,

    // TTS State & Controls
    isSpeaking,
    ttsSupported,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    speechRate,
    setSpeechRate,
    autoReadQuestions,
    setAutoReadQuestions,
    speakText,
    stopSpeaking,
  };
}
