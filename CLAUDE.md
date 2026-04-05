# Bardos & Bruxos — CLAUDE.md

Site estático de fantasia pessoal. Nenhum framework, nenhuma dependência de build.
Stack: HTML + CSS custom properties + vanilla JS (ES2020).

---

## Estrutura de arquivos

```
index.html               — página inicial (mapa interativo, seções, hero)
contos.html              — biblioteca de sagas e capítulos
conto-cap1.html          — página de leitura de conto (layout leitor)
jornal.html              — índice do Jornal Solmara
jornal-visao-noturna.html — artigo de jornal (layout colunas de jornál)
personagens.html         — ficha de personagens
grimorio.html            — grimório / enciclopédia arcana
css/style.css            — único arquivo de estilos
js/main.js               — único arquivo de scripts
favicon.svg              — ícone de bússola
LIVRO.docx.md            — fonte original dos contos (Markdown exportado do Word)
```

Não existe pasta `dist`, `node_modules`, nem `package.json`. Tudo roda abrindo o HTML direto no browser ou com um servidor local simples.

---

## Design system

Tema "Pergaminho & Madeira". Todas as cores estão em variáveis CSS em `:root`.

| Grupo      | Variável principal     | Uso                            |
|------------|------------------------|--------------------------------|
| Madeira    | `--wood-deep: #1e0e04` | fundo do body, footer          |
| Pergaminho | `--parch: #f5e8c0`     | fundo dos boxes/cards          |
| Tinta      | `--ink: #1e0c02`       | texto principal                |
| Dourado    | `--gold: #c49020`      | títulos, bordas, destaques     |
| Vermelho   | `--red: #9a2e10`       | links, badges, drop cap        |

**Fontes** (Google Fonts, carregadas no `<head>` de cada página):
- `Cinzel Decorative` — títulos de site e seção
- `Cinzel` — subtítulos, nav, labels
- `EB Garamond` — corpo de texto, citações, conteúdo editorial

---

## Convenções de HTML

### Layout padrão de página
```html
<header class="site-header">   <!-- candles injetadas aqui pelo JS -->
<nav class="site-nav">
<div class="page-wrap">
  <div class="page-layout">    <!-- CSS grid: main + sidebar -->
    <main>
      <div class="box reveal">  <!-- box = card parchment; reveal = scroll animation -->
        <div class="box-header"><span class="box-title">…</span></div>
        <div class="box-body">…</div>
      </div>
    </main>
    <aside class="sidebar">
      <div class="widget">
        <div class="widget-header"><span class="widget-title">…</span></div>
        <div class="widget-body">…</div>
      </div>
    </aside>
  </div>
</div>
<footer class="site-footer">
<script src="js/main.js"></script>
```

### Página de leitura de conto
- `<article class="reading-content">` — o JS conta palavras aqui para calcular tempo de leitura
- `<aside class="margin-note">` dentro do artigo — anotações de A. Kust (flutuam à direita)
- `<div class="chapter-label">` — recebe o tempo de leitura appended pelo JS

### Página de jornal
- `<div class="jornal-columns">` — `column-count: 2`, estilo jornal
- `<div class="pull-quote">` — citação em destaque entre as colunas
- `<div class="jornal-stamp">` — "Verificado pelo Editor", posicionado absolute, rotacionado
- `.wax-seal` no widget-header do sidebar — "JA" em vermelho

---

## JS — funções em `main.js`

Tudo dentro de `DOMContentLoaded`. Cada função é autônoma: se o elemento que ela precisa não existe na página, retorna silenciosamente.

| Função             | Ativa quando                    | O que faz                                      |
|--------------------|---------------------------------|------------------------------------------------|
| `initPageTransitions` | sempre                       | overlay escurece na saída, clareia na entrada  |
| `initReveal`       | sempre                          | IntersectionObserver em `.reveal`              |
| `initMap`          | `.territory` existe             | hover/click em territórios do SVG              |
| `initShip`         | `.map-svg` existe               | galera animada com `animateMotion`             |
| `initFog`          | `.map-svg` existe               | clona `.territory-land` → `.territory-fog`    |
| `initCompass`      | `.sidebar` existe               | injeta bússola SVG; agulha reage ao scroll     |
| `initCandle`       | `.site-header` existe           | injeta duas velas animadas no header           |
| `initDust`         | sempre                          | 24 partículas âmbar flutuantes                 |
| `initLantern`      | sempre                          | rastreia mouse → `--mouse-x/y` no body        |
| `initProgressBar`  | `.reading-content` existe       | barra de progresso de leitura no topo          |
| `initSaveProgress` | `.reading-content` existe       | salva/restaura scroll em `localStorage`        |
| `initCardProgress` | `.conto-card a.btn-primary`     | lê `rp_href` e mostra barra de % lida no card |
| `initReadTime`     | `.reading-content` + `.chapter-label` | calcula min de leitura (÷200 palavras) |
| `initRandomQuote`  | `.sections-grid` existe (home)  | rotaciona 7 citações do mundo no `.site-tagline` |
| `initFilters`      | `.filter-btn` existe            | filtro de saga em `contos.html`                |

### Mapa interativo (index.html)
- SVG inline com `viewBox="0 0 600 400"`
- Territórios são `<g class="territory" id="territory-X" data-name="…" data-href="…">`
  - Contém `.territory-shadow` (offset +3,+4), `.territory-land` (fill gradiente), `.territory-ink` (stroke), `.territory-fog` (injetado pelo JS)
- Hover effect: `filter: brightness(1.14) saturate(1.12)` — não muda `fill` (quebraria os gradientes)
- Rota da galera (oceano aberto, sem cruzar ilhas):
  ```
  M 301,222 Q 355,218 368,262 Q 380,308 358,342 Q 338,376 295,374 Q 252,374 234,340 Q 218,300 234,260 Q 250,222 301,222 Z
  ```
- Galera SVG: bow aponta +X para funcionar com `rotate="auto"`

---

## Universo / Lore

- **Três Terras**: Solmara (centro-leste, dourada), Terra das Sombras (oeste, floresta densa), Ilhas de Kala (sul, arquipélago arenoso)
- **Narrador / Documentarista**: Albert Kust — explorador que registra tudo; assina as anotações de margem e o rodapé
- **Saga de Athos**: personagem principal é Athos Arcturus, um bruxo em fuga. Companheiros: Gunnar, Dante. Ambientada em Elenwel (cidade de Solmara)
- **Jornal Solmara**: publicação in-world estilo tablóide de época; cobre fenômenos arcanos, vida & amor, mar, ocultismo
- **Grimório**: enciclopédia arcana in-world

### Conteúdo publicado
- Cap. I — "A Queda do Acampamento" → `conto-cap1.html`
- Cap. II — "O Bruxo e o Guarda" (link `#`, ainda sem página)
- Cap. III — "No Olho do Furacão" (link `#`, ainda sem página)
- Jornal: "Mulher adquire dom com prazo de validade" → `jornal-visao-noturna.html`

O texto completo dos contos existe em `LIVRO.docx.md`.

---

## Ao adicionar uma nova página

1. Copiar a estrutura de `conto-cap1.html` (conto) ou `jornal-visao-noturna.html` (jornal)
2. Manter o `<link>` para `css/style.css` e o `<script src="js/main.js">` no final
3. Adicionar OG tags (`og:type`, `og:title`, `og:description`) e `<meta name="theme-color" content="#2a1208">`
4. Adicionar `<link rel="icon" type="image/svg+xml" href="favicon.svg">`
5. Marcar o link correto como `class="nav-link active"` no `<nav>`

## Ao adicionar uma nova entrada no Jornal

- Criar `jornal-SLUG.html` baseado em `jornal-visao-noturna.html`
- Adicionar card na grade de `jornal.html`
- Linkar nas "Outras Edições" dos artigos relacionados

## Ao criar uma nova página de conto

- Criar `conto-SLUG.html` baseado em `conto-cap1.html`
- Atualizar o `<a href="…">` do card correspondente em `contos.html`
- O `initReadTime` calculará o tempo automaticamente se `.reading-content` e `.chapter-label` existirem
