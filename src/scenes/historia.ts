import { Color, Engine, Keys, Scene, vec } from "excalibur";
import { ALTURA, LARGURA, TOTAL_NOITES } from "../config";
import { texto } from "../ui/texto";

// resuminho da historia antes de comecar (max ~38 letras por linha senao sai da tela)
const LINHAS = [
  "Los Angeles, 1976.",
  "",
  "Uma praga transformou todos em",
  "vampiros. Robert Neville é o",
  "último homem vivo.",
  "",
  "De dia, junte madeira, estacas e",
  "alho e pregue tábuas nas janelas.",
  "À noite, eles vêm.",
  "",
  `Sobreviva a ${TOTAL_NOITES} noites.`,
];

const CONTROLES = ["WASD andar   SETAS atirar estaca", "E pregar tábua/alho   ESC pausa"];

export class Historia extends Scene {
  onActivate() {
    this.clear();
    this.backgroundColor = Color.fromHex("#0b0a12");

    // as linhas vao aparecendo uma por uma
    LINHAS.forEach((linha, i) => {
      if (!linha) return;
      const cor = i === 0 ? Color.fromHex("#ffd76a") : Color.fromHex("#e9e4d0");
      const t = texto(linha, vec(LARGURA / 2, 14 + i * 11), 8, cor);
      t.graphics.opacity = 0;
      t.actions.delay(i * 180).fade(1, 300);
      this.add(t);
    });
    CONTROLES.forEach((c, i) => this.add(texto(c, vec(LARGURA / 2, ALTURA - 42 + i * 11), 8, Color.fromHex("#9a93a8"))));
    this.add(texto("ENTER - COMEÇAR", vec(LARGURA / 2, ALTURA - 14), 8, Color.White));
  }

  onPreUpdate(engine: Engine) {
    if (engine.input.keyboard.wasPressed(Keys.Enter)) engine.goToScene("jogo");
  }
}
