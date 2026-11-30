/*
 * Gera as imagens derivadas dos próprios slides:
 *   - apresentacao/assets/miniaturas/sNN.jpg  (640×360, visão geral e janela do apresentador)
 *   - apresentacao/assets/og-capa.jpg          (1200×630, prévia do link ao compartilhar)
 *   - apresentacao/assets/icone-180.png        (ícone para iPhone/iPad)
 *
 * Rode depois de editar os slides:  node ferramentas/gerar-imagens.js
 * Requisitos: Node.js 18+ e Playwright (npm install playwright && npx playwright install chromium).
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const raiz = path.resolve(__dirname, '..');
const pasta = path.join(raiz, 'apresentacao');
const url = pathToFileURL(path.join(pasta, 'index.html')).href;
const pad = (n) => String(n).padStart(2, '0');

(async () => {
  const browser = await chromium.launch();

  // 1) Miniaturas: modo de impressão (estado final de cada slide, todas as etapas visíveis)
  const mini = path.join(pasta, 'assets', 'miniaturas');
  fs.mkdirSync(mini, { recursive: true });
  const p1 = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 / 3 });
  await p1.goto(url + '?print');
  await p1.waitForFunction(() => window.__PRINT_READY__ === true, null, { timeout: 30000 });
  const slides = await p1.$$('.slide');
  for (let i = 0; i < slides.length; i++) {
    await slides[i].screenshot({ path: path.join(mini, 's' + pad(i + 1) + '.jpg'), type: 'jpeg', quality: 82 });
  }
  console.log(slides.length + ' miniaturas em ' + path.relative(raiz, mini));

  // 2) Prévia do link: capa no modo normal, depois da animação de abertura
  const p2 = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.625 });
  await p2.goto(url + '#1');
  await p2.addStyleTag({ content: '.chrome{display:none!important}' });
  await p2.waitForTimeout(4200);
  await p2.screenshot({
    path: path.join(pasta, 'assets', 'og-capa.jpg'), type: 'jpeg', quality: 86,
    clip: { x: 0, y: 36, width: 1920, height: 1008 }
  });
  console.log('prévia do link: apresentacao/assets/og-capa.jpg (1200×630)');

  // 3) Ícone 180×180 a partir do SVG
  const p3 = await browser.newPage({ viewport: { width: 180, height: 180 } });
  const svg = fs.readFileSync(path.join(pasta, 'assets', 'icone.svg'), 'utf8').replace('<svg ', '<svg width="180" height="180" ');
  await p3.setContent('<html><body style="margin:0;background:#060c18">' + svg + '</body></html>');
  await p3.screenshot({ path: path.join(pasta, 'assets', 'icone-180.png'), clip: { x: 0, y: 0, width: 180, height: 180 } });
  console.log('ícone: apresentacao/assets/icone-180.png');

  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
