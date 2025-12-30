const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const reminderRoutes = require('./routes/reminders.routes');
const contactRoutes = require('./routes/contacts.routes');
const errorHandler = require('./middleware/errorHandler');
const { initDatabase } = require('./config/database');
const schedulerService = require('./services/scheduler.service');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log de requisições
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Rotas
app. get('/', (req, res) => {
  res.json({
    message: '📱 Sistema de Lembretes WhatsApp API',
    version: '1.0.0',
    status: 'online',
    endpoints: {
      reminders: '/api/reminders',
      contacts: '/api/contacts'
    }
  });
});

app.use('/api/reminders', reminderRoutes);
app.use('/api/contacts', contactRoutes);

// Error handler
app.use(errorHandler);

// Inicialização
const startServer = async () => {
  try {
    // Inicializar banco de dados
    await initDatabase();
    console.log('✅ Banco de dados inicializado');

    // Iniciar scheduler
    schedulerService.start();
    console.log('✅ Scheduler iniciado');

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`\n🚀 Servidor rodando na porta ${PORT}`);
      console.log(`📡 API:  http://localhost:${PORT}`);
      console.log(`📖 Docs: http://localhost:${PORT}/api/docs\n`);
    });
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
};

startServer();

// Tratamento de erros não capturados
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled Rejection:', error);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});