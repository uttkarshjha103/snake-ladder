// ─── Game Data ───────────────────────────────────────────────────────────────

const SNAKES = {
  99: 54, 70: 55, 52: 42, 25: 22, 95: 73, 61: 19, 87: 24, 47: 26
};

const LADDERS = {
  3: 22, 8: 26, 20: 29, 32: 44, 58: 77, 60: 95, 69: 90, 71: 92
};

const DICE_FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

// ─── State ────────────────────────────────────────────────────────────────────

let players = [
  { name: 'Player 1', pos: 0, color: '#ff4757', emoji: '🔴' },
  { name: 'Player 2', pos: 0, color: '#1e90ff', emoji: '🔵' }
];
let currentPlayer = 0;
let gameOver = false;

// ─── Canvas Setup ─────────────────────────────────────────────────────────────

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const SIZE = canvas.width;
const CELL = SIZE / 10;

// ─── Draw Board ───────────────────────────────────────────────────────────────

function drawBoard() {
  ctx.clearRect(0, 0, SIZE, SIZE);

  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 10; col++) {
      const num = cellNumber(row, col);
      const { x, y } = cellToXY(num);

      // Alternating colors
      ctx.fillStyle = (row + col) % 2 === 0 ? '#2d3561' : '#1a1f3a';
      ctx.fillRect(x, y, CELL, CELL);

      // Cell border
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x, y, CELL, CELL);

      // Cell number
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = `${CELL * 0.22}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText(num, x + CELL / 2, y + CELL * 0.28);
    }
  }

  drawSnakes();
  drawLadders();
  drawPlayers();
}

function cellNumber(row, col) {
  const r = 9 - row;
  return r % 2 === 0 ? r * 10 + col + 1 : r * 10 + (9 - col) + 1;
}

function cellToXY(num) {
  num = num - 1;
  const row = Math.floor(num / 10);
  const col = num % 10;
  const displayRow = 9 - row;
  const displayCol = row % 2 === 0 ? col : 9 - col;
  return { x: displayCol * CELL, y: displayRow * CELL };
}

function cellCenter(num) {
  const { x, y } = cellToXY(num);
  return { x: x + CELL / 2, y: y + CELL / 2 };
}

// ─── Draw Snakes ──────────────────────────────────────────────────────────────

function drawSnakes() {
  Object.entries(SNAKES).forEach(([head, tail]) => {
    const h = cellCenter(parseInt(head));
    const t = cellCenter(parseInt(tail));

    ctx.beginPath();
    ctx.moveTo(h.x, h.y);

    // Wavy snake body
    const mx = (h.x + t.x) / 2 + 20;
    const my = (h.y + t.y) / 2 - 20;
    ctx.quadraticCurveTo(mx, my, t.x, t.y);

    ctx.strokeStyle = '#ff4757';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Snake head circle
    ctx.beginPath();
    ctx.arc(h.x, h.y, CELL * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = '#ff6b81';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `${CELL * 0.22}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('🐍', h.x, h.y + 5);
  });
}

// ─── Draw Ladders ─────────────────────────────────────────────────────────────

function drawLadders() {
  Object.entries(LADDERS).forEach(([start, end]) => {
    const s = cellCenter(parseInt(start));
    const e = cellCenter(parseInt(end));

    // Ladder rails
    const dx = (e.y - s.y) / Math.hypot(e.x - s.x, e.y - s.y) * 6;
    const dy = (e.x - s.x) / Math.hypot(e.x - s.x, e.y - s.y) * 6;

    ctx.beginPath();
    ctx.moveTo(s.x - dx, s.y + dy);
    ctx.lineTo(e.x - dx, e.y + dy);
    ctx.strokeStyle = '#2ed573';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(s.x + dx, s.y - dy);
    ctx.lineTo(e.x + dx, e.y - dy);
    ctx.stroke();

    // Rungs
    const steps = 5;
    for (let i = 1; i <= steps; i++) {
      const rx = s.x + (e.x - s.x) * (i / (steps + 1));
      const ry = s.y + (e.y - s.y) * (i / (steps + 1));
      ctx.beginPath();
      ctx.moveTo(rx - dx * 2, ry + dy * 2);
      ctx.lineTo(rx + dx * 2, ry - dy * 2);
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Ladder emoji at bottom
    ctx.font = `${CELL * 0.22}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('🪜', s.x, s.y + 5);
  });
}

// ─── Draw Players ─────────────────────────────────────────────────────────────

function drawPlayers() {
  players.forEach((p, i) => {
    if (p.pos === 0) return;
    const { x, y } = cellToXY(p.pos);
    const offset = i === 0 ? CELL * 0.25 : CELL * 0.55;

    ctx.font = `${CELL * 0.38}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText(p.emoji, x + offset, y + CELL * 0.72);
  });
}

// ─── Game Logic ───────────────────────────────────────────────────────────────

function rollDice() {
  if (gameOver) return;

  const btn = document.getElementById('rollBtn');
  btn.disabled = true;

  const dice = document.getElementById('diceDisplay');
  dice.classList.add('rolling');

  // Animate dice
  let count = 0;
  const interval = setInterval(() => {
    const temp = Math.ceil(Math.random() * 6);
    dice.textContent = DICE_FACES[temp];
    count++;
    if (count >= 8) {
      clearInterval(interval);
      dice.classList.remove('rolling');
      const roll = Math.ceil(Math.random() * 6);
      dice.textContent = DICE_FACES[roll];
      document.getElementById('diceValue').textContent = roll;
      processMove(roll);
    }
  }, 80);
}

function processMove(roll) {
  const p = players[currentPlayer];
  const oldPos = p.pos;
  let newPos = p.pos + roll;

  addLog(`${p.emoji} ${p.name} rolled <b>${roll}</b> — moved from ${oldPos} to ${Math.min(newPos, 100)}`);

  // Can't go beyond 100
  if (newPos > 100) {
    addLog(`${p.emoji} ${p.name} needs exact roll to reach 100. Stay at ${oldPos}.`);
    newPos = oldPos;
  } else {
    p.pos = newPos;

    // Check snake
    if (SNAKES[newPos]) {
      const snakeTail = SNAKES[newPos];
      addLog(`🐍 Oh no! Snake at ${newPos}! ${p.name} slides down to ${snakeTail}`, 'snake');
      setTimeout(() => {
        p.pos = snakeTail;
        updateUI();
        drawBoard();
        finishTurn();
      }, 600);
      updateUI();
      drawBoard();
      return;
    }

    // Check ladder
    if (LADDERS[newPos]) {
      const ladderTop = LADDERS[newPos];
      addLog(`🪜 Ladder at ${newPos}! ${p.name} climbs up to ${ladderTop}`, 'ladder');
      setTimeout(() => {
        p.pos = ladderTop;
        updateUI();
        drawBoard();
        finishTurn();
      }, 600);
      updateUI();
      drawBoard();
      return;
    }
  }

  updateUI();
  drawBoard();
  finishTurn();
}

function finishTurn() {
  const p = players[currentPlayer];

  // Check win
  if (p.pos === 100) {
    addLog(`🏆 ${p.name} wins the game!`, 'win');
    gameOver = true;
    setTimeout(() => {
      document.getElementById('winMessage').textContent = `${p.emoji} ${p.name} Wins!`;
      document.getElementById('winModal').classList.remove('hidden');
    }, 500);
    return;
  }

  // Switch player
  currentPlayer = currentPlayer === 0 ? 1 : 0;
  updateActivePlayer();
  document.getElementById('rollBtn').disabled = false;
}

// ─── UI Updates ───────────────────────────────────────────────────────────────

function updateUI() {
  document.getElementById('p1pos').textContent = players[0].pos;
  document.getElementById('p2pos').textContent = players[1].pos;
}

function updateActivePlayer() {
  document.getElementById('p1card').classList.toggle('active', currentPlayer === 0);
  document.getElementById('p2card').classList.toggle('active', currentPlayer === 1);
}

function addLog(msg, type = '') {
  const div = document.createElement('div');
  div.className = `log-msg ${type}`;
  div.innerHTML = msg;
  const log = document.getElementById('logMessages');
  log.prepend(div);
  // Keep only last 20 messages
  while (log.children.length > 20) log.removeChild(log.lastChild);
}

// ─── Restart ──────────────────────────────────────────────────────────────────

function restartGame() {
  players[0].pos = 0;
  players[1].pos = 0;
  currentPlayer = 0;
  gameOver = false;
  document.getElementById('diceDisplay').textContent = '🎲';
  document.getElementById('diceValue').textContent = '-';
  document.getElementById('logMessages').innerHTML = '';
  document.getElementById('winModal').classList.add('hidden');
  document.getElementById('rollBtn').disabled = false;
  updateUI();
  updateActivePlayer();
  drawBoard();
  addLog('🎮 Game started! Player 1 goes first.');
}

// ─── Event Listeners ──────────────────────────────────────────────────────────

document.getElementById('rollBtn').addEventListener('click', rollDice);
document.getElementById('restartBtn').addEventListener('click', restartGame);

// ─── Init ─────────────────────────────────────────────────────────────────────

restartGame();
