/**
 * Gera o roteiro de falas em Markdown a partir de apresentacao/js/notes.js
 * (a fonte única usada pelo modo apresentador):
 *   - roteiro/ROTEIRO.md            roteiro completo, slide a slide, com tempos
 *   - roteiro/FALA_<NOME>.md        só as falas de cada integrante, com contexto
 *
 * Uso (Node.js 18+, sem dependências):
 *   node ferramentas/gerar-roteiro.js
 *
 * Depois de mudar uma fala ou a divisão do grupo em notes.js, rode de novo.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.resolve(__dirname, '..');
const fonte = path.join(raiz, 'apresentacao', 'js', 'notes.js');
const saida = path.join(raiz, 'roteiro');

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(fonte, 'utf8'), ctx, { filename: fonte });
const NOTES = ctx.window.RF_NOTES || {};
const EQUIPE = ctx.window.RF_EQUIPE || [];
const ids = Object.keys(NOTES);

const CUE_SECONDS = {
  'AGUARDAR A ANIMAÇÃO': 2, 'FAZER UMA PAUSA': 2, 'OLHAR PARA A TURMA': 1, 'APONTAR PARA O GRÁFICO': 1,
  'APONTAR PARA A CADEIA': 1, 'APONTAR PARA O ESQUEMA': 1, 'APONTAR PARA A FOTO': 1, 'APONTAR PARA A TELA': 1, 'MOSTRAR A FOTO AMPLIADA': 3
};
const spoken = (t) => String(t || '').replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
const words = (t) => (spoken(t).match(/[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9'’\-–]*/g) || []).length;
const cues = (t) => { const out = []; const re = /\[([^\]]+)\]/g; let m; while ((m = re.exec(t))) out.push(m[1].trim()); return out; };
const segSeconds = (t) => words(t) / 2.4 + cues(t).reduce((s, c) => s + (CUE_SECONDS[c.split(':')[0].trim()] || 0), 0);
const pad = (n) => String(n).padStart(2, '0');
const mmss = (s) => pad(Math.floor(s / 60)) + ':' + pad(Math.round(s % 60));
const joinNames = (a) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const cueMd = (t) => String(t).replace(/\[([^\]]+)\]/g, (_, c) => '*[' + c.trim() + ']*');

function segsOf(id) {
  const n = NOTES[id], last = (n.topicos || []).length, out = [];
  (n.falas || []).forEach((f) => {
    const e = Math.max(0, Math.min(last, f.etapa || 0));
    out.push({ etapa: e, quem: f.quem, rotulo: e ? 'Etapa ' + e + ' · ' + (f.rotulo || n.topicos[e - 1]) : f.rotulo, texto: f.texto });
  });
  if (n.encerramento) out.push({ etapa: last, quem: n.encerramento.quem, rotulo: 'Encerramento e transição', texto: n.encerramento.texto, fim: true });
  return out;
}
const tempoOf = (id) => Math.round(segsOf(id).reduce((s, g) => s + segSeconds(g.texto), 0) / 5) * 5 + 5;
const total = ids.reduce((s, id) => s + tempoOf(id), 0);

function handoff(k) {
  if (k >= ids.length - 1) return 'Fim da apresentação: abrir para as perguntas da turma.';
  const segs = segsOf(ids[k]), next = segsOf(ids[k + 1])[0];
  return next.quem === segs[segs.length - 1].quem
    ? 'Avançar para o slide ' + (k + 2) + ' (' + NOTES[ids[k + 1]].titulo + '). Continua: ' + next.quem + '.'
    : '[PASSAR A PALAVRA: ' + next.quem + '] Slide ' + (k + 2) + ' (' + NOTES[ids[k + 1]].titulo + ').';
}

/* ---------- roteiro completo ---------- */
const L = [];
L.push('# Rádio FMI MEC 2 — Roteiro de falas', '');
L.push('> Gerado automaticamente de `apresentacao/js/notes.js` por `node ferramentas/gerar-roteiro.js`. Não edite à mão.', '');
L.push('**Tempo total estimado:** cerca de ' + Math.round(total / 60) + ' minutos (' + mmss(total) + ').', '');
L.push('As orientações entre colchetes, como *[APONTAR PARA A FOTO]*, **não são faladas**.', '');
L.push('## Divisão do grupo (sugestão)', '');
L.push('| Slide | Título | Quem fala | Tempo |', '| --- | --- | --- | --- |');
ids.forEach((id, k) => L.push('| ' + (k + 1) + ' | ' + NOTES[id].titulo + ' | ' + joinNames(NOTES[id].responsaveis || []) + ' | ' + mmss(tempoOf(id)) + ' |'));
L.push('');
const porPessoa = {};
ids.forEach((id) => segsOf(id).forEach((g) => { porPessoa[g.quem] = (porPessoa[g.quem] || 0) + segSeconds(g.texto); }));
L.push('| Integrante | Tempo de fala |', '| --- | --- |');
EQUIPE.forEach((nome) => L.push('| ' + nome + ' | ' + mmss(Math.round(porPessoa[nome] || 0)) + ' |'));
L.push('');
ids.forEach((id, k) => {
  const n = NOTES[id];
  L.push('---', '', '## ' + (k + 1) + '. ' + n.titulo, '');
  L.push('**Quem fala:** ' + joinNames(n.responsaveis || []) + ' · **Tempo estimado:** ' + mmss(tempoOf(id)), '');
  if ((n.topicos || []).length) L.push('**Etapas (uma por avanço):** ' + n.topicos.map((t, i) => (i + 1) + '. ' + t).join(' · '), '');
  segsOf(id).forEach((g, i, arr) => {
    L.push('### ' + g.rotulo + ' — ' + g.quem + ' (≈ ' + Math.max(1, Math.round(segSeconds(g.texto))) + ' s)', '');
    L.push(cueMd(g.texto), '');
    const nx = arr[i + 1];
    if (nx && nx.etapa !== g.etapa) L.push('*[AVANÇAR → etapa ' + nx.etapa + ': ' + n.topicos[nx.etapa - 1] + ']*', '');
    if (nx && nx.quem !== g.quem) L.push('*[PASSAR A PALAVRA: ' + nx.quem + ']*', '');
    if (g.fim) L.push('*' + handoff(k).replace(/^\[([^\]]+)\]/, '[$1]') + '*', '');
  });
  if ((n.perguntas || []).length) {
    L.push('**Se perguntarem:**', '');
    n.perguntas.forEach((q) => { const m = q.match(/^([^?]+\?)\s*([\s\S]*)$/); L.push('- ' + (m ? '**' + m[1] + '** ' + m[2] : q)); });
    L.push('');
  }
});
fs.mkdirSync(saida, { recursive: true });
fs.writeFileSync(path.join(saida, 'ROTEIRO.md'), L.join('\n').replace(/\n{3,}/g, '\n\n'));

/* ---------- uma folha por integrante ---------- */
const arquivos = ['ROTEIRO.md'];
EQUIPE.forEach((nome) => {
  const F = [];
  F.push('# Fala de ' + nome + ' — Rádio FMI MEC 2', '');
  F.push('> Gerado automaticamente de `apresentacao/js/notes.js`. Não edite à mão.', '');
  F.push('**Seu tempo de fala:** cerca de ' + mmss(Math.round(porPessoa[nome] || 0)) + '. As orientações entre colchetes não são faladas.', '');
  ids.forEach((id, k) => {
    const segs = segsOf(id);
    if (!segs.some((g) => g.quem === nome)) return;
    const n = NOTES[id];
    F.push('---', '', '## Slide ' + (k + 1) + ' · ' + n.titulo, '');
    const antes = k > 0 ? segsOf(ids[k - 1]).slice(-1)[0] : null;
    if (antes && segs[0].quem === nome && antes.quem !== nome) F.push('*Você entra depois de ' + antes.quem + ': “' + spoken(antes.texto) + '”*', '');
    segs.forEach((g, i) => {
      if (g.quem !== nome) {
        if (segs[i + 1] && segs[i + 1].quem === nome) F.push('*Antes de você, ' + g.quem + ' termina com: “' + spoken(g.texto).split(/(?<=[.!?])\s/).slice(-1)[0] + '”*', '');
        return;
      }
      F.push('### ' + g.rotulo + ' (≈ ' + Math.max(1, Math.round(segSeconds(g.texto))) + ' s)', '', cueMd(g.texto), '');
      const nx = segs[i + 1];
      if (nx && nx.etapa !== g.etapa) F.push('*[AVANÇAR → etapa ' + nx.etapa + ': ' + n.topicos[nx.etapa - 1] + ']*', '');
      if (nx && nx.quem !== g.quem) F.push('*[PASSAR A PALAVRA: ' + nx.quem + ']*', '');
      if (g.fim) F.push('*' + handoff(k) + '*', '');
    });
    if ((n.perguntas || []).length) {
      F.push('**Se perguntarem:**', '');
      n.perguntas.forEach((q) => { const m = q.match(/^([^?]+\?)\s*([\s\S]*)$/); F.push('- ' + (m ? '**' + m[1] + '** ' + m[2] : q)); });
      F.push('');
    }
  });
  const arq = 'FALA_' + nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '_') + '.md';
  fs.writeFileSync(path.join(saida, arq), F.join('\n').replace(/\n{3,}/g, '\n\n'));
  arquivos.push(arq);
});
console.log('Roteiro gerado em ' + path.relative(raiz, saida) + ': ' + arquivos.join(', ') + ' · tempo total ≈ ' + mmss(total));
