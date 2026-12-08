// carregamento da fonte com BASE_URL aproveitado do refract
import { FontSource, ImageSource } from "excalibur";
// artes feitas no figma
import tituloUrl from "./assets/titulo.png";
import gameoverUrl from "./assets/gameover.png";
import finalUrl from "./assets/final.png";
import cenarioUrl from "./assets/cenario.png";
import nevilleUrl from "./assets/neville.png";
import nevilleLadoUrl from "./assets/neville_lado.png";
import nevilleCostasUrl from "./assets/neville_costas.png";
import nevilleMorteUrl from "./assets/neville_morte.png";
import criaturaUrl from "./assets/criatura.png";
import criaturaAtaqueUrl from "./assets/criatura_ataque.png";
import criaturaMorteUrl from "./assets/criatura_morte.png";
import cortmanUrl from "./assets/cortman.png";
import itensUrl from "./assets/itens.png";
import acertoUrl from "./assets/acerto.png";
import hudUrl from "./assets/hud.png";
import morcegoUrl from "./assets/morcego.png";
import velaUrl from "./assets/vela.png";

// BASE_URL muda qnd ta no github pages
export const FontArcade = new FontSource(
  `${import.meta.env.BASE_URL}fonts/PressStart2P-Regular.ttf`,
  "PressStart2P"
);

export const Resources = {
  FontArcade,
  // telas 320x180
  Titulo: new ImageSource(tituloUrl),
  GameOver: new ImageSource(gameoverUrl),
  Final: new ImageSource(finalUrl),
  Cenario: new ImageSource(cenarioUrl),
  // neville: 4 quadros de 16x16 cada
  Neville: new ImageSource(nevilleUrl), // andando pra baixo
  NevilleLado: new ImageSource(nevilleLadoUrl), // pra direita (esquerda é espelhado)
  NevilleCostas: new ImageSource(nevilleCostasUrl), // pra cima
  NevilleMorte: new ImageSource(nevilleMorteUrl),
  // criatura 16x24 e cortman 24x32
  Criatura: new ImageSource(criaturaUrl),
  CriaturaAtaque: new ImageSource(criaturaAtaqueUrl), // so 2 quadros
  CriaturaMorte: new ImageSource(criaturaMorteUrl),
  Cortman: new ImageSource(cortmanUrl),
  // itens 16x16: madeira, estacas, estaca, alho
  Itens: new ImageSource(itensUrl),
  Acerto: new ImageSource(acertoUrl), // sangue qnd a estaca acerta
  // hud 8x8: coracao, coracao vazio, estaca, tabua, alho
  Hud: new ImageSource(hudUrl),
  // enfeites do mapa
  Morcego: new ImageSource(morcegoUrl), // 4 quadros de 16x16
  Vela: new ImageSource(velaUrl), // 4 quadros de 8x8
};

export const loadables = Object.values(Resources);
