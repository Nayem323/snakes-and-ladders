// Board configuration and helpers for a 10x10 Snakes & Ladders board.

export const SIZE = 10;
export const TOTAL = SIZE * SIZE; // 100

// Ladders (climb up): start -> end
export const LADDERS = {
  1: 38,
  4: 14,
  9: 31,
  21: 42,
  28: 84,
  36: 44,
  51: 67,
  71: 91,
  83: 97,
};

// Snakes (slide down): head -> tail
export const SNAKES = {
  16: 6,
  47: 26,
  49: 11,
  56: 53,
  62: 19,
  64: 60,
  87: 24,
  93: 73,
  95: 75,
  98: 78,
};

// Combined jump map.
export const JUMPS = { ...LADDERS, ...SNAKES };

// Eight distinct player colors.
export const COLORS = [
  "#f87171", // red
  "#60a5fa", // blue
  "#34d399", // green
  "#fbbf24", // amber
  "#c084fc", // purple
  "#f472b6", // pink
  "#22d3ee", // cyan
  "#a3e635", // lime
];

// Given a square number (1..100), return its {row, col} on the rendered grid
// where row 0 is the top row and col 0 is the leftmost column.
export function squareToGrid(n) {
  const rowFromBottom = Math.floor((n - 1) / SIZE);
  const indexInRow = (n - 1) % SIZE;
  const col = rowFromBottom % 2 === 0 ? indexInRow : SIZE - 1 - indexInRow;
  const row = SIZE - 1 - rowFromBottom;
  return { row, col };
}

// Center position of a square as percentages of the board (for absolute layout).
export function squareToPercent(n) {
  const { row, col } = squareToGrid(n);
  return {
    x: (col + 0.5) * (100 / SIZE),
    y: (row + 0.5) * (100 / SIZE),
  };
}

// Given a grid cell (row from top, col from left), return the square number.
export function gridToSquare(row, col) {
  const rowFromBottom = SIZE - 1 - row;
  const indexInRow = rowFromBottom % 2 === 0 ? col : SIZE - 1 - col;
  return rowFromBottom * SIZE + indexInRow + 1;
}
