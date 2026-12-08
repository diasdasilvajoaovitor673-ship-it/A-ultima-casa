import { Actor, Collider, Color, CollisionType, GraphicsGroup, Rectangle, Vector, vec } from "excalibur";
import { Grupos } from "../grupos";
import { Estado } from "../estado";
import { textoFlutuante } from "../efeitos";
import { Jogador } from "./jogador";

export type TipoItem = "madeira" | "estacas" | "estaca" | "alho";

const MARROM = Color.fromHex("#c8955a");
const BRANCO = Color.fromHex("#f1ead2");

// coisa no chao q o neville pega encostando
export class Item extends Actor {
  private pego = false;

  constructor(pos: Vector, public tipo: TipoItem) {
    super({
      name: "item",
      pos,
      width: 10,
      height: 10,
      collisionType: CollisionType.Passive,
      collisionGroup: Grupos.item,
      z: 10,
    });
  }

  onInitialize() {
    this.graphics.use(desenhoProvisorio(this.tipo));
    // fica pulsando pra chamar atencao
    this.actions.repeatForever((a) => a.scaleTo(vec(1.15, 1.15), vec(0.6, 0.6)).scaleTo(vec(1, 1), vec(0.6, 0.6)));
  }

  onCollisionStart(_eu: Collider, outro: Collider) {
    if (this.pego || !(outro.owner instanceof Jogador) || !this.scene) return;
    this.pego = true;

    let texto = "";
    if (this.tipo === "madeira") {
      Estado.tabuas += 1;
      texto = "+1 TABUA";
    } else if (this.tipo === "estacas") {
      Estado.estacas += 3;
      texto = "+3 ESTACAS";
    } else if (this.tipo === "estaca") {
      Estado.estacas += 1;
      texto = "+1 ESTACA";
    } else {
      Estado.alho += 1;
      texto = "+1 ALHO";
    }
    textoFlutuante(this.scene, this.pos.add(vec(0, -8)), texto, this.tipo === "alho" ? BRANCO : MARROM);
    this.kill();
  }
}

function desenhoProvisorio(tipo: TipoItem) {
  if (tipo === "alho") {
    return new GraphicsGroup({
      members: [
        { graphic: new Rectangle({ width: 7, height: 6, color: BRANCO }), offset: vec(0, 2) },
        { graphic: new Rectangle({ width: 3, height: 3, color: Color.fromHex("#8fae6a") }), offset: vec(2, 0) },
      ],
    });
  }
  if (tipo === "estaca") {
    return new GraphicsGroup({ members: [{ graphic: new Rectangle({ width: 2, height: 8, color: MARROM }), offset: vec(0, 0) }] });
  }
  if (tipo === "estacas") {
    return new GraphicsGroup({
      members: [0, 3, 6].map((x) => ({ graphic: new Rectangle({ width: 2, height: 9, color: MARROM }), offset: vec(x, 0) })),
    });
  }
  // madeira
  return new GraphicsGroup({
    members: [0, 4].map((y) => ({ graphic: new Rectangle({ width: 11, height: 3, color: Color.fromHex("#a8743f") }), offset: vec(0, y) })),
  });
}
