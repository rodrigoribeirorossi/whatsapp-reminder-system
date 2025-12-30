const cron = require('node-cron');
const { getAll, runQuery } = require('../config/database');
const whatsappService = require('./whatsapp.service');

class SchedulerService {
  constructor() {
    this.task = null;
    this.isRunning = false;
    this.interval = process.env.SCHEDULER_INTERVAL || '5'; // minutos
  }

  /**
   * Inicia o scheduler
   */
  start() {
    if (this.isRunning) {
      console.log('⚠️ Scheduler já está rodando');
      return;
    }

    // Executa a cada X minutos
    const cronExpression = `*/${this.interval} * * * *`;
    
    this.task = cron. schedule(cronExpression, async () => {
      await this.checkAndSendReminders();
    });

    this.isRunning = true;
    console.log(`✅ Scheduler iniciado (verifica a cada ${this.interval} minutos)`);
    
    // Executa imediatamente na primeira vez
    this.checkAndSendReminders();
  }

  /**
   * Para o scheduler
   */
  stop() {
    if (this.task) {
      this.task.stop();
      this.isRunning = false;
      console.log('🛑 Scheduler parado');
    }
  }

  /**
   * Verifica e envia lembretes pendentes
   */
  async checkAndSendReminders() {
    try {
      const now = new Date().toISOString();
      
      console.log(`\n[${now}] 🔍 Verificando lembretes pendentes...`);

      // Buscar lembretes ativos que devem ser enviados agora
      const reminders = await getAll(`
        SELECT * FROM reminders 
        WHERE isActive = 1 
        AND nextSend <= ?  
        ORDER BY nextSend ASC
      `, [now]);

      if (reminders.length === 0) {
        console.log(`[${now}] ℹ️ Nenhum lembrete pendente`);
        return;
      }

      console.log(`[${now}] 📬 Encontrados ${reminders.length} lembretes para enviar`);

      for (const reminder of reminders) {
        await this.processReminder(reminder);
      }

      console.log(`[${now}] ✅ Processamento concluído\n`);
      
    } catch (error) {
      console.error(`[${new Date().toISOString()}] ❌ Erro ao processar lembretes:`, error);
    }
  }

  /**
   * Processa um lembrete individual
   */
  async processReminder(reminder) {
    try {
      console.log(`📤 Processando lembrete #${reminder.id}:  "${reminder.title}"`);

      // Enviar via WhatsApp
      const result = await whatsappService.sendReminder(reminder);

      // Atualizar lastSent
      const now = new Date().toISOString();
      await runQuery(`
        UPDATE reminders 
        SET lastSent = ?, updatedAt = ? 
        WHERE id = ?
      `, [now, now, reminder.id]);

      // Calcular próximo envio ou desativar
      if (reminder.recurrence === 'once') {
        // Lembrete único - desativar
        await runQuery(`
          UPDATE reminders 
          SET isActive = 0, updatedAt = ?
          WHERE id = ?
        `, [now, reminder.id]);
        
        console.log(`✅ Lembrete #${reminder.id} enviado e desativado (único)`);
        
      } else {
        // Lembrete recorrente - calcular próximo envio
        const nextSend = this.calculateNextSend(reminder. datetime, reminder.recurrence);
        
        await runQuery(`
          UPDATE reminders 
          SET nextSend = ?, updatedAt = ? 
          WHERE id = ?
        `, [nextSend, now, reminder.id]);
        
        console.log(`✅ Lembrete #${reminder.id} enviado.  Próximo:  ${nextSend}`);
      }

      return result;
      
    } catch (error) {
      console.error(`❌ Erro ao processar lembrete #${reminder.id}:`, error);
      throw error;
    }
  }

  /**
   * Calcula o próximo envio para lembretes recorrentes
   */
  calculateNextSend(datetime, recurrence) {
    const date = new Date(datetime);
    const now = new Date();

    switch (recurrence) {
      case 'daily':
        // Adiciona 1 dia
        date. setDate(date.getDate() + 1);
        // Se já passou hoje, agenda para amanhã
        while (date <= now) {
          date.setDate(date.getDate() + 1);
        }
        break;

      case 'weekly':
        // Adiciona 7 dias
        date.setDate(date.getDate() + 7);
        while (date <= now) {
          date.setDate(date.getDate() + 7);
        }
        break;

      case 'monthly':
        // Adiciona 1 mês
        date.setMonth(date. getMonth() + 1);
        while (date <= now) {
          date.setMonth(date.getMonth() + 1);
        }
        break;

      case 'yearly':
        // Adiciona 1 ano
        date.setFullYear(date.getFullYear() + 1);
        while (date <= now) {
          date.setFullYear(date.getFullYear() + 1);
        }
        break;

      default:
        return datetime;
    }

    return date. toISOString();
  }

  /**
   * Força verificação imediata
   */
  async forceCheck() {
    console.log('🔄 Forçando verificação de lembretes...');
    await this.checkAndSendReminders();
  }
}

module.exports = new SchedulerService();