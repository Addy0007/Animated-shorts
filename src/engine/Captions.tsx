// Word-by-word burned-in captions, read from the video's voice/words.json ([{w, s, e}] in seconds).
// Style: bold white sans, black outline, lower-middle (inside the platform safe zone), 1-3 words per card, hard swap
// on every phrase; the word being spoken pops and turns yellow; emphasis words are always orange.
// Rendered as its own transparent layer, so caption tweaks never need the (slow) 3D picture to be rendered again.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, SAFE, CAPTION_Y } from "./format";
import { spring } from "./perform";

export type Word = { w: string; s: number; e: number };
export type CaptionStyle = {
  /** words (lower case, no punctuation) that always get the emphasis colour */
  emphasis?: string[];
  maxWords?: number;      // per card (default 3)
  maxChars?: number;      // per card (default 17)
  y?: number;             // centre line (default CAPTION_Y)
  size?: number;          // font px at 1080 wide (default 72)
  color?: string; active?: string; emph?: string;
  uppercase?: boolean;    // default true
};
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");

/** split the words into caption cards: break on punctuation, pauses > 0.3 s, or when the card is full */
export const toCards = (words: Word[], st: CaptionStyle = {}) => {
  const maxW = st.maxWords ?? 3, maxC = st.maxChars ?? 17;
  const cards: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= maxW || len > maxC || w.s - cur[cur.length - 1].e > 0.3)) { cards.push(cur); cur = []; }
    cur.push(w);
    if (/[.,!?;:]["'”’]?$/.test(w.w) || i === words.length - 1) { cards.push(cur); cur = []; }
  });
  return cards;
};

export const Captions: React.FC<{ words: Word[]; style?: CaptionStyle }> = ({ words, style = {} }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cards = React.useMemo(() => toCards(words, style), [words, style]);
  const emph = React.useMemo(() => new Set((style.emphasis ?? []).map(norm)), [style.emphasis]);
  // a card shows from its first word until the next card starts (or 0.4 s after its last word)
  let ci = -1;
  for (let i = 0; i < cards.length; i++) {
    const a = cards[i][0].s, next = cards[i + 1]?.[0].s ?? Infinity, b = Math.min(next, cards[i][cards[i].length - 1].e + 0.4);
    if (t >= a && t < b) { ci = i; break; }
  }
  if (ci < 0) return null;
  const card = cards[ci];
  const size = style.size ?? 72;
  const pop = spring(t - card[0].s + 1 / FPS, 5.2, 0.52); // springy scale-in of the card
  return (
    <AbsoluteFill>
      <div style={{
        position: "absolute", left: SAFE.left, width: SAFE.right - SAFE.left + 80, top: (style.y ?? CAPTION_Y) - size,
        display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${size * 0.05}px ${size * 0.42}px`,
        transform: `translateY(${(1 - pop) * size * 0.22}px) scale(${0.78 + 0.22 * pop})`, transformOrigin: "50% 50%",
      }}>
        {card.map((w, i) => {
          const on = t >= w.s && t < (card[i + 1]?.s ?? Infinity);
          const isE = emph.has(norm(w.w));
          // the spoken word swells and relaxes; the next word takes over as this one shrinks
          const end = card[i + 1]?.s ?? Infinity, up = spring(t - w.s + 1 / FPS, 5, 0.45), dn = end === Infinity ? 0 : spring(t - end, 5, 1), k = up * (1 - dn);
          return (
            <span key={i} style={{
              fontFamily: "'Arial Black', 'Helvetica Neue', Helvetica, Arial, sans-serif", fontWeight: 900,
              fontSize: size, lineHeight: 1.12, letterSpacing: -1,
              textTransform: style.uppercase === false ? "none" : "uppercase",
              color: isE ? (style.emph ?? "#ff9a1f") : on ? (style.active ?? "#ffe14d") : (style.color ?? "#ffffff"),
              WebkitTextStroke: `${size * 0.17}px #17101f`, paintOrder: "stroke fill",
              textShadow: `0 ${size * 0.07}px ${size * 0.04}px rgba(16,8,28,0.75), 0 0 ${size * 0.45}px rgba(16,8,28,0.5)`,
              display: "inline-block", transform: `scale(${1 + 0.09 * k})`,
            }}>{w.w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
