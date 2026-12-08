import { Actor, Color, CollisionType, GraphicsGroup, Rectangle, Text, vec } from "excalibur";
import { ALTURA, LARGURA } from "../config";
import { Estado } from "../estado";
import { fontePixel } from "./fonte";

// vida, relogio, recursos e a dica do E
// a cena do jogo preenche "relogio" e "dica"
export class Hud extends Actor {
  relogio = "";
  dica = "";
  private vida = new Actor({ pos: vec(6, 6), anchor: vec(0, 0), z: 201, collisionType: CollisionType.PreventCollision });
  private textoRelogio = new Text({ text: "", font: fontePixel(8, Color.fromHex("#e9e4d0")) });
  private textoRecursos = new Text({ text: "", font: fontePixel(8, Color.fromHex("#e9e4d0")) });
  private textoDica = new Text({ text: "", font: fontePixel(8, Color.fromHex("#ffd76a")) });
  private ultimaVida = -1;

  constructor() {
    super({ z: 200, collisionType: CollisionType.PreventCollision });
  }

  onInitialize() {
    const cena = this.scene!;
    cena.add(this.vida);
    cena.add(this.criar(this.textoRelogio, LARGURA / 2, 10));
    cena.add(this.criar(this.textoDica, LARGURA / 2, ALTURA - 22));
    const recursos = this.criar(this.textoRecursos, 6, ALTURA - 10);
    recursos.anchor = vec(0, 0.5); // alinhado na esquerda
    cena.add(recursos);
  }

  private criar(t: Text, x: number, y: number) {
    const a = new Actor({ pos: vec(x, y), z: 201, collisionType: CollisionType.PreventCollision });
    a.graphics.use(t);
    return a;
  }

  onPreUpdate() {
    // so redesenha os coracoes qnd a vida muda
    if (Estado.hp !== this.ultimaVida) {
      this.ultimaVida = Estado.hp;
      const quadrados = [];
      for (let i = 0; i < Estado.hpMax; i++) {
        const cor = i < Estado.hp ? Color.fromHex("#c8283c") : Color.fromHex("#3a3340");
        quadrados.push({ graphic: new Rectangle({ width: 6, height: 6, color: cor }), offset: vec(i * 8, 0) });
      }
      this.vida.graphics.use(new GraphicsGroup({ members: quadrados }));
    }
    this.textoRelogio.text = this.relogio;
    this.textoRecursos.text = `ESTACAS ${Estado.estacas}  TABUAS ${Estado.tabuas}  ALHO ${Estado.alho}`;
    this.textoDica.text = this.dica;
  }
}
