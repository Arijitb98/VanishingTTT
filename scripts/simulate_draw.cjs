// CommonJS Monte Carlo simulation for draw probability
const BOARD_SIZE = 4;
const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;
const WINNING_COMBOS = (() => {
  const lines = [];
  for (let r = 0; r < 4; r++) lines.push([r * 4, r * 4 + 1, r * 4 + 2, r * 4 + 3]);
  for (let c = 0; c < 4; c++) lines.push([c, c + 4, c + 8, c + 12]);
  lines.push([0, 5, 10, 15]);
  lines.push([3, 6, 9, 12]);
  return lines;
})();

function checkWinner(board) {
  for (const combo of WINNING_COMBOS) {
    const [a,b,c,d] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c] && board[a] === board[d]) {
      return board[a];
    }
  }
  return null;
}

function countViableWinLines(blocked) {
  return WINNING_COMBOS.filter(
    (combo) => !combo.some((cell) => blocked.includes(cell)),
  ).length;
}

function hasMinWinLines(blocked, minLines) {
  return countViableWinLines(blocked) >= minLines;
}

function pickVanishIndex(queue, randomVanish) {
  if (!randomVanish || Math.random() < 0.70) return 0;
  return Math.floor(Math.random() * queue.length);
}

function pickCellToBlock(board, blocked, moveCount, minLines) {
  if (moveCount === 0 || moveCount % 6 !== 0) return null;
  const empty = board.map((v,i)=> (v===null && !blocked.includes(i)?i:-1)).filter(i=>i>=0);
  if (!empty.length) return null;
  // Only block cells that keep at least `minLines` viable win lines.
  const candidates = [];
  for (const cell of empty) {
    const newBlocked = [...blocked, cell];
    if (hasMinWinLines(newBlocked, minLines)) {
      candidates.push(cell);
    }
  }
  if (!candidates.length) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function runGame(limits, randomVanish, shrinkingBoard, minLines) {
  const board = Array(CELL_COUNT).fill(null);
  const queues = { X: [], O: [] };
  let current = 'X';
  let moveCount = 0;
  let blocked = [];

  while (true) {
    const moves = board.map((v,i)=> (v===null && !blocked.includes(i)?i:-1)).filter(i=>i>=0);
    if (!moves.length) return { result: 'draw', reason: 'noMoves' };
    const idx = moves[Math.floor(Math.random()*moves.length)];
    board[idx] = current;
    queues[current].push(idx);

    const w = checkWinner(board);
    moveCount++;
    if (w) return { result: 'win', winner: w };

    // Safety: cap game length to avoid extremely long / non-terminating games
    // under certain parameter combinations (e.g., deterministic vanish
    // + shrinking board that preserves at least one viable line).
    if (moveCount >= 1000) return { result: 'draw', reason: 'maxMoves' };

    if (queues[current].length >= limits[current]) {
      const vIdx = pickVanishIndex(queues[current], randomVanish);
      const vanished = queues[current][vIdx];
      queues[current].splice(vIdx,1);
      board[vanished] = null;
    }

    if (shrinkingBoard) {
      const pick = pickCellToBlock(board, blocked, moveCount, minLines);
      if (pick !== null) blocked.push(pick);
    }

    if (!hasMinWinLines(blocked, minLines)) return { result: 'draw', reason: 'noWinLine' };

    current = current === 'X' ? 'O' : 'X';
  }
}

function simulate(games, randomVanish, shrinkingBoard, minLines) {
  const limits = { X: 5, O: 5 };
  let draws = 0, xwins=0, owins=0;
  const drawReasons = { noMoves: 0, noWinLine: 0, maxMoves: 0 };
  for (let i=0;i<games;i++) {
    const r = runGame(limits, randomVanish, shrinkingBoard, minLines);
    if (r.result === 'draw') {
      draws++;
      if (r.reason && drawReasons[r.reason] !== undefined) {
        drawReasons[r.reason]++;
      }
    }
    else if (r.winner === 'X') xwins++;
    else if (r.winner === 'O') owins++;
    if ((i+1) % 10000 === 0) process.stdout.write(`.${i+1}`);
  }
  return {games, draws, xwins, owins, drawRate: draws/games, drawReasons};
}

const games = parseInt(process.argv[2]||'50000',10);
const randomVanish = process.argv[3]==='1';
const shrinkingBoard = process.argv[4]==='1';
const minLines = parseInt(process.argv[5] || '1', 10);
console.log(`Running ${games} games. randomVanish=${randomVanish}, shrinkingBoard=${shrinkingBoard}, minLines=${minLines}`);
const res = simulate(games, randomVanish, shrinkingBoard, minLines);
console.log('\nResult:', res);
