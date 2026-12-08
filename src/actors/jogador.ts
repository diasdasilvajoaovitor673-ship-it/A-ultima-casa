// movimento com WASD, tiro em 8 direcoes e o pisca de invencivel aproveitados do refract
import { Actor, Animation, AnimationStrategy, CollisionType, Engine, Keys, Vector, vec } from "excalibur";
import { Grupos } from "../grupos";
import { Estado } from "../estado";
import { Estaca } from "./estaca";
import { Resources } from "../resources";
import { animacao } from "../sprites";

// o Robert Neville
export class Jogador extends Actor {
  velocidade = 70;
  direcao = vec(0, 1); // pra onde ta olhando
  morto = false;
  aoInteragir = () => {}; // a cena do jogo troca isso
  aoMorrer = () => {};
  private recarga = 0;
  private invencivel = 0;
  // animacoes do figma (criadas no onInitialize pq as imagens ja carregaram)
  private baixo!: Animation;
  private cima!: Animation;
  private direita!: Animation;
  private esquerda!: Animation;

  constructor(pos: Vector) {
    super({
      name: "jogador",
      pos,
      width: 8,
      height: 10,
      collisionType: CollisionType.Active,
      collisionGroup: Grupos.jogador,
      z: 30,
    });
  }

  onInitialize() {
    this.baixo = animacao(Resources.Neville, 16, 16, 140);
    this.cima = animacao(Resources.NevilleCostas, 16, 16, 140);
    this.direita = animacao(Resources.NevilleLado, 16, 16, 140);
    this.esquerda = animacao(Resources.NevilleLado, 16, 16, 140);
    this.esquerda.flipHorizontal = true; // nao tem desenho pra esquerda, so espelha
    this.graphics.use(this.baixo);
    this.baixo.pause();
  }

  // escolhe a animacao pela direcao (na diagonal vale o lado mais forte)
  trocarAnimacao(mov: Vector) {
    const atual = this.graphics.current as Animation;
    if (mov.size === 0) {
      atual.pause(); // parado fica no quadro atual
      return;
    }
    let anim = this.baixo;
    if (Math.abs(mov.x) > Math.abs(mov.y)) anim = mov.x > 0 ? this.direita : this.esquerda;
    else if (mov.y < 0) anim = this.cima;
    if (anim !== atual) this.graphics.use(anim);
    anim.play();
  }

  onPreUpdate(engine: Engine, elapsed: number) {
    if (this.morto || Estado.pausado) {
      this.vel = vec(0, 0);
      return;
    }
    this.invencivel -= elapsed;
    this.recarga -= elapsed;
    const k = engine.input.keyboard;

    // andar com WASD
    const mov = vec(0, 0);
    if (k.isHeld(Keys.A)) mov.x -= 1;
    if (k.isHeld(Keys.D)) mov.x += 1;
    if (k.isHeld(Keys.W)) mov.y -= 1;
    if (k.isHeld(Keys.S)) mov.y += 1;
    if (mov.size > 0) {
      this.direcao = mov.normalize();
      this.vel = this.direcao.scale(this.velocidade);
    } else {
      this.vel = vec(0, 0);
    }
    this.trocarAnimacao(mov);

    // atirar estaca com as setas (ou espaço pra frente)
    const mira = vec(0, 0);
    if (k.isHeld(Keys.Left)) mira.x -= 1;
    if (k.isHeld(Keys.Right)) mira.x += 1;
    if (k.isHeld(Keys.Up)) mira.y -= 1;
    if (k.isHeld(Keys.Down)) mira.y += 1;
    if (mira.size === 0 && k.isHeld(Keys.Space)) mira.setTo(this.direcao.x, this.direcao.y);
    if (mira.size > 0) this.atirar(mira);

    if (k.wasPressed(Keys.E)) this.aoInteragir();
  }

  atirar(mira: Vector) {
    if (this.recarga > 0 || Estado.estacas <= 0) return;
    Estado.estacas--;
    this.recarga = 350; // espera um pouco entre um tiro e outro
    const dir = mira.normalize();
    this.scene?.add(new Estaca(this.pos.add(dir.scale(6)), dir));
  }

  levarDano() {
    if (this.invencivel > 0 || this.morto) return;
    Estado.hp--;
    this.scene?.camera.shake(2, 2, 150);
    if (Estado.hp <= 0) {
      this.morrer();
      return;
    }
    // fica 1s invencivel piscando, senao o vampiro mata na hora
    this.invencivel = 1000;
    this.actions.blink(80, 80, 6);
  }

  morrer() {
    this.morto = true;
    this.vel = vec(0, 0);
    this.body.collisionType = CollisionType.PreventCollision;
    this.actions.clearActions();
    this.graphics.visible = true;
    const morte = animacao(Resources.NevilleMorte, 16, 16, 180, AnimationStrategy.Freeze);
    this.graphics.use(morte);
    this.actions.delay(1500).callMethod(() => this.aoMorrer()); // espera a animacao de morte
  }
}
