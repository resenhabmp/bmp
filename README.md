# Resenha BMP — Fantasy da resenha

PWA em HTML + CSS + JavaScript puro (sem build, sem dependências) no **tema claro** e com o layout do app real (Parciais Catimba): header laranja `#F15730`, cards brancos, campinho verde listrado, banco de reservas e navegação inferior com 4 abas (Meu time, Parciais, Jogos, Mais itens).

## Rodar localmente

**Jeito mais fácil (Windows):** dê dois cliques em `testar-local.bat` na pasta do projeto. Ele abre o servidor em `http://127.0.0.1:8765/` e abre o navegador. Deixe a janela preta aberta enquanto testa; feche-a para parar.

Também dá para abrir `index.html` direto no navegador (funciona tudo, menos o modo offline do PWA) ou usar qualquer servidor estático:

```powershell
npx serve .
python -m http.server 8080
```

## Publicar no GitHub Pages

1. Crie um repositório e envie o conteúdo desta pasta para a raiz (`main`).
2. No GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)**.
3. Aguarde o link `https://seuusuario.github.io/seurepo/`.

Tudo usa caminhos relativos (`./`), então funciona em qualquer subpasta.

## Estrutura

```
index.html              shell da página + manifest + ordem dos scripts
manifest.webmanifest    configuração do PWA (nome, ícones, cores)
sw.js                   service worker (cache offline do app shell)
testar-local.bat        atalho Windows: sobe o servidor local e abre o navegador
dev/servidor.ps1        servidor estático simples em PowerShell (porta 8765)
icons/                  favicon SVG + ícones PNG (192, 512, maskable, apple-touch)
css/app.css             design system claro (variáveis no :root, componentes, telas)
js/rules.js             >>> REGRAS DO JOGO (formações, titulares + técnico, banco, capitão/vice, reserva de ouro, limite por clube, orçamento)
js/data.js              dados de teste (jogadores, técnicos, scouts, clubes, jogos, ligas seed, resenhas seed)
js/store.js             estado local (localStorage) e ações (escalação, resenhas, ligas, config)
js/ui.js                kit de UI: ícones SVG, toasts, bottom sheet, helpers, card de jogo
js/app.js               roteador por hash, header laranja, bottom nav fixa e sheet "Mais itens"
js/views/               telas: login, inicio, escalacao, resenha, parciais, jogos, ligas, config
```

## Escalação (layout do app real)

- **Campinho** verde listrado com linhas brancas, vagas vazias (`+` e pílula da posição) e jogadores escalados (pílula com nome, círculo com silhueta, escudo do clube, check e preço).
- **Formações**: 3-4-3, 3-5-2, 4-3-3, 4-4-2, 4-5-1, 5-3-2 e 5-4-1 (menu no botão do esquema). Ao trocar, os jogadores são reaproveitados por posição e quem não couber sai.
- **Titulares**: 11 jogadores + **técnico** (o técnico fica ao lado do goleiro na mesma linha, não conta no limite por clube e não pode ser capitão/vice).
- **Banco de reservas**: GOL, ZAG, LAT (quando a formação tem lateral), MEI e ATA. O reserva não pode custar mais que o titular mais barato da mesma posição (teto mostrado no seletor).
- **Capitão (2x)**, **vice (1,5x se o capitão não entrar)** e **reserva de ouro** (entra se pontuar mais que o pior titular da posição).
- **Limite de 3 jogadores por clube** (titulares + reservas, sem técnico) e **orçamento de C$ 100,00** só para titulares.
- **Mercado** em bottom sheet com filtros (status, posição, clube, preço), ordenação (média, pontos, preço, nome) e cartões que mostram se o jogador está livre, já escalado, sem saldo, acima do teto ou bloqueado pelo limite do clube.
- **Ferramentas** (`⋮`): escalação automática (monta titulares, reservas, capitão, vice e reserva de ouro válidos em qualquer formação), preencher reservas e limpar escalação.
- **Salvar**: fica cinza quando falta algo e laranja quando a escalação está válida; se houver pendências, abre a lista do que ajustar; se estiver tudo certo, confirma o envio da rodada.
- Toque em um jogador escalado para definir capitão/vice (ou reserva de ouro, no banco), trocar ou remover.

## Jogos

- Cards brancos no layout do app real: escudos cinza dos dois times com contagem de jogadores seus, data/hora no topo (`Hoje, 12/04 | 16:00`), placar `2 X 1` ou `– X –` e status (Ao vivo, Encerrado, Indefinido).
- Pílula flutuante **Rodada N (Atual)** acima da navegação para avançar/voltar rodadas.
- Toque no card para abrir a ficha da partida.

## Onde mexer

| Quero mudar… | Arquivo |
| --- | --- |
| Orçamento, limite por clube, capitão (2x), vice (1,5x), formações, teto de reserva, validação | `js/rules.js` |
| Jogadores, técnicos, scouts, clubes, jogos, ligas de exemplo, resenhas iniciais | `js/data.js` |
| Textos e telas | `js/views/*.js` |
| Cores, fontes, espaçamentos, componentes | `css/app.css` (variáveis no `:root`) |
| Funcionamento do feed, reações e comentários | `js/views/resenha.js` + `js/store.js` |
| PWA / cache | `manifest.webmanifest`, `sw.js` |

> Ao publicar mudanças, troque a versão em `const CACHE = 'resenha-bmp-v7'` no `sw.js` (ex.: `v8`) para os visitantes receberem os arquivos novos.

## Login de teste

O botão **Entrar no Resenha BMP** entra sem usuário e senha (`js/views/login.js` → `RB.store.login()`) e cai direto na Escalação.
Quando quiser login real, troque esse handler por um formulário/API e valide a sessão em `js/app.js` (`currentRoute()`).

## Dados e regras atuais

- Tudo fica salvo no `localStorage` na chave `resenha-bmp:v1` (escalação, resenhas, ligas criadas, perfil, preferências). Escalações do formato antigo são migradas automaticamente.
- **Configurações → Zerar dados de teste** volta ao estado inicial (time vazio, como no app real).
- Ranking das ligas recalcula a sua pontuação ao vivo usando `RB.buildRanking()` (em `js/rules.js`) sobre a escalação atual.
- Códigos de liga de exemplo para testar "Entrar com código": `RESENHA`, `BMP2026`, `CRIA10`. Qualquer código novo com 4+ caracteres cria uma liga de teste com bots.
- Moeda exibida em `C$` (formatada por `RB.ui.fmtMoney`).

## Próximos passos sugeridos

- Trocar `js/data.js` por uma API/backend próprio (o app já isola os dados em `RB.DATA` e as ações em `RB.store`).
- Personalizar dados dos clubes/escudos e textos quando quiser deixar o app com a sua cara.
- Conectar notificações reais (Web Push) e sincronização das ligas entre usuários.
