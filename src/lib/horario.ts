// Horário da loja: seg–sex 10h–19h, sáb 10h–18h, domingo fechado (horário de Brasília).
export const HORARIOS = [
  { dias: [1, 2, 3, 4, 5], rotulo: 'Segunda a sexta', abre: 10, fecha: 19 },
  { dias: [6], rotulo: 'Sábado', abre: 10, fecha: 18 },
  { dias: [0], rotulo: 'Domingo', abre: null, fecha: null }
] as const;

export function situacaoAgora(agora = new Date()) {
  const brasilia = new Date(agora.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const dia = brasilia.getDay();
  const hora = brasilia.getHours() + brasilia.getMinutes() / 60;
  const linha = HORARIOS.find(h => (h.dias as readonly number[]).includes(dia))!;
  const aberto = linha.abre !== null && linha.fecha !== null && hora >= linha.abre && hora < linha.fecha;
  return { dia, aberto, linha };
}
