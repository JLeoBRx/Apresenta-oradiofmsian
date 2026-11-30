/*
 * Exporta a apresentação para PDF (uma página 16:9 por slide).
 *
 * Requisitos: Node.js 18+ e Playwright com o Chromium instalado.
 *   npm install playwright
 *   npx playwright install chromium
 *
 * Uso (a partir da raiz do repositório):
 *   node ferramentas/exportar-pdf.js
 *   node ferramentas/exportar-pdf.js caminho/de/saida.pdf
 *
 * Alternativa sem instalar nada: abra apresentacao/index.html?print no
 * Chrome ou Edge e use Imprimir > Salvar como PDF (margens: nenhuma;
 * marcar "Gráficos de plano de fundo").
 */
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const raiz = path.resolve(__dirname, '..');
const entrada = path.join(raiz, 'apresentacao', 'index.html');
const saida = path.resolve(process.argv[2] || path.join(raiz, 'apresentacao', 'exportacao', 'Radio_FM_MEC2_apresentacao.pdf'));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(pathToFileURL(entrada).href + '?print');
  await page.waitForFunction(() => window.__PRINT_READY__ === true, null, { timeout: 30000 });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: saida,
    width: '1920px',
    height: '1080px',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 }
  });
  await browser.close();
  if (erros.length) console.warn('Avisos da página:\n' + erros.join('\n'));
  console.log('PDF gerado em: ' + saida);
})().catch((e) => { console.error(e); process.exit(1); });
