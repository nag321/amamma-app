export default function AnimatedMom({ src = "/pregnant-woman.png" }) {
  const greet = () => {
    const u = new SpeechSynthesisUtterance("Welcome, my dear. How are you feeling today?");
    u.lang = "en-IN";
    u.rate = 0.85;
    window.speechSynthesis?.cancel();
    window.speechSynthesis?.speak(u);
  };

  return (
    <figure className="max-w-sm mx-auto space-y-3 text-center">
      <style>{`
        .mom-photo { animation: mom-drift 8s ease-in-out infinite alternate; transform-origin: 50% 35%; }
        @keyframes mom-drift { from { transform: scale(1); } to { transform: scale(1.06); } }
        @media (prefers-reduced-motion: reduce) { .mom-photo { animation: none; } }
      `}</style>
      <div className="overflow-hidden rounded-3xl border-4 border-pink-200 shadow-lg">
        <img src={src} alt="Smiling pregnant woman at a front door" className="mom-photo w-full block" />
      </div>
      <button type="button" onClick={greet} className="bg-pink-600 text-white rounded-full px-5 py-2 font-semibold">
        Hear Amma
      </button>
    </figure>
  );
}