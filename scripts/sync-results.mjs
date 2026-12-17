import { mkdir, readFile, writeFile } from 'node:fs/promises';

const games = {
  mega: 'megasena', facil: 'lotofacil', quina: 'quina', mania: 'lotomania',
  dupla: 'duplasena', time: 'timemania', dia: 'diadesorte',
  super: 'supersete', milhao: 'maismilionaria'
};
const base = 'https://servicebus2.caixa.gov.br/portaldeloterias/api';
await mkdir('public/results', { recursive: true });
let failures = 0;
for (const [id, slug] of Object.entries(games)) {
  const url = `${base}/${slug}`;
  try {
    const response = await fetch(url, {
      headers: { accept: 'application/json, text/plain, */*', 'user-agent': 'Mozilla/5.0 (compatible; LoteriaIntelligencePRO/0.2; +https://github.com/Lzdeveloperbr/LoteriaPro)', referer: 'https://www.loterias.caixa.gov.br/', origin: 'https://www.loterias.caixa.gov.br' },
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const raw = await response.json();
    if (!raw || !Number.isInteger(Number(raw.numero)) || !raw.dataApuracao) throw new Error('Payload sem concurso/data válidos');
    const normalized = {
      source: 'CAIXA Econômica Federal',
      sourceUrl: url,
      fetchedAt: new Date().toISOString(),
      lottery: id,
      contest: Number(raw.numero),
      date: raw.dataApuracao,
      numbers: (raw.listaDezenas || []).map(Number),
      secondDraw: (raw.listaDezenasSegundoSorteio || []).map(Number),
      columns: (raw.listaDezenas || []).map(Number),
      month: raw.nomeMesSorte || raw.mesSorte || null,
      clovers: (raw.listaTrevos || raw.trevosSorteados || []).map(Number),
      heartTeam: raw.nomeTimeCoracao || null,
      accumulated: Boolean(raw.acumulado),
      nextContest: raw.numeroConcursoProximo ? Number(raw.numeroConcursoProximo) : null,
      raw
    };
    if (!normalized.numbers.length && id !== 'super') throw new Error('Resultado sem dezenas');
    await writeFile(`public/results/${id}.json`, JSON.stringify(normalized, null, 2) + '\n');
    console.log(`OK ${id}: concurso ${normalized.contest}`);
  } catch (error) {
    failures++;
    console.error(`FALHA ${id}: ${error instanceof Error ? error.message : String(error)}`);
    // Preserve the last successful official result when CAIXA temporarily blocks the runner.
    try {
      const cached = JSON.parse(await readFile(`public/results/${id}.json`, 'utf8'));
      if (!Number.isInteger(Number(cached.contest)) || !Array.isArray(cached.numbers)) throw new Error('No valid cache');
      console.log(`CACHE ${id}: mantendo concurso oficial ${cached.contest}`);
    } catch {
      await writeFile(`public/results/${id}.json`, JSON.stringify({
        source: 'CAIXA Econômica Federal', lottery: id, fetchedAt: new Date().toISOString(),
        available: false, error: 'A CAIXA não disponibilizou este resultado durante a atualização automática.'
      }, null, 2) + '\n');
    }
  }
}
await writeFile('public/results/index.json', JSON.stringify({
  source: 'CAIXA Econômica Federal', updatedAt: new Date().toISOString(),
  modalities: Object.keys(games), failures
}, null, 2) + '\n');
if (failures === Object.keys(games).length) {
  console.error('Nenhuma modalidade foi atualizada. A implantação continuará, mas os resultados estarão indisponíveis.');
}
