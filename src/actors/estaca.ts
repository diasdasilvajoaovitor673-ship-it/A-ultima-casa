// baseado na bala do refract
import { Actor, Color, CollisionType, Rectangle, Vector } from "excalibur";
import { Grupos } from "../grupos";
import { particulas } from "../efeitos";

const COR = Color.fromHex("#c8955a");

// estaca jogada pelo neville
export class Estaca extends Actor {
  private acabou = false;

  constructor(pos: Vector, direcao: Vector) {
    super({
      name: "estaca",
      pos,
      radius: 2,
      vel: direcao.normalize().scale(200),
      collisionType: CollisionType.Passive,
      collisionGroup: Grupos.estaca,
      z: 20,
    });
  }

  onInitialize() {
    this.rotation = this.vel.toAngle();
    this.graphics.use(new Rectangle({ width: 9, height: 2, color: COR }));
    this.actions.delay(900).callMethod(() => this.cair()); // alcance maximo
  }

  onCollisionStart() {
    if (this.acabou) return;
    this.cair(); // bateu na parede
  }

  cair() {
    if (this.acabou || !this.scene) return;
    this.acabou = true;
    particulas(this.scene, this.pos, COR, 4);
    this.kill();
  }
}
