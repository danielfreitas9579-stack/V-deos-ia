"""Textos originais do jogo (documentos, gravações, legendas, finais). Gera assets/data/textos.json."""
import json, os
D = {}
def doc(id, tit, tipo, txt, img=None): D[id] = dict(t=tit, k=tipo, x=txt.strip(), **({'img': img} if img else {}))
# k: maquina (datilografado), mao (manuscrito), jornal, desenho, prancheta, planta. Trechos entre {{ }} são escritos à mão por cima; ~~riscado~~.
doc('d_prontuario', 'Prontuário — Paciente S-07', 'maquina', """
HOSPITAL SANTA HELENA — ALA B
Paciente: S-07          Leito: 07
Admissão: 02/06/1987
Responsável: Dr. Anselmo Varga

Horas acordado: ~~263~~  288

Observações da enfermagem:
Parou de pedir para dormir no nono dia. Come pouco. Hoje perguntou por que o quarto não tem espelho. NÃO RESPONDER.

{{Se você acordou, é porque eu consegui.
A porta foi travada por fora. Tem um buraco na parede, atrás do armário caído. Abaixe-se e passe por ali.
Me perdoa.
— Marta}}
""")
doc('d_desenho', 'Desenho a giz de cera', 'desenho', """
Uma figura alta demais para caber no papel. Quem desenhou deixou os olhos em branco.

{{Ele só anda quando eu pisco.}}
""", 'draw0')
doc('d_q05', 'Bilhete dobrado em quatro', 'mao', """
Não é um homem. Homens fazem sombra.

Ele aparece no canto do quarto quando o relógio para. Se eu fico quieto, ele vai embora. Se eu acendo a luz, ele vem ver quem acendeu.

O doutor anotou tudo isso sorrindo.

— leito 05
""")
doc('d_q06', 'Diário do leito 06', 'mao', """
Dia 5 — Dão café a noite inteira. Se eu fecho os olhos, toca uma campainha.

Dia 8 — Já não sinto sono. Sinto fome de sono. É diferente.

Dia 10 — A enfermeira Marta chorou enquanto trocava meu curativo.

Dia 11 — Olhei para a janela à noite e o quarto estava lá, refletido. A cama. O abajur. Eu não.
""")
doc('d_marta', 'Bilhete da enfermeira Marta', 'mao', """
S-07,

As chaves da Ala B estão comigo. Se a energia cair, vou me trancar no banheiro do fim do corredor e esperar.

O Dr. Varga mandou acorrentar as saídas. Ninguém entra, ninguém sai, até o fim da última noite.

Se você o vir, não corra sem saber para onde. Ele escuta os passos. Entre num armário, apague a lanterna e espere ele desistir.

E, por favor: não olhe para ele por muito tempo. É olhando que a gente o mantém aqui.

Marta
""")
doc('d_recep', 'Aviso ao plantão', 'maquina', """
AVISO AO PLANTÃO DA NOITE

1. O armário de chaves atrás do balcão passou a ter segredo de três números.
2. Por ordem da Diretoria, a combinação NÃO deve ser anotada.

{{Mas eu sempre esqueço!!
É a hora em que TODOS os relógios deste lugar pararam. É só olhar para a parede.
— Neide, recepção}}
""")
doc('d_ronda', 'Livro de ronda — vigia Osvaldo', 'mao', """
02:10 — Tudo calmo. Ala B trancada.

02:50 — Câmera 7 com chuvisco. Dei um tapa no monitor.

03:05 — Alguém parado no corredor principal. Alto. Achei que fosse suporte de soro. Fui ver. Nada.

03:17 — Todos os relógios pararam. A câmera 4 está mostrando a minha própria sala. Estou me vendo de costas.

Tem alguém atrás de m
""")
doc('d_registro', 'Registro de voluntários', 'maquina', """
PROJETO VIGÍLIA — VOLUNTÁRIOS

S-01   71 h    parada cardíaca
S-02   96 h    alta — não localizado
S-03  140 h    fala com a parede. Sedado.
S-04  152 h    parada cardíaca
S-05  201 h    desaparecido DENTRO do quarto
S-06  240 h    desaparecido DENTRO do quarto
S-07  288 h    estável. Não projeta reflexo.

Obs.: a partir das 200 horas, todos descrevem a MESMA figura, com as mesmas palavras. Nenhum deles teve contato com os outros.
""")
doc('d_jornal', 'Gazeta da Serra — 3 de julho de 1987', 'jornal', """
FAMÍLIAS COBRAM NOTÍCIAS DE PACIENTES DO SANTA HELENA

Parentes de quatro pessoas internadas no hospital da serra dizem que não conseguem visitá-las desde maio. Em nota, a direção afirma que a ala passa por reforma.

Moradores da estrada velha contam outra história: dizem que, de madrugada, todas as janelas do prédio ficam acesas ao mesmo tempo.

"Parece que ninguém dorme lá dentro", disse uma vizinha.
""")
doc('d_varga', 'Diário do Dr. Anselmo Varga', 'mao', """
Clara não dorme há cinco meses. Nenhum remédio funciona. Ela tem nove anos e me pergunta se vai morrer de cansaço.

Se eu conseguir que uma pessoa saudável viva sem dormir, salvo a minha filha.

O Vigília-9 funciona. O preço é ele.

Clara o chama de Observador. Diz que ele não é mau. Diz que ele só precisa que alguém esteja sempre olhando.

Um acordado. É tudo de que ele precisa para existir. Um só.
""")
doc('d_clara', 'Carta com letra de criança', 'mao', """
Papai,

o moço comprido ficou no pé da minha cama a noite toda. Eu perguntei se ele estava com sono e ele fez que não.

Ele disse que quando eu dormir ele some, mas que é para eu não ficar triste, porque ele acha outro.

Hoje eu acho que vou conseguir dormir.

Beijo,
Clara
""")
doc('d_cirurgia', 'Escala do centro cirúrgico', 'prancheta', """
14/08/1987 — SALA 1

03:00   S-07
Procedimento: seção do núcleo do sono (definitivo)
Cirurgião: A. Varga
Instrumentadora: ~~Marta Reis~~  RECUSOU-SE

{{Sem Marta eu opero sozinho.
Depois desta noite, o sete não dorme nunca mais.}}
""")
doc('d_laudo', 'Laudo radiológico', 'maquina', """
RAIO-X — CRÂNIO, S-07

As chapas foram embaralhadas de propósito. O técnico não quis que ninguém visse a imagem inteira.

{{Se quiser mesmo ver, gire cada chapa até o crânio ficar na posição certa.
Quando a luz atravessa a imagem completa, o nicho ao lado destrava.
Foi lá que escondi o volante da "autoclave 2".}}
""")
doc('d_opera', 'Anotações da operação', 'mao', """
03:09 — Paciente sedado. Primeira vez que o vejo de olhos fechados em doze dias.

03:14 — As luzes baixaram. Ele está na sala. Não atrás de mim: em volta.

03:17 — Entendi. Se o sete dormir agora, ele acaba. Todos nós acabamos com ele.

Não posso deixar. Clara
""")
doc('d_ester', 'Ordem de serviço', 'prancheta', """
MANUTENÇÃO — ESTERILIZAÇÃO

A autoclave 2 (fundo da sala) não consta na planta. Não esquenta. Não tem tubulação.

Volante retirado por ordem da Diretoria.

{{Isso não é autoclave.
Isso é uma porta.}}
""")
doc('d_vigilia', 'PROJETO VIGÍLIA — confidencial', 'maquina', """
RESUMO

Privado de sono além de 200 horas, o cérebro humano deixa de sonhar para dentro e passa a sonhar para fora.

O que ele sonha é sempre a mesma coisa.

A entidade ("O Observador") não tem corpo próprio: ela existe enquanto houver alguém acordado para vê-la. Quanto mais tempo acordado, mais sólida ela fica. S-05 e S-06 foram tocados. Não sobrou nada nos leitos.

S-07 é o mais estável dos sete. Enquanto S-07 estiver acordado, O Observador está solto no prédio.

{{Então a culpa é minha.}}
""")
doc('d_soro', 'Fórmula — MORFEU', 'prancheta', """
SORO MORFEU
Sono profundo e imediato. Reverte o Vigília-9.

Carregar TRÊS ampolas na máquina e acionar.

Estoque:
· 1 na farmácia (balcão)
· 1 com o padre Celso, na capela
· 1 com a Marta. {{Ela não diz onde. Ela sumiu depois do almoxarifado, no subsolo.}}

{{Dormir é a única forma de ele ir embora.}}
""")
doc('d_cela', 'Protocolo de observação — S-07', 'prancheta', """
Dia 12. O paciente está sentado na cadeira há 31 horas, olhos abertos.

Do outro lado do vidro, O Observador repete a mesma posição. Mãos nos joelhos. Cabeça inclinada.

Não sabemos mais qual dos dois está imitando o outro.

{{Se alguém sentar nesta cadeira por vontade própria, a troca é definitiva.}}
""")
doc('d_padre', 'Bilhete do padre Celso', 'mao', """
Ele não entra na capela.

No começo achei que fosse pela cruz. Não é. É porque aqui dentro a gente fecha os olhos para rezar. E ele não suporta ser esquecido.

Se estiver com medo, venha. Respire. Aqui você pode descansar.

Só não durma ainda, filho. Primeiro termine o que veio fazer.

Pe. Celso
""")
doc('d_farm', 'Controle da farmácia', 'prancheta', """
SAÍDAS — AGOSTO

Vigília-9 ............ 41 frascos
Cafeína injetável .... 66
Colírio .............. 90
MORFEU ............... 1 ampola  {{(escondida. Ninguém assina, ninguém pergunta)}}

{{Noventa frascos de colírio. Eles não deixavam os coitados nem piscar.}}
""")
doc('d_gerador', 'Partida do gerador', 'prancheta', """
PARTIDA MANUAL DO GERADOR

1. Colocar os TRÊS fusíveis na caixa da parede.
2. Abrir as válvulas de combustível na ordem:
   VERMELHA — AMARELA — VERDE.
3. Baixar a alavanca.

ATENÇÃO: ao religar, o alarme geral dispara.

{{Ele vem com o barulho.
Assim que baixar a alavanca, corra para a capela e não olhe para trás.}}
""")
doc('d_lavanderia', 'Recado na lavanderia', 'mao', """
Valdir,

a chave do necrotério fica no gancho perto da saída, embaixo dos lençóis. Para de levar para casa!

E outra coisa: não estende mais lençol aqui no escuro. Ontem eu contei doze pendurados.

Um deles tinha pés.
""")
doc('d_almox', 'Inventário do almoxarifado', 'prancheta', """
Fusível 63A ........ 3 un.
   1 — sala de segurança (emprestado)
   1 — aqui, prateleira do meio
   1 — ~~aqui~~  levaram para o necrotério. Por quê??

Colchão ............ faltam 2
Velas .............. faltam 40

{{Tem um buraco atrás da última prateleira. Dá para ouvir alguém rezando lá dentro.}}
""")
doc('d_marta2', 'Última carta de Marta', 'mao', """
Eu tirei você da mesa às 03:17. Arrastei você até o quarto 07 e quebrei a parede com um extintor.

A senha da saída muda toda noite. O Varga a escreve onde só quem está acordado consegue ler, e só com a luz ligada:

a LUA, no quarto onde você acordou;
a CRUZ, na casa de quem reza;
o RELÓGIO, na sala de quem manda;
o OLHO, na cela de quem é visto.

Quatro números. Nessa ordem.

Leve a ampola. Se você sair daqui acordado, ele sai com você.

Marta
""")
doc('d_necro', 'Livro do necrotério', 'prancheta', """
Gaveta 01 — S-01
Gaveta 04 — S-04
Gaveta 05 — (roupas de S-05)
Gaveta 06 — (roupas de S-06)
Gaveta 07 — RESERVADA. Data prevista: 14/08/1987

{{Guardei uma coisa sua na 07. Ninguém abre gaveta com o próprio número.}}
""")
doc('d_frio', 'Etiqueta sem nome', 'mao', """
Contei os corpos três vezes.

São sete macas cobertas.

Tem oito respirando.
""")
doc('d_planta', 'Planta do pavimento térreo', 'planta', """
Entre o centro cirúrgico e o corredor leste há uma área grande sem nome. Alguém circulou de vermelho.
""", 'planta')
# ---------- gravações: lista de (voz, texto, pausa depois)
T = {
 'fita1': dict(t='Fita 1 — Marta, posto de enfermagem', l=[
   ['marta', 'Gravação de quatorze de agosto. Meu nome é Marta Reis. Sou enfermeira da Ala B.', .5],
   ['marta', 'O doutor Varga disse que os voluntários iam ficar três dias sem dormir. Faz doze.', .5],
   ['marta', 'Eles pararam de falar entre si. Agora todos olham para o mesmo canto do quarto.', .6],
   ['marta', 'Ontem eu olhei também.', .9],
   ['marta', 'Tinha alguém lá.', .3]]),
 'fita2': dict(t='Fita 2 — Entrevista com S-03', l=[
   ['varga', 'Voluntário três. Cento e quarenta horas. O que você está vendo?', .6],
   ['tres', 'Ele é comprido. Tem que dobrar o pescoço para caber no quarto.', .5],
   ['varga', 'E o que ele quer?', .7],
   ['tres', 'Nada. Ele só olha. Mas, quando a gente olha de volta... ele chega mais perto.', .7],
   ['varga', 'Ele está aqui agora?', 1.1],
   ['tres', 'Está atrás do senhor.', .3]]),
 'fita3': dict(t='Fita 3 — Centro cirúrgico', l=[
   ['varga', 'Três horas e nove minutos. Paciente sete na mesa. Inicio o procedimento.', .6],
   ['varga', 'As luzes estão oscilando. Marta, verifique o... Marta?', .8],
   ['varga', 'Não. Não, não. Ele não pode dormir. Acorde. Acorde, sete!', .5],
   ['varga', 'Se você dormir, ele desaparece. E eu perco a minha filha de novo.', .3]]),
 'fita4': dict(t='Fita 4 — Dr. Varga, laboratório', l=[
   ['varga', 'Clara dormiu na terça-feira. E não acordou.', .9],
   ['varga', 'Naquela noite, ele estava ao lado da cama. Com a mão no cabelo dela.', .7],
   ['varga', 'Eu entendi tarde demais. Ele não mata. Ele guarda.', .7],
   ['varga', 'Enquanto o Observador existir, alguma coisa dela ainda existe com ele. Por isso o sete não pode dormir. Nunca mais.', .3]]),
 'fita5': dict(t='Fita 5 — Marta, última gravação', l=[
   ['marta', 'Se você encontrou esta fita, então ele ainda está solto.', .5],
   ['marta', 'Você não é culpado. Você só está acordado há tempo demais.', .6],
   ['marta', 'Junte as três ampolas. Leve até a máquina do laboratório. O soro faz você dormir.', .5],
   ['marta', 'Quando os seus olhos fecharem, não vai sobrar ninguém para olhar para ele.', .9],
   ['marta', 'Boa noite, sete.', .3]]),
 'telefone': dict(t='', l=[['sussurro', 'Sete.', 1.0], ['sussurro', 'Você está acordado?', 1.2], ['sussurro', 'Então eu também estou.', .3]]),
 'pa': dict(t='', l=[['pa', 'Atenção. Paciente fora do leito. Ala B.', .8], ['pa', 'Atenção. Paciente fora do leito.', .3]]),
 'clara': dict(t='', l=[['clara', 'Moço... você está com sono?', .3]]),
}
# falas curtas do protagonista (só legenda) e mensagens
OBJ = {
 'luz': 'Encontre algo que ilumine', 'sair07': 'Saia do quarto 07', 'posto': 'Procure ajuda no posto de enfermagem', 'chave': 'Encontre a chave da Ala B no banheiro', 'fogo': 'Destranque a porta corta-fogo da Ala B',
 'saida': 'Encontre a saída principal', 'tel': 'Atenda o telefone', 'esconda': 'ESCONDA-SE', 'arm': 'Abra o armário de chaves atrás do balcão', 'seg': 'Vá até a sala de segurança', 'cc': 'Entre no centro cirúrgico com o cartão',
 'volante': 'Descubra como abrir a "autoclave 2"', 'volante2': 'Use o volante na autoclave da esterilização', 'lab': 'Descubra a verdade no laboratório', 'sub': 'Desça ao subsolo e religue a energia', 'fus': 'Encontre 3 fusíveis para o gerador', 'gerador': 'Ligue o gerador', 'corra': 'CORRA PARA A CAPELA',
 'senha': 'Descubra a senha de 4 números da saída', 'senha2': 'Digite a senha no teclado da recepção', 'rua': 'Saia do hospital',
 'soro': 'Opcional: 3 ampolas de MORFEU para a máquina do laboratório', 'soro2': 'Opcional: use a máquina do laboratório', }
F = {
 'fuga': dict(n='Final A', t='A FUGA', x=['Você caminhou até o sol nascer.', 'Ninguém na estrada perguntou por que você não piscava.', 'Já faz onze noites. Você ainda não dormiu.', 'E, no canto do quarto, alguém também não.']),
 'sono': dict(n='Final B', t='O ÚLTIMO SONO', x=['Pela primeira vez em doze dias, seus olhos se fecharam.', 'Não havia mais ninguém acordado no Hospital Santa Helena.', 'Às 03:18, todos os relógios voltaram a andar.', 'Boa noite, Sete.']),
 'observador': dict(n='Final C', t='O NOVO OBSERVADOR', x=['Você se sentou. O homem alto, enfim, fechou os olhos.', 'Alguém precisa ficar acordado.', 'Admissão: 15/08/1987. Paciente S-08.', 'Ele está olhando para você.']),
}
CAP = [['CAPÍTULO 1', 'O DESPERTAR'], ['CAPÍTULO 2', 'OS CORREDORES'], ['CAPÍTULO 3', 'O SEGREDO'], ['CAPÍTULO 4', 'A PERSEGUIÇÃO'], ['CAPÍTULO 5', 'A ÚLTIMA NOITE']]
if __name__ == '__main__':
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/data/textos.json'); old = json.load(open(p)) if os.path.exists(p) else {}
    for k, v in T.items():
        if k in old.get('fitas', {}) and 'm' in old['fitas'][k] and old['fitas'][k]['l'] == v['l']: v.update({q: old['fitas'][k][q] for q in ('m', 'd')})
    json.dump(dict(docs=D, fitas=T, obj=OBJ, finais=F, caps=CAP), open(p, 'w'), ensure_ascii=False, indent=0); print(len(D), 'documentos', len(T), 'gravações', os.path.getsize(p) // 1024, 'KB')
