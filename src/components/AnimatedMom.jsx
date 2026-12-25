
import React from "react";

export default function AnimatedMom({
  src = "/images/pregnant-woman.png",
}) {
  const greet = () => {
    const speech = new SpeechSynthesisUtterance(
      "Welcome, my dear. How are you feeling today?"
    );

    speech.lang = "en-IN";
    speech.rate = 0.85;
    speech.pitch = 0.9;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  };

  return (
    <figure className="max-w-sm mx-auto space-y-3 text-center">
      <div className="overflow-hidden rounded-3xl border-4 border-pink-200 shadow-lg">
        <img
          src={src}
          alt="Smiling pregnant woman"
          className="w-full block"
        />
      </div>

      <button
        type="button"
        onClick={greet}
        className="bg-pink-600 text-white rounded-full px-5 py-2 font-semibold"
      >
        🔊 Hear Amma
      </button>
    </figure>
  );
}
