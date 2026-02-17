const btn = document.getElementById("btn-musica");
const musica = document.getElementById("musica");
let tocando = false;

btn.addEventListener("click", () => {
  if (!tocando) {
    musica
      .play()
      .then(() => {
        tocando = true;
        btn.style.opacity = "0.7";
      })
      .catch((err) => console.log("Erro ao tentar tocar a música:", err));
  } else {
    musica.pause();
    tocando = false;
    btn.style.opacity = "1";
  }
});
