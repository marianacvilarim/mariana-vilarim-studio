# Auditoria completa: Mariana Vilarim Studio

> **Atualização (29/12):** corrigidos C1, C2, o desfoque do "próximo projeto", o filme do Havan e os contrastes de Havan, White Label e Educme. Correção do R7: os links sublinhados, o Grid/Index e as migalhas já tinham área de toque de 44 px; a medição contou só o texto visível.

**Data**: 29/12/2026 · **Modo**: saúde geral do repositório · **Fonte**: branch `claude/great-curie-tej7l7` (commit 88ac5b9)
**Lentes**: 8/10. **Puladas**: Backend (não há servidor), DX (não há API, CLI nem mensagens para desenvolvedores).
**Como foi verificado**: as 11 páginas roladas em Chromium a 1440 e 390 px; axe-core com "reduzir movimento"; larguras 320, 720, 1024 e 1920; teclado, Voltar, menu, visualizador de imagem, rede lenta e falha de script.
**Não verificado**: celular real, Safari, Firefox, leitor de tela real, contraste de texto sobre fotos, links externos.

---

## Veredito geral: APROVAR COM MUDANÇAS

A identidade visual é forte e consistente: uma fonte, um fundo, uma cor de destaque por projeto, sem rolagem lateral a 390 px. Os problemas estão no que um recrutador faz: chegar, entender o resultado, chegar ao fim e entrar em contato. Recomendo resolver os 5 críticos antes de divulgar.

| # | Lente | Veredito | Críticos | Recomendações |
|---|---|---|---|---|
| 1 | Design | Aprovar com mudanças | 1 | 4 |
| 2 | UX | **Precisa retrabalho** | 3 | 6 |
| 3 | Frontend | Aprovar com mudanças | 1 | 2 |
| 5 | Estrutura | Aprovar com mudanças | 0 | 2 |
| 6 | Manutenção | Aprovar com mudanças | 0 | 3 |
| 7 | Produção | Aprovar com mudanças | 1 | 2 |
| 9 | Desempenho | Aprovar com mudanças | 1 | 2 |
| 10 | Acessibilidade | Aprovar com mudanças | 2 | 4 |

## Críticos (sem repetição)

| # | Problema | Lentes | Onde | Impacto | Correção |
|---|---|---|---|---|---|
| C1 | Com "reduzir movimento" e tela < 900 px, o pôster do topo fica metade fora da tela (x de -114 a 114 numa tela de 390) | Design, Frontend, A11y | `css/case.css:685` (Havan, IBM, Simular, Data Viz, White Label, Educme, Rendering) | Primeira tela parece quebrada | Adicionar `left:50%` na regra (a `:266` zera o `left`) |
| C2 | Rolar até o fim, ou apertar **End**, troca de projeto sozinho | UX, A11y | `js/case.js:317-330` | Quem quer chegar ao contato é levado embora; no teclado é uma mudança de contexto não pedida | Remover o avanço automático; transformar a tela "próximo" num link clicável |
| C3 | Vários "Resultados" não são resultados: Educme mostra "1, 2, 3, 4" (ordem das etapas), Pavilion conta quadros do site, Data Viz conta recomendações | UX | `work/educme.html:108`, `pavilion.html:105`, `data-visualization.html:139` | O recrutador conclui que não houve impacto | Trocar por aprendizado, decisão tomada ou o que foi entregue; remover os gráficos de barra sem medida |
| C4 | Não há LinkedIn nem currículo em nenhuma página | UX | todas | O único caminho é e-mail | Adicionar os dois no contato, no menu e no About (preciso dos links) |
| C5 | A home fica atrás de uma tela de carregamento: 8,2 s em 3G rápido e 3,8 s em 4G lento; se `home.js` falhar ou não houver JavaScript, nunca sai | Desempenho, Produção | `js/home.js:41-53`, `index.html` `#pre` | Visitante desiste antes de ver o nome e o trabalho | Liberar com o 1º quadro (já existe imagem fixa atrás do canvas) e tirar a trava por CSS após poucos segundos, com `<noscript>` |

## Preocupações que atravessam lentes

| Preocupação | Lentes | Causa | Solução única |
|---|---|---|---|
| Fim de página confuso: paginação, contato, rodapé e depois mais uma tela "próximo" de 2,4 telas | UX, Design, A11y | Duas navegações de "próximo" | Manter só a paginação, antes do contato |
| Imagem do "próximo projeto" com desfoque de 36 px parece imagem que não carregou | Design, UX | `css/case.css:558` | Reduzir o desfoque para ~8 px ou usar a capa nítida escurecida |
| Peso dos filmes | Desempenho, Produção | 150 + 110 quadros: 25 MB no desktop, 9 MB no celular | Usar 1 a cada 2 quadros no desktop e recomprimir o hero |
| Cases longos e com a mesma receita | UX, Design | 11 blocos fixos em todos | Cortar para 6 ou 7 blocos |

## Recomendações

| # | Recomendação | Lente | Onde |
|---|---|---|---|
| R1 | Gesto de voltar com o visualizador aberto sai da página; fazer o Voltar só fechar o visualizador | UX | `js/cinema.js` |
| R2 | Menu diferente: na home "Work 01 / All projects 07"; nos cases "Index 00 / Work 07". Padronizar | UX, Estrutura | todos os HTML |
| R3 | "Colour, sampled from the key visual" mostra cores da ilustração, não do produto do cliente; trocar o título ou tirar o bloco | UX (narrativa) | `js/cinema.js` |
| R4 | Contraste: rótulos do diagrama do Educme 2,4:1; telas simuladas do Havan 3,7 a 4,0:1; avatares do White Label 4,35:1 | A11y | cases |
| R5 | Nome acessível diferente do texto visível (amostras de cor e outros botões, 4 a 11 por case) | A11y | `js/cinema.js` |
| R6 | Controle dentro de controle no telefone do Havan (`.phone`) | A11y | `js/case.js` |
| R7 | Alvos de toque abaixo de 44 px: links sublinhados (31 px), Grid/Index (38 px), abas do filme (37 px), interruptor e caixas do demo IBM (16 a 20 px) | A11y, Design | core/case/home CSS |
| R8 | Desculpas no texto de resultado ("does not isolate the effect", "no baseline period") enfraquecem o número; levar para uma nota pequena | UX | Simular, White Label |
| R9 | No About, "10M+ downloads / 1,000+ icons / 40%" não diz de qual projeto é | UX | `index.html` |
| R10 | Textos de 11 px nos demos do IBM, Data Viz e White Label | Design | `css/case.css` |

---

# Página por página

| Página | Telas (desk / cel) | O que funciona | O que ajustar |
|---|---|---|---|
| **Home** | 14,5 / 14 | Filme do hero e frase "From interfaces to interiors" dão identidade imediata | Carregamento (C5). O nome e o cargo aparecem pequenos. "Process" usa o Double Diamond sobre um render do pavilhão: não mostra um artefato de produto. Grid e faixa animada repetem os mesmos projetos antes da lista |
| **Work (índice)** | 4,8 / 6,3 | Filtros e lista claros; no celular é a melhor página | No desktop há muito vazio no topo e as linhas não ativas ficam apagadas |
| **01 Havan** | 26 / 20 | Melhor case: notas reais (2,9 → 4,9) e fluxo do produto | O resultado está no fim; subir para o topo. "See it move" é um chat roteirizado, não o app. C1, R4, R6 |
| **02 IBM Toolkit** | 25 / 18 | Tokens e estados mostram método | "Library inventory" é inventário; dizer quem usou e o que mudou. Demos com texto de 11 px |
| **03 Simular** | 25 / 18 | Antes/depois é o momento mais claro de todo o site | Título condensado e números bons, mas cercados de ressalvas (R8) |
| **04 3D + Motion** | 14 / 14 | Curto e visual | É uma coleção no meio dos cases de UX; considerar mover para o fim |
| **Pavilion** | 22 / 15 | Comparação linhas/render é ótima | Vive dentro do case 04 mas avança para o Data Viz. "Frame inventory" (C3) |
| **05 Data Viz** | 26 / 20 | Demo filtrável mostra o trabalho funcionando | "Report priorities" (C3). Três blocos (simulação, filme, demo) mostram quase o mesmo painel |
| **06 White Label** | 25 / 18 | Problema claro ("quem tem a habilidade e a disponibilidade?") | Telas simuladas escuras, pouco legíveis. R4, R8 |
| **07 Educme** | 22 / 17 | Pesquisa com dados e personas | "Prototype progression" (C3). Faltam telas do app em tamanho legível fora do mockup |
| **404** | 1 / 1 | Simples | Sem canonical, o que é esperado. Não testável localmente por usar caminhos absolutos |

**Narrativa comum a todos os cases:** descrevem o produto, mas quase não dizem o que *você* decidiu, o que descartou, com quem trabalhou e o que aprendeu (nenhuma ocorrência de "learned", "trade-off", "I led" ou equivalente). Um bloco curto "Meu papel · Decisão difícil · Resultado" logo depois do brief vale mais que três blocos visuais.

---

# Relatórios por lente

## 1. Design — Aprovar com mudanças

**Arquivos**: `css/core.css`, `case.css`, `home.css`, `cinema.css` (risco maior em `case.css`, pelas regras que se sobrepõem).
**Crítico**: C1.
**Recomendações**: desfoque do "próximo"; R7; R10; cortar repetições (marquee com o nome do projeto, amostras de cor).
**Bom ter**: subir o nome e o cargo no hero; reduzir o vazio no topo do índice.
**Tokens**: respeitados no site; cores fixas só nas telas simuladas de cada cliente, como o `CLAUDE.md` permite. Tema só escuro, por decisão do projeto.

| Elemento | Hover | Foco | Ativo | Desabilitado | Carregando | Vazio | Erro |
|---|---|---|---|---|---|---|---|
| Links e botões | ok | ok | ok | ok (zoom, Back) | n/a | n/a | n/a |
| Filmes do hero e process | n/a | n/a | n/a | n/a | imagem fixa | n/a | tenta de novo |
| Imagens e vídeos dos cases | ok | ok | ok | n/a | sem marcador | n/a | sem tratamento |

Fidelidade de tokens: ok · Estados: ressalvas · Animação: ok (transform, opacity, clip-path; respeita reduzir movimento, exceto C1) · Consistência: ressalvas (menu).

## 2. UX — Precisa retrabalho

**Jornada**: chega à home (**ATENÇÃO**: carregamento) → entende quem é (**ok**) → escolhe um projeto (**ok**) → lê o case (**ATENÇÃO**: 14 a 26 telas) → vê o resultado (**FALHA** em 3 páginas) → vai para o próximo (**ATENÇÃO**: automático) → entra em contato (**FALHA**: sem LinkedIn/CV; contato não é o fim).
**Críticos**: C2, C3, C4.
**Recomendações**: R1, R2, R3, R8, R9; subir o resultado para logo depois do brief.
**Consistência**: paginação e tela "próximo" fazem a mesma coisa de dois jeitos.
Descoberta: ok · Fluxo: ressalvas · Recuperação: ok (Voltar do próximo case funciona) · Feedback: ok ("Copied", véu de transição) · Consistência: ressalvas.

## 3. Frontend — Aprovar com mudanças

Lente adaptada: não há React nem TypeScript.
**Arquivos**: `js/core.js`, `case.js`, `cinema.js`, `home.js`.
**Crítico**: C1 (ordem e especificidade de CSS).
**Recomendações**: `case.css` tem 726 linhas com regras posteriores que corrigem anteriores (`:266` → `:685`); juntar por componente. `cinema.js` usa `innerHTML` só com textos do próprio repositório: sem risco hoje.
**Renderização**: o trabalho por rolagem passa por Lenis → ScrollTrigger; nenhum erro de console nas 10 páginas. Não há tipos; um erro em `home.js` deixa a página travada (C5).
Arquitetura: ok · Estado: ok · Tipos: n/a · Desempenho de desenho: ok · Pacote: ok (136 KB de bibliotecas).

## 5. Estrutura — Aprovar com mudanças

```
HTML (10 páginas, menu e rodapé copiados)
  └─ core.js (MV) ─┬─ home.js ← projects.js ─ cinema.js
                   └─ case.js ─ demo.js ─ cinema.js ─ renders.js
```
Sem ciclos; `MV` é o único ponto compartilhado.
**Recomendações**: o menu copiado já divergiu (R2); os dados dos projetos existem em três lugares (`projects.js`, `work/index.html`, paginação). Aceitável para 10 páginas; conferir com um script antes de publicar.
**Fronteiras**: textos das notas do zoom estão dentro de `cinema.js`, presos a nomes de arquivo: trocar uma imagem pode perder ou desalinhar notas em silêncio.

## 6. Manutenção — Aprovar com mudanças

| Convenção (CLAUDE.md) | Situação |
|---|---|
| Sem framework nem build | ok |
| Animar só transform/opacity/clip-path | ok na amostra lida |
| Alvos de toque ≥ 44 px | **não cumprida** (R7) |
| Testar a 390 e 1440 com reduzir movimento | **falhou** em C1 |
| Assets em WebP, caminhos relativos | ok |
| `canonical` e `sitemap` | ok |
| Menu e rodapé iguais nas dez páginas | **não** (R2) |

**Recomendações**: apagar `img/q/data-v2.webp` (sem uso); `js/projects.js` diz ter sido gerado por um script que não está no repositório: ajustar o cabeçalho; não levar a pasta `reviews/` para `main`, porque o GitHub Pages a publicaria.

## 7. Produção — Aprovar com mudanças

| Cenário | O que o visitante vê | Coberto? |
|---|---|---|
| Quadros do filme falham | Imagem fixa e novas tentativas | Sim |
| `home.js` não carrega | Tela de carregamento para sempre (testado) | **Não** (C5) |
| Sem JavaScript | Idem | **Não** (C5) |
| Rede lenta | 3,8 a 8,2 s de espera | Parcial |
| Protótipo externo (Figma, XD) fora do ar ou privado | Link quebrado | Não verificado |

**Ambiente**: caminhos relativos corretos; `404.html` usa caminho absoluto do GitHub Pages; única dependência externa é o Google Fonts, com fonte do sistema como reserva.
**Recomendações**: abrir cada link externo em janela anônima antes de divulgar; confirmar permissão para mostrar o trabalho e os números de IBM, Havan e Dexco.

## 9. Desempenho — Aprovar com mudanças

| Recurso | Medido |
|---|---|
| Home, primeira carga | 2,6 MB desktop · 0,55 MB celular |
| Filmes completos | 25 MB desktop · 9 MB celular |
| Cases, após rolar tudo | 0,4 a 1,1 MB; 3D + Motion 2,7 a 4,2 MB; Pavilion 1,4 a 2,4 MB |
| Espera na home (1ª visita) | 3,8 s (4G lento) · 8,2 s (3G rápido) |

**Crítico**: C5. **Recomendações**: menos quadros ou mais compressão no hero; carregar os quadros restantes só enquanto o hero está visível.
Memória: ok (número fixo de quadros) · Início: ressalvas · Sessão longa: ok.

## 10. Acessibilidade — Aprovar com mudanças

**Críticos**: C1 (WCAG 1.4.10, reflow), C2 (3.2 / mudança de contexto).
**Recomendações**: R4 (1.4.3), R5 (2.5.3), R6 (4.1.2), R7 (2.5.5 / 2.5.8). Em 320 px, `rendering.html` rola 32 px para o lado e `ibm.html` 2 px.

| Passo no teclado | Resultado |
|---|---|
| Primeiro Tab | "Skip to the story" (ok) |
| Menu e navegação | ordem lógica, foco visível, nada fora da tela (14 passos no Havan) |
| Menu do celular | prende o foco e Esc fecha (lido no código) |
| Visualizador | `<dialog>` nativo; setas e +/− |
| Tecla End num case | **muda de página** (C2) |

| Elemento | Nome | Observação |
|---|---|---|
| Menu | "Menu", `aria-expanded` | ok |
| Visualizador | "Image viewer" | ok |
| Amostras de cor | difere do texto | R5 |
| Telas clicáveis do Havan | aninhadas | R6 |

Leitor de tela: não testado · Teclado: ressalvas · Foco: ok · Contraste: ressalvas · Movimento: ressalvas (C1).

---

## Ordem sugerida
1. C1 e C2: correções pequenas de código.
2. C5 e o desfoque do "próximo".
3. C4 (preciso dos links) e menu padronizado.
4. C3 e o bloco "Meu papel · Decisão · Resultado": depende de informações suas.
5. Encurtar os cases, alvos de toque e contraste.
