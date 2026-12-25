import { Game } from './game.js'; import { UI } from './ui.js';
const g = new Game(document.getElementById('tela')); window.jogo = g;
g.boot().catch(e => { console.error(e); UI.fatal(e.message === 'webgl' ? 'Seu navegador não oferece WebGL 2, necessário para o 3D. Atualize o Chrome ou tente outro navegador.' : `Não foi possível carregar o jogo (${String(e.message).slice(0, 90)}). Verifique a conexão e recarregue a página.`); });
