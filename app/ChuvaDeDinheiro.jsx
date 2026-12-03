"use client";

import { useEffect, useRef } from "react";

const DURACAO_SEGUNDOS = 45; // tempo aproximado para o dinheiro cobrir a tela
const COLUNA = 4; // largura (px) de cada coluna do mapa de alturas da pilha
const GRAVIDADE = 0.25;
const DPR_MAXIMO = 2; // acima disso o ganho visual é mínimo e a memória dos canvas cresce ao quadrado

// Pré-desenha cada tipo de item num canvas pequeno para não redesenhar a cada frame
function criarSprites() {
  const nota = (fundo, borda) => {
    const c = document.createElement("canvas");
    c.width = 60;
    c.height = 28;
    const g = c.getContext("2d");
    g.fillStyle = fundo;
    g.beginPath();
    g.roundRect(0, 0, 60, 28, 3);
    g.fill();
    g.strokeStyle = borda;
    g.lineWidth = 1.5;
    g.strokeRect(3, 3, 54, 22);
    g.fillStyle = borda;
    g.beginPath();
    g.ellipse(30, 14, 9, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = fundo;
    g.font = "bold 12px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("$", 30, 15);
    return c;
  };

  const moeda = () => {
    const c = document.createElement("canvas");
    c.width = 24;
    c.height = 24;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(9, 8, 2, 12, 12, 12);
    grad.addColorStop(0, "#fff3b0");
    grad.addColorStop(0.5, "#f5c518");
    grad.addColorStop(1, "#b8860b");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(12, 12, 11.5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#9a7209";
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(12, 12, 8.5, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#9a7209";
    g.font = "bold 11px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("$", 12, 13);
    return c;
  };

  return [
    nota("#2e7d32", "#a5d6a7"),
    nota("#388e3c", "#c8e6c9"),
    nota("#1b5e20", "#81c784"),
    moeda(),
  ];
}

export default function ChuvaDeDinheiro() {
  const ref = useRef(null);
  const refPilha = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    // Canvas visível (atrás do animado) com tudo que já pousou: só cresce, nunca é redesenhado
    const pilha = refPilha.current;
    const pctx = pilha.getContext("2d");
    const sprites = criarSprites();
    const reduzirMovimento = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let W, H, dpr, alturas, caindo, acumulado, frame;

    function iniciar() {
      dpr = Math.min(window.devicePixelRatio || 1, DPR_MAXIMO);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      pilha.width = W * dpr;
      pilha.height = H * dpr;

      alturas = new Float32Array(Math.ceil(W / COLUNA) + 1);
      caindo = [];
      acumulado = 0;

      if (reduzirMovimento) {
        pctx.fillStyle = "#2e7d32";
        pctx.fillRect(0, 0, W * dpr, H * dpr);
      }
    }

    // Maior altura da pilha no intervalo horizontal [x0, x1]
    function superficie(x0, x1) {
      const a = Math.max(0, Math.floor(x0 / COLUNA));
      const b = Math.min(alturas.length - 1, Math.floor(x1 / COLUNA));
      let m = 0;
      for (let i = a; i <= b; i++) if (alturas[i] > m) m = alturas[i];
      return m;
    }

    function criarItem() {
      const sprite =
        sprites[Math.random() < 0.7 ? Math.floor(Math.random() * 3) : 3];
      const escala = 0.8 + Math.random() * 0.5;
      const w = sprite.width * escala;
      const h = sprite.height * escala;
      return {
        sprite,
        w,
        h,
        x: Math.random() * W,
        y: -h,
        vy: 1 + Math.random() * 2,
        vx: 0,
        rot: (Math.random() - 0.5) * 0.6,
        vrot: (Math.random() - 0.5) * 0.08,
        oscila: Math.random() * Math.PI * 2,
      };
    }

    // setTransform direto (já com dpr) evita a pilha de estados de save/translate/rotate/restore
    function desenhar(g, it) {
      const cos = Math.cos(it.rot) * dpr;
      const sin = Math.sin(it.rot) * dpr;
      g.setTransform(cos, sin, -sin, cos, it.x * dpr, it.y * dpr);
      g.drawImage(it.sprite, -it.w / 2, -it.h / 2, it.w, it.h);
    }

    function pousar(it) {
      // Notas assentam quase deitadas, como numa pilha de verdade
      it.rot = (Math.random() - 0.5) * 0.35;
      desenhar(pctx, it);
      // Sobreposição parcial deixa a pilha mais densa e sem buracos
      const espessura = it.h * 0.55;
      const topo = H - it.y + espessura;
      const a = Math.max(0, Math.floor((it.x - it.w / 2) / COLUNA));
      const b = Math.min(
        alturas.length - 1,
        Math.floor((it.x + it.w / 2) / COLUNA),
      );
      for (let i = a; i <= b; i++) if (alturas[i] < topo) alturas[i] = topo;
    }

    function passo() {
      // Taxa de queda calibrada para encher a tela em ~DURACAO_SEGUNDOS
      const areaMedia = 60 * 28 * 0.7 * 1.1 * 0.6;
      acumulado += (W * H) / areaMedia / (DURACAO_SEGUNDOS * 60);

      let cheio = true;
      for (let i = 0; i < alturas.length; i++) {
        if (alturas[i] < H) {
          cheio = false;
          break;
        }
      }

      while (acumulado >= 1) {
        acumulado -= 1;
        if (!cheio) caindo.push(criarItem());
      }

      // Só os itens em queda são redesenhados; a pilha fica no canvas de trás
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Compacta o array no lugar para não alocar um novo a cada frame
      let n = 0;
      for (let k = 0; k < caindo.length; k++) {
        const it = caindo[k];
        it.vy = Math.min(it.vy + GRAVIDADE, 9);
        it.oscila += 0.05;
        it.x += it.vx + Math.sin(it.oscila) * 0.6;
        it.y += it.vy;
        it.rot += it.vrot;

        const meia = it.w / 2;
        const s = superficie(it.x - meia, it.x + meia);
        if (it.y + it.h / 2 >= H - s) {
          // Se o lado vizinho estiver bem mais baixo, escorrega para lá (efeito de monte)
          const esq = superficie(it.x - meia - it.w, it.x - meia);
          const dir = superficie(it.x + meia, it.x + meia + it.w);
          const limiar = it.h * 0.8;
          if (
            Math.min(esq, dir) < s - limiar &&
            it.x > meia &&
            it.x < W - meia
          ) {
            it.vx = esq < dir ? -2.5 : 2.5;
            it.y = H - s - it.h / 2;
            it.vy = 0;
            caindo[n++] = it;
            desenhar(ctx, it);
            continue;
          }
          it.y = H - s - it.h / 2;
          pousar(it);
          continue;
        }
        it.vx *= 0.9;
        caindo[n++] = it;
        desenhar(ctx, it);
      }
      caindo.length = n;

      if (!cheio || caindo.length) frame = requestAnimationFrame(passo);
    }

    iniciar();
    if (!reduzirMovimento) frame = requestAnimationFrame(passo);

    // Ao redimensionar, recomeça a animação do zero no novo tamanho
    let espera;
    function aoRedimensionar() {
      clearTimeout(espera);
      espera = setTimeout(() => {
        cancelAnimationFrame(frame);
        iniciar();
        if (!reduzirMovimento) frame = requestAnimationFrame(passo);
      }, 200);
    }
    window.addEventListener("resize", aoRedimensionar);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(espera);
      window.removeEventListener("resize", aoRedimensionar);
    };
  }, []);

  return (
    <>
      <canvas ref={refPilha} className="chuva" aria-hidden="true" />
      <canvas ref={ref} className="chuva" aria-hidden="true" />
    </>
  );
}
