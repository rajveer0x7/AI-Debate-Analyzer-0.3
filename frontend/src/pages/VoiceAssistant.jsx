import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Square,
  Play,
  Trash2,
  Plus,
  MessageSquare,
  Sparkles,
  Bot,
  User,
  Globe,
  AlertCircle,
  Loader2,
  History,
  X,
} from 'lucide-react';
import {
  sendChatMessage,
  sendVoiceTranscript,
  sendVoiceAudio,
  getConversations,
  getConversationById,
  deleteConversation,
} from '../services/api';
import { blobToWav } from '../utils/audioUtils';

const USER_STORAGE_KEY = 'debate_voice_user_id';

function getOrCreateUserId() {
  let uid = localStorage.getItem(USER_STORAGE_KEY);
  if (!uid) {
    uid = `user-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(USER_STORAGE_KEY, uid);
  }
  return uid;
}

const LANGUAGE_OPTIONS = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-IN', label: 'English (IN)' },
  { code: 'hi-IN', label: 'Hindi (हिन्दी)' },
];

const QUICK_PROMPTS = [
  'Suggest a debate topic',
  'Analyze: AI tutors improve learning because they personalize instruction',
  'Give me a counterargument for that',
  'Namaste, mujhe debate topic chahiye',
];

export default function VoiceAssistant() {
  const [userId] = useState(getOrCreateUserId);
  const [language, setLanguage] = useState('en-US');
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [error, setError] = useState(null);
  const [infoNotice, setInfoNotice] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;
  const speechSupported = Boolean(SpeechRecognitionAPI);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [asrMode, setAsrMode] = useState(() => (SpeechRecognitionAPI ? 'browser' : 'backend'));

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const listenStartRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending, interimTranscript]);

  const loadConversations = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const data = await getConversations({ userId, limit: 25 });
      setConversations(data.conversations || []);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoadingHistory(false);
    }
  }, [userId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Cleanup ASR, MediaRecorder & TTS on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  }, [ttsSupported]);

  const speakText = useCallback(
    (text, msgId, langOverride) => {
      if (!ttsSupported || !text) return;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const targetLang = langOverride || language;
      utterance.lang = targetLang;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(targetLang.split('-')[0].toLowerCase()));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => setSpeakingMessageId(msgId);
      utterance.onend = () => setSpeakingMessageId(null);
      utterance.onerror = () => setSpeakingMessageId(null);

      window.speechSynthesis.speak(utterance);
    },
    [ttsSupported, language]
  );

  const handleSend = useCallback(
    async (textToSend, mode = 'text', voiceMeta = {}) => {
      const trimmed = (textToSend || '').trim();
      if (!trimmed || isSending) return;

      setError(null);
      stopSpeaking();
      if (mode === 'text') setInputText('');

      const tempUserMsg = {
        _id: `temp-user-${Date.now()}`,
        role: 'user',
        content: trimmed,
        input_mode: mode,
        language,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, tempUserMsg]);
      setIsSending(true);

      try {
        const response =
          mode === 'voice'
            ? await sendVoiceTranscript({
                transcript: trimmed,
                conversationId: activeConversationId,
                userId,
                language,
                confidence: voiceMeta.confidence,
                durationMs: voiceMeta.durationMs,
              })
            : await sendChatMessage({
                message: trimmed,
                conversationId: activeConversationId,
                userId,
                language,
              });

        setActiveConversationId(response.conversation_id);

        const assistantMsg = response.assistant_message || {
          _id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: response.reply,
          tts_text: response.tts_text,
          language: response.language,
          nlu: {
            intent: response.nlu?.intent,
            domain: response.nlu?.domain,
            analysis_snapshot: response.analysis_snapshot,
            suggested_followups: response.suggested_followups,
          },
          created_at: new Date().toISOString(),
        };

        setMessages((prev) => [
          ...prev.filter((m) => m._id !== tempUserMsg._id),
          response.user_message || tempUserMsg,
          assistantMsg,
        ]);

        loadConversations();

        if (autoSpeak && (response.tts_text || response.reply)) {
          speakText(
            response.tts_text || response.reply,
            assistantMsg._id,
            response.language || language
          );
        }
      } catch (err) {
        setError(err.message || 'Unable to reach the Voice NLP Assistant backend.');
      } finally {
        setIsSending(false);
      }
    },
    [
      isSending,
      stopSpeaking,
      language,
      activeConversationId,
      userId,
      loadConversations,
      autoSpeak,
      speakText,
    ]
  );

  const handleAudioUpload = useCallback(
    async (rawBlob, durationMs) => {
      setIsSending(true);
      setError(null);
      try {
        const wavBlob = await blobToWav(rawBlob, 16000);
        const response = await sendVoiceAudio({
          audioBlob: wavBlob,
          conversationId: activeConversationId,
          userId,
          language,
          durationMs,
        });

        setActiveConversationId(response.conversation_id);
        const assistantMsg = response.assistant_message || {
          _id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: response.reply,
          tts_text: response.tts_text,
          language: response.language,
          nlu: {
            intent: response.nlu?.intent,
            domain: response.nlu?.domain,
            analysis_snapshot: response.analysis_snapshot,
            suggested_followups: response.suggested_followups,
          },
          created_at: new Date().toISOString(),
        };

        setMessages((prev) => [
          ...prev,
          response.user_message || {
            _id: `voice-user-${Date.now()}`,
            role: 'user',
            content: response.recognized_text,
            input_mode: 'voice',
            language: response.language || language,
          },
          assistantMsg,
        ]);

        loadConversations();

        if (autoSpeak && (response.tts_text || response.reply)) {
          speakText(
            response.tts_text || response.reply,
            assistantMsg._id,
            response.language || language
          );
        }
      } catch (err) {
        setError(err.message || 'Could not transcribe recorded audio.');
      } finally {
        setIsSending(false);
      }
    },
    [activeConversationId, userId, language, loadConversations, autoSpeak, speakText]
  );

  const startBackendMicRecording = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const durationMs = listenStartRef.current
          ? Date.now() - listenStartRef.current
          : undefined;
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;

        const recordedBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        audioChunksRef.current = [];
        setIsListening(false);
        setInterimTranscript('');

        if (recordedBlob.size > 0) {
          handleAudioUpload(recordedBlob, durationMs);
        }
      };

      mediaRecorderRef.current = recorder;
      listenStartRef.current = Date.now();
      setIsListening(true);
      setInterimTranscript('Recording microphone audio... Tap Stop when finished speaking.');
      recorder.start();
    } catch (err) {
      setIsListening(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Microphone permission was denied. Please allow mic access in browser settings.');
      } else {
        setError(err.message || 'Could not access microphone device.');
      }
    }
  };

  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsListening(false);
      setInterimTranscript('');
      return;
    }

    setError(null);
    setInfoNotice(null);
    stopSpeaking();

    if (asrMode === 'backend' || !speechSupported) {
      startBackendMicRecording();
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = language;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        listenStartRef.current = Date.now();
        setIsListening(true);
        setInterimTranscript('');
      };

      recognition.onresult = (event) => {
        let interim = '';
        let finalText = '';
        let confidence = null;

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (result.isFinal) {
            finalText += result[0].transcript;
            confidence = result[0].confidence;
          } else {
            interim += result[0].transcript;
          }
        }

        if (interim) {
          setInterimTranscript(interim);
        }

        if (finalText.trim()) {
          const durationMs = listenStartRef.current
            ? Date.now() - listenStartRef.current
            : undefined;
          setInterimTranscript('');
          setIsListening(false);
          handleSend(finalText.trim(), 'voice', { confidence, durationMs });
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        setInterimTranscript('');
        if (event.error === 'network') {
          setAsrMode('backend');
          setInfoNotice(
            'Browser cloud speech was blocked/unreachable (common in Brave, Opera, or firewalls). Switched automatically to Backend Mic mode — tap the mic to record, then tap Stop to transcribe!'
          );
        } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setError('Microphone permission was denied. Please allow microphone access in browser settings.');
        } else if (event.error === 'no-speech') {
          setError('No speech was detected. Please try speaking closer to your microphone.');
        } else if (event.error === 'audio-capture') {
          setError('No microphone device was found.');
        } else {
          setError(`Voice recognition error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      setIsListening(false);
      setError(err.message || 'Could not start voice recognition.');
    }
  };

  const handleSelectConversation = async (convId) => {
    setError(null);
    stopSpeaking();
    try {
      const data = await getConversationById(convId);
      setActiveConversationId(convId);
      setMessages(data.messages || []);
      setMobileDrawerOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to load conversation history.');
    }
  };

  const handleDeleteConversation = async (convId, e) => {
    e.stopPropagation();
    try {
      await deleteConversation(convId);
      if (activeConversationId === convId) {
        setActiveConversationId(null);
        setMessages([]);
        stopSpeaking();
      }
      loadConversations();
    } catch (err) {
      setError(err.message || 'Failed to delete conversation.');
    }
  };

  const handleNewChat = () => {
    stopSpeaking();
    setActiveConversationId(null);
    setMessages([]);
    setError(null);
    setMobileDrawerOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputText, 'text');
    }
  };

  const renderFormattedContent = (text) => {
    return (text || '').split('\n').map((line, idx) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={idx} className={idx > 0 ? 'mt-1.5' : ''}>
          {parts.map((part, pIdx) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={pIdx} className="font-bold text-slate-900 dark:text-white">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <span key={pIdx}>{part}</span>
            )
          )}
        </p>
      );
    });
  };

  const conversationListPanel = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <History className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-purple-200">
            Conversations
          </h2>
        </div>
        <button
          onClick={handleNewChat}
          className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {loadingHistory ? (
          <div className="flex items-center justify-center py-8 text-xs text-slate-500 dark:text-purple-300/60">
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Loading...
          </div>
        ) : conversations.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-purple-300/60 text-center py-8">
            No conversations yet. Start speaking or typing to begin!
          </p>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.conversation_id === activeConversationId;
            return (
              <div
                key={conv.conversation_id}
                onClick={() => handleSelectConversation(conv.conversation_id)}
                className={`group flex items-start justify-between p-2.5 rounded-xl cursor-pointer transition-all border ${
                  isActive
                    ? 'bg-purple-600/15 dark:bg-purple-500/25 border-purple-500/40 text-slate-900 dark:text-white'
                    : 'liquid-glass-subtle border-transparent hover:border-purple-400/30 text-slate-700 dark:text-purple-200/80'
                }`}
              >
                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center space-x-1.5">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 text-purple-500" />
                    <p className="text-xs font-semibold truncate">{conv.title || 'Voice Debate'}</p>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-purple-300/50 mt-1 font-mono">
                    {conv.message_count || 0} msgs · {conv.language || 'en-US'}
                  </p>
                </div>
                <button
                  onClick={(e) => handleDeleteConversation(conv.conversation_id, e)}
                  className="opacity-70 hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                  aria-label="Delete conversation"
                  title="Delete conversation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto py-2 sm:py-4">
      {/* Header Banner */}
      <div className="liquid-glass rounded-2xl p-4 sm:p-5 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 via-fuchsia-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                AI Voice Debate Assistant
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/30">
                ASR → NLU → NLG → TTS
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-purple-200/70">
              Speak or type arguments in English or Hindi for live NLP scoring, rebuttals & follow-up coaching.
            </p>
          </div>
        </div>

        {/* Controls: Language, Auto-TTS, History drawer (mobile), Clear */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl liquid-glass-subtle text-xs">
            <Globe className="w-3.5 h-3.5 text-purple-600 dark:text-purple-300" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Voice language"
              className="bg-transparent text-xs font-semibold text-slate-800 dark:text-purple-100 focus:outline-none cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-white dark:bg-[#17092c]">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              if (!speechSupported) return;
              setAsrMode((prev) => (prev === 'browser' ? 'backend' : 'browser'));
              setError(null);
              setInfoNotice(null);
            }}
            className="px-3 py-1.5 rounded-xl liquid-glass-subtle text-xs font-semibold text-slate-700 dark:text-purple-200 border border-purple-400/25 flex items-center space-x-1.5 cursor-pointer"
            title="Switch between Browser Web Speech API and Backend Microphone WAV ASR"
          >
            <Mic className="w-3.5 h-3.5 text-purple-500" />
            <span>{asrMode === 'backend' ? 'Backend Mic' : 'Browser ASR'}</span>
          </button>

          <button
            onClick={() => {
              if (autoSpeak) stopSpeaking();
              setAutoSpeak((prev) => !prev);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 border transition-colors cursor-pointer ${
              autoSpeak
                ? 'bg-purple-600/15 dark:bg-purple-500/25 border-purple-500/40 text-purple-800 dark:text-purple-200'
                : 'liquid-glass-subtle border-transparent text-slate-600 dark:text-purple-300/60'
            }`}
            title="Enable or disable automatic voice responses"
          >
            {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{autoSpeak ? 'Voice On' : 'Voice Off'}</span>
          </button>

          {speakingMessageId && (
            <button
              onClick={stopSpeaking}
              className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center space-x-1 cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Stop Audio</span>
            </button>
          )}

          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden px-3 py-1.5 rounded-xl liquid-glass-subtle text-xs font-semibold text-slate-700 dark:text-purple-200 flex items-center space-x-1 cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>History</span>
          </button>

          <button
            onClick={handleNewChat}
            className="px-3 py-1.5 rounded-xl liquid-glass-subtle text-xs font-semibold text-slate-700 dark:text-purple-200 hover:text-rose-600 dark:hover:text-rose-300 flex items-center space-x-1 cursor-pointer"
            title="Clear current chat"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>
        </div>
      </div>

      {/* Main Layout: Sidebar + Chat Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Desktop History Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 liquid-glass rounded-2xl p-4 h-[640px]">
          {conversationListPanel}
        </aside>

        {/* Mobile History Drawer */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex">
            <div className="w-80 max-w-[85vw] liquid-glass h-full p-4 flex flex-col">
              <div className="flex justify-end mb-2">
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg liquid-glass-subtle"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">{conversationListPanel}</div>
            </div>
          </div>
        )}

        {/* Chat Area */}
        <section className="lg:col-span-9 liquid-glass rounded-2xl p-4 sm:p-5 flex flex-col h-[640px]">
          {/* Info Notice Banner */}
          {infoNotice && (
            <div className="mb-3 px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-800 dark:text-amber-200 text-xs flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <Mic className="w-4 h-4 shrink-0" />
                <span>{infoNotice}</span>
              </div>
              <button onClick={() => setInfoNotice(null)} className="p-1 hover:opacity-70 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="mb-3 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-400/30 text-rose-700 dark:text-rose-300 text-xs flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button onClick={() => setError(null)} className="p-1 hover:opacity-70 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Listening Banner */}
          {isListening && (
            <div className="mb-3 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-600/20 via-fuchsia-600/20 to-pink-500/20 border border-purple-400/40 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="relative flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-pink-500" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Listening ({language})...
                  </p>
                  <p className="text-xs text-purple-700 dark:text-purple-200 italic">
                    {interimTranscript || 'Speak your debate argument or question clearly...'}
                  </p>
                </div>
              </div>
              <button
                onClick={toggleListening}
                className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                Stop
              </button>
            </div>
          )}

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white shadow-xl shadow-purple-500/25 mb-4">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Start a Voice or Text Debate Session
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/70 max-w-md mt-1.5">
                  Tap the microphone to speak in English or Hindi, or click a sample prompt below to test real-time NLU, scoring, and TTS voice output.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-xl">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleSend(prompt, 'text')}
                      className="px-3 py-2 rounded-xl liquid-glass-subtle hover:border-purple-400/50 text-xs font-medium text-slate-700 dark:text-purple-100 transition-all cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isUser = msg.role === 'user';
                const snapshot = msg.nlu?.analysis_snapshot;
                const followups = msg.nlu?.suggested_followups || [];
                const isLastMessage = index === messages.length - 1;
                const isSpeakingThis = speakingMessageId === msg._id;

                return (
                  <div
                    key={msg._id || index}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] sm:max-w-[78%] rounded-2xl p-3.5 sm:p-4 ${
                        isUser
                          ? 'bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white shadow-md shadow-purple-500/20'
                          : 'liquid-glass-subtle text-slate-800 dark:text-purple-100 border border-purple-300/40 dark:border-purple-500/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1.5">
                        <div className="flex items-center space-x-1.5 text-[11px] font-bold uppercase tracking-wider opacity-85">
                          {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5 text-purple-500 dark:text-purple-300" />}
                          <span>{isUser ? 'You' : 'Voice NLP Assistant'}</span>
                          {isUser && msg.input_mode === 'voice' && (
                            <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[9px] font-mono">
                              VOICE
                            </span>
                          )}
                          {!isUser && msg.nlu?.intent && (
                            <span className="px-1.5 py-0.2 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 text-[9px] font-mono">
                              {msg.nlu.intent}
                            </span>
                          )}
                        </div>

                        {!isUser && ttsSupported && (
                          <button
                            onClick={() =>
                              isSpeakingThis
                                ? stopSpeaking()
                                : speakText(msg.tts_text || msg.content, msg._id, msg.language)
                            }
                            className="px-2 py-0.5 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 text-purple-700 dark:text-purple-200 text-[10px] font-semibold flex items-center space-x-1 cursor-pointer"
                            title={isSpeakingThis ? 'Stop voice playback' : 'Play voice response'}
                          >
                            {isSpeakingThis ? (
                              <>
                                <Square className="w-2.5 h-2.5 fill-current" />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-2.5 h-2.5 fill-current" />
                                <span>Speak</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <div className="text-xs sm:text-sm leading-relaxed">
                        {isUser ? msg.content : renderFormattedContent(msg.content)}
                      </div>

                      {/* Analysis Score Snapshot Pills */}
                      {!isUser && snapshot && (
                        <div className="mt-3 pt-2.5 border-t border-purple-300/30 dark:border-purple-500/20 flex flex-wrap gap-2 text-[11px] font-mono">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            Score: {snapshot.overall_score}/100
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-200">
                            Relevance: {snapshot.relevance_score}%
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300">
                            Clarity: {snapshot.clarity_score}%
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                            Strength: {snapshot.strength_score}%
                          </span>
                        </div>
                      )}

                      {/* Suggested Follow-ups on latest assistant message */}
                      {!isUser && isLastMessage && followups.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {followups.map((item) => (
                            <button
                              key={item}
                              onClick={() => handleSend(item, 'text')}
                              className="px-2.5 py-1 rounded-full bg-purple-600/10 hover:bg-purple-600/20 border border-purple-400/30 text-[11px] font-medium text-purple-800 dark:text-purple-200 transition-colors cursor-pointer"
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {isSending && (
              <div className="flex justify-start">
                <div className="liquid-glass-subtle rounded-2xl px-4 py-3 flex items-center space-x-2 text-xs text-slate-600 dark:text-purple-200">
                  <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
                  <span>Processing NLU & generating response...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div className="mt-3 pt-3 border-t border-purple-200/60 dark:border-purple-500/20 flex items-end gap-2">
            <button
              type="button"
              onClick={toggleListening}
              disabled={isSending}
              className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                isListening
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/40 animate-pulse'
                  : 'bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-md shadow-purple-500/25 hover:scale-105'
              } disabled:opacity-50`}
              aria-label={isListening ? 'Stop listening' : 'Start voice input'}
              title={speechSupported ? 'Click to speak (ASR)' : 'Speech recognition unsupported'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <textarea
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type or tap the mic to speak your debate argument or question..."
              className="flex-1 resize-none rounded-xl liquid-glass-subtle px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
            />

            <button
              type="button"
              onClick={() => handleSend(inputText, 'text')}
              disabled={!inputText.trim() || isSending}
              className="shrink-0 h-11 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center space-x-1.5 transition-colors disabled:opacity-45 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
