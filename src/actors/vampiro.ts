// perseguir o jogador veio dos robos do refract, a parte das janelas é nova
import { Actor, Animation, AnimationStrategy, Color, CollisionType, Engine, Vector, vec } from "excalibur";
import { Grupos } from "../grupos";
import { Estado } from "../estado";
import { particulas, textoFlutuante } from "../efeitos";
import { dentroDaCasa } from "../mapa";
import { Resources } from "../resources";
import { animacao } from "../sprites";
import { Janela } from "./janela";
import { Jogador } from "./jogador";
import { Item } from "./item";

const VERMELHO = Color.fromHex("#ff3b3b");

// vampiro (a criatura do figma)
// se o neville ta dentro de casa ele vai na janela mais perto e arranca as tabuas
// se a janela abriu ele entra, e se o neville ta fora ele vai direto nele
export class Vampiro extends Actor {
  hp = 1;
  morto = false;
  private recargaGolpe = 0;
  private tempoGrito = 4000;
  private andar!: Animation;
  private ataque: Animation | null = null;

  constructor(pos: Vector, public velocidade: number, private janelas: Janela[], public cortman = false) {
    super({
      name: cortman ? "cortman" : "vampiro",
      pos,
      width: cortman ? 12 : 8,
      height: cortman ? 18 : 12,
      collisionType: CollisionType.Active,
      collisionGroup: Grupos.vampiro,
      z: 95, // fica por cima do escuro, senao nao da pra ver eles de noite
    });
    if (cortman) this.hp = 3 + Estado.noite; // o cortman aguenta mais
  }

  onInitialize() {
    if (this.cortman) {
      this.andar = animacao(Resources.Cortman, 24, 32, 200);
    } else {
      this.andar = animacao(Resources.Criatura, 16, 24, 160);
      this.ataque = animacao(Resources.CriaturaAtaque, 16, 24, 150);
    }
    this.graphics.use(this.andar);
    this.graphics.opacity = 0;
    this.actions.fade(1, 400); // aparece aos poucos
  }

  onPreUpdate(_engine: Engine, elapsed: number) {
    if (this.morto || Estado.pausado) {
      this.vel = vec(0, 0);
      return;
    }
    this.recargaGolpe -= elapsed;

    const jogador = this.scene?.actors.find((a) => a instanceof Jogador) as Jogador | undefined;
    if (!jogador || jogador.morto) {
      this.vel = vec(0, 0);
      return;
    }
    if (this.cortman) this.gritar(elapsed);

    // encostou no neville = dano
    if (this.pos.distance(jogador.pos) < 10) jogador.levarDano();

    const destino = this.pensarDestino(jogador);
    const rumo = destino.sub(this.pos);
    this.vel = rumo.size > 1 ? rumo.normalize().scale(this.velocidade) : vec(0, 0);
    if (this.vel.x !== 0) this.andar.flipHorizontal = this.vel.x < 0; // vira pro lado q ta andando
  }

  // decide pra onde ir
  pensarDestino(jogador: Jogador) {
    if (!dentroDaCasa(jogador.pos) || dentroDaCasa(this.pos)) return jogador.pos;

    const janela = this.janelaMaisPerto();
    const pontoFora = janela.pos.add(janela.fora.scale(12));
    const pontoDentro = janela.pos.sub(janela.fora.scale(14));

    if (janela.quebrada()) {
      // vai ate a janela e depois entra
      return this.pos.distance(pontoFora) < 6 ? pontoDentro : pontoFora;
    }
    if (this.pos.distance(janela.pos) < 18) {
      // ta colado na janela: arranca tabua
      if (this.recargaGolpe <= 0) {
        this.recargaGolpe = this.cortman ? 900 : 1600;
        janela.golpe();
        this.arranhar();
        if (this.scene) particulas(this.scene, janela.pos, Color.fromHex("#7a0f1c"), 4);
      }
      return this.pos;
    }
    return pontoFora;
  }

  // animacao de ataque rapidinha e volta a andar
  arranhar() {
    if (!this.ataque) return;
    this.ataque.reset();
    this.graphics.use(this.ataque);
    this.actions.delay(300).callMethod(() => {
      if (!this.morto) this.graphics.use(this.andar);
    });
  }

  // janela mais perto q nao tem alho (se todas tiverem alho, qualquer uma)
  janelaMaisPerto() {
    let opcoes = this.janelas.filter((j) => !j.alho);
    if (opcoes.length === 0) opcoes = this.janelas;
    let melhor = opcoes[0];
    for (const j of opcoes) {
      if (this.pos.distance(j.pos) < this.pos.distance(melhor.pos)) melhor = j;
    }
    return melhor;
  }

  // igual no livro kkk
  gritar(elapsed: number) {
    this.tempoGrito -= elapsed;
    if (this.tempoGrito > 0 || !this.scene) return;
    this.tempoGrito = 6000;
    textoFlutuante(this.scene, this.pos.add(vec(0, -20)), "SAI DE CASA, NEVILLE!", VERMELHO, 1400);
  }

  levarDano() {
    if (this.morto || !this.scene) return;
    this.hp--;
    respingo(this.scene, this.pos);
    if (this.hp > 0) {
      this.actions.blink(50, 50, 3);
      return;
    }
    // estaca no coracao: as vezes deixa umas estacas
    if (Math.random() < 0.35) this.scene.add(new Item(this.pos.clone(), "estacas"));
    this.morrer();
  }

  // qnd amanhece eles queimam
  queimar() {
    this.morrer();
  }

  // vira cinza (o cortman so some no sangue pq nao tem desenho de morte)
  morrer() {
    if (this.morto) return;
    this.morto = true;
    this.vel = vec(0, 0);
    this.body.collisionType = CollisionType.PreventCollision;
    this.actions.clearActions();
    this.graphics.opacity = 1;
    if (this.cortman) {
      if (this.scene) particulas(this.scene, this.pos, Color.fromHex("#c8283c"), 16);
      this.kill();
      return;
    }
    const cinza = animacao(Resources.CriaturaMorte, 16, 24, 160, AnimationStrategy.End);
    cinza.events.on("end", () => this.kill());
    this.graphics.use(cinza);
  }
}

// respingo de sangue do figma
function respingo(cena: NonNullable<Actor["scene"]>, pos: Vector) {
  const r = new Actor({ pos: pos.clone(), z: 96, collisionType: CollisionType.PreventCollision });
  const anim = animacao(Resources.Acerto, 16, 16, 70, AnimationStrategy.End);
  anim.events.on("end", () => r.kill());
  r.graphics.use(anim);
  cena.add(r);
}
