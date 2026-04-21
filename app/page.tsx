"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { isMuted, sfx, toggleMute } from "./sound";

type Player = "X" | "O";
type Cell = Player | null;
type Board = Cell[];

const LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

type WinInfo = { player: Player; line: [number, number, number] } | null;

function calculateWinner(board: Board): WinInfo {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a] as Player, line };
    }
  }
  return null;
}

function fireConfetti() {
  const defaults = { spread: 360, ticks: 80, gravity: 0.8, decay: 0.94, startVelocity: 35 };
  confetti({
    ...defaults,
    particleCount: 80,
    scalar: 1.1,
    origin: { x: 0.5, y: 0.45 },
    colors: ["#ff4d6d", "#ffd166", "#06d6a0", "#4cc9f0", "#b892ff"],
  });
  setTimeout(() => {
    confetti({ ...defaults, particleCount: 50, origin: { x: 0.2, y: 0.6 } });
    confetti({ ...defaults, particleCount: 50, origin: { x: 0.8, y: 0.6 } });
  }, 180);
}

const XMark = () => (
  <svg viewBox="0 0 100 100" className="mark mark-x" aria-label="X">
    <motion.line
      x1="20"
      y1="20"
      x2="80"
      y2="80"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    />
    <motion.line
      x1="80"
      y1="20"
      x2="20"
      y2="80"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.28, ease: "easeOut", delay: 0.12 }}
    />
  </svg>
);

const OMark = () => (
  <svg viewBox="0 0 100 100" className="mark mark-o" aria-label="O">
    <motion.circle
      cx="50"
      cy="50"
      r="30"
      initial={{ pathLength: 0, rotate: -90 }}
      animate={{ pathLength: 1, rotate: -90 }}
      style={{ transformOrigin: "50px 50px" }}
      transition={{ duration: 0.38, ease: "easeOut" }}
    />
  </svg>
);

type SquareProps = {
  value: Cell;
  onClick: () => void;
  isWinning: boolean;
  disabled: boolean;
  index: number;
};

function Square({ value, onClick, isWinning, disabled, index }: SquareProps) {
  return (
    <motion.button
      className={`square ${isWinning ? "winning" : ""} ${value ? `filled-${value}` : ""}`}
      onClick={onClick}
      onHoverStart={() => !value && !disabled && sfx.hover()}
      disabled={disabled || !!value}
      aria-label={`Square ${index + 1}${value ? `, ${value}` : ""}`}
      initial={{ opacity: 0, scale: 0.6, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: index * 0.04, type: "spring", stiffness: 220, damping: 18 }}
      whileHover={!value && !disabled ? { scale: 1.04, y: -2 } : undefined}
      whileTap={!value && !disabled ? { scale: 0.95 } : undefined}
    >
      <AnimatePresence mode="wait">
        {value && (
          <motion.span
            key={value}
            className="mark-wrap"
            initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
          >
            {value === "X" ? <XMark /> : <OMark />}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

type Scores = { X: number; O: number; draws: number };

const EMPTY_BOARD: Board = Array(9).fill(null);

function WinningLine({ line }: { line: [number, number, number] }) {
  // Coordinates for the center of each cell (board is 3x3, normalized 0..100).
  const positions = [
    [16.7, 16.7], [50, 16.7], [83.3, 16.7],
    [16.7, 50], [50, 50], [83.3, 50],
    [16.7, 83.3], [50, 83.3], [83.3, 83.3],
  ];
  const [a, , c] = line;
  const [x1, y1] = positions[a];
  const [x2, y2] = positions[c];
  return (
    <svg className="win-line" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="wlg" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#ff4d6d" />
        </linearGradient>
      </defs>
      <motion.line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="url(#wlg)"
        strokeWidth={3}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      />
    </svg>
  );
}

export default function Page() {
  const [board, setBoard] = useState<Board>(EMPTY_BOARD);
  const [xIsNext, setXIsNext] = useState(true);
  const [scores, setScores] = useState<Scores>({ X: 0, O: 0, draws: 0 });
  const [muted, setMuted] = useState(false);
  const [scoredThisRound, setScoredThisRound] = useState(false);

  useEffect(() => {
    setMuted(isMuted());
  }, []);

  const winInfo = useMemo(() => calculateWinner(board), [board]);
  const isDraw = !winInfo && board.every((c) => c !== null);
  const gameOver = !!winInfo || isDraw;
  const current: Player = xIsNext ? "X" : "O";

  const handleClick = useCallback(
    (i: number) => {
      if (board[i] || gameOver) return;
      const next = board.slice();
      next[i] = current;
      setBoard(next);
      setXIsNext(!xIsNext);
      if (current === "X") sfx.placeX();
      else sfx.placeO();
    },
    [board, current, xIsNext, gameOver],
  );

  useEffect(() => {
    if (winInfo && !scoredThisRound) {
      setScores((s) => ({ ...s, [winInfo.player]: s[winInfo.player] + 1 }));
      setScoredThisRound(true);
      sfx.win();
      fireConfetti();
    } else if (isDraw && !scoredThisRound) {
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
      setScoredThisRound(true);
      sfx.draw();
    }
  }, [winInfo, isDraw, scoredThisRound]);

  const resetBoard = useCallback(() => {
    setBoard(EMPTY_BOARD);
    setXIsNext(true);
    setScoredThisRound(false);
    sfx.reset();
  }, []);

  const resetAll = useCallback(() => {
    setBoard(EMPTY_BOARD);
    setXIsNext(true);
    setScores({ X: 0, O: 0, draws: 0 });
    setScoredThisRound(false);
    sfx.reset();
  }, []);

  const winningSet = new Set(winInfo?.line ?? []);

  const statusText = winInfo
    ? `${winInfo.player} wins!`
    : isDraw
      ? "It's a draw"
      : `${current}'s turn`;

  return (
    <div className="app">
      <div className="bg-orbs" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>

      <header className="header">
        <motion.h1
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="title-t">Tic</span>{" "}
          <span className="title-t title-alt">Tac</span>{" "}
          <span className="title-t">Toe</span>
        </motion.h1>
        <button
          className="mute-btn"
          onClick={() => setMuted(toggleMute())}
          aria-label={muted ? "Unmute" : "Mute"}
          title={muted ? "Unmute" : "Mute"}
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </header>

      <section className="scoreboard" aria-label="Scoreboard">
        <motion.div
          className={`score score-x ${current === "X" && !gameOver ? "active" : ""}`}
          layout
        >
          <span className="score-label">Player X</span>
          <span className="score-value">{scores.X}</span>
        </motion.div>
        <motion.div className="score score-draw" layout>
          <span className="score-label">Draws</span>
          <span className="score-value">{scores.draws}</span>
        </motion.div>
        <motion.div
          className={`score score-o ${current === "O" && !gameOver ? "active" : ""}`}
          layout
        >
          <span className="score-label">Player O</span>
          <span className="score-value">{scores.O}</span>
        </motion.div>
      </section>

      <motion.div
        className="status"
        key={statusText}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {statusText}
      </motion.div>

      <div className="board-wrap">
        <div className="board" role="grid" aria-label="Tic Tac Toe board">
          {board.map((cell, i) => (
            <Square
              key={i}
              index={i}
              value={cell}
              onClick={() => handleClick(i)}
              isWinning={winningSet.has(i)}
              disabled={gameOver}
            />
          ))}
          <AnimatePresence>
            {winInfo && <WinningLine line={winInfo.line} />}
          </AnimatePresence>
        </div>
      </div>

      <div className="controls">
        <motion.button
          className="btn btn-primary"
          onClick={resetBoard}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          New Round
        </motion.button>
        <motion.button
          className="btn btn-ghost"
          onClick={resetAll}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          Reset Scores
        </motion.button>
      </div>

      <footer className="footer">
        Built with React, Next.js, and Framer Motion
      </footer>
    </div>
  );
}
