import { Actor, CollisionType, Engine, Keys, Scene, vec } from "excalibur";
import { Resources } from "../resources";

// tela inicial (o desenho do figma ja tem o nome e o "pressione enter")
export class Menu extends Scene {
  onInitialize() {
    const fundo = new Actor({ pos: vec(0, 0), anchor: vec(0, 0), collisionType: CollisionType.PreventCollision });
    fundo.graphics.use(Resources.Titulo.toSprite());
    this.add(fundo);
  }

  onPreUpdate(engine: Engine) {
    const k = engine.input.keyboard;
    if (k.wasPressed(Keys.Enter) || k.wasPressed(Keys.Space)) engine.goToScene("historia");
  }
}
