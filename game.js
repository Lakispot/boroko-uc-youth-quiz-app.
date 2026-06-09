const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const restartBtn = document.getElementById('restartBtn');

const gameWidth = canvas.width;
const gameHeight = canvas.height;
let score = 0;
let lives = 3;
let gameOver = false;

const player = {
  width: 50,
  height: 18,
  x: gameWidth / 2 - 25,
  y: gameHeight - 50,
  speed: 6,
  moveLeft: false,
  moveRight: false,
};

const asteroids = [];

function resetGame() {
  score = 0;
  lives = 3;
  gameOver = false;
  player.x = gameWidth / 2 - player.width / 2;
  asteroids.length = 0;
  updateHUD();
  requestAnimationFrame(gameLoop);
}

function createAsteroid() {
  const size = Math.random() * 24 + 18;
  asteroids.push({
    x: Math.random() * (gameWidth - size),
    y: -size,
    size,
    speed: Math.random() * 2.5 + 2.5,
  });
}

function updateHUD() {
  scoreEl.textContent = score;
  livesEl.textContent = lives;
}

function drawPlayer() {
  ctx.fillStyle = '#7ec0ff';
  ctx.fillRect(player.x, player.y, player.width, player.height);
  ctx.fillStyle = '#d0f1ff';
  ctx.fillRect(player.x + 10, player.y - 12, player.width - 20, 10);
}

function drawAsteroids() {
  ctx.fillStyle = '#f1c40f';
  asteroids.forEach(a => {
    ctx.beginPath();
    ctx.arc(a.x + a.size/2, a.y + a.size/2, a.size/2, 0, Math.PI * 2);
    ctx.fill();
  });
}

function updatePlayer() {
  if (player.moveLeft) player.x -= player.speed;
  if (player.moveRight) player.x += player.speed;
  player.x = Math.max(0, Math.min(player.x, gameWidth - player.width));
}

function updateAsteroids() {
  asteroids.forEach((a, index) => {
    a.y += a.speed;
    if (a.y > gameHeight) {
      asteroids.splice(index, 1);
      score += 10;
      updateHUD();
    }
  });
}

function checkCollision() {
  return asteroids.some((a, index) => {
    const closestX = Math.max(player.x, Math.min(a.x + a.size/2, player.x + player.width));
    const closestY = Math.max(player.y, Math.min(a.y + a.size/2, player.y + player.height));
    const dx = a.x + a.size/2 - closestX;
    const dy = a.y + a.size/2 - closestY;
    const collision = dx * dx + dy * dy < (a.size / 2) ** 2;
    if (collision) {
      asteroids.splice(index, 1);
      lives -= 1;
      updateHUD();
      if (lives <= 0) gameOver = true;
    }
    return collision;
  });
}

function drawOverlay() {
  if (!gameOver) return;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillRect(0, 0, gameWidth, gameHeight);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 36px Arial';
  ctx.fillText('Game Over', gameWidth / 2, gameHeight / 2 - 10);
  ctx.font = '18px Arial';
  ctx.fillText(`Final score: ${score}`, gameWidth / 2, gameHeight / 2 + 22);
}

function gameLoop() {
  ctx.clearRect(0, 0, gameWidth, gameHeight);
  updatePlayer();
  if (Math.random() < 0.03) createAsteroid();
  updateAsteroids();
  drawPlayer();
  drawAsteroids();
  checkCollision();
  drawOverlay();
  if (!gameOver) requestAnimationFrame(gameLoop);
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') player.moveLeft = true;
  if (event.key === 'ArrowRight') player.moveRight = true;
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft') player.moveLeft = false;
  if (event.key === 'ArrowRight') player.moveRight = false;
});

restartBtn.addEventListener('click', resetGame);

resetGame();
