# Loteria Intelligence PRO

Plataforma web de análise matemática e organização de jogos das Loterias CAIXA.

## Desenvolvimento
- Node.js 22+
- `npm install`
- `npm run dev`
- `npm test`
- `npm run build`

## Motor matemático
As regras e validações estão centralizadas em `src/engine.ts`. A suíte Vitest cobre combinatória, regras de modalidades e probabilidades da faixa principal. Os cálculos não são previsões.

## Resultados
O workflow do GitHub Actions consulta o endpoint JSON utilizado pelo Portal de Loterias CAIXA e publica snapshots em `public/results/` durante a implantação, diariamente e a cada atualização da branch principal.

**Limitação importante:** o endpoint JSON da CAIXA utilizado pelo portal não possui contrato público de API documentado para terceiros. Pode mudar, bloquear requisições ou ficar indisponível. Cada snapshot preserva a origem e o horário da coleta; falhas são sinalizadas em vez de inventar resultados. Confira sempre o resultado diretamente no [Portal Loterias CAIXA](https://loterias.caixa.gov.br/).

## Hospedagem
O frontend estático pode ser publicado no GitHub Pages. Contas, sincronização multiusuário e dados privados exigem backend e banco de dados; GitHub Pages sozinho não fornece essas capacidades.
