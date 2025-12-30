/**
 * Middleware de tratamento de erros global
 */
const errorHandler = (err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] ❌ Erro: `, err);

  // Erro de validação do SQLite
  if (err.code === 'SQLITE_CONSTRAINT') {
    return res.status(409).json({
      success: false,
      message: 'Violação de restrição no banco de dados',
      error: err.message
    });
  }

  // Erro de sintaxe SQL
  if (err.code && err.code. startsWith('SQLITE_')) {
    return res.status(500).json({
      success: false,
      message: 'Erro no banco de dados',
      error: process.env.NODE_ENV === 'development' ? err.message :  'Erro interno'
    });
  }

  // Erro padrão
  res.status(err.status || 500).json({
    success: false,
    message:  err.message || 'Erro interno do servidor',
    error: process.env. NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorHandler;