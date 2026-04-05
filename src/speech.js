let currentUtterance = null;

function pickArabicVoice() {
  const voices = speechSynthesis.getVoices?.() || [];
  const prefer = (codes) =>
    voices.find((v) => codes.some((c) => v.lang?.toLowerCase().startsWith(c)));
  return (
    prefer(["ar-sa", "ar-ae", "ar"]) ||
    prefer(["ar-eg", "ar-iq"]) ||
    voices.find((v) => v.lang?.toLowerCase().includes("ar"))
  );
}

export function speechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeech() {
  speechSynthesis.cancel();
  currentUtterance = null;
}

export function speakArabic(text, onEnd) {
  stopSpeech();
  if (!speechSupported() || !text?.trim()) return false;

  const run = () => {
    const u = new SpeechSynthesisUtterance(text);
    const ar = pickArabicVoice();
    if (ar) {
      u.voice = ar;
      u.lang = ar.lang;
    } else {
      u.lang = "ar-SA";
    }
    u.rate = 0.9;
    u.pitch = 1;
    u.onend = () => {
      currentUtterance = null;
      onEnd?.();
    };
    u.onerror = () => {
      currentUtterance = null;
      onEnd?.();
    };
    currentUtterance = u;
    speechSynthesis.speak(u);
  };

  if (speechSynthesis.getVoices?.().length) {
    run();
  } else {
    speechSynthesis.addEventListener("voiceschanged", run, { once: true });
  }
  return true;
}

export function isSpeaking() {
  return speechSynthesis.speaking;
}
