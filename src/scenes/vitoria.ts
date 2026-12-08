import { Color, Engine, Keys, Scene, vec } from "excalibur";
import { ALTURA, LARGURA, TOTAL_NOITES } from "../config";
import { texto } from "../ui/texto";

// final: sobreviveu as noites
// a ideia vem do fim do livro, pros outros o monstro é o neville
export class Vitoria extends Scene {
  onActivate() {
    this.clear();
    this.backgroundColor = Color.fromHex("#120a0e");
    this.add(texto(`VOCE SOBREVIVEU ${TOTAL_NOITES} NOITES`, vec(LARGURA / 2, 40), 8, Color.fromHex("#ffd76a")));
    this.add(texto("Mas para os que ficaram lá fora,", vec(LARGURA / 2, 70), 8, Color.fromHex("#9a93a8")));
    this.add(texto("o monstro agora é você.", vec(LARGURA / 2, 82), 8, Color.fromHex("#9a93a8")));

    const titulo = texto("EU SOU A LENDA", vec(LARGURA / 2, 114), 16, Color.fromHex("#c8283c"));
    titulo.graphics.opacity = 0;
    titulo.actions.delay(1200).fade(1, 1500); // aparece devagar
    this.add(titulo);

    this.add(texto("ENTER - MENU", vec(LARGURA / 2, ALTURA - 20), 8, Color.fromHex("#9a93a8")));
  }

  onPreUpdate(engine: Engine) {
    if (engine.input.keyboard.wasPressed(Keys.Enter)) engine.goToScene("menu");
  }
}
