import { Actor, Color, CollisionType, Engine, Keys, Scene, vec } from "excalibur";
import { LARGURA } from "../config";
import { texto } from "../ui/texto";

// tela inicial
export class Menu extends Scene {
  onInitialize() {
    this.backgroundColor = Color.fromHex("#0b0a12");

    const lua = new Actor({ pos: vec(LARGURA - 46, 34), radius: 14, color: Color.fromHex("#e9e4d0"), collisionType: CollisionType.PreventCollision });
    this.add(lua);

    // obs: a fonte nao mostra bem acento em letra maiuscula, entao vai sem
    this.add(texto("A ULTIMA CASA", vec(LARGURA / 2, 62), 16, Color.fromHex("#c8283c")));
    this.add(texto("baseado em Eu Sou a Lenda,", vec(LARGURA / 2, 86), 8, Color.fromHex("#9a93a8")));
    this.add(texto("de Richard Matheson", vec(LARGURA / 2, 98), 8, Color.fromHex("#9a93a8")));

    const enter = texto("ENTER - JOGAR", vec(LARGURA / 2, 140), 8, Color.White);
    enter.actions.repeatForever((a) => a.fade(0.2, 600).fade(1, 600)); // pisca
    this.add(enter);
  }

  onPreUpdate(engine: Engine) {
    const k = engine.input.keyboard;
    if (k.wasPressed(Keys.Enter) || k.wasPressed(Keys.Space)) engine.goToScene("historia");
  }
}
