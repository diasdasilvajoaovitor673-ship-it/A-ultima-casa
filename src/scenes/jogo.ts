// pausa (timescale) e montar a cena no onActivate aproveitados do refract
import { Actor, Color, Engine, KeyEvent, Keys, Scene, vec } from "excalibur";
import { ALTURA, DIA_MS, LARGURA, NOITE_MS, TOTAL_NOITES } from "../config";
import { Estado } from "../estado";
import { montarMapa, dentroDaCasa } from "../mapa";
import { Jogador } from "../actors/jogador";
import { Janela, MAX_TABUAS } from "../actors/janela";
import { Item, TipoItem } from "../actors/item";
import { Vampiro } from "../actors/vampiro";
import { Hud } from "../ui/hud";
import { Escuridao } from "../ui/escuridao";
import { Ambiente, vela } from "../ui/ambiente";
import { MenuPausa } from "../ui/pausa";
import { cortina, textoFlutuante } from "../efeitos";
import { texto } from "../ui/texto";

// a cena principal: casa, neville, dia e noite, vampiros
export class Jogo extends Scene {
  jogador!: Jogador;
  janelas: Janela[] = [];
  hud!: Hud;
  escuridao!: Escuridao;
  ambiente!: Ambiente;
  pausa = new MenuPausa(this, () => this.despausar(), () => this.voltarProMenu());

  // relogio
  fase: "dia" | "noite" = "dia";
  tempoRestante = DIA_MS;
  avisouPorDoSol = false;

  // vampiros
  tempoProximoVampiro = 0;
  cortmanApareceu = false;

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
    this.jogador.aoInteragir = () => this.interagir();
    this.jogador.aoMorrer = () => this.engine.goToScene("gameover");
    this.add(this.jogador);

    this.escuridao = new Escuridao();
    this.add(this.escuridao);
    this.ambiente = new Ambiente();
    this.add(this.ambiente);
    // duas velas dentro de casa, nos cantos
    this.add(vela(124, 70));
    this.add(vela(196, 70));
    this.escuridao.velas = [vec(124, 70), vec(196, 70)];
    this.hud = new Hud();
    this.add(this.hud);

    this.fase = "dia";
    this.tempoRestante = DIA_MS;
    this.avisouPorDoSol = false;

    this.espalharItens();
    this.aviso(`DIA ${Estado.noite}`, Color.fromHex("#ffd76a"));
    cortina(this, LARGURA, ALTURA);
  }

  onPreUpdate(engine: Engine, elapsed: number) {
    if (Estado.pausado || this.jogador.morto) return;

    this.passarTempo(elapsed);
    this.escuridao.luz = this.jogador.pos;
    this.hud.relogio = this.textoRelogio();
    this.hud.dica = this.dica();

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
      this.chegarVampiros(elapsed);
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
    this.tempoProximoVampiro = 1500;
    this.cortmanApareceu = false;
    this.escuridao.alvo = 1;
    this.ambiente.noite = true;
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
    this.ambiente.noite = false;

    // sol nasceu: os vampiros queimam e o alho seca
    for (const a of [...this.actors]) if (a instanceof Vampiro) a.queimar();
    for (const j of this.janelas) j.tirarAlho();

    if (Estado.noite >= TOTAL_NOITES) {
      this.engine.goToScene("vitoria");
      return;
    }
    Estado.noite++;
    Estado.hp = Math.min(Estado.hpMax, Estado.hp + 1); // descansou, recupera 1 de vida
    this.aviso(`AMANHECEU - DIA ${Estado.noite}`, Color.fromHex("#ffd76a"));
    this.espalharItens();
  }

  // ---------- coisas do dia ----------

  espalharItens() {
    const tipos: TipoItem[] = ["madeira", "madeira", "madeira", "estacas", "estacas", "alho"];
    for (const tipo of tipos) this.add(new Item(this.lugarNoQuintal(), tipo));
  }

  // sorteia um lugar no quintal longe da casa
  lugarNoQuintal() {
    while (true) {
      const x = 14 + Math.random() * (LARGURA - 28);
      const y = 22 + Math.random() * (ALTURA - 44);
      const pertoDaCasa = x > 96 && x < 224 && y > 42 && y < 138;
      if (!pertoDaCasa) return vec(x, y);
    }
  }

  janelaPerto() {
    return this.janelas.find((j) => j.pos.distance(this.jogador.pos) < 22);
  }

  // tecla E: prega tabua, se ja tiver cheia pendura alho
  interagir() {
    const j = this.janelaPerto();
    if (!j) return;
    if (j.tabuas < MAX_TABUAS && Estado.tabuas > 0) {
      j.consertar();
      Estado.tabuas--;
      textoFlutuante(this, j.pos.add(vec(0, -8)), "PREGOU!", Color.fromHex("#a8743f"));
    } else if (Estado.alho > 0 && j.pendurarAlho()) {
      Estado.alho--;
      textoFlutuante(this, j.pos.add(vec(0, -8)), "ALHO!", Color.fromHex("#f1ead2"));
    }
  }

  dica() {
    const j = this.janelaPerto();
    if (!j) return "";
    if (j.tabuas < MAX_TABUAS) return Estado.tabuas > 0 ? "E - PREGAR TABUA" : "SEM TABUAS";
    if (!j.alho && Estado.alho > 0) return "E - PENDURAR ALHO";
    return "";
  }

  // ---------- coisas da noite ----------

  // cada noite vem mais vampiro e mais rapido
  chegarVampiros(elapsed: number) {
    const passou = NOITE_MS - this.tempoRestante;
    const total = 6 + 4 * Estado.noite;
    this.tempoProximoVampiro -= elapsed;

    // para de nascer vampiro no finalzinho da noite
    if (this.tempoProximoVampiro <= 0 && passou < NOITE_MS * 0.85) {
      this.tempoProximoVampiro = (NOITE_MS * 0.8) / total;
      this.add(new Vampiro(this.lugarNaBorda(), 20 + 4 * Estado.noite, this.janelas));
    }
    // o cortman aparece uma vez por noite
    if (!this.cortmanApareceu && passou > 25_000) {
      this.cortmanApareceu = true;
      this.add(new Vampiro(this.lugarNaBorda(), 16 + 3 * Estado.noite, this.janelas, true));
    }
  }

  // um ponto qualquer logo fora da tela
  lugarNaBorda() {
    const lado = Math.floor(Math.random() * 4);
    const t = Math.random();
    if (lado === 0) return vec(t * LARGURA, -6);
    if (lado === 1) return vec(t * LARGURA, ALTURA + 6);
    if (lado === 2) return vec(-6, t * ALTURA);
    return vec(LARGURA + 6, t * ALTURA);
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
