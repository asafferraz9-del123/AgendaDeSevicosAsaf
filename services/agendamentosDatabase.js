/*
  SERVIÇO DE BANCO: Agendamentos (Agenda Fácil)

  Responsabilidades:
  1. Listar agendamentos com dados do cliente e do serviço.
  2. Cadastrar e atualizar agendamentos.
  3. Alterar a situação do atendimento.
  4. Verificar conflitos de data e horário.
*/

export async function listarAgendamentos(db) {
  return await db.getAllAsync(
    `SELECT
       a.*,
       c.nome AS cliente_nome,
       c.telefone AS cliente_telefone,
       s.nome AS servico_nome,
       s.preco AS servico_preco,
       s.duracao_min AS servico_duracao
     FROM agendamentos a
     INNER JOIN clientes c ON c.id = a.cliente_id
     INNER JOIN servicos s ON s.id = a.servico_id
     ORDER BY a.data ASC, a.horario ASC, a.id ASC`
  );
}

export async function listarHistoricoAtendimentos(
  db,
  { status = "todos", busca = "" } = {}
) {
  const condicoes = ["a.status IN ('concluido', 'cancelado')"];
  const parametros = [];

  if (status === "concluido" || status === "cancelado") {
    condicoes.push("a.status = ?");
    parametros.push(status);
  }

  if (busca.trim()) {
    condicoes.push("(c.nome LIKE ? OR s.nome LIKE ?)");
    parametros.push(`%${busca.trim()}%`, `%${busca.trim()}%`);
  }

  return await db.getAllAsync(
    `SELECT
       a.*,
       c.nome AS cliente_nome,
       c.telefone AS cliente_telefone,
       s.nome AS servico_nome,
       s.preco AS servico_preco,
       s.duracao_min AS servico_duracao
     FROM agendamentos a
     INNER JOIN clientes c ON c.id = a.cliente_id
     INNER JOIN servicos s ON s.id = a.servico_id
     WHERE ${condicoes.join(" AND ")}
     ORDER BY a.data DESC, a.horario DESC, a.id DESC`,
    ...parametros
  );
}

export async function existeConflitoAgendamento(
  db,
  { data, horario, ignorarId = null }
) {
  const parametros = [data, horario];
  let filtroId = "";

  if (ignorarId) {
    filtroId = " AND id <> ?";
    parametros.push(ignorarId);
  }

  const resultado = await db.getAllAsync(
    `SELECT COUNT(*) AS total
     FROM agendamentos
     WHERE data = ?
       AND horario = ?
       AND status = 'agendado'${filtroId}`,
    ...parametros
  );

  return (resultado[0]?.total ?? 0) > 0;
}

export async function salvarAgendamento(db, agendamento) {
  const resultado = await db.runAsync(
    `INSERT INTO agendamentos
      (cliente_id, servico_id, data, horario, status, observacoes, criado_em)
     VALUES (?, ?, ?, ?, 'agendado', ?, ?)`,
    agendamento.cliente_id,
    agendamento.servico_id,
    agendamento.data,
    agendamento.horario,
    agendamento.observacoes || "",
    agendamento.criado_em
  );

  return resultado.lastInsertRowId;
}

export async function atualizarAgendamento(db, id, agendamento) {
  const resultado = await db.runAsync(
    `UPDATE agendamentos
     SET cliente_id = ?,
         servico_id = ?,
         data = ?,
         horario = ?,
         observacoes = ?
     WHERE id = ?`,
    agendamento.cliente_id,
    agendamento.servico_id,
    agendamento.data,
    agendamento.horario,
    agendamento.observacoes || "",
    id
  );

  return resultado.changes;
}

export async function alterarStatusAgendamento(db, id, status) {
  const statusPermitidos = ["agendado", "concluido", "cancelado"];

  if (!statusPermitidos.includes(status)) {
    throw new Error("Status de agendamento inválido.");
  }

  const resultado = await db.runAsync(
    `UPDATE agendamentos SET status = ? WHERE id = ?`,
    status,
    id
  );

  return resultado.changes;
}
