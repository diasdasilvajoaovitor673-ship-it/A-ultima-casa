// config do engine e o F1 de debug aproveitados do refract (nosso jogo anterior)
import { Color, DisplayMode, Engine } from "excalibur";
import { Carregador } from "./ui/carregador";
import { Menu } from "./scenes/menu";
import { Jogo } from "./scenes/jogo";
import { GameOver } from "./scenes/game-over";
import { loadables } from "./resources";
import { ALTURA, LARGURA } from "./config";

const game = new Engine({
  width: LARGURA,
  height: ALTURA,
  displayMode: DisplayMode.FitScreen,
  pixelArt: true, // sem isso fica tudo borrado
  antialiasing: false,
  backgroundColor: Color.Black,
  scenes: {
    menu: Menu,
    jogo: Jogo,
    gameover: GameOver,
  },
});

const loader = new Carregador({ loadables });
game.start(loader).then(() => game.goToScene("menu"));

// F1 mostra as caixas de colisao (bom pra testar)
window.addEventListener("keydown", (e) => {
  if (e.key === "F1") {
    e.preventDefault();
    game.toggleDebug();
  }
});
