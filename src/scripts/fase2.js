document.addEventListener("DOMContentLoaded", () => {
  const musica = document.getElementById("musica");

  // ===================== CANVAS =====================
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
  });

  // ===================== ESTRELAS =====================
  const estrelas = [];
  for (let i = 0; i < 100; i++) {
    estrelas.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 1.5 + 0.5,
      alpha: Math.random(),
    });
  }

  function drawEstrelas() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    estrelas.forEach((e) => {
      e.alpha += (Math.random() - 0.5) * 0.05; // Faz as estrelas piscarem (adicionado)
      if (e.alpha > 1) e.alpha = 1;
      if (e.alpha < 0) e.alpha = 0;

      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${e.alpha})`;
      ctx.fill();
    });
  }

  // ===================== IMAGENS =====================
  const naveImg = new Image();
  naveImg.src = "assets/img/nave.png";

  const enemyImgs = [
    "assets/img/lixo_jogo2.png",
    "assets/img/pilha.png",
    "assets/img/garrafa_jogo.png",
  ].map((src) => {
    const img = new Image();
    img.src = src;
    return img;
  });

  // ===================== PLAYER =====================
  const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 80,
    speed: 5,
    vidas: 3,
  };

  // ===================== INIMIGOS =====================
  let enemies = [];
  let spawnInterval;
  let intervaloTempo;
  let tempo = 0;
  let gameOver = false;
  let gameWin = false;

  function spawnEnemySafe() {
    let x, y;
    const safeDistance = 150;
    let tries = 0;
    do {
      x = Math.random() * (canvas.width - 80);
      y = Math.random() * (canvas.height - 80);
      tries++;
    } while (
      enemies.some((e) => Math.hypot(e.x - x, e.y - y) < safeDistance) &&
      tries < 50
    );

    enemies.push({
      x,
      y,
      size: 80,
      speed: 2 + Math.random() * 2,
      dirX: (Math.random() - 0.5) * 1,
      dirY: (Math.random() - 0.5) * 1,
      img: enemyImgs[Math.floor(Math.random() * enemyImgs.length)],
    });
  }

  function spawnEnemiesInicial() {
    for (let i = 0; i < 5; i++) spawnEnemySafe();
  }
  spawnEnemiesInicial();

  spawnInterval = setInterval(() => {
    if (!gameOver && !gameWin) spawnEnemySafe();
  }, 3000);

  // ===================== EXPLOSÕES =====================
  let explosions = [];
  function updateExplosions() {
    explosions.forEach((exp) => {
      exp.radius += 2;
      exp.alpha -= 0.05;
    });
    explosions = explosions.filter((exp) => exp.alpha > 0);
  }
  function drawExplosions() {
    explosions.forEach((exp) => {
      ctx.beginPath();
      ctx.arc(
        exp.x + player.size / 2,
        exp.y + player.size / 2,
        exp.radius,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = `rgba(255,100,0,${exp.alpha})`;
      ctx.fill();
    });
  }

  // ===================== CONTROLES =====================
  let keys = {};
  window.addEventListener("keydown", (e) => (keys[e.key.toLowerCase()] = true));
  window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

  function movePlayer() {
    if ((keys["w"] || keys["arrowup"]) && player.y > 0)
      player.y -= player.speed;
    if (
      (keys["s"] || keys["arrowdown"]) &&
      player.y + player.size < canvas.height
    )
      player.y += player.speed;
    if ((keys["a"] || keys["arrowleft"]) && player.x > 0)
      player.x -= player.speed;
    if (
      (keys["d"] || keys["arrowright"]) &&
      player.x + player.size < canvas.width
    )
      player.x += player.speed;
  }

  // ===================== ATUALIZA INIMIGOS =====================
  function updateEnemies() {
    enemies.forEach((enemy, index) => {
      let dx = player.x - enemy.x;
      let dy = player.y - enemy.y;
      let dist = Math.hypot(dx, dy);

      // Lógica de Repulsão (para evitar acúmulo)
      enemies.forEach((otherEnemy, otherIndex) => {
        if (index === otherIndex) return;

        let dx_other = otherEnemy.x - enemy.x;
        let dy_other = otherEnemy.y - enemy.y;
        let dist_other = Math.hypot(dx_other, dy_other);
        const repelDistance = 100;

        if (dist_other < repelDistance) {
          let force = (repelDistance - dist_other) / repelDistance;
          enemy.x -= dx_other * force * 0.05;
          enemy.y -= dy_other * force * 0.05;
        }
      });

      // Movimento em direção ao player
      enemy.x += (dx / dist) * enemy.speed + enemy.dirX;
      enemy.y += (dy / dist) * enemy.speed + enemy.dirY;

      // Colisão e correção de Bordas
      if (enemy.x < 0 || enemy.x + enemy.size > canvas.width) {
        enemy.dirX *= -1;
        enemy.x = Math.max(0, Math.min(canvas.width - enemy.size, enemy.x));
      }
      if (enemy.y < 0 || enemy.y + enemy.size > canvas.height) {
        enemy.dirY *= -1;
        enemy.y = Math.max(0, Math.min(canvas.height - enemy.size, enemy.y));
      }

      // Colisão com o Player
      let pr = player.size / 2,
        er = enemy.size / 2;
      let px = player.x + pr,
        py = player.y + pr,
        ex = enemy.x + er,
        ey = enemy.y + er;

      if (Math.hypot(px - ex, py - ey) < pr + er && !gameOver && !gameWin) {
        player.vidas--;
        document.getElementById("contador-vidas").innerText =
          "Vidas: " + player.vidas;
        explosions.push({ x: player.x, y: player.y, radius: 10, alpha: 1 });
        enemies.splice(index, 1);
        spawnEnemySafe();
        if (player.vidas <= 0) triggerGameOver();
      }
    });
  }

  // ===================== DESENHO =====================
  function drawPlayer() {
    ctx.drawImage(naveImg, player.x, player.y, player.size, player.size);
  }
  function drawEnemies() {
    enemies.forEach((e) => ctx.drawImage(e.img, e.x, e.y, e.size, e.size));
  }

  // ===================== TEMPO & FINAIS =====================
  function iniciarTempo() {
    intervaloTempo = setInterval(() => {
      if (gameOver || gameWin) return;
      tempo++;
      document.getElementById("contador-tempo").innerText = `Tempo: ${tempo}s`;

      // NOVA CONDIÇÃO DE VITÓRIA: 15 segundos E mais de 0 vidas
      if (tempo >= 15 && player.vidas > 0) triggerWin();
    }, 1000);
  }

  function triggerWin() {
    gameWin = true;
    clearInterval(spawnInterval);
    clearInterval(intervaloTempo);
    musica.pause();
    document.getElementById("win-modal").style.display = "flex";
  }

  function triggerGameOver() {
    gameOver = true;
    clearInterval(spawnInterval);
    clearInterval(intervaloTempo);
    musica.pause();
    document.getElementById("game-over-modal").style.display = "flex";
  }

  // ===================== GAME LOOP =====================
  function gameLoop() {
    drawEstrelas();
    movePlayer();
    updateEnemies();
    updateExplosions();
    drawPlayer();
    drawEnemies();
    drawExplosions();

    if (!gameOver && !gameWin) requestAnimationFrame(gameLoop);
  }

  // ===================== REINICIAR =====================
  window.restartGame = function () {
    player.vidas = 3;
    enemies = [];
    explosions = [];
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
    gameOver = false;
    gameWin = false;
    tempo = 0;
    document.getElementById("contador-vidas").innerText =
      "Vidas: " + player.vidas;
    document.getElementById("contador-tempo").innerText = `Tempo: ${tempo}s`;
    document.getElementById("game-over-modal").style.display = "none";
    document.getElementById("win-modal").style.display = "none";

    spawnEnemiesInicial();
    clearInterval(spawnInterval);
    spawnInterval = setInterval(() => {
      if (!gameOver && !gameWin) spawnEnemySafe();
    }, 3000);
    clearInterval(intervaloTempo);
    iniciarTempo();
    gameLoop();
    musica.play().catch(() => {});
  };

  iniciarTempo();
  naveImg.onload = gameLoop;
  if (naveImg.complete) gameLoop();
});
