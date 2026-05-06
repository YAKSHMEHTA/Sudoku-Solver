// SudokuGrid.jsx
// Renders the 9×9 board. Receives all state as props — no logic lives here.

function sameBox(r1, c1, r2, c2) {
  return (
    Math.floor(r1 / 3) === Math.floor(r2 / 3) &&
    Math.floor(c1 / 3) === Math.floor(c2 / 3)
  );
}

export default function SudokuGrid({ board, given, selected, errors, solvedCells, onSelectCell }) {
  // The value in the currently selected cell (used to highlight matching numbers)
  const selVal = selected ? board[selected[0]][selected[1]] : 0;

  return (
    <div className="grid-outer">
      <div className="sudoku-grid">
        {board.map((row, r) =>
          row.map((val, c) => {
            const key = `${r}-${c}`;

            // ── Compute cell state ──────────────────────
            const isSelected  = selected?.[0] === r && selected?.[1] === c;
            const isHighlight = !isSelected && selected &&
              (selected[0] === r || selected[1] === c || sameBox(r, c, selected[0], selected[1]));
            const isSameVal   = !isSelected && selVal !== 0 && val === selVal;
            const isError     = errors.has(key);
            const isSolved    = solvedCells.has(key);
            const isGiven     = given[r][c];

            // ── Build className list ────────────────────
            const classes = ["cell"];
            if (isGiven)    classes.push("cell-given");
            if (isSelected) classes.push("cell-selected");
            else if (isHighlight) classes.push("cell-highlight");
            else if (isSameVal)   classes.push("cell-same-val");
            if (isError)  classes.push("cell-error");
            if (isSolved) classes.push("cell-solved");

            // Box-divider borders
            if (c === 2 || c === 5) classes.push("border-box-right");
            if (r === 2 || r === 5) classes.push("border-box-bottom");
            if (c === 0) classes.push("no-border-left");
            if (r === 0) classes.push("no-border-top");

            return (
              <div
                key={key}
                className={classes.join(" ")}
                onClick={() => !isGiven && onSelectCell(r, c)}
              >
                {val !== 0 ? val : ""}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}