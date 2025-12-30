const axios = require('axios');

class WhatsAppService {
  constructor() {
    this.apiUrl = 'https://graph.facebook.com/v18.0';
    this.phoneNumberId = process.env.WA_PHONE_NUMBER_ID;
    this.token = process.env.WA_ACCESS_TOKEN;
    this. maxRetries = parseInt(process.env.MAX_RETRY_ATTEMPTS) || 3;
  }

  /**
   * Formata a mensagem do lembrete
   */
  formatMessage(reminder) {
    const datetime = new Date(reminder.datetime);
    const dateStr = datetime.toLocaleDateString('pt-BR');
    const timeStr = datetime. toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    let message = `🔔 *Lembrete:  ${reminder.title}*\n\n`;
    
    if (reminder.description) {
      message += `📝 ${reminder.description}\n\n`;
    }
    
    message += `📅 ${dateStr} às ${timeStr}\n`;
    
    // Adicionar categoria
    const categoryEmoji = {
      'contas': '💰',
      'pagamentos':  '💳',
      'eventos': '🎉',
      'aniversarios': '🎂',
      'outros': '📌'
    };
    
    message += `${categoryEmoji[reminder.category] || '📌'} Categoria:  ${reminder.category}\n`;
    
    // Adicionar recorrência se não for única
    if (reminder.recurrence !== 'once') {
      const recurrenceMap = {
        'daily': 'Diário',
        'weekly':  'Semanal',
        'monthly': 'Mensal',
        'yearly': 'Anual'
      };
      message += `🔄 Recorrência:  ${recurrenceMap[reminder. recurrence]}\n`;
    }
    
    message += `\n---\n_Enviado pelo Sistema de Lembretes_`;
    
    return message;
  }

  /**
   * Envia mensagem para um único número
   */
  async sendMessage(phoneNumber, message, retryCount = 0) {
    try {
      console.log(`[${new Date().toISOString()}] 📤 Enviando mensagem para ${phoneNumber}... `);
      
      const response = await axios.post(
        `${this.apiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product:  'whatsapp',
          recipient_type: 'individual',
          to: phoneNumber,
          type: 'text',
          text: {
            preview_url:  false,
            body: message
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log(`[${new Date().toISOString()}] ✅ Mensagem enviada com sucesso para ${phoneNumber}`);
      
      return {
        success: true,
        messageId: response.data.messages[0].id,
        phoneNumber: phoneNumber
      };
      
    } catch (error) {
      console.error(`[${new Date().toISOString()}] ❌ Erro ao enviar para ${phoneNumber}:`, error.response?.data || error.message);
      
      // Retry logic
      if (retryCount < this.maxRetries) {
        console.log(`[${new Date().toISOString()}] 🔄 Tentativa ${retryCount + 1}/${this.maxRetries} para ${phoneNumber}...`);
        await this.sleep(2000 * (retryCount + 1)); // Backoff exponencial
        return this. sendMessage(phoneNumber, message, retryCount + 1);
      }
      
      return {
        success: false,
        error:  error.response?.data?.error?. message || error.message,
        phoneNumber: phoneNumber
      };
    }
  }

  /**
   * Envia mensagem para múltiplos destinatários
   */
  async sendBulkMessages(phoneNumbers, message) {
    console.log(`[${new Date().toISOString()}] 📤 Enviando mensagem para ${phoneNumbers.length} destinatários...`);
    
    const results = await Promise.allSettled(
      phoneNumbers.map(phone => this.sendMessage(phone, message))
    );

    const summary = {
      total: phoneNumbers.length,
      successful: 0,
      failed: 0,
      results: []
    };

    results.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value.success) {
        summary.successful++;
        summary.results.push({
          phoneNumber: phoneNumbers[index],
          status: 'success',
          messageId: result.value.messageId
        });
      } else {
        summary.failed++;
        summary.results.push({
          phoneNumber: phoneNumbers[index],
          status: 'failed',
          error: result.value?. error || result.reason
        });
      }
    });

    console.log(`[${new Date().toISOString()}] 📊 Resumo: ${summary. successful} enviadas, ${summary.failed} falhas`);
    
    return summary;
  }

  /**
   * Envia lembrete completo
   */
  async sendReminder(reminder) {
    const message = this.formatMessage(reminder);
    const recipients = JSON.parse(reminder.recipients);
    
    if (recipients.length === 1) {
      return await this.sendMessage(recipients[0], message);
    } else {
      return await this.sendBulkMessages(recipients, message);
    }
  }

  /**
   * Valida formato de número de telefone
   */
  validatePhoneNumber(phoneNumber) {
    // Formato esperado: +5511999998888
    const regex = /^\+\d{10,15}$/;
    return regex. test(phoneNumber);
  }

  /**
   * Helper para aguardar
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Testa conexão com API
   */
  async testConnection() {
    try {
      const response = await axios.get(
        `${this.apiUrl}/${this. phoneNumberId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.token}`
          }
        }
      );
      
      console.log('✅ Conexão com WhatsApp API OK');
      return { success: true, data: response.data };
      
    } catch (error) {
      console.error('❌ Erro ao conectar com WhatsApp API:', error.response?. data || error.message);
      return { success: false, error:  error.response?.data || error.message };
    }
  }
}

module.exports = new WhatsAppService();