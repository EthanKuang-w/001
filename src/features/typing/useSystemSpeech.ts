"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// 优先挑更自然的英式高质量嗓音，避免孤立单词读得机械、飘。
function pickEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const voice of voices) {
    const lang = voice.lang.toLowerCase();
    if (!lang.startsWith("en")) continue;
    let score = lang === "en-gb" ? 100 : 60;
    const name = voice.name.toLowerCase();
    if (/natural|neural|premium|enhanced|online/.test(name)) score += 40;
    if (name.includes("google")) score += 20;
    if (!voice.localService) score += 15;
    if (score > bestScore) {
      bestScore = score;
      best = voice;
    }
  }
  return best;
}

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
        const voice = pickEnglishVoice(voicesRef.current);
        utterance.voice = voice;
        utterance.lang = voice?.lang ?? "en-GB";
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
