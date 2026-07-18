"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useSystemSpeech() {
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const repeatTimerRef = useRef<number | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, [supported]);

  const stop = useCallback(() => {
    if (repeatTimerRef.current !== null) {
      window.clearTimeout(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
    if (supported) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (word: string, rate: number, repetitions = 2) => {
      if (!supported) {
        setError("System speech is not supported in this browser.");
        return;
      }

      if (repeatTimerRef.current !== null) {
        window.clearTimeout(repeatTimerRef.current);
        repeatTimerRef.current = null;
      }
      window.speechSynthesis.cancel();
      const playOnce = (remaining: number) => {
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.voice =
          voicesRef.current.find((voice) => voice.lang.toLowerCase() === "en-gb") ??
          voicesRef.current.find((voice) => voice.lang.toLowerCase().startsWith("en")) ??
          null;
        utterance.lang = utterance.voice?.lang ?? "en-GB";
        utterance.rate = rate;
        utterance.onstart = () => {
          setError(null);
          setIsSpeaking(true);
        };
        utterance.onend = () => {
          if (remaining > 1) {
            repeatTimerRef.current = window.setTimeout(() => playOnce(remaining - 1), 420);
          } else {
            repeatTimerRef.current = null;
            setIsSpeaking(false);
          }
        };
        utterance.onerror = (event) => {
          setIsSpeaking(false);
          if (event.error !== "canceled" && event.error !== "interrupted") {
            setError(`Unable to play the system voice (${event.error}).`);
          }
        };
        window.speechSynthesis.speak(utterance);
      };
      playOnce(Math.max(1, repetitions));
    },
    [supported],
  );

  return { supported, isSpeaking, error, speak, stop };
}
