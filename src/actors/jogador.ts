// movimento com WASD, tiro em 8 direcoes e o pisca de invencivel aproveitados do refract
import { Actor, Color, CollisionType, Engine, GraphicsGroup, Keys, Rectangle, Vector, vec } from "excalibur";
import { Grupos } from "../grupos";
import { Estado } from "../estado";
import { Estaca } from "./estaca";

// o Robert Neville
export class Jogador extends Actor {
  velocidade = 70;
  direcao = vec(0, 1); // pra onde ta olhando
  morto = false;
  aoInteragir = () => {}; // a cena do jogo troca isso
  aoMorrer = () => {};
  private recarga = 0;
  private invencivel = 0;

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
    this.graphics.use(bonecoProvisorio());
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
    this.actions.rotateTo(Math.PI / 2, 4).fade(0.3, 600).callMethod(() => this.aoMorrer());
  }
}

// boneco feito de quadradinho, so ate o sprite ficar pronto
function bonecoProvisorio() {
  return new GraphicsGroup({
    members: [
      { graphic: new Rectangle({ width: 8, height: 7, color: Color.fromHex("#6b5a44") }), offset: vec(0, 5) },
      { graphic: new Rectangle({ width: 6, height: 5, color: Color.fromHex("#e0b48a") }), offset: vec(1, 0) },
      { graphic: new Rectangle({ width: 6, height: 2, color: Color.fromHex("#3a2a1e") }), offset: vec(1, 0) },
    ],
  });
}
