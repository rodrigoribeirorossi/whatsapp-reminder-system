const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '../../database.sqlite');

let db;

// Inicializar banco de dados
const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('❌ Erro ao conectar ao banco de dados:', err);
        reject(err);
      } else {
        console.log('✅ Conectado ao banco de dados SQLite');
        createTables()
          .then(resolve)
          .catch(reject);
      }
    });
  });
};

// Criar tabelas
const createTables = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Tabela de lembretes
      db.run(`
        CREATE TABLE IF NOT EXISTS reminders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          datetime TEXT NOT NULL,
          recurrence TEXT DEFAULT 'once',
          category TEXT DEFAULT 'outros',
          recipients TEXT NOT NULL,
          isActive INTEGER DEFAULT 1,
          lastSent TEXT,
          nextSend TEXT NOT NULL,
          createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
          updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) {
          console.error('❌ Erro ao criar tabela reminders:', err);
          reject(err);
        }
      });

      // Tabela de contatos
      db.run(`
        CREATE TABLE IF NOT EXISTS contacts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          phoneNumber TEXT NOT NULL UNIQUE,
          isFavorite INTEGER DEFAULT 0,
          createdAt TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) {
          console. error('❌ Erro ao criar tabela contacts:', err);
          reject(err);
        } else {
          console.log('✅ Tabelas criadas com sucesso');
          resolve();
        }
      });
    });
  });
};

// Obter conexão do banco
const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized.  Call initDatabase() first.');
  }
  return db;
};

// Executar query
const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
};

// Buscar um registro
const getOne = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

// Buscar múltiplos registros
const getAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

module.exports = {
  initDatabase,
  getDatabase,
  runQuery,
  getOne,
  getAll
};