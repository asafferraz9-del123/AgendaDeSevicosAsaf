/*
  SERVIÇO DE BANCO: Clientes (Agenda Fácil)

  Responsabilidades:
  1. Cadastrar cliente.
  2. Listar/buscar clientes.
  3. Atualizar cliente.
  4. Excluir cliente (com proteção quando houver agendamentos vinculados).
*/

export async function listarClientes(db, busca = "") {
  const termo = `%${busca.trim()}%`;

  if (busca.trim()) {
    return await db.getAllAsync(
      `SELECT * FROM clientes
       WHERE nome LIKE ? OR telefone LIKE ?
       ORDER BY nome COLLATE NOCASE ASC`,
      termo,
      termo
    );
  }

  return await db.getAllAsync(
    `SELECT * FROM clientes ORDER BY nome COLLATE NOCASE ASC`
  );
}

export async function salvarCliente(db, cliente) {
  const resultado = await db.runAsync(
    `INSERT INTO clientes (nome, telefone, observacoes, criado_em)
     VALUES (?, ?, ?, ?)`,
    cliente.nome,
    cliente.telefone || "",
    cliente.observacoes || "",
    cliente.criado_em
  );

  return resultado.lastInsertRowId;
}

export async function atualizarCliente(db, id, cliente) {
  const resultado = await db.runAsync(
    `UPDATE clientes
     SET nome = ?, telefone = ?, observacoes = ?
     WHERE id = ?`,
    cliente.nome,
    cliente.telefone || "",
    cliente.observacoes || "",
    id
  );

  return resultado.changes;
}

export async function excluirCliente(db, id) {
  const vinculos = await db.getAllAsync(
    `SELECT COUNT(*) as total FROM agendamentos WHERE cliente_id = ?`,
    id
  );
  const total = vinculos[0]?.total ?? 0;

  if (total > 0) {
    return { ok: false, motivo: "vinculado", total };
  }

  const resultado = await db.runAsync(`DELETE FROM clientes WHERE id = ?`, id);
  return { ok: true, changes: resultado.changes };
}
