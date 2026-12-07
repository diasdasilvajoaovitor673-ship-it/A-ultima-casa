import { Actor, Color, CollisionType, GraphicsGroup, Rectangle, Vector, vec } from "excalibur";
import { Grupos } from "../grupos";

export const MAX_TABUAS = 3;

// janela (ou porta) com tabuas pregadas
// qnd as tabuas acabam o vampiro consegue entrar
export class Janela extends Actor {
  tabuas = MAX_TABUAS;
  alho = false;

  constructor(
    x: number,
    y: number,
    private largura: number,
    private altura: number,
    public fora: Vector, // direcao pra fora da casa
    public porta = false,
  ) {
    super({
      name: porta ? "porta" : "janela",
      pos: vec(x + largura / 2, y + altura / 2),
      width: largura,
      height: altura,
      collisionType: CollisionType.Fixed,
      z: 6,
    });
  }

  onInitialize() {
    this.atualizar();
  }

  quebrada() {
    return this.tabuas <= 0;
  }

  // vampiro bateu na janela
  golpe() {
    if (this.quebrada()) return;
    this.tabuas--;
    this.actions.moveBy(this.fora.scale(-1), 40).moveBy(this.fora, 40); // treme um pouco
    this.atualizar();
  }

  consertar() {
    if (this.tabuas >= MAX_TABUAS) return false;
    this.tabuas++;
    this.atualizar();
    return true;
  }

  pendurarAlho() {
    if (this.alho) return false;
    this.alho = true;
    this.atualizar();
    return true;
  }

  tirarAlho() {
    this.alho = false;
    this.atualizar();
  }

  // muda a colisao e o desenho conforme as tabuas
  atualizar() {
    if (this.porta) {
      this.body.group = Grupos.porta;
      this.body.collisionType = this.quebrada() ? CollisionType.PreventCollision : CollisionType.Fixed;
    } else {
      this.body.group = this.quebrada() ? Grupos.janelaAberta : Grupos.janelaFechada;
    }

    // desenho provisorio, depois troca pelo do figma
    const deitada = this.largura > this.altura;
    const partes = [{ graphic: new Rectangle({ width: this.largura, height: this.altura, color: Color.fromHex("#2b2230") }), offset: vec(0, 0) }];
    for (let i = 0; i < this.tabuas; i++) {
      const tabua = deitada
        ? new Rectangle({ width: 4, height: this.altura, color: Color.fromHex("#a8743f") })
        : new Rectangle({ width: this.largura, height: 4, color: Color.fromHex("#a8743f") });
      partes.push({ graphic: tabua, offset: deitada ? vec(2 + i * 6, 0) : vec(0, 2 + i * 6) });
    }
    if (this.alho) {
      const alho = new Rectangle({ width: 3, height: 3, color: Color.fromHex("#f1ead2") });
      partes.push({ graphic: alho, offset: deitada ? vec(this.largura - 4, 1) : vec(1, this.altura - 4) });
    }
    this.graphics.use(new GraphicsGroup({ members: partes }));
  }
}
