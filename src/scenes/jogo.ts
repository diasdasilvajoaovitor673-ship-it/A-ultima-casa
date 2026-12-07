// pausa (timescale) e montar a cena no onActivate aproveitados do refract
import { Color, KeyEvent, Keys, Scene, vec } from "excalibur";
import { ALTURA, LARGURA } from "../config";
import { Estado } from "../estado";
import { MenuPausa } from "../ui/pausa";
import { texto } from "../ui/texto";

// a cena principal: casa, neville, dia e noite, vampiros
export class Jogo extends Scene {
  pausa = new MenuPausa(this, () => this.despausar(), () => this.voltarProMenu());

  // ESC pausa e despausa
  apertouTecla = (e: KeyEvent) => {
    if (e.key !== Keys.Escape) return;
    if (Estado.pausado) this.despausar();
    else this.pausar();
  };

  // roda toda vez q entra na cena (inclusive qnd joga de novo)
  onActivate() {
    this.engine.input.keyboard.on("press", this.apertouTecla);
    for (const ator of [...this.actors]) ator.kill();
    this.despausar();
    Estado.reiniciar();
    this.montar();
  }

  onDeactivate() {
    this.engine.input.keyboard.off("press", this.apertouTecla);
    this.despausar();
  }

  montar() {
    this.add(texto("EM CONSTRUCAO", vec(LARGURA / 2, ALTURA / 2), 8, Color.White)); // por enquanto
  }

  // ---------- pausa ----------

  pausar() {
    Estado.pausado = true;
    this.engine.timescale = 0; // congela tudo
    this.pausa.mostrar();
  }

  despausar() {
    this.pausa.ocultar();
    Estado.pausado = false;
    this.engine.timescale = 1;
  }

  voltarProMenu() {
    this.despausar();
    this.engine.goToScene("menu");
  }
}
