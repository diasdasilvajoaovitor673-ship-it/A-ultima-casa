import { Actor, Collider, Color, CollisionType, Vector, vec } from "excalibur";
import { Grupos } from "../grupos";
import { Estado } from "../estado";
import { textoFlutuante } from "../efeitos";
import { Jogador } from "./jogador";
import { Resources } from "../resources";
import { quadro } from "../sprites";

export type TipoItem = "madeira" | "estacas" | "estaca" | "alho";

const MARROM = Color.fromHex("#c8955a");
const BRANCO = Color.fromHex("#f1ead2");

// posicao de cada item na folha itens.png
const QUADRO: Record<TipoItem, number> = { madeira: 0, estacas: 1, estaca: 2, alho: 3 };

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
    this.graphics.use(quadro(Resources.Itens, 16, 16, QUADRO[this.tipo]));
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
