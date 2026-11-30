// Roteiro do vídeo 3 — "QUANDO O BURACO NEGRO CHEGOU" (16:9, ~10 min)
// img = número da imagem na ordem (o01..o33); fy = foco vertical (0..1); fx = foco horizontal
const FOCUS = {
  1: [.5, .5], 2: [.68, .71], 3: [.5, .35], 4: [.45, .35], 5: [.5, .65], 6: [.45, .5], 7: [.45, .5], 8: [.47, .5],
  9: [.45, .4], 10: [.5, .6], 11: [.5, .35], 12: [.5, .45], 13: [.45, .4], 14: [.4, .4], 15: [.5, .6], 16: [.5, .6],
  17: [.48, .5], 18: [.48, .5], 19: [.45, .55], 20: [.45, .55], 21: [.45, .5], 22: [.45, .6], 23: [.5, .4], 24: [.45, .5],
  25: [.45, .5], 26: [.5, .5], 27: [.5, .5], 28: [.5, .5], 29: [.5, .5], 30: [.5, .55], 31: [.5, .5], 32: [.5, .5], 33: [.5, .5],
};

// GANCHO narrado (tempos exatos da narração, que começa em NARR_OFFSET)
const NARR_OFFSET = 0.4;
const HOOK = [
  { img: 22, t0: 0, mode: 'zoom', z: [1.0, 1.25] },
  { img: 21, t0: 3.5, mode: 'pan', p: [.25, .55], cut: 'flash' },
  { img: 17, t0: 6.6, mode: 'zoom', z: [1.35, 1.0] },
  { img: 32, t0: 11.4, mode: 'zoom', z: [1.0, 1.4], fx: ['shake'], cut: 'flash' },
  { img: 25, t0: 15.6, mode: 'pan', p: [.3, .6], fx: ['embers'], cut: 'flash' },
  { img: 27, t0: 20.5, mode: 'zoom', z: [1.0, 1.3], fx: ['shake', 'embers'], cut: 'flash' },
  { img: 3, t0: 23.9, mode: 'pan', p: [.65, .35] },
  { img: 33, t0: 28.8, mode: 'zoom', z: [1.2, 1.6], fx: ['pulse'], cut: 'flash' },
  { title: true, t0: 30.8, d: 7.2 },
];
// legendas do gancho = falas da narração (tempo no áudio original)
const HOOK_SUBS = [
  [0.0, 4.3, 'Imagine olhar pro céu, numa noite comum... e ver isso.'],
  [4.9, 10.7, 'Um buraco negro. Silencioso... invisível... e vindo na nossa direção.'],
  [11.4, 15.0, 'Ele não brilha. Ele não faz barulho. Ele só puxa.'],
  [15.6, 20.1, 'Os oceanos começam a subir. As ondas chegam a centenas de metros.'],
  [20.5, 23.1, 'E a Terra... começa a ser esticada.'],
  [23.9, 28.3, 'Isso é o que aconteceria se um buraco negro passasse pelo nosso Sistema Solar.'],
  [28.8, 29.9, 'Fica até o final.'],
];

const CHAPTERS = [
  { n: 1, name: 'O UNIVERSO', shots: [
    [1, 'O universo observável tem cerca de 93 bilhões de anos-luz de diâmetro.'],
    [1, 'Nele, as galáxias se organizam em filamentos gigantes: a teia cósmica.'],
    [2, 'Em algum lugar desse oceano escuro... existe um pequeno ponto azul.'],
    [2, 'Nós. Oito bilhões de pessoas num grão de poeira cósmica.'],
    [3, 'Nosso endereço: o Sistema Solar. Oito planetas girando ao redor de uma estrela.'],
    [3, 'O Sol concentra 99,8% de toda a massa do sistema.'],
    [4, 'Há 4,6 bilhões de anos, essa máquina funciona com precisão.'],
    [4, 'Mas o espaço não está vazio. Lá fora... existem predadores invisíveis.'],
  ] },
  { n: 2, name: 'O INTRUSO', shots: [
    [5, 'Um buraco negro nasce quando uma estrela gigante morre e colapsa sobre si mesma.'],
    [5, 'Sua gravidade é tão forte que nem a luz consegue escapar.'],
    [6, 'Ele não pode ser visto diretamente. Só percebemos a luz que ele entorta ao redor.'],
    [6, 'Esse efeito se chama lente gravitacional.'],
    [7, 'Estima-se que só a nossa galáxia tenha cerca de 100 milhões de buracos negros.'],
    [7, 'A maioria vaga pelo espaço... sem que ninguém perceba.'],
    [8, 'Agora imagine um deles, com 10 vezes a massa do Sol...'],
    [8, '...vindo em linha reta na direção do Sistema Solar.'],
  ] },
  { n: 3, name: 'A INVASÃO', shots: [
    [9, 'Os primeiros a sentir são os planetas mais distantes.', { hud: 'DISTÂNCIA DO SOL', val: [9.0, 4.5], unit: 'bilhões de km' }],
    [9, 'A órbita de Netuno começa a se deformar.', { hud: 'DISTÂNCIA DO SOL', val: [4.5, 3.2], unit: 'bilhões de km' }],
    [10, 'Visto do Sol, ele é só um ponto escuro... mas cada vez maior.'],
    [10, 'Bilhões de cometas são arrancados dos confins do Sistema Solar.', { fx: ['embers'] }],
    [11, 'O próprio Sol é puxado. Todo o sistema começa a perder o equilíbrio.', { fx: ['pulse'] }],
    [11, 'Os astrônomos já sabem: não há como pará-lo.'],
    [12, 'No cinturão de asteroides, rochas gigantes são lançadas para todos os lados.', { fx: ['embers', 'shake'] }],
    [12, 'Algumas... em direção à Terra.', { fx: ['embers'] }],
  ] },
  { n: 4, name: 'A CHEGADA', shots: [
    [13, 'Na Terra, a vida segue normal. Por enquanto.'],
    [13, 'No céu, um pequeno círculo escuro começa a apagar as estrelas atrás dele.'],
    [14, 'A Lua é a primeira a sentir. Sua órbita fica instável.'],
    [14, 'As marés começam a mudar todos os dias.'],
    [15, 'A 250 milhões de km, ele já puxa os oceanos com a mesma força que a Lua.', { hud: 'DISTÂNCIA DA TERRA', val: [400, 250], unit: 'milhões de km' }],
    [15, 'E ele continua se aproximando.', { hud: 'DISTÂNCIA DA TERRA', val: [250, 160], unit: 'milhões de km' }],
    [16, 'Os cálculos mostram a trajetória exata.'],
    [16, 'Ele vai passar perto. Perto demais.', { fx: ['pulse'] }],
    [17, 'Uma esfera de apenas 60 km de diâmetro... com a massa de 10 sóis.'],
    [17, 'Toda essa massa caberia dentro de uma cidade grande.'],
    [18, 'Ele não "suga" as coisas. Ele deforma o próprio espaço-tempo.'],
    [18, 'Tudo que passa perto escorrega para dentro, como numa ladeira infinita.'],
    [19, 'A órbita da Terra começa a mudar.', { hud: 'DISTÂNCIA DA TERRA', val: [90, 50], unit: 'milhões de km' }],
    [19, 'Os dias ficam mais curtos. As estações perdem o sentido.'],
    [20, 'Agora ele é visível a olho nu. Um anel de fogo no céu.'],
    [20, 'O disco ao redor dele brilha com gás a milhões de graus.'],
    [21, 'À noite, metade da humanidade olha para cima ao mesmo tempo.'],
    [21, 'Ninguém consegue dormir.'],
    [22, 'Ele domina o céu. Nenhum lugar da Terra está a salvo.', { fx: ['pulse'] }],
    [22, 'E então... o mar começa a recuar.', { fx: ['shake'] }],
  ] },
  { n: 5, name: 'AS MARÉS', shots: [
    [23, 'Com ele dez vezes mais perto, as marés ficam mil vezes mais fortes.', { hud: 'FORÇA DE MARÉ', val: [1, 1000], unit: 'x a da Lua', fx: ['shake'] }],
    [23, 'Os oceanos se erguem como montanhas de água.', { fx: ['shake'] }],
    [24, 'Ondas de centenas de metros atravessam continentes inteiros.', { fx: ['shake'] }],
    [24, 'Furacões gigantes nascem em poucas horas.', { fx: ['shake'] }],
    [25, 'A atmosfera e os oceanos começam a ser arrancados do planeta.', { fx: ['shake', 'pulse'] }],
    [25, 'Um rio azul se estendendo pelo espaço.'],
  ] },
  { n: 6, name: 'A DESTRUIÇÃO', shots: [
    [26, 'A cerca de 1 milhão de km, a força de maré supera a gravidade da própria Terra.', { hud: 'DISTÂNCIA DA TERRA', val: [3, 1], unit: 'milhões de km', fx: ['shake'] }],
    [26, 'É o chamado limite de Roche.', { fx: ['shake', 'embers'] }],
    [27, 'O planeta começa a ser esticado como um elástico.', { fx: ['shake', 'embers'] }],
    [27, 'Os cientistas chamam isso de espaguetificação.', { fx: ['embers'] }],
    [28, 'A crosta se parte. O magma escapa do interior.', { fx: ['shake', 'embers', 'flashes'] }],
    [28, 'Continentes inteiros se desprendem.', { fx: ['shake', 'embers'] }],
    [29, 'Bilhões de toneladas de rocha são lançadas para o espaço.', { fx: ['shake', 'embers', 'flashes'] }],
    [29, 'Em poucas horas, a Terra deixa de existir.', { fx: ['embers'] }],
    [30, 'Os restos giram ao redor do buraco negro...', { fx: ['embers'] }],
    [30, '...formando um disco brilhante de destroços.', { fx: ['embers', 'pulse'] }],
    [31, 'Uma parte cai para sempre. Outra é arremessada pela galáxia.', { fx: ['embers'] }],
    [31, 'Nada volta a ser como antes.'],
  ] },
  { n: 7, name: 'O HORIZONTE DE EVENTOS', shots: [
    [32, 'Esta é a fronteira final: o horizonte de eventos.', { fx: ['pulse'] }],
    [32, 'Depois dela, nem a luz consegue voltar.'],
    [33, 'Perto dela, o tempo passa mais devagar. Um segundo ali pode valer anos aqui fora.', { fx: ['pulse'] }],
    [33, 'O que existe lá dentro? Até hoje, ninguém sabe.'],
  ] },
];

// FINAL (narração do fim: trecho 30.0–40.1 do áudio original)
const END_SUBS = [
  [30.2, 31.1, 'A boa notícia?'],
  [31.5, 36.7, 'O buraco negro mais próximo que conhecemos está a mais de 1.500 anos-luz.'],
  [37.1, 40.1, 'Mas o universo... é cheio de surpresas.'],
];
