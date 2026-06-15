"use client";

import { useState, useCallback } from "react";
import Board, { Die } from "./Board";
import { TOTAL, JUMPS, LADDERS, COLORS } from "./game-data";

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 8;

function makePlayers(count, names) {
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    name: names[i]?.trim() || `Player ${i + 1}`,
    color: COLORS[i],
    pos: 0, // 0 = not yet on the board
  }));
}

export default function Page() {
  const [stage, setStage] = useState("setup"); // setup | play
  const [count, setCount] = useState(2);
  const [names, setNames] = useState(Array(MAX_PLAYERS).fill(""));

  const [players, setPlayers] = useState([]);
  const [turn, setTurn] = useState(0);
  const [die, setDie] = useState(1);
  const [rollCount, setRollCount] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState("");
  const [winner, setWinner] = useState(null);

  const startGame = () => {
    setPlayers(makePlayers(count, names));
    setTurn(0);
    setDie(1);
    setLog("");
    setWinner(null);
    setStage("play");
  };

  const resetToSetup = () => setStage("setup");

  const playAgain = () => {
    setPlayers((prev) => prev.map((p) => ({ ...p, pos: 0 })));
    setTurn(0);
    setDie(1);
    setWinner(null);
    setLog("");
  };

  const updateName = (i, value) => {
    setNames((prev) => {
      const next = [...prev];
      next[i] = value;
      return next;
    });
  };

  const roll = useCallback(() => {
    if (busy || winner) return;
    setBusy(true);
    setRolling(true);

    const value = 1 + Math.floor(Math.random() * 6);

    // kick off the 3D tumble immediately, then commit the move once it settles
    setDie(value);
    setRollCount((c) => c + 1);

    setTimeout(() => {
      setRolling(false);

      const current = players[turn];
      const target = current.pos + value;

      if (target > TOTAL) {
        // must land exactly on 100 — overshoot forfeits the move
        setLog(
          `${current.name} rolled a ${value} — needs exactly ${
            TOTAL - current.pos
          } to win. Stays on ${current.pos}.`
        );
        setTimeout(() => {
          setTurn((t) => (t + 1) % players.length);
          setBusy(false);
        }, 700);
        return;
      }

      // move to the rolled square first
      setPlayers((prev) =>
        prev.map((p) => (p.id === current.id ? { ...p, pos: target } : p))
      );

      if (target === TOTAL) {
        setLog(`${current.name} rolled a ${value} and reached 100! 🎉`);
        setTimeout(() => {
          setWinner(current);
          setBusy(false);
        }, 350);
        return;
      }

      const jump = JUMPS[target];
      if (jump) {
        const isLadder = Boolean(LADDERS[target]);
        setTimeout(() => {
          setPlayers((prev) =>
            prev.map((p) => (p.id === current.id ? { ...p, pos: jump } : p))
          );
          setLog(
            isLadder
              ? `${current.name} rolled a ${value}, climbed a ladder 🪜 from ${target} to ${jump}!`
              : `${current.name} rolled a ${value}, hit a snake 🐍 and slid from ${target} to ${jump}.`
          );
          setTimeout(() => {
            setTurn((t) => (t + 1) % players.length);
            setBusy(false);
          }, 700);
        }, 350);
      } else {
        setLog(`${current.name} rolled a ${value} and moved to ${target}.`);
        setTimeout(() => {
          setTurn((t) => (t + 1) % players.length);
          setBusy(false);
        }, 700);
      }
    }, 900);
  }, [busy, winner, players, turn]);

  if (stage === "setup") {
    return (
      <div className="app">
        <h1>🐍 Snakes &amp; Ladders 🪜</h1>
        <p className="subtitle">Local hotseat — 2 to 8 players on one screen</p>

        <div className="setup">
          <h2>Set up the game</h2>

          <div className="count-row">
            <label>Number of players</label>
            <div className="stepper">
              <button
                onClick={() => setCount((c) => Math.max(MIN_PLAYERS, c - 1))}
                disabled={count <= MIN_PLAYERS}
                aria-label="Fewer players"
              >
                −
              </button>
              <span className="val">{count}</span>
              <button
                onClick={() => setCount((c) => Math.min(MAX_PLAYERS, c + 1))}
                disabled={count >= MAX_PLAYERS}
                aria-label="More players"
              >
                +
              </button>
            </div>
          </div>

          <div className="player-rows">
            {Array.from({ length: count }).map((_, i) => (
              <div className="player-row" key={i}>
                <span className="swatch" style={{ background: COLORS[i] }} />
                <input
                  value={names[i]}
                  placeholder={`Player ${i + 1}`}
                  maxLength={16}
                  onChange={(e) => updateName(i, e.target.value)}
                />
              </div>
            ))}
          </div>

          <button className="btn-primary" onClick={startGame}>
            Start Game
          </button>
        </div>
      </div>
    );
  }

  const active = players[turn];

  return (
    <div className="app">
      <h1>🐍 Snakes &amp; Ladders 🪜</h1>
      <p className="subtitle">First to land exactly on 100 wins</p>

      <div className="game">
        <Board players={players} />

        <div className="panel">
          {winner ? (
            <div className="win">
              <div>🎉🎉🎉</div>
              <h2>Winner!</h2>
              <div className="winner">
                <span
                  className="swatch"
                  style={{ background: winner.color, width: 18, height: 18 }}
                />
                {winner.name}
              </div>
              <div className="controls">
                <button className="btn-primary" style={{ width: "auto" }} onClick={playAgain}>
                  Play Again
                </button>
                <button className="btn-secondary" onClick={resetToSetup}>
                  New Setup
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="turn-banner">
                <div className="who">
                  <span className="swatch" style={{ background: active.color }} />
                  {active.name}&apos;s turn
                </div>
              </div>

              <div className="dice-area">
                <Die value={die} rollCount={rollCount} />
                <button className="roll-btn" onClick={roll} disabled={busy}>
                  {busy ? "…" : "Roll Dice"}
                </button>
              </div>

              <div className="log">{log || "Roll the dice to begin!"}</div>
            </>
          )}

          <div className="scoreboard">
            {players.map((p, i) => (
              <div
                key={p.id}
                className={`score-row ${!winner && i === turn ? "active" : ""}`}
              >
                <span className="swatch" style={{ background: p.color }} />
                <span className="name">{p.name}</span>
                {winner && winner.id === p.id ? (
                  <span className="crown">👑</span>
                ) : null}
                <span className="pos">{p.pos}</span>
              </div>
            ))}
          </div>

          {!winner ? (
            <div className="controls">
              <button className="btn-secondary" onClick={resetToSetup}>
                Restart
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
