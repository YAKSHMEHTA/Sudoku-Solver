// Sidebar.jsx
// Contains: action buttons, stat cards, how-to-play tips, and new-game buttons.
// Receives everything it needs as props — no game logic lives here.

const HOW_TO_TIPS = [
  "Click any empty cell to select it.",
  "Type a number (1–9) on your keyboard to fill the cell.",
  "Press Backspace or Delete to erase a cell.",
  "Use the Arrow Keys to move between cells.",
  "Each row, column, and 3×3 box must have 1–9 with no repeats.",
  "Press Check to spot conflicts, or Auto Solve for the answer.",
];

export default function Sidebar({
  difficulty,
  remaining,
  userFilled,
  errorCount,
  timer,
  onSolve,
  onCheck,
  onReset,
  onNewGame,
}) {
  return (
    <div className="right-col">

      {/* ── Actions ─────────────────────────── */}
      <div>
        <p className="section-label">Actions</p>
        <div className="actions-group">
          <button className="action-btn action-btn-primary"   onClick={onSolve}>✦ Auto Solve</button>
          <button className="action-btn action-btn-secondary" onClick={onCheck}>Check Conflicts</button>
          <button className="action-btn action-btn-ghost"     onClick={onReset}>↩ Reset Puzzle</button>
        </div>
      </div>

      {/* ── Stats ───────────────────────────── */}
      <div>
        <p className="section-label">Progress</p>
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-val">{remaining}</div>
            <div className="stat-lab">Remaining</div>
          </div>
          <div className="stat-card">
            <div className="stat-val">{userFilled}</div>
            <div className="stat-lab">Filled</div>
          </div>
          <div className="stat-card">
            <div className={`stat-val ${errorCount > 0 ? "stat-val-error" : ""}`}>
              {errorCount}
            </div>
            <div className="stat-lab">Errors</div>
          </div>
          <div className="stat-card">
            <div className="stat-val stat-val-gold">{timer}</div>
            <div className="stat-lab">Time</div>
          </div>
        </div>
      </div>

      {/* ── How to Play ─────────────────────── */}
      <div>
        <p className="section-label">How to Play</p>
        <div className="how-to-section">
          {HOW_TO_TIPS.map((tip, i) => (
            <div key={i} className="how-to-item">
              <div className="how-to-num">{i + 1}</div>
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── New Game ────────────────────────── */}
      <div>
        <p className="section-label">New Game</p>
        <div className="new-game-group">
          {["easy", "medium", "hard"].map((d) => (
            <button
              key={d}
              className={`new-game-btn ${difficulty === d ? "active" : ""}`}
              onClick={() => onNewGame(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}