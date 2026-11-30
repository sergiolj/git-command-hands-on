/**
 * Níveis de risco de um comando. O `id` também é o modificador CSS
 * usado em `.risk-marker--{id}` e `.risk-badge--{id}`.
 */
export const RISK_LEVELS = Object.freeze({
  safe: {
    id: 'safe',
    label: 'Seguro',
    description: 'Não altera o histórico nem apaga trabalho.',
  },
  caution: {
    id: 'caution',
    label: 'Atenção',
    description: 'Pode gerar conflitos ou incluir mais do que você queria.',
  },
  rewritesHistory: {
    id: 'rewrites-history',
    label: 'Reescreve histórico',
    description: 'Cria commits novos no lugar dos antigos. Cuidado se já houve push.',
  },
  discardsWork: {
    id: 'discards-work',
    label: 'Pode apagar trabalho',
    description: 'Descarta alterações que podem não ter volta.',
  },
});
