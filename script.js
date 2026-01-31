const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");

// Estado del juego
let score = 0;
let gameOver = false;

// Jugador
const player = {
  x: 180,
  y: 520,
  w: 40,
  h: 40,
  speed: 6
};

// Arrays
let enemies = [];
let bullets = [];
let particles = [];

// Controles
document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft" && player.x > 0) {
    player.x -= player.speed;
  }
  if (e.key === "ArrowRight" && player.x < canvas.width - player.w) {
    player.x += player.speed;
  }
  if (e.code === "Space" && !gameOver) {
    shoot();
  }
  if (e.key === "r" && gameOver) {
    restart();
  }
});

// Disparar
function shoot() {
  bullets.push({
    x: player.x + player.w / 2 - 3,
    y: player.y,
    w: 6,
    h: 15,
    speed: 8
  });
}

// Enemigos
function spawnEnemy() {
  enemies.push({
    x: Math.random() * (canvas.width - 30),
    y: -30,
    w: 30,
    h: 30,
    speed: 3 + score * 0.01
  });
}

// Explosiones
function createExplosion(x, y, color) {
  for (let i = 0; i < 15; i++) {
    particles.push({
      x,
      y,
      size: Math.random() * 4 + 2,
      speedX: (Math.random() - 0.5) * 6,
      speedY: (Math.random() - 0.5) * 6,
      life: 30,
      color
    });
  }
}

// Dibujos
function drawPlayer() {
  ctx.fillStyle = "#0ff";
  ctx.shadowBlur = 20;
  ctx.shadowColor = "#0ff";
  ctx.fillRect(player.x, player.y, player.w, player.h);
}

function drawEnemies() {
  ctx.fillStyle = "#f0f";
  ctx.shadowColor = "#f0f";
  enemies.forEach(e => {
    ctx.fillRect(e.x, e.y, e.w, e.h);
  });
}

function drawBullets() {
  ctx.fillStyle = "#ff0";
  ctx.shadowColor = "#ff0";
  bullets.forEach(b => {
    ctx.fillRect(b.x, b.y, b.w, b.h);
  });
}

function drawParticles() {
  particles.forEach(p => {
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Updates
function updateEnemies() {
  enemies.forEach(e => e.y += e.speed);
  enemies = enemies.filter(e => e.y < canvas.height + 40);
}

function updateBullets() {
  bullets.forEach(b => b.y -= b.speed);
  bullets = bullets.filter(b => b.y > -20);
}

function updateParticles() {
  particles.forEach(p => {
    p.x += p.speedX;
    p.y += p.speedY;
    p.life--;
    p.size *= 0.95;
  });
  particles = particles.filter(p => p.life > 0);
}

// Colisiones
function checkCollision() {
  for (let e of enemies) {
    if (
      player.x < e.x + e.w &&
      player.x + player.w > e.x &&
      player.y < e.y + e.h &&
      player.y + player.h > e.y
    ) {
      gameOver = true;
    }
  }
}

function bulletCollision() {
  bullets.forEach((b, bi) => {
    enemies.forEach((e, ei) => {
      if (
        b.x < e.x + e.w &&
        b.x + b.w > e.x &&
        b.y < e.y + e.h &&
        b.y + b.h > e.y
      ) {
        createExplosion(e.x + e.w / 2, e.y + e.h / 2, "#f0f");
        bullets.splice(bi, 1);
        enemies.splice(ei, 1);
        score += 20;
      }
    });
  });
}

// Game Over
function drawGameOver() {
  ctx.fillStyle = "#fff";
  ctx.font = "30px Arial";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
  ctx.font = "16px Arial";
  ctx.fillText("Presiona R para reiniciar", canvas.width / 2, canvas.height / 2 + 40);
}

// Reinicio
function restart() {
  score = 0;
  enemies = [];
  bullets = [];
  particles = [];
  gameOver = false;
  player.x = 180;
}

// Loop principal
function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameOver) {
    drawPlayer();
    drawEnemies();
    drawBullets();
    drawParticles();

    updateEnemies();
    updateBullets();
    updateParticles();

    checkCollision();
    bulletCollision();

    score++;
    scoreEl.textContent = score;

    if (score % 50 === 0) {
      spawnEnemy();
    }
  } else {
    drawGameOver();
  }

  requestAnimationFrame(loop);
}

// Start
spawnEnemy();
loop();
