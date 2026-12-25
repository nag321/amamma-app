// Put in src/components/
// Plays public/audio/<id>.mp3. If that file is missing, the phone's own Telugu voice is used.
import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Volume2 } from "lucide-react";

export const lines = {
  welcome: "రా అమ్మా, నీ బామ్మను వచ్చేశాను. ఎలా ఉన్నావు తల్లీ?",
  food: "అమ్మా, సమయానికి మంచి భోజనం చేయి తల్లీ.",
  yoga: "నెమ్మదిగా ఊపిరి తీసుకో అమ్మా. నొప్పి అనిపిస్తే ఆపేయి.",
  medicine: "డాక్టర్ చెప్పిన మందులే వేసుకో అమ్మా. పరీక్షలకు వెళ్లడం మర్చిపోకు.",
  care: "నీ ఆరోగ్యం ఎలా ఉందో ఈరోజు రాసుకో తల్లీ.",
  bonding: "నీ బిడ్డ ఎలా పెరుగుతున్నాడో చూద్దాం రా అమ్మా.",
  story: "రా అమ్మా, ఒక మంచి కథ చెప్తాను.",
  sleep: "హాయిగా పడుకో తల్లీ. కాసేపు విశ్రాంతి తీసుకో."
};

let audio = null;

export function stopVoice() {
  audio?.pause();
  audio = null;
  window.speechSynthesis?.cancel();
}

export function speak(id) {
  stopVoice();
  const current = new Audio(`/audio/${id}.mp3`);
  audio = current;
  current.play().catch(() => {
    if (audio !== current || !window.speechSynthesis) return;
    const talk = new SpeechSynthesisUtterance(lines[id]);
    talk.lang = "te-IN";
    talk.rate = 0.85;
    window.speechSynthesis.speak(talk);
  });
}

const pageVoice = {
  "/diet-plan": "food",
  "/pregnancy-yoga": "yoga",
  "/appointments": "medicine",
  "/vitals": "care",
  "/baby-growth": "bonding",
  "/amma-voice-stories": "story"
};

// Floating button that gives the other pages the same voice
export function VoiceGuide() {
  const { pathname } = useLocation();
  const id = pageVoice[pathname];
  useEffect(() => stopVoice, [pathname]);
  if (!id) return null;
  return (
    <button onClick={() => speak(id)} aria-label="బామ్మ మాట వినండి"
      className="fixed right-4 bottom-24 z-50 bg-pink-600 text-white p-4 rounded-full shadow-xl">
      <Volume2 size={24} />
    </button>
  );
}