// pausa (timescale) e montar a cena no onActivate aproveitados do refract
import { KeyEvent, Keys, Scene } from "excalibur";
import { Estado } from "../estado";
import { montarMapa } from "../mapa";
import { Janela } from "../actors/janela";
import { MenuPausa } from "../ui/pausa";

// a cena principal: casa, neville, dia e noite, vampiros
export class Jogo extends Scene {
  janelas: Janela[] = [];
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
    this.janelas = montarMapa(this);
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
