// Monte Carlo simulation for draw probability in vanish + optional shrinking board
// Usage: node scripts/simulate_draw.js [games] [randomVanish 0|1] [shrinkingBoard 0|1]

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

function hasViableWinLine(blocked) {
  return WINNING_COMBOS.some(combo => !combo.some(cell => blocked.includes(cell)));
}

function pickVanishIndex(queue, randomVanish) {
  if (!randomVanish || Math.random() < 0.70) return 0;
  return Math.floor(Math.random() * queue.length);
}

function pickCellToBlock(board, blocked, moveCount) {
  if (moveCount === 0 || moveCount % 6 !== 0) return null;
  const empty = board.map((v,i)=> (v===null && !blocked.includes(i)?i:-1)).filter(i=>i>=0);
  if (!empty.length) return null;
  const viable = WINNING_COMBOS.filter(combo => !combo.some(c=>blocked.includes(c)));
  if (!viable.length) return null;
  const safe = empty.filter(cell => viable.some(combo => !combo.includes(cell)));
  if (!safe.length) return null;
  return safe[Math.floor(Math.random()*safe.length)];
}

function runGame(limits, randomVanish, shrinkingBoard) {
  const board = Array(CELL_COUNT).fill(null);
  const queues = { X: [], O: [] };
  let current = 'X';
  let moveCount = 0;
  let blocked = [];
  const powerUsed = { X: false, O: false };

  while (true) {
    // get legal moves
    const moves = board.map((v,i)=> (v===null && !blocked.includes(i)?i:-1)).filter(i=>i>=0);
    if (!moves.length) return { result: 'draw' };
    // pick random move
    const idx = moves[Math.floor(Math.random()*moves.length)];
    board[idx] = current;
    queues[current].push(idx);

    // check win
    const w = checkWinner(board);
    moveCount++;
    if (w) return { result: 'win', winner: w };

    // Safety cap to avoid extremely long or non-terminating games in simulation
    if (moveCount >= 1000) return { result: 'draw' };

    // vanish
    if (queues[current].length >= limits[current]) {
      const vIdx = pickVanishIndex(queues[current], randomVanish);
      const vanished = queues[current][vIdx];
      queues[current].splice(vIdx,1);
      board[vanished] = null;
    }

    // shrinking block
    if (shrinkingBoard) {
      const pick = pickCellToBlock(board, blocked, moveCount);
      if (pick !== null) blocked.push(pick);
    }

    // check draw by no viable win lines
    if (!hasViableWinLine(blocked)) return { result: 'draw' };

    // next
    current = current === 'X' ? 'O' : 'X';
  }
}

function simulate(games, randomVanish, shrinkingBoard) {
  const limits = { X: 5, O: 5 };
  let draws = 0, xwins=0, owins=0;
  for (let i=0;i<games;i++) {
    const r = runGame(limits, randomVanish, shrinkingBoard);
    if (r.result === 'draw') draws++;
    else if (r.winner === 'X') xwins++;
    else if (r.winner === 'O') owins++;
    if ((i+1) % 10000 === 0) process.stdout.write(`.${i+1}`);
  }
  return {games, draws, xwins, owins, drawRate: draws/games};
}

if (require.main === module) {
  const games = parseInt(process.argv[2]||'50000',10);
  const randomVanish = process.argv[3]==='1';
  const shrinkingBoard = process.argv[4]==='1';
  console.log(`Running ${games} games. randomVanish=${randomVanish}, shrinkingBoard=${shrinkingBoard}`);
  const res = simulate(games, randomVanish, shrinkingBoard);
  console.log('\nResult:', res);
}
