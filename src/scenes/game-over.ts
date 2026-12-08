// estrutura da tela aproveitada do refract
import { Actor, Color, CollisionType, Engine, Keys, Scene, vec } from "excalibur";
import { ALTURA, LARGURA } from "../config";
import { Estado } from "../estado";
import { Resources } from "../resources";
import { texto } from "../ui/texto";

// qnd o neville morre
export class GameOver extends Scene {
  onActivate() {
    this.clear(); // limpa o texto da vez passada
    const fundo = new Actor({ pos: vec(0, 0), anchor: vec(0, 0), collisionType: CollisionType.PreventCollision });
    fundo.graphics.use(Resources.GameOver.toSprite());
    this.add(fundo);
    this.add(texto(`resistiu ate a noite ${Estado.noite}`, vec(LARGURA / 2, ALTURA - 30), 8, Color.fromHex("#f1ead2")));
    this.add(texto("ENTER - DE NOVO   ESC - MENU", vec(LARGURA / 2, ALTURA - 16), 8, Color.fromHex("#ff3b3b")));
  }

  onPreUpdate(engine: Engine) {
    const k = engine.input.keyboard;
    if (k.wasPressed(Keys.Enter)) engine.goToScene("jogo");
    if (k.wasPressed(Keys.Escape)) engine.goToScene("menu");
  }
}
