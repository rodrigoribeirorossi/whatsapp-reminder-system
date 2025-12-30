const express = require('express');
const router = express.Router();
const { runQuery, getOne, getAll } = require('../config/database');

/**
 * GET /api/reminders
 * Listar todos os lembretes
 */
router.get('/', async (req, res, next) => {
  try {
    const { category, isActive } = req.query;
    
    let sql = 'SELECT * FROM reminders WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (isActive !== undefined) {
      sql += ' AND isActive = ?';
      params.push(isActive === 'true' ? 1 : 0);
    }

    sql += ' ORDER BY nextSend ASC';

    const reminders = await getAll(sql, params);
    
    // Parsear recipients (JSON string -> array)
    const remindersWithParsedRecipients = reminders.map(r => ({
      ...r,
      recipients: JSON.parse(r.recipients)
    }));

    res.json({
      success: true,
      count: reminders.length,
      data: remindersWithParsedRecipients
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/reminders/upcoming
 * Próximos lembretes (7 dias)
 */
router.get('/upcoming', async (req, res, next) => {
  try {
    const now = new Date();
    const nextWeek = new Date(now. getTime() + 7 * 24 * 60 * 60 * 1000);

    const reminders = await getAll(`
      SELECT * FROM reminders 
      WHERE isActive = 1 
      AND nextSend BETWEEN ? AND ?
      ORDER BY nextSend ASC
      LIMIT 10
    `, [now. toISOString(), nextWeek.toISOString()]);

    const remindersWithParsedRecipients = reminders.map(r => ({
      ...r,
      recipients: JSON.parse(r.recipients)
    }));

    res.json({
      success: true,
      count: reminders.length,
      data: remindersWithParsedRecipients
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/reminders/history
 * Histórico de lembretes enviados
 */
router.get('/history', async (req, res, next) => {
  try {
    const reminders = await getAll(`
      SELECT * FROM reminders 
      WHERE lastSent IS NOT NULL 
      ORDER BY lastSent DESC
      LIMIT 50
    `);

    const remindersWithParsedRecipients = reminders.map(r => ({
      ...r,
      recipients: JSON.parse(r.recipients)
    }));

    res.json({
      success: true,
      count:  reminders.length,
      data: remindersWithParsedRecipients
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/reminders/:id
 * Buscar lembrete por ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const reminder = await getOne('SELECT * FROM reminders WHERE id = ?', [req.params.id]);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Lembrete não encontrado'
      });
    }

    reminder.recipients = JSON.parse(reminder.recipients);

    res.json({
      success: true,
      data: reminder
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/reminders
 * Criar novo lembrete
 */
router. post('/', async (req, res, next) => {
  try {
    const { title, description, datetime, recurrence, category, recipients } = req.body;

    // Validações
    if (!title || !datetime || !recipients || recipients.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Campos obrigatórios:  title, datetime, recipients'
      });
    }

    // Validar data
    const reminderDate = new Date(datetime);
    if (isNaN(reminderDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Data/hora inválida'
      });
    }

    // Validar recorrência
    const validRecurrences = ['once', 'daily', 'weekly', 'monthly', 'yearly'];
    const recurrenceValue = recurrence || 'once';
    if (!validRecurrences.includes(recurrenceValue)) {
      return res.status(400).json({
        success: false,
        message: 'Recorrência inválida.  Valores aceitos: ' + validRecurrences.join(', ')
      });
    }

    const now = new Date().toISOString();
    const recipientsJson = JSON.stringify(recipients);

    const result = await runQuery(`
      INSERT INTO reminders (
        title, description, datetime, recurrence, category, 
        recipients, nextSend, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      title,
      description || null,
      datetime,
      recurrenceValue,
      category || 'outros',
      recipientsJson,
      datetime, // nextSend é igual ao datetime inicial
      now,
      now
    ]);

    res.status(201).json({
      success: true,
      message: 'Lembrete criado com sucesso',
      data: {
        id: result.id,
        title,
        datetime,
        recurrence: recurrenceValue,
        recipients
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/reminders/:id
 * Atualizar lembrete
 */
router.put('/: id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, datetime, recurrence, category, recipients, isActive } = req.body;

    // Verificar se existe
    const existing = await getOne('SELECT * FROM reminders WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Lembrete não encontrado'
      });
    }

    const now = new Date().toISOString();
    const updates = [];
    const params = [];

    if (title !== undefined) {
      updates.push('title = ?');
      params.push(title);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }
    if (datetime !== undefined) {
      updates.push('datetime = ?');
      updates.push('nextSend = ?');
      params.push(datetime, datetime);
    }
    if (recurrence !== undefined) {
      updates.push('recurrence = ? ');
      params.push(recurrence);
    }
    if (category !== undefined) {
      updates.push('category = ?');
      params.push(category);
    }
    if (recipients !== undefined) {
      updates.push('recipients = ?');
      params.push(JSON.stringify(recipients));
    }
    if (isActive !== undefined) {
      updates.push('isActive = ?');
      params.push(isActive ?  1 : 0);
    }

    updates.push('updatedAt = ? ');
    params.push(now);
    params.push(id);

    await runQuery(`
      UPDATE reminders 
      SET ${updates.join(', ')}
      WHERE id = ?
    `, params);

    res.json({
      success: true,
      message: 'Lembrete atualizado com sucesso'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/reminders/:id
 * Deletar lembrete
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await getOne('SELECT * FROM reminders WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Lembrete não encontrado'
      });
    }

    await runQuery('DELETE FROM reminders WHERE id = ?', [id]);

    res.json({
      success: true,
      message:  'Lembrete deletado com sucesso'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;