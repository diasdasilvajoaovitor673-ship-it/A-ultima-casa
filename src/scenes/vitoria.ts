import { Actor, Color, CollisionType, Engine, Keys, Scene, vec } from "excalibur";
import { ALTURA, LARGURA } from "../config";
import { Resources } from "../resources";
import { texto } from "../ui/texto";

// final: sobreviveu as noites
// a ideia vem do fim do livro, pros outros o monstro é o neville
export class Vitoria extends Scene {
  onActivate() {
    this.clear();
    const fundo = new Actor({ pos: vec(0, 0), anchor: vec(0, 0), collisionType: CollisionType.PreventCollision });
    fundo.graphics.use(Resources.Final.toSprite());
    fundo.graphics.opacity = 0;
    fundo.actions.fade(1, 1500); // aparece devagar
    this.add(fundo);
    this.add(texto("pros outros, o monstro agora é voce", vec(LARGURA / 2, 52), 8, Color.fromHex("#f1ead2")));
    this.add(texto("ENTER - MENU", vec(LARGURA / 2, ALTURA - 8), 8, Color.fromHex("#f1ead2")));
  }

  onPreUpdate(engine: Engine) {
    if (engine.input.keyboard.wasPressed(Keys.Enter)) engine.goToScene("menu");
  }
}
