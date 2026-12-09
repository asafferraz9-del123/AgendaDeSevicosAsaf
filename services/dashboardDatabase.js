/*
  SERVIÇO DE BANCO: Dashboard (Agenda Fácil)
  Consultas agregadas para os indicadores da tela inicial.
*/

export async function obterResumoDashboard(db, dataHoje) {
  const resultado = await db.getAllAsync(
    `SELECT
       (SELECT COUNT(*) FROM clientes) AS clientes,
       (SELECT COUNT(*) FROM servicos) AS servicos,
       (SELECT COUNT(*) FROM agendamentos WHERE data = ?) AS agendamentosHoje,
       (SELECT COUNT(*) FROM agendamentos WHERE status = 'concluido') AS concluidos,
       (SELECT COUNT(*) FROM agendamentos
         WHERE data = ? AND status = 'agendado') AS agendadosHoje,
       (SELECT COUNT(*) FROM agendamentos
         WHERE data = ? AND status = 'concluido') AS concluidosHoje,
       (SELECT COUNT(*) FROM agendamentos
         WHERE data = ? AND status = 'cancelado') AS canceladosHoje`,
    dataHoje,
    dataHoje,
    dataHoje,
    dataHoje
  );

  return (
    resultado[0] || {
      clientes: 0,
      servicos: 0,
      agendamentosHoje: 0,
      concluidos: 0,
      agendadosHoje: 0,
      concluidosHoje: 0,
      canceladosHoje: 0,
    }
  );
}

export async function listarProximosAtendimentos(
  db,
  dataHoje,
  horarioAtual,
  limite = 5
) {
  return await db.getAllAsync(
    `SELECT
       a.id,
       a.data,
       a.horario,
       c.nome AS cliente_nome,
       s.nome AS servico_nome
     FROM agendamentos a
     INNER JOIN clientes c ON c.id = a.cliente_id
     INNER JOIN servicos s ON s.id = a.servico_id
     WHERE a.status = 'agendado'
       AND (a.data > ? OR (a.data = ? AND a.horario >= ?))
     ORDER BY a.data ASC, a.horario ASC
     LIMIT ?`,
    dataHoje,
    dataHoje,
    horarioAtual,
    limite
  );
}
