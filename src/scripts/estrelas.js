const fundo = document.getElementById("fundo-estrelado");
const totalEstrelas = 150;

for (let i = 0; i < totalEstrelas; i++) {
  const estrela = document.createElement("div");
  estrela.classList.add("estrela");

  const tamanho = Math.random() * 2 + 1; // Tamanho entre 1px e 3px
  const posX = Math.random() * window.innerWidth;
  const posY = Math.random() * window.innerHeight;

  estrela.style.width = `${tamanho}px`;
  estrela.style.height = `${tamanho}px`;
  estrela.style.left = `${posX}px`;
  estrela.style.top = `${posY}px`;

  fundo.appendChild(estrela);
}
