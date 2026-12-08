// baseado na bala do refract
import { Actor, Collider, Color, CollisionType, Rectangle, Vector, vec } from "excalibur";
import { Grupos } from "../grupos";
import { ALTURA, LARGURA } from "../config";
import { particulas } from "../efeitos";
import { Vampiro } from "./vampiro";
import { Item } from "./item";

const COR = Color.fromHex("#c8955a");

// estaca jogada pelo neville
// se acertar o vampiro some, se errar cai no chao e da pra pegar de volta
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

  onCollisionStart(_eu: Collider, outro: Collider) {
    if (this.acabou) return;
    const alvo = outro.owner;
    if (alvo instanceof Vampiro) {
      alvo.levarDano();
      this.acabou = true;
      this.kill();
    } else {
      // bateu na parede: volta um pouquinho pra nao cair dentro dela
      this.pos = this.pos.sub(this.vel.normalize().scale(6));
      this.cair();
    }
  }

  cair() {
    if (this.acabou || !this.scene) return;
    this.acabou = true;
    particulas(this.scene, this.pos, COR, 4);
    // nao deixa cair fora da tela
    const x = Math.min(LARGURA - 8, Math.max(8, this.pos.x));
    const y = Math.min(ALTURA - 14, Math.max(14, this.pos.y));
    this.scene.add(new Item(vec(x, y), "estaca"));
    this.kill();
  }
}
