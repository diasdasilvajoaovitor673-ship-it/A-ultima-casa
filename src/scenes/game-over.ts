// estrutura da tela aproveitada do refract
import { Color, Engine, Keys, Scene, vec } from "excalibur";
import { ALTURA, LARGURA } from "../config";
import { Estado } from "../estado";
import { texto } from "../ui/texto";

// qnd o neville morre
export class GameOver extends Scene {
  onActivate() {
    this.clear(); // limpa o texto da vez passada
    this.backgroundColor = Color.fromHex("#0b0a12");
    this.add(texto("ELES ENTRARAM", vec(LARGURA / 2, 60), 16, Color.fromHex("#c8283c")));
    this.add(texto(`Você resistiu até a noite ${Estado.noite}`, vec(LARGURA / 2, 92), 8, Color.White));
    this.add(texto("ENTER - TENTAR DE NOVO", vec(LARGURA / 2, ALTURA - 40), 8, Color.fromHex("#9a93a8")));
    this.add(texto("ESC - MENU", vec(LARGURA / 2, ALTURA - 26), 8, Color.fromHex("#9a93a8")));
  }

  onPreUpdate(engine: Engine) {
    const k = engine.input.keyboard;
    if (k.wasPressed(Keys.Enter)) engine.goToScene("jogo");
    if (k.wasPressed(Keys.Escape)) engine.goToScene("menu");
  }
}
