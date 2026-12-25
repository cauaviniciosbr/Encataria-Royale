# Encantaria Royale

Card battler de lendas do folclore brasileiro (Curupira, Saci, Iara, Boitatá e companhia), feito em HTML5 Canvas e JavaScript puro.

**Jogar:** abra o endereço do GitHub Pages deste repositório no navegador do celular.

## Instalar no celular
- **iPhone:** Safari → Compartilhar → Adicionar à Tela de Início
- **Android:** Chrome → menu ⋮ → Instalar app (ou Configurações do jogo → Instalar)

Depois da primeira abertura, funciona sem internet.

## Estrutura
- `index.html` — página; carrega `css/` e `js/` em ordem
- `js/` — dados, batalha, arte, esqueletos 2D, lendas, bot, tutorial, missões/evento/emotes, acessibilidade
- `img/` — arenas, cartas, sprites, peças dos esqueletos, ícones
- `manifest.webmanifest` e `sw.js` — app instalável e modo sem internet

## Mapa do código

Cada função existe em um lugar só. Os arquivos carregam na ordem do número.

| Arquivo | O que tem |
|---|---|
| `01_dados.js` | Arenas, raridades, evolução, baús e as 24 cartas (já com os valores de equilíbrio) |
| `02_util.js`, `03_salvamento.js` | Atalhos gerais; progresso salvo e correção de saves antigos |
| `04_audio.js`, `05_imagens.js` | Sons gerados na hora; imagens e desenho das cartas |
| `06_esqueletos_dados.js`, `07_esqueletos.js`, `08_animacoes.js` | Peças dos personagens, poses (andar, dano, queda) e animação por tiras |
| `08_golpes.js` | O golpe de cada personagem: preparação, impacto e recuo |
| `13_efeitos_entrada.js`, `20_cartas_vivas.js` | Riscos dos golpes, entrada por raridade e cartas animadas |
| `09_batalha.js` | Começo da partida, um quadro do jogo (`update`) e resultado |
| `10_combate.js` | Tropas, movimento, ataque, dano e feitiços |
| `11_lendas.js` | Tabela com a mecânica especial de cada personagem |
| `12_bot.js` | Estratégia e níveis do bot |
| `13_desenho_batalha.js`, `14_controles.js` | Desenho do campo; mão, Âncora, arrastar e área de jogo |
| `15_tutorial.js` a `18_emotes.js` | Tutorial, missões, Arraial e emotes |
| `19_menu.js` a `26_backup.js` | Lobby, cartas, baús, Pajé, Feira, configurações, desistir e backup |

**Para mexer:**
- Valor de carta: `01_dados.js`. Mecânica especial: `11_lendas.js`.
- Carta nova: uma linha em `CARDS`, a imagem em `img/` e, se tiver poder, uma entrada em `LENDAS`.
- Depois de qualquer mudança: `python3 ferramentas/gerar_sw.py .`, para o jogo instalado receber a atualização.
- **Opções de teste:** 5 toques no título "Configurações" mostram baús rápidos e todas as cartas liberadas.
