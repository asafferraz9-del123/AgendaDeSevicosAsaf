/*
  BANCO DE DADOS: Meu Contador de Metas / Agenda Fácil

  Tecnologia: SQLite

  Responsabilidades:
  1. Inicializar o banco.
  2. Criar a tabela.
  3. Cadastrar registros.
  4. Consultar registros.
  5. Atualizar registros.
  6. Excluir registros.
*/

// ========================================
// 1. INICIALIZAR O BANCO
// ========================================

export async function initializeDatabase(db) {
  console.log("Iniciando banco de dados...");

  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS historico (

      id INTEGER PRIMARY KEY AUTOINCREMENT,

      nome TEXT NOT NULL,

      contador INTEGER NOT NULL,

      meta INTEGER NOT NULL,

      progresso INTEGER NOT NULL,

      data TEXT NOT NULL

    );

    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      telefone TEXT,
      observacoes TEXT,
      criado_em TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS servicos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      descricao TEXT,
      preco REAL,
      duracao_min INTEGER,
      criado_em TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS agendamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      servico_id INTEGER NOT NULL,
      data TEXT NOT NULL,
      horario TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'agendado',
      observacoes TEXT,
      criado_em TEXT NOT NULL,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id),
      FOREIGN KEY (servico_id) REFERENCES servicos(id)
    );
  `);

  console.log("Tabelas verificadas/criadas com sucesso!");
}

// ========================================
// 2. CADASTRAR REGISTRO
// ========================================

export async function salvarRegistro(db, registro) {
  const resultado = await db.runAsync(
    `INSERT INTO historico
    (nome, contador, meta, progresso, data)
    VALUES (?, ?, ?, ?, ?)`,

    registro.nome,
    registro.contador,
    registro.meta,
    registro.progresso,
    registro.data,
  );

  console.log("Registro cadastrado:", resultado.lastInsertRowId);

  return resultado.lastInsertRowId;
}

// ========================================
// 3. CONSULTAR HISTÓRICO
// ========================================

export async function listarHistorico(db) {
  const registros = await db.getAllAsync(
    `SELECT * FROM historico ORDER BY id DESC`,
  );

  return registros;
}

// ========================================
// 4. ATUALIZAR REGISTRO
// ========================================

export async function atualizarRegistro(db, id, registro) {
  const resultado = await db.runAsync(
    `UPDATE historico

     SET nome = ?,
         contador = ?,
         meta = ?,
         progresso = ?,
         data = ?

     WHERE id = ?`,

    registro.nome,
    registro.contador,
    registro.meta,
    registro.progresso,
    registro.data,
    id,
  );

  return resultado.changes;
}

// ========================================
// 5. EXCLUIR UM REGISTRO
// ========================================

export async function excluirRegistro(db, id) {
  const resultado = await db.runAsync(
    `DELETE FROM historico WHERE id = ?`,

    id,
  );

  return resultado.changes;
}

// ========================================
// 6. LIMPAR TODO O HISTÓRICO
// ========================================

export async function limparHistorico(db) {
  const resultado = await db.runAsync(`DELETE FROM historico`);

  return resultado.changes;
}
