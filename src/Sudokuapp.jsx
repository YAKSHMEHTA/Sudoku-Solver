// SudokuApp.jsx
// Root component: owns ALL game state and logic.
// Passes only the data each child needs — no logic leaks into children.

import { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";
import SudokuGrid from "./SudokuGrid";
import Sidebar    from "./Sidebar";

// ── Puzzle data ───────────────────────────────────────────────────────────────
const PUZZLES = {
  easy: [
    [5,3,0,0,7,0,0,0,0],[6,0,0,1,9,5,0,0,0],[0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3],[4,0,0,8,0,3,0,0,1],[7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9],
  ],
  medium: [
    [0,0,0,2,6,0,7,0,1],[6,8,0,0,7,0,0,9,0],[1,9,0,0,0,4,5,0,0],
    [8,2,0,1,0,0,0,4,0],[0,0,4,6,0,2,9,0,0],[0,5,0,0,0,3,0,2,8],
    [0,0,9,3,0,0,0,7,4],[0,4,0,0,5,0,0,3,6],[7,0,3,0,1,8,0,0,0],
  ],
  hard: [
    [0,0,0,0,0,0,0,1,0],[4,0,0,0,0,0,0,0,0],[0,2,0,0,0,0,0,0,0],
    [0,0,0,0,5,0,4,0,7],[0,0,8,0,0,0,3,0,0],[0,0,1,0,9,0,0,0,0],
    [3,0,0,4,0,0,2,0,0],[0,5,0,1,0,0,0,0,0],[0,0,0,8,0,6,0,0,0],
  ],
};

// ── Pure helpers ──────────────────────────────────────────────────────────────
function cloneBoard(b) {
  return b.map(r => [...r]);
}

function isValidPlacement(board, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === num) return false;
    if (board[i][col] === num) return false;
    const br = 3 * Math.floor(row / 3) + Math.floor(i / 3);
    const bc = 3 * Math.floor(col / 3) + (i % 3);
    if (board[br][bc] === num) return false;
  }
  return true;
}

// Backtracking solver — mutates the board it receives, returns true if solved
function solveSudoku(board) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        for (let n = 1; n <= 9; n++) {
          if (isValidPlacement(board, r, c, n)) {
            board[r][c] = n;
            if (solveSudoku(board)) return true;
            board[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

// Returns a Set of "r-c" keys that have conflicts
function validateBoard(board, given) {
  const errors = new Set();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = board[r][c];
      if (!given[r][c] && v !== 0) {
        const copy = cloneBoard(board);
        copy[r][c] = 0;
        if (!isValidPlacement(copy, r, c, v)) errors.add(`${r}-${c}`);
      }
    }
  }
  return errors;
}

// ── Timer hook ────────────────────────────────────────────────────────────────
function useTimer(running) {
  const [seconds, setSeconds] = useState(0);

  // Reset to 0 whenever `running` flips back to true
  useEffect(() => { setSeconds(0); }, [running]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

// ── Toast hook ────────────────────────────────────────────────────────────────
function useToast() {
  const [toast, setToast] = useState(null);
  const ref = useRef(null);

  const show = useCallback((message, type = "info") => {
    setToast({ message, type });
    clearTimeout(ref.current);
    ref.current = setTimeout(() => setToast(null), 2500);
  }, []);

  return { toast, show };
}

// ── Toast UI ──────────────────────────────────────────────────────────────────
function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className="toast-wrap">
      <div className={`toast toast-${toast.type}`}>{toast.message}</div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function SudokuApp() {
  // ── Game state ──────────────────────────────────────────────────
  const [difficulty,   setDifficulty]   = useState("easy");
  const [board,        setBoard]        = useState(() => cloneBoard(PUZZLES.easy));
  const [given,        setGiven]        = useState(() => PUZZLES.easy.map(r => r.map(v => v !== 0)));
  const [selected,     setSelected]     = useState(null);   // [row, col] or null
  const [errors,       setErrors]       = useState(new Set());
  const [solvedCells,  setSolvedCells]  = useState(new Set());
  const [gameWon,      setGameWon]      = useState(false);
  const [timerRunning, setTimerRunning] = useState(true);

  const timer          = useTimer(timerRunning);
  const { toast, show: showToast } = useToast();

  // ── Actions ─────────────────────────────────────────────────────
  const loadPuzzle = useCallback((diff) => {
    const p = cloneBoard(PUZZLES[diff]);
    setDifficulty(diff);
    setBoard(p);
    setGiven(p.map(r => r.map(v => v !== 0)));
    setSelected(null);
    setErrors(new Set());
    setSolvedCells(new Set());
    setGameWon(false);
    setTimerRunning(false);
    setTimeout(() => setTimerRunning(true), 10); // tiny delay resets the hook
  }, []);

  const resetPuzzle = useCallback(() => {
    setBoard(b => {
      const nb = cloneBoard(b);
      for (let r = 0; r < 9; r++)
        for (let c = 0; c < 9; c++)
          if (!given[r][c]) nb[r][c] = 0;
      return nb;
    });
    setErrors(new Set());
    setSolvedCells(new Set());
    setGameWon(false);
    setTimerRunning(false);
    setTimeout(() => setTimerRunning(true), 10);
  }, [given]);

  // Place a number into the selected cell (0 = erase)
  const placeNumber = useCallback((n) => {
    if (!selected) return;
    const [r, c] = selected;
    if (given[r][c]) { showToast("Given cell — can't change it!", "err"); return; }
    if (gameWon) return;

    setBoard(prev => {
      const next = cloneBoard(prev);
      next[r][c] = n;

      const errs = validateBoard(next, given);
      setErrors(errs);

      const allFilled = next.flat().every(v => v !== 0);
      if (allFilled && errs.size === 0) {
        setGameWon(true);
        setTimerRunning(false);
        showToast("🎉 Puzzle Complete!", "ok");
      }
      return next;
    });
  }, [selected, given, gameWon, showToast]);

  const handleSolve = useCallback(() => {
    const copy = cloneBoard(board);
    if (solveSudoku(copy)) {
      const newSolved = new Set();
      for (let r = 0; r < 9; r++)
        for (let c = 0; c < 9; c++)
          if (!given[r][c]) newSolved.add(`${r}-${c}`);
      setBoard(copy);
      setSolvedCells(newSolved);
      setErrors(new Set());
      setGameWon(true);
      setTimerRunning(false);
      showToast("Solved by algorithm!", "ok");
    } else {
      showToast("No solution — check your entries.", "err");
    }
  }, [board, given, showToast]);

  const handleCheck = useCallback(() => {
    const errs = validateBoard(board, given);
    setErrors(errs);
    if (errs.size === 0) showToast("No conflicts found!", "ok");
    else showToast(`${errs.size} conflict${errs.size > 1 ? "s" : ""} found.`, "err");
  }, [board, given, showToast]);

  // ── Keyboard input ───────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      // Number entry
      if (e.key >= "1" && e.key <= "9") { placeNumber(parseInt(e.key)); return; }
      if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") { placeNumber(0); return; }

      // Arrow-key navigation
      if (!selected) return;
      const [r, c] = selected;
      if (e.key === "ArrowUp")    { e.preventDefault(); setSelected([Math.max(0, r - 1), c]); }
      if (e.key === "ArrowDown")  { e.preventDefault(); setSelected([Math.min(8, r + 1), c]); }
      if (e.key === "ArrowLeft")  { e.preventDefault(); setSelected([r, Math.max(0, c - 1)]); }
      if (e.key === "ArrowRight") { e.preventDefault(); setSelected([r, Math.min(8, c + 1)]); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [placeNumber, selected]);

  // ── Derived stats ────────────────────────────────────────────────
  const filled     = board.flat().filter(v => v !== 0).length;
  const givenCount = given.flat().filter(Boolean).length;
  const userFilled = filled - givenCount;
  const remaining  = 81 - filled;
  const progress   = Math.round((filled / 81) * 100);

  // ── Render ───────────────────────────────────────────────────────
  return (
    <div className="sudoku-root">

      {/* ── Header ────────────────────────────────────────── */}
      <header className="sudoku-header">
        <div className="sudoku-logo">
          <span className="sudoku-logo-accent">SU</span>DOKU
        </div>
        <nav className="sudoku-nav">
          {["easy", "medium", "hard"].map(d => (
            <button
              key={d}
              className={`nav-diff-btn ${difficulty === d ? "active" : ""}`}
              onClick={() => loadPuzzle(d)}
            >
              {d}
            </button>
          ))}
          <div className="timer-badge">{timer}</div>
        </nav>
      </header>

      {/* ── Main ──────────────────────────────────────────── */}
      <main className="sudoku-main">

        {/* Left column: progress + grid */}
        <div className="left-col">
          {/* Progress bar */}
          <div className="progress-wrap">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <p className="progress-label">{progress}% FILLED</p>
          </div>

          {/* The board — SudokuGrid handles all rendering */}
          <SudokuGrid
            board={board}
            given={given}
            selected={selected}
            errors={errors}
            solvedCells={solvedCells}
            onSelectCell={(r, c) => setSelected([r, c])}
          />

          <p className="keyboard-hint">
            ← click a cell, then type 1–9 · backspace to erase · arrow keys to move →
          </p>
        </div>

        {/* Right column: sidebar with controls and stats */}
        <Sidebar
          difficulty={difficulty}
          remaining={remaining}
          userFilled={userFilled}
          errorCount={errors.size}
          timer={timer}
          onSolve={handleSolve}
          onCheck={handleCheck}
          onReset={resetPuzzle}
          onNewGame={loadPuzzle}
        />
      </main>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="sudoku-footer">
        SUDOKU SOLVER · FILL EVERY ROW, COLUMN & BOX WITH 1–9
      </footer>

      <Toast toast={toast} />
    </div>
  );
}