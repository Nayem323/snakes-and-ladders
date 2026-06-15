"use client";

import { useEffect, useRef, useState } from "react";
import {
  SIZE,
  TOTAL,
  LADDERS,
  SNAKES,
  gridToSquare,
  squareToPercent,
} from "./game-data";

/* ----------------------------- 3D Dice ----------------------------- */

const HALF = 38; // half of the 76px cube

// Base orientation (deg) that brings each value to the front face.
const FACE_ANGLE = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

const PIP_FACES = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function Face({ value, transform }) {
  const on = new Set(PIP_FACES[value]);
  return (
    <div className="face" style={{ transform }}>
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="pip">
          {on.has(i) ? <span /> : null}
        </div>
      ))}
    </div>
  );
}

function Die({ value, rollCount }) {
  const [rot, setRot] = useState({ x: -20, y: 20 });
  const spins = useRef(0);

  useEffect(() => {
    if (rollCount === 0) return;
    spins.current += 1;
    const base = FACE_ANGLE[value] || FACE_ANGLE[1];
    // accumulate full turns so the cube always tumbles forward
    setRot({
      x: base.x + 360 * (spins.current * 2 + 1),
      y: base.y + 360 * (spins.current * 2 + 2),
    });
  }, [rollCount, value]);

  return (
    <div className="dice-3d">
      <div
        className="cube"
        style={{ transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
      >
        <Face value={1} transform={`rotateY(0deg) translateZ(${HALF}px)`} />
        <Face value={6} transform={`rotateY(180deg) translateZ(${HALF}px)`} />
        <Face value={2} transform={`rotateY(90deg) translateZ(${HALF}px)`} />
        <Face value={5} transform={`rotateY(-90deg) translateZ(${HALF}px)`} />
        <Face value={3} transform={`rotateX(90deg) translateZ(${HALF}px)`} />
        <Face value={4} transform={`rotateX(-90deg) translateZ(${HALF}px)`} />
      </div>
    </div>
  );
}

export { Die };

/* --------------------------- Board drawing --------------------------- */

const LADDER_COLORS = [
  "#22c55e", "#16a34a", "#84cc16", "#10b981", "#65a30d",
  "#15803d", "#4ade80", "#a3e635", "#059669",
];

const SNAKE_COLORS = [
  "#ef4444", "#f97316", "#e11d48", "#db2777", "#c026d3",
  "#ea580c", "#9333ea", "#f43f5e", "#fb7185", "#d946ef",
];

// A single ladder: two rails + evenly spaced rungs between two squares.
function Ladder({ from, to, color, id }) {
  const a = squareToPercent(from);
  const b = squareToPercent(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy; // perpendicular
  const py = ux;
  const w = 2.0; // half rail spacing

  const rail1 = {
    x1: a.x + px * w, y1: a.y + py * w,
    x2: b.x + px * w, y2: b.y + py * w,
  };
  const rail2 = {
    x1: a.x - px * w, y1: a.y - py * w,
    x2: b.x - px * w, y2: b.y - py * w,
  };

  const rungs = [];
  const count = Math.max(3, Math.round(len / 6));
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const cx = a.x + dx * t;
    const cy = a.y + dy * t;
    rungs.push(
      <line
        key={i}
        x1={cx + px * w} y1={cy + py * w}
        x2={cx - px * w} y2={cy - py * w}
        stroke={color} strokeWidth="0.55" strokeLinecap="round"
      />
    );
  }

  return (
    <g opacity="0.9">
      <line {...rail1} stroke={color} strokeWidth="0.9" strokeLinecap="round" />
      <line {...rail2} stroke={color} strokeWidth="0.9" strokeLinecap="round" />
      {rungs}
    </g>
  );
}

// A single snake: a wavy tapering body from head (top) to tail, with a head.
function Snake({ from, to, color, id }) {
  const head = squareToPercent(from);
  const tail = squareToPercent(to);
  const dx = tail.x - head.x;
  const dy = tail.y - head.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;

  // Build a wavy path with a few sine bends.
  const segments = Math.max(2, Math.round(len / 14));
  const amp = Math.min(4.5, 2 + len / 30);
  let d = `M ${head.x} ${head.y}`;
  let prev = { x: head.x, y: head.y };
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const bx = head.x + dx * t;
    const by = head.y + dy * t;
    const wave = Math.sin(t * Math.PI * 2.2) * amp * (1 - t * 0.3);
    const tx = bx + px * wave;
    const ty = by + py * wave;
    const mt = (i - 0.5) / segments;
    const mwave = Math.sin(mt * Math.PI * 2.2) * amp * 1.4;
    const cx = head.x + dx * mt + px * mwave;
    const cy = head.y + dy * mt + py * mwave;
    d += ` Q ${cx} ${cy} ${tx} ${ty}`;
    prev = { x: tx, y: ty };
  }

  return (
    <g opacity="0.92">
      {/* body outline then fill for a little depth */}
      <path d={d} fill="none" stroke={color} strokeWidth="2.6"
        strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
      <path d={d} fill="none" stroke={color} strokeWidth="1.7"
        strokeLinecap="round" strokeLinejoin="round" />
      {/* head */}
      <circle cx={head.x} cy={head.y} r="2.3" fill={color} />
      <circle cx={head.x - px * 0.9} cy={head.y - py * 0.9} r="0.5" fill="#0b1220" />
      <circle cx={head.x + px * 0.9} cy={head.y + py * 0.9} r="0.5" fill="#0b1220" />
      {/* tongue */}
      <line
        x1={head.x - ux * 2.3} y1={head.y - uy * 2.3}
        x2={head.x - ux * 4} y2={head.y - uy * 4}
        stroke="#f43f5e" strokeWidth="0.4" strokeLinecap="round"
      />
    </g>
  );
}

export default function Board({ players }) {
  const cells = [];
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const n = gridToSquare(row, col);
      const ladder = LADDERS[n];
      const snake = SNAKES[n];
      const shade = (row + col) % 2 === 0 ? "light" : "dark";
      let extra = "";
      if (n === 1) extra = "start";
      if (n === TOTAL) extra = "finish";
      cells.push(
        <div key={n} className={`cell ${shade} ${extra}`}>
          <span>{n}</span>
          {ladder ? <span className="cell-tag tag-up">▲{ladder}</span> : null}
          {snake ? <span className="cell-tag tag-down">▼{snake}</span> : null}
        </div>
      );
    }
  }

  const bySquare = {};
  players.forEach((p, idx) => {
    const sq = p.pos === 0 ? 0 : p.pos;
    (bySquare[sq] = bySquare[sq] || []).push({ ...p, idx });
  });

  return (
    <div className="board-wrap">
      <div className="board">{cells}</div>

      <svg className="overlay" viewBox="0 0 100 100" preserveAspectRatio="none">
        {Object.entries(LADDERS).map(([from, to], i) => (
          <Ladder
            key={`l-${from}`}
            from={Number(from)}
            to={Number(to)}
            color={LADDER_COLORS[i % LADDER_COLORS.length]}
          />
        ))}
        {Object.entries(SNAKES).map(([from, to], i) => (
          <Snake
            key={`s-${from}`}
            from={Number(from)}
            to={Number(to)}
            color={SNAKE_COLORS[i % SNAKE_COLORS.length]}
          />
        ))}
      </svg>

      <div className="tokens">
        {Object.entries(bySquare).map(([sq, group]) =>
          group.map((p, gi) => {
            const square = Number(sq);
            const pos = squareToPercent(square === 0 ? 1 : square);
            const n = group.length;
            const angle = (gi / Math.max(n, 1)) * Math.PI * 2;
            const spread = n > 1 ? 2.4 : 0;
            const dx = Math.cos(angle) * spread;
            const dy = Math.sin(angle) * spread;
            return (
              <div
                key={p.id}
                className="token"
                style={{
                  left: `${pos.x + dx}%`,
                  top: `${pos.y + dy}%`,
                  background: p.color,
                }}
                title={`${p.name} — square ${square}`}
              >
                {p.idx + 1}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
