const express = require('express');
const router = express.Router();
const { runQuery, getOne, getAll } = require('../config/database');
const whatsappService = require('../services/whatsapp.service');

/**
 * GET /api/contacts
 * Listar todos os contatos
 */
router.get('/', async (req, res, next) => {
  try {
    const contacts = await getAll('SELECT * FROM contacts ORDER BY name ASC');

    res.json({
      success: true,
      count: contacts.length,
      data: contacts
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/contacts/favorites
 * Listar contatos favoritos
 */
router. get('/favorites', async (req, res, next) => {
  try {
    const contacts = await getAll('SELECT * FROM contacts WHERE isFavorite = 1 ORDER BY name ASC');

    res.json({
      success: true,
      count:  contacts.length,
      data: contacts
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/contacts/:id
 * Buscar contato por ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const contact = await getOne('SELECT * FROM contacts WHERE id = ?', [req.params.id]);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contato não encontrado'
      });
    }

    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/contacts
 * Criar novo contato
 */
router.post('/', async (req, res, next) => {
  try {
    const { name, phoneNumber, isFavorite } = req.body;

    // Validações
    if (!name || !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'Campos obrigatórios: name, phoneNumber'
      });
    }

    // Validar formato do número
    if (!whatsappService.validatePhoneNumber(phoneNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Formato de telefone inválido.  Use: +5511999998888'
      });
    }

    // Verificar se já existe
    const existing = await getOne('SELECT * FROM contacts WHERE phoneNumber = ? ', [phoneNumber]);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Contato com este número já existe'
      });
    }

    const now = new Date().toISOString();

    const result = await runQuery(`
      INSERT INTO contacts (name, phoneNumber, isFavorite, createdAt)
      VALUES (?, ?, ?, ?)
    `, [name, phoneNumber, isFavorite ?  1 : 0, now]);

    res.status(201).json({
      success: true,
      message: 'Contato criado com sucesso',
      data: {
        id: result.id,
        name,
        phoneNumber,
        isFavorite: isFavorite ? 1 : 0
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/contacts/:id
 * Atualizar contato
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req. params;
    const { name, phoneNumber, isFavorite } = req.body;

    // Verificar se existe
    const existing = await getOne('SELECT * FROM contacts WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Contato não encontrado'
      });
    }

    // Validar número se fornecido
    if (phoneNumber && !whatsappService. validatePhoneNumber(phoneNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Formato de telefone inválido. Use: +5511999998888'
      });
    }

    // Verificar duplicidade de número
    if (phoneNumber && phoneNumber !== existing.phoneNumber) {
      const duplicate = await getOne('SELECT * FROM contacts WHERE phoneNumber = ?  AND id != ?', [phoneNumber, id]);
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: 'Já existe outro contato com este número'
        });
      }
    }

    const updates = [];
    const params = [];

    if (name !== undefined) {
      updates.push('name = ?');
      params.push(name);
    }
    if (phoneNumber !== undefined) {
      updates.push('phoneNumber = ?');
      params.push(phoneNumber);
    }
    if (isFavorite !== undefined) {
      updates.push('isFavorite = ?');
      params.push(isFavorite ? 1 : 0);
    }

    params.push(id);

    await runQuery(`
      UPDATE contacts 
      SET ${updates.join(', ')}
      WHERE id = ?
    `, params);

    res.json({
      success: true,
      message: 'Contato atualizado com sucesso'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/contacts/:id
 * Deletar contato
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await getOne('SELECT * FROM contacts WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Contato não encontrado'
      });
    }

    await runQuery('DELETE FROM contacts WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Contato deletado com sucesso'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;