$(document).ready(function () {
  const musica = document.getElementById("musica");
  let idIntervaloTempo,
    idIntervaloGeracaoObstaculos,
    idIntervaloVerificacaoColisao,
    idIntervaloAumentoDificuldade;
  let timeoutTransicaoAutomatica;

  const nave = $("#nave");
  const velocidade = 4; // velocidade ajustada
  let posicaoHorizontal = $(window).width() / 2;
  let posicaoVertical = $(window).height() / 2;
  let vidas = 3;
  const contadorVidas = $("#contador-vidas");
  const gameOverModal = $("#game-over-modal");
  const obstaculosAtivos = [];
  let isInvincible = false;
  const fundo = document.getElementById("fundo-estrelado");
  const jogo = document.getElementById("jogo-container");

  let tempo = 0;
  const contadorTempo = $("#contador-tempo");

  let totalObstaculosSimultaneos = 15;
  let tempoMinimoQueda = 4;
  const reducaoPorAumento = 0.15;

  const tiposDeLixo = ["lixo-padrao", "garrafa-lixo", "pilha-lixo"];

  function pararJogo() {
    clearInterval(idIntervaloTempo);
    clearInterval(idIntervaloGeracaoObstaculos);
    clearInterval(idIntervaloVerificacaoColisao);
    clearInterval(idIntervaloAumentoDificuldade);
  }

  function atualizarContadorVidas() {
    contadorVidas.text(`Vidas: ${vidas}`);
  }

  const duracaoFase1 = 15000;

  timeoutTransicaoAutomatica = setTimeout(() => {
    if (vidas > 0) {
      $("#fase-msg").fadeIn(500).text("Segunda fase!");
      setTimeout(() => {
        window.location.href = "2fase.html";
      }, 2000);
    }
  }, duracaoFase1);

  musica.play().catch(() => {
    $(document).one("keydown click", () => {
      musica.play();
    });
  });

  idIntervaloTempo = setInterval(() => {
    tempo++;
    contadorTempo.text(`Tempo: ${tempo}s`);
  }, 1000);

  nave.css({ left: posicaoHorizontal, top: posicaoVertical });
  atualizarContadorVidas();

  const teclas = {};
  $(document).keydown((e) => (teclas[e.key.toLowerCase()] = true));
  $(document).keyup((e) => (teclas[e.key.toLowerCase()] = false));

  function moverNave() {
    if (vidas <= 0) return;
    const telaLargura = $(window).width();
    const telaAltura = $(window).height();

    if (teclas["arrowleft"] || teclas["a"]) {
      posicaoHorizontal -= velocidade;
      if (posicaoHorizontal < 0) posicaoHorizontal = 0;
    }
    if (teclas["arrowright"] || teclas["d"]) {
      posicaoHorizontal += velocidade;
      if (posicaoHorizontal > telaLargura - nave.width())
        posicaoHorizontal = telaLargura - nave.width();
    }
    if (teclas["arrowup"] || teclas["w"]) {
      posicaoVertical -= velocidade;
      if (posicaoVertical < 0) posicaoVertical = 0;
    }
    if (teclas["arrowdown"] || teclas["s"]) {
      posicaoVertical += velocidade;
      if (posicaoVertical > telaAltura - nave.height())
        posicaoVertical = telaAltura - nave.height();
    }

    nave.css({ left: posicaoHorizontal, top: posicaoVertical });
  }

  function gerarEstrelas() {
    const totalEstrelas = 150;
    for (let i = 0; i < totalEstrelas; i++) {
      const estrela = document.createElement("div");
      estrela.classList.add("estrela");

      const tamanho = Math.random() * 2 + 1;
      const posX = Math.random() * window.innerWidth;
      const posY = Math.random() * window.innerHeight * 2;
      const duracaoAnimacao = Math.random() * 5 + 3;
      const atrasoAnimacao = Math.random() * 5;

      estrela.style.width = `${tamanho}px`;
      estrela.style.height = `${tamanho}px`;
      estrela.style.left = `${posX}px`;
      estrela.style.top = `${posY}px`;
      estrela.style.animationDuration = `${duracaoAnimacao}s`;
      estrela.style.animationDelay = `${atrasoAnimacao}s`;

      fundo.appendChild(estrela);
    }
  }

  function gerarObstaculos() {
    const intervaloGeracao = 150;

    idIntervaloAumentoDificuldade = setInterval(() => {
      if (vidas > 0) {
        totalObstaculosSimultaneos++;
        if (tempoMinimoQueda > 1)
          tempoMinimoQueda = Math.max(1, tempoMinimoQueda - reducaoPorAumento);
      }
    }, 800);

    idIntervaloGeracaoObstaculos = setInterval(() => {
      if (obstaculosAtivos.length < totalObstaculosSimultaneos && vidas > 0) {
        const obstaculo = document.createElement("div");
        obstaculo.classList.add("obstaculo");
        const tipoAleatorio =
          tiposDeLixo[Math.floor(Math.random() * tiposDeLixo.length)];
        obstaculo.classList.add(tipoAleatorio);

        const tamanhoObstaculo = Math.random() * 30 + 30;
        const posXObstaculo =
          Math.random() * (window.innerWidth - tamanhoObstaculo);
        const duracaoAnimacaoObstaculo = Math.random() * 2 + tempoMinimoQueda;

        obstaculo.style.width = `${tamanhoObstaculo}px`;
        obstaculo.style.height = `${tamanhoObstaculo}px`;
        obstaculo.style.left = `${posXObstaculo}px`;
        obstaculo.style.top = `-50px`;
        obstaculo.style.animationDuration = `${duracaoAnimacaoObstaculo}s`;

        (jogo || document.body).appendChild(obstaculo);
        obstaculosAtivos.push(obstaculo);

        obstaculo.addEventListener("animationend", () => {
          obstaculo.remove();
          const index = obstaculosAtivos.indexOf(obstaculo);
          if (index > -1) obstaculosAtivos.splice(index, 1);
        });
      }
    }, intervaloGeracao);
  }

  function checkCollision() {
    if (isInvincible || vidas <= 0) return;

    const naveRect = nave[0].getBoundingClientRect();
    const margemAjusteColisao = 10;

    const naveHitbox = {
      left: naveRect.left + margemAjusteColisao,
      right: naveRect.right - margemAjusteColisao,
      top: naveRect.top + margemAjusteColisao,
      bottom: naveRect.bottom - margemAjusteColisao,
    };

    for (let i = obstaculosAtivos.length - 1; i >= 0; i--) {
      const obstaculo = obstaculosAtivos[i];
      const obstaculoRect = obstaculo.getBoundingClientRect();
      const obstaculoHitbox = {
        left: obstaculoRect.left + margemAjusteColisao,
        right: obstaculoRect.right - margemAjusteColisao,
        top: obstaculoRect.top + margemAjusteColisao,
        bottom: obstaculoRect.bottom - margemAjusteColisao,
      };

      if (
        naveHitbox.left < obstaculoHitbox.right &&
        naveHitbox.right > obstaculoHitbox.left &&
        naveHitbox.top < obstaculoHitbox.bottom &&
        naveHitbox.bottom > obstaculoHitbox.top
      ) {
        isInvincible = true;
        vidas--;
        atualizarContadorVidas();

        obstaculo.remove();
        obstaculosAtivos.splice(i, 1);

        isInvincible = false;

        if (vidas <= 0) {
          clearTimeout(timeoutTransicaoAutomatica);
          pararJogo();
          gameOverModal.css("display", "flex");
        }
        break;
      }
    }
  }

  function gameLoop() {
    moverNave();
    checkCollision();
    requestAnimationFrame(gameLoop);
  }

  gerarEstrelas();
  gerarObstaculos();
  gameLoop();
});
