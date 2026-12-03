"use client";

import { useRef, useState } from "react";

const EMOJIS = ["💗", "💖", "❤️", "💕"];
const pelo = { fill: "url(#pelo)", stroke: "#7a4d2b", strokeWidth: 2 };

function falar() {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const fala = new SpeechSynthesisUtterance("I love you!");
  fala.lang = "en-US";
  fala.pitch = 2; // voz fininha, estilo brinquedo
  fala.rate = 0.9;
  speechSynthesis.speak(fala);
}

export default function Home() {
  const audio = useRef(null);
  const urso = useRef(null);
  const temArquivo = useRef(true);
  const [coracoes, setCoracoes] = useState([]);

  function apertar(e) {
    if (temArquivo.current) {
      audio.current.currentTime = 0;
      audio.current.play().catch(falar);
    } else {
      falar();
    }

    // Reinicia a animação de "apertar"
    const el = urso.current;
    el.classList.remove("apertado");
    void el.offsetWidth;
    el.classList.add("apertado");

    const r = el.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2;
    const y = e.clientY || r.top + r.height / 2;
    const novos = Array.from({ length: 6 }, (_, i) => ({
      id: crypto.randomUUID(),
      x,
      y,
      i,
      dx: (Math.random() - 0.5) * 160,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
    }));
    setCoracoes((c) => [...c, ...novos]);
  }

  return (
    <main className="container">
      <p className="dica">Aperte o ursinho 💗</p>

      <button
        ref={urso}
        className="chaveiro"
        aria-label="Chaveiro de ursinho que fala I love you"
        onClick={apertar}
        onAnimationEnd={(e) => e.animationName === "apertar" && urso.current.classList.remove("apertado")}
      >
        <svg viewBox="0 0 220 300" xmlns="http://www.w3.org/2000/svg" role="img">
          <defs>
            <radialGradient id="pelo" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#d9a877" />
              <stop offset="65%" stopColor="#b07a4a" />
              <stop offset="100%" stopColor="#8a5a33" />
            </radialGradient>
            <radialGradient id="coracao" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#ff8fb1" />
              <stop offset="60%" stopColor="#ff3d7f" />
              <stop offset="100%" stopColor="#d81b60" />
            </radialGradient>
            <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f5f5f5" />
              <stop offset="50%" stopColor="#9e9e9e" />
              <stop offset="100%" stopColor="#e0e0e0" />
            </linearGradient>
          </defs>

          {/* Argola e corrente */}
          <circle cx="110" cy="30" r="22" fill="none" stroke="url(#metal)" strokeWidth="6" />
          {[50, 64, 78].map((y) => (
            <rect key={y} x="104" y={y} width="12" height="18" rx="6" fill="none" stroke="url(#metal)" strokeWidth="4" />
          ))}

          {/* Orelhas */}
          {[66, 154].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="104" r="20" {...pelo} />
              <circle cx={cx} cy="104" r="10" fill="#f3c9a6" />
            </g>
          ))}

          {/* Pés */}
          {[76, 144].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="280" rx="22" ry="15" {...pelo} />
              <ellipse cx={cx} cy="282" rx="11" ry="7" fill="#f3c9a6" />
            </g>
          ))}

          {/* Corpo */}
          <ellipse cx="110" cy="230" rx="56" ry="52" {...pelo} />
          <ellipse cx="110" cy="238" rx="36" ry="34" fill="#e8bb91" opacity="0.6" />

          {/* Cabeça */}
          <circle cx="110" cy="140" r="50" {...pelo} />
          <ellipse cx="88" cy="118" rx="14" ry="8" fill="#fff" opacity="0.25" transform="rotate(-25 88 118)" />

          {/* Rosto */}
          <ellipse cx="82" cy="158" rx="9" ry="6" fill="#ff8fb1" opacity="0.6" />
          <ellipse cx="138" cy="158" rx="9" ry="6" fill="#ff8fb1" opacity="0.6" />
          <circle cx="92" cy="138" r="6" fill="#2b1a10" />
          <circle cx="128" cy="138" r="6" fill="#2b1a10" />
          <circle cx="94" cy="136" r="2" fill="#fff" />
          <circle cx="130" cy="136" r="2" fill="#fff" />
          <ellipse cx="110" cy="160" rx="21" ry="15" fill="#f3d9b8" />
          <ellipse cx="110" cy="153" rx="8" ry="5.5" fill="#2b1a10" />
          <path
            d="M110 158 L110 164 M110 164 Q104 170 99 165 M110 164 Q116 170 121 165"
            fill="none"
            stroke="#2b1a10"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Coração que o urso segura */}
          <path
            d="M110 272 C 80 252, 66 238, 66 222 C 66 209, 76 200, 88 200 C 97 200, 105 205, 110 213
               C 115 205, 123 200, 132 200 C 144 200, 154 209, 154 222 C 154 238, 140 252, 110 272 Z"
            fill="url(#coracao)"
            stroke="#ad1457"
            strokeWidth="2"
          />

          {/* Bracinhos */}
          <ellipse cx="66" cy="226" rx="14" ry="22" {...pelo} transform="rotate(-25 66 226)" />
          <ellipse cx="154" cy="226" rx="14" ry="22" {...pelo} transform="rotate(25 154 226)" />
        </svg>
      </button>

      {/* Áudio opcional em public/audio/i-love-you.mp3; sem ele, usa a voz do navegador */}
      <audio ref={audio} src="/audio/i-love-you.mp3" preload="auto" onError={() => (temArquivo.current = false)} />

      {coracoes.map((c) => (
        <span
          key={c.id}
          className="coracao-flutuante"
          style={{ left: c.x - 12, top: c.y - 12, "--dx": `${c.dx}px`, animationDelay: `${c.i * 0.08}s` }}
          onAnimationEnd={() => setCoracoes((all) => all.filter((h) => h.id !== c.id))}
        >
          {c.emoji}
        </span>
      ))}
    </main>
  );
}
