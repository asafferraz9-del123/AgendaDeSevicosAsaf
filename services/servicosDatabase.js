/*
  SERVIÇO DE BANCO: Serviços (Agenda Fácil)

  Responsabilidades:
  1. Cadastrar serviços.
  2. Listar e pesquisar serviços.
  3. Atualizar serviços.
  4. Excluir serviços sem comprometer agendamentos existentes.
*/

export async function listarServicos(db, busca = "") {
  const termo = busca.trim();

  if (termo) {
    return await db.getAllAsync(
      `SELECT * FROM servicos
       WHERE nome LIKE ? OR descricao LIKE ?
       ORDER BY nome COLLATE NOCASE ASC`,
      `%${termo}%`,
      `%${termo}%`
    );
  }

  return await db.getAllAsync(
    `SELECT * FROM servicos ORDER BY nome COLLATE NOCASE ASC`
  );
}

export async function salvarServico(db, servico) {
  const resultado = await db.runAsync(
    `INSERT INTO servicos (nome, descricao, preco, duracao_min, criado_em)
     VALUES (?, ?, ?, ?, ?)`,
    servico.nome,
    servico.descricao || "",
    servico.preco,
    servico.duracao_min,
    servico.criado_em
  );

  return resultado.lastInsertRowId;
}

export async function atualizarServico(db, id, servico) {
  const resultado = await db.runAsync(
    `UPDATE servicos
     SET nome = ?, descricao = ?, preco = ?, duracao_min = ?
     WHERE id = ?`,
    servico.nome,
    servico.descricao || "",
    servico.preco,
    servico.duracao_min,
    id
  );

  return resultado.changes;
}

export async function excluirServico(db, id) {
  const vinculos = await db.getAllAsync(
    `SELECT COUNT(*) AS total FROM agendamentos WHERE servico_id = ?`,
    id
  );
  const total = vinculos[0]?.total ?? 0;

  if (total > 0) {
    return { ok: false, motivo: "vinculado", total };
  }

  const resultado = await db.runAsync(`DELETE FROM servicos WHERE id = ?`, id);
  return { ok: true, changes: resultado.changes };
}
