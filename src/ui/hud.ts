import { Actor, Color, CollisionType, GraphicsGroup, Text, vec } from "excalibur";
import { ALTURA, LARGURA } from "../config";
import { Estado } from "../estado";
import { Resources } from "../resources";
import { quadro } from "../sprites";
import { fontePixel } from "./fonte";

// vida, relogio, recursos e a dica do E
// a cena do jogo preenche "relogio" e "dica"
export class Hud extends Actor {
  relogio = "";
  dica = "";
  private vida = new Actor({ pos: vec(6, 6), anchor: vec(0, 0), z: 201, collisionType: CollisionType.PreventCollision });
  private textoRelogio = new Text({ text: "", font: fontePixel(8, Color.fromHex("#f1ead2")) });
  private textoDica = new Text({ text: "", font: fontePixel(8, Color.fromHex("#ff3b3b")) });
  // quantidade de estaca, tabua e alho (cada uma com o iconezinho do lado)
  private numeros = [0, 1, 2].map(() => new Text({ text: "", font: fontePixel(8, Color.fromHex("#f1ead2")) }));
  private ultimaVida = -1;

  constructor() {
    super({ z: 200, collisionType: CollisionType.PreventCollision });
  }

  onInitialize() {
    const cena = this.scene!;
    cena.add(this.vida);
    cena.add(this.criar(this.textoRelogio, LARGURA / 2, 10));
    cena.add(this.criar(this.textoDica, LARGURA / 2, ALTURA - 22));

    // icones do hud.png: 2 = estaca, 3 = tabua, 4 = alho
    [2, 3, 4].forEach((icone, i) => {
      const x = 6 + i * 34;
      const img = new Actor({ pos: vec(x, ALTURA - 14), anchor: vec(0, 0), z: 201, collisionType: CollisionType.PreventCollision });
      img.graphics.use(quadro(Resources.Hud, 8, 8, icone));
      cena.add(img);
      const n = this.criar(this.numeros[i], x + 11, ALTURA - 10);
      n.anchor = vec(0, 0.5);
      cena.add(n);
    });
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
      const coracoes = [];
      for (let i = 0; i < Estado.hpMax; i++) {
        coracoes.push({ graphic: quadro(Resources.Hud, 8, 8, i < Estado.hp ? 0 : 1), offset: vec(i * 9, 0) });
      }
      this.vida.graphics.use(new GraphicsGroup({ members: coracoes }));
    }
    this.textoRelogio.text = this.relogio;
    this.numeros[0].text = String(Estado.estacas);
    this.numeros[1].text = String(Estado.tabuas);
    this.numeros[2].text = String(Estado.alho);
    this.textoDica.text = this.dica;
  }
}
