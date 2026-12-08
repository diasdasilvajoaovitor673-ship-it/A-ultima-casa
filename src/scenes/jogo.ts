// pausa (timescale) e montar a cena no onActivate aproveitados do refract
import { Actor, Color, Engine, KeyEvent, Keys, Scene, vec } from "excalibur";
import { ALTURA, DIA_MS, LARGURA, NOITE_MS, TOTAL_NOITES } from "../config";
import { Estado } from "../estado";
import { montarMapa, dentroDaCasa } from "../mapa";
import { Jogador } from "../actors/jogador";
import { Janela } from "../actors/janela";
import { Hud } from "../ui/hud";
import { Escuridao } from "../ui/escuridao";
import { MenuPausa } from "../ui/pausa";
import { cortina, textoFlutuante } from "../efeitos";
import { texto } from "../ui/texto";

// a cena principal: casa, neville, dia e noite, vampiros
export class Jogo extends Scene {
  jogador!: Jogador;
  janelas: Janela[] = [];
  hud!: Hud;
  escuridao!: Escuridao;
  pausa = new MenuPausa(this, () => this.despausar(), () => this.voltarProMenu());

  // relogio
  fase: "dia" | "noite" = "dia";
  tempoRestante = DIA_MS;
  avisouPorDoSol = false;

  avisoNaTela: Actor | null = null;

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

    this.jogador = new Jogador(vec(160, 96)); // comeca dentro de casa
    this.jogador.aoMorrer = () => this.engine.goToScene("gameover");
    this.add(this.jogador);

    this.escuridao = new Escuridao();
    this.add(this.escuridao);
    this.hud = new Hud();
    this.add(this.hud);

    this.fase = "dia";
    this.tempoRestante = DIA_MS;
    this.avisouPorDoSol = false;

    this.aviso(`DIA ${Estado.noite}`, Color.fromHex("#ffd76a"));
    cortina(this, LARGURA, ALTURA);
  }

  onPreUpdate(engine: Engine, elapsed: number) {
    if (Estado.pausado || this.jogador.morto) return;

    this.passarTempo(elapsed);
    this.escuridao.luz = this.jogador.pos;
    this.hud.relogio = this.textoRelogio();

    // N pula o resto do dia (bom pra testar e apresentar)
    if (engine.input.keyboard.wasPressed(Keys.N) && this.fase === "dia") this.tempoRestante = 0;
  }

  // ---------- dia e noite ----------

  passarTempo(elapsed: number) {
    this.tempoRestante -= elapsed;

    if (this.fase === "dia") {
      if (!this.avisouPorDoSol && this.tempoRestante <= 10_000) {
        this.avisouPorDoSol = true;
        this.aviso("O SOL ESTA SE PONDO", Color.fromHex("#ff9a3b"));
      }
      if (this.tempoRestante <= 0) this.anoitecer();
    } else {
      if (this.tempoRestante <= 0) this.amanhecer();
    }
  }

  textoRelogio() {
    const s = Math.max(0, Math.ceil(this.tempoRestante / 1000));
    const minutos = Math.floor(s / 60);
    const segundos = String(s % 60).padStart(2, "0");
    return `${this.fase === "dia" ? "DIA" : "NOITE"} ${Estado.noite}  ${minutos}:${segundos}`;
  }

  anoitecer() {
    this.fase = "noite";
    this.tempoRestante = NOITE_MS;
    this.escuridao.alvo = 1;
    this.aviso(`NOITE ${Estado.noite}`, Color.fromHex("#c8283c"));
    if (!dentroDaCasa(this.jogador.pos)) {
      textoFlutuante(this, this.jogador.pos.add(vec(0, -10)), "VOLTE PRA CASA!", Color.fromHex("#c8283c"), 1500);
    }
  }

  amanhecer() {
    this.fase = "dia";
    this.tempoRestante = DIA_MS;
    this.avisouPorDoSol = false;
    this.escuridao.alvo = 0;


    if (Estado.noite >= TOTAL_NOITES) {
      this.engine.goToScene("menu"); // depois vai ter a tela de vitoria
      return;
    }
    Estado.noite++;
    Estado.hp = Math.min(Estado.hpMax, Estado.hp + 1); // descansou, recupera 1 de vida
    this.aviso(`AMANHECEU - DIA ${Estado.noite}`, Color.fromHex("#ffd76a"));
  }

  // ---------- avisos e pausa ----------

  // texto no topo da tela, um de cada vez
  aviso(conteudo: string, cor: Color) {
    this.avisoNaTela?.kill();
    const t = texto(conteudo, vec(LARGURA / 2, 34), 8, cor, 210);
    t.actions.delay(1800).fade(0, 400).die();
    this.avisoNaTela = t;
    this.add(t);
  }

  pausar() {
    if (this.jogador?.morto) return;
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
