import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2, Volume2, AlertCircle } from 'lucide-react';
import { useToast } from './Toast';

interface VoiceInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscribeComplete: (text: string) => void;
  title?: string;
  description?: string;
}

export const VoiceInputModal: React.FC<VoiceInputModalProps> = ({
  isOpen,
  onClose,
  onTranscribeComplete,
  title = 'Voice Speech-to-Text Input',
  description = 'Speak naturally to describe your query, scholarship criteria, or questions.'
}) => {
  const { showToast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcribedPreview, setTranscribedPreview] = useState<string>('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (!isOpen) {
      stopRecordingCleanup();
      setTranscribedPreview('');
      setAudioBlob(null);
      setRecordingSeconds(0);
      setErrorMessage(null);
    }
  }, [isOpen]);

  const stopRecordingCleanup = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setErrorMessage(null);
    setTranscribedPreview('');
    audioChunksRef.current = [];

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Your browser does not support microphone audio capture.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });

      streamRef.current = stream;

      // Determine supported MIME type
      let mimeType = 'audio/webm;codecs=opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'audio/webm';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'audio/mp4';
          if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = ''; // Let browser default
          }
        }
      }

      const options = mimeType ? { mimeType } : undefined;
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const recordedBlob = new Blob(audioChunksRef.current, { 
          type: mediaRecorder.mimeType || 'audio/webm' 
        });
        setAudioBlob(recordedBlob);
      };

      mediaRecorder.start(250); // Slice chunks every 250ms
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordingSeconds(prev => {
          if (prev >= 60) {
            // Auto stop after 60 seconds
            stopRecording();
            return 60;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err: any) {
      console.error('Microphone access error:', err);
      const msg = err.name === 'NotAllowedError' 
        ? 'Microphone permission denied. Please allow microphone access in your browser.'
        : (err.message || 'Could not access microphone.');
      setErrorMessage(msg);
      showToast('Microphone Error', msg, 'error');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleTranscribe = async (blobToUse?: Blob) => {
    const targetBlob = blobToUse || audioBlob;
    if (!targetBlob) {
      setErrorMessage('No audio recorded yet.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const base64Audio = await blobToBase64(targetBlob);
      const mimeType = targetBlob.type || 'audio/webm';

      const res = await fetch('/api/transcribe-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64Audio,
          mimeType: mimeType,
          prompt: 'Accurately transcribe speech for Indian scholarship, education, income, and welfare inquiries into clear, punctuated text.'
        })
      });

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      const transcription = (data.text || '').trim();
      if (!transcription) {
        throw new Error('No speech was detected or transcription was empty. Please try speaking closer to your microphone.');
      }

      setTranscribedPreview(transcription);
      showToast('Speech Transcribed!', 'Successfully converted audio to text with Gemini 3.5 Transcribe.');
    } catch (err: any) {
      console.error('Transcription error:', err);
      const msg = err.message || 'Failed to transcribe audio.';
      setErrorMessage(msg);
      showToast('Transcription Failed', msg, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApply = () => {
    if (transcribedPreview.trim()) {
      onTranscribeComplete(transcribedPreview.trim());
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative overflow-hidden">
        
        {/* Glow decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-600 dark:text-teal-400">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-950 dark:text-white">
                {title}
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300">
                gemini-3.5-transcribe
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            ✕
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
          {description}
        </p>

        {/* Recording Visualizer Area */}
        <div className="my-6 flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 text-center">
          {isRecording ? (
            <div className="flex flex-col items-center gap-3">
              <div className="relative flex items-center justify-center">
                <span className="animate-ping absolute inline-flex h-16 w-16 rounded-full bg-rose-400 opacity-75" />
                <button
                  onClick={stopRecording}
                  className="relative z-10 w-16 h-16 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                  title="Stop recording"
                >
                  <Square className="w-6 h-6 fill-current" />
                </button>
              </div>
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
                Recording... {recordingSeconds}s / 60s
              </div>
              <p className="text-[11px] text-slate-500">Tap square button or wait to finish.</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <button
                onClick={startRecording}
                disabled={isProcessing}
                className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-700 to-teal-600 hover:from-blue-800 hover:to-teal-700 disabled:opacity-50 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                title="Start recording"
              >
                <Mic className="w-7 h-7" />
              </button>
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {audioBlob ? 'Audio captured! Ready to transcribe.' : 'Tap microphone to speak'}
              </div>
              {audioBlob && (
                <div className="text-[11px] text-teal-600 dark:text-teal-400 flex items-center gap-1 font-medium">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Recorded clip duration: {recordingSeconds}s</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error notice */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Transcribed Preview */}
        {transcribedPreview && (
          <div className="mb-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <span>Transcribed Speech:</span>
              <span className="text-teal-600 dark:text-teal-400">Ready to insert</span>
            </div>
            <textarea
              value={transcribedPreview}
              onChange={(e) => setTranscribedPreview(e.target.value)}
              rows={3}
              className="w-full p-3 text-xs rounded-xl border border-teal-300 dark:border-teal-700/80 bg-teal-50/50 dark:bg-teal-950/30 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>

          {!transcribedPreview ? (
            <button
              onClick={() => handleTranscribe()}
              disabled={!audioBlob || isRecording || isProcessing}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-700 to-teal-600 hover:from-blue-800 hover:to-teal-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Transcribing with Gemini...</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>Transcribe Audio</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleApply}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
            >
              <span>Use This Text</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
