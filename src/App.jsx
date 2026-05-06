import { useState, useRef, useEffect } from "react";
import "./App.css";


const EXAMPLE = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

function isValidPlacement(board, row, col, num) {
  for (let c = 0; c < 9; c++) {
    if (board[row][c] === num) return false;
  }

  for (let r = 0; r < 9; r++) {
    if (board[r][col] === num) return false;
  }

  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;

  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if (board[r][c] === num) return false;
    }
  }

  return true;
}

function solve(board) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        for (let n = 1; n <= 9; n++) {
          if (isValidPlacement(board, r, c, n)) {
            board[r][c] = n;

            if (solve(board)) return true;

            board[r][c] = 0;
          }
        }
        return false;
      }
    }
  }

  return true;
}

function isConflict(board, row, col) {
  const val = board[row][col];

  if (!val) return false;

  for (let c = 0; c < 9; c++) {
    if (c !== col && board[row][c] === val) return true;
  }

  for (let r = 0; r < 9; r++) {
    if (r !== row && board[r][col] === val) return true;
  }

  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;

  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if ((r !== row || c !== col) && board[r][c] === val) {
        return true;
      }
    }
  }

  return false;
}

const emptyBoard = () =>
  Array.from({ length: 9 }, () => Array(9).fill(0));

export default function App() {
  const [board, setBoard] = useState(emptyBoard);
  const [given, setGiven] = useState(emptyBoard);
  const [solved, setSolved] = useState(emptyBoard);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState({ msg: "", type: "" });

  const inputRefs = useRef({});

  useEffect(() => {
    if (selected) {
      const ref = inputRefs.current[`${selected[0]}-${selected[1]}`];
      if (ref) ref.focus();
    }
  }, [selected]);

  const handleInput = (r, c, val) => {
    const n = parseInt(val) || 0;

    if (val !== "" && (isNaN(n) || n < 1 || n > 9)) return;

    const newBoard = board.map((row) => [...row]);
    const newGiven = given.map((row) => [...row]);
    const newSolved = solved.map((row) => [...row]);

    newBoard[r][c] = n;
    newGiven[r][c] = n ? 1 : 0;
    newSolved[r][c] = 0;

    setBoard(newBoard);
    setGiven(newGiven);
    setSolved(newSolved);

    setStatus({ msg: "", type: "" });
  };

  const handleSolve = () => {
    const working = board.map((row) => [...row]);

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (isConflict(working, r, c)) {
          setStatus({
            msg: "Fix conflicts before solving.",
            type: "error",
          });
          return;
        }
      }
    }

    if (solve(working)) {
      const newSolved = emptyBoard();

      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (!given[r][c]) newSolved[r][c] = 1;
        }
      }

      setBoard(working);
      setSolved(newSolved);

      setStatus({
        msg: "Solved!",
        type: "success",
      });
    } else {
      setStatus({
        msg: "No solution exists for this puzzle.",
        type: "error",
      });
    }
  };

  const handleClear = () => {
    setBoard(emptyBoard());
    setGiven(emptyBoard());
    setSolved(emptyBoard());

    setStatus({ msg: "", type: "" });

    setSelected(null);
  };

  const handleExample = () => {
    const g = emptyBoard();

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (EXAMPLE[r][c]) g[r][c] = 1;
      }
    }

    setBoard(EXAMPLE.map((row) => [...row]));
    setGiven(g);
    setSolved(emptyBoard());

    setStatus({ msg: "", type: "" });
  };

  const handleKeyDown = (e, r, c) => {
    const moves = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };

    if (moves[e.key]) {
      e.preventDefault();

      const [dr, dc] = moves[e.key];

      const nr = Math.max(0, Math.min(8, r + dr));
      const nc = Math.max(0, Math.min(8, c + dc));

      setSelected([nr, nc]);
    }

    if (e.key === "Backspace" || e.key === "Delete") {
      handleInput(r, c, "");
    }
  };

  const selectedVal = selected
    ? board[selected[0]][selected[1]]
    : 0;

  return (
    <div className="app">
      <h1 className="title">Sudoku Solver</h1>

      <div className="grid-wrapper">
        <div className="grid">
          {Array.from({ length: 9 }, (_, r) =>
            Array.from({ length: 9 }, (_, c) => {
              const val = board[r][c];

              const isSelected =
                selected &&
                selected[0] === r &&
                selected[1] === c;

              const isSameNum =
                selectedVal &&
                val === selectedVal &&
                !isSelected;

              const conflict = val && isConflict(board, r, c);

              const isSolved = solved[r][c];

              return (
                <div
                  key={`${r}-${c}`}
                  className={`cell ${isSelected ? "selected" : ""
                    } ${isSameNum ? "same-num" : ""}`}
                  onClick={() => setSelected([r, c])}
                >
                  <input
                    ref={(el) =>
                      (inputRefs.current[`${r}-${c}`] = el)
                    }
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={val || ""}
                    className={`${conflict ? "invalid" : ""
                      } ${isSolved
                        ? "solved"
                        : given[r][c]
                          ? "given"
                          : ""
                      }`}
                    onChange={(e) =>
                      handleInput(r, c, e.target.value)
                    }
                    onKeyDown={(e) =>
                      handleKeyDown(e, r, c)
                    }
                    onFocus={() => setSelected([r, c])}
                    readOnly={!!isSolved}
                  />
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className={`status-bar ${status.type}`}>
        {status.msg}
      </div>

      <div className="controls">
        <button
          className="btn btn-example"
          onClick={handleExample}
        >
          Example
        </button>

        <button
          className="btn btn-solve"
          onClick={handleSolve}
        >
          Solve
        </button>

        <button
          className="btn btn-clear"
          onClick={handleClear}
        >
          Clear
        </button>
      </div>

      <p className="hint">
        Click a cell and type 1–9 · Arrow keys to navigate
      </p>
    </div>
  );
}