// Configuração da API
const API_URL = 'http://localhost:3000/api';

// Estado da aplicação
let contacts = [];
let reminders = [];
let currentEditingReminder = null;
let currentEditingContact = null;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initEventListeners();
  loadInitialData();
});

// ========== NAVEGAÇÃO ==========

function initNavigation() {
  const navButtons = document.querySelectorAll('. nav-btn');
  
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const sectionName = btn.dataset.section;
      showSection(sectionName);
      
      // Atualizar botão ativo
      navButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

function showSection(sectionName) {
  const sections = document.querySelectorAll('.section');
  sections.forEach(section => {
    section.classList. remove('active');
  });
  
  document.getElementById(sectionName).classList.add('active');
  
  // Carregar dados da seção
  switch(sectionName) {
    case 'dashboard':
      loadDashboard();
      break;
    case 'reminders': 
      loadReminders();
      break;
    case 'contacts':
      loadContacts();
      break;
    case 'history':
      loadHistory();
      break;
  }
}

// ========== EVENT LISTENERS ==========

function initEventListeners() {
  // Botões de ação
  document.getElementById('btn-new-reminder').addEventListener('click', showReminderForm);
  document.getElementById('btn-cancel-reminder').addEventListener('click', hideReminderForm);
  document.getElementById('reminder-form').addEventListener('submit', handleReminderSubmit);
  
  document.getElementById('btn-new-contact').addEventListener('click', showContactForm);
  document.getElementById('btn-cancel-contact').addEventListener('click', hideContactForm);
  document.getElementById('contact-form').addEventListener('submit', handleContactSubmit);
  
  // Filtros
  document.getElementById('filter-category').addEventListener('change', loadReminders);
  document.getElementById('filter-status').addEventListener('change', loadReminders);
}

// ========== API CALLS ==========

async function apiCall(endpoint, method = 'GET', data = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    if (data) {
      options.body = JSON.stringify(data);
    }
    
    const response = await fetch(`${API_URL}${endpoint}`, options);
    const result = await response.json();
    
    if (! response.ok) {
      throw new Error(result.message || 'Erro na requisição');
    }
    
    return result;
    
  } catch (error) {
    console.error('Erro na API:', error);
    alert('Erro:  ' + error.message);
    throw error;
  }
}

// ========== CARREGAMENTO INICIAL ==========

async function loadInitialData() {
  await loadContacts();
  await loadDashboard();
}

// ========== DASHBOARD ==========

async function loadDashboard() {
  try {
    const [remindersData, upcomingData, contactsData, historyData] = await Promise.all([
      apiCall('/reminders? isActive=true'),
      apiCall('/reminders/upcoming'),
      apiCall('/contacts'),
      apiCall('/reminders/history')
    ]);
    
    // Atualizar stats
    document.getElementById('total-active').textContent = remindersData. count;
    document.getElementById('upcoming-count').textContent = upcomingData.count;
    document.getElementById('total-contacts').textContent = contactsData.count;
    
    // Contar enviados hoje
    const today = new Date().toDateString();
    const sentToday = historyData.data.filter(r => {
      if (! r.lastSent) return false;
      return new Date(r.lastSent).toDateString() === today;
    }).length;
    document.getElementById('sent-today').textContent = sentToday;
    
    // Renderizar próximos lembretes
    renderUpcomingReminders(upcomingData.data);
    
  } catch (error) {
    console.error('Erro ao carregar dashboard:', error);
  }
}

function renderUpcomingReminders(reminders) {
  const container = document.getElementById('upcoming-reminders');
  
  if (reminders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <p class="empty-state-text">Nenhum lembrete próximo</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = reminders.map(reminder => createReminderCard(reminder)).join('');
}

function createReminderCard(reminder) {
  const datetime = new Date(reminder.nextSend);
  const dateStr = datetime.toLocaleDateString('pt-BR');
  const timeStr = datetime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute:  '2-digit' });
  
  const categoryEmoji = {
    'contas': '💰',
    'pagamentos':  '💳',
    'eventos': '🎉',
    'aniversarios': '🎂',
    'outros': '📌'
  };
  
  const recurrenceMap = {
    'once': 'Único',
    'daily':  'Diário',
    'weekly': 'Semanal',
    'monthly': 'Mensal',
    'yearly': 'Anual'
  };
  
  return `
    <div class="reminder-card">
      <div class="reminder-card-header">
        <div>
          <h3 class="reminder-card-title">${categoryEmoji[reminder.category]} ${reminder.title}</h3>
          <span class="reminder-card-category">${reminder.category}</span>
        </div>
      </div>
      ${reminder.description ? `<p class="reminder-card-description">${reminder.description}</p>` : ''}
      <div class="reminder-card-info">
        <span>📅 ${dateStr} às ${timeStr}</span>
        <span>🔄 ${recurrenceMap[reminder.recurrence]}</span>
      </div>
      <div class="reminder-card-recipients">
        ${reminder.recipients.map(phone => `<span class="recipient-badge">${phone}</span>`).join('')}
      </div>
    </div>
  `;
}

// ========== LEMBRETES ==========

async function loadReminders() {
  try {
    const category = document.getElementById('filter-category').value;
    const isActive = document.getElementById('filter-status').value;
    
    let endpoint = '/reminders? ';
    if (category) endpoint += `category=${category}&`;
    if (isActive) endpoint += `isActive=${isActive}`;
    
    const data = await apiCall(endpoint);
    reminders = data.data;
    
    renderRemindersList(reminders);
    
  } catch (error) {
    console.error('Erro ao carregar lembretes:', error);
  }
}

function renderRemindersList(reminders) {
  const container = document.getElementById('reminders-list');
  
  if (reminders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔔</div>
        <p class="empty-state-text">Nenhum lembrete encontrado</p>
      </div>
    `;
    return;
  }
  
  const html = `
    <table>
      <thead>
        <tr>
          <th>Título</th>
          <th>Categoria</th>
          <th>Próximo Envio</th>
          <th>Recorrência</th>
          <th>Destinatários</th>
          <th>Status</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        ${reminders.map(reminder => createReminderRow(reminder)).join('')}
      </tbody>
    </table>
  `;
  
  container.innerHTML = html;
}

function createReminderRow(reminder) {
  const datetime = new Date(reminder.nextSend);
  const dateStr = datetime.toLocaleDateString('pt-BR') + ' ' + datetime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  
  const recurrenceMap = {
    'once': 'Único',
    'daily': 'Diário',
    'weekly': 'Semanal',
    'monthly': 'Mensal',
    'yearly': 'Anual'
  };
  
  const statusBadge = reminder.isActive 
    ? '<span class="badge badge-active">✅ Ativo</span>'
    : '<span class="badge badge-inactive">❌ Inativo</span>';
  
  return `
    <tr>
      <td><strong>${reminder.title}</strong></td>
      <td>${reminder. category}</td>
      <td>${dateStr}</td>
      <td>${recurrenceMap[reminder.recurrence]}</td>
      <td>${reminder.recipients.length} destinatário(s)</td>
      <td>${statusBadge}</td>
      <td class="table-actions">
        <button class="btn btn-edit" onclick="editReminder(${reminder.id})">✏️ Editar</button>
        <button class="btn btn-danger" onclick="deleteReminder(${reminder.id})">🗑️ Deletar</button>
      </td>
    </tr>
  `;
}

function showReminderForm() {
  currentEditingReminder = null;
  document.getElementById('form-title').textContent = 'Novo Lembrete';
  document.getElementById('reminder-form').reset();
  document.getElementById('reminder-id').value = '';
  
  loadRecipientsCheckboxes();
  
  document.getElementById('reminder-form-container').style.display = 'block';
  document.getElementById('reminder-form-container').scrollIntoView({ behavior: 'smooth' });
}

function hideReminderForm() {
  document.getElementById('reminder-form-container').style.display = 'none';
  currentEditingReminder = null;
}

async function loadRecipientsCheckboxes() {
  const container = document.getElementById('recipients-container');
  
  if (contacts.length === 0) {
    container.innerHTML = '<p class="help-text">Nenhum contato cadastrado.  <a href="#" onclick="showSection(\'contacts\'); return false;">Cadastre um contato primeiro</a>.</p>';
    return;
  }
  
  const html = contacts.map(contact => `
    <label class="recipient-checkbox">
      <input type="checkbox" name="recipient" value="${contact.phoneNumber}">
      <span>${contact.isFavorite ? '⭐ ' : ''}${contact.name}</span>
    </label>
  `).join('');
  
  container.innerHTML = html;
}

async function handleReminderSubmit(e) {
  e.preventDefault();
  
  const id = document.getElementById('reminder-id').value;
  const title = document.getElementById('reminder-title').value;
  const description = document.getElementById('reminder-description').value;
  const datetime = document.getElementById('reminder-datetime').value;
  const recurrence = document.getElementById('reminder-recurrence').value;
  const category = document.getElementById('reminder-category').value;
  
  // Coletar destinatários selecionados
  const recipientCheckboxes = document.querySelectorAll('input[name="recipient"]:checked');
  const recipients = Array.from(recipientCheckboxes).map(cb => cb.value);
  
  if (recipients.length === 0) {
    alert('Selecione pelo menos um destinatário');
    return;
  }
  
  const data = {
    title,
    description,
    datetime,
    recurrence,
    category,
    recipients
  };
  
  try {
    if (id) {
      // Atualizar
      await apiCall(`/reminders/${id}`, 'PUT', data);
      alert('Lembrete atualizado com sucesso!');
    } else {
      // Criar
      await apiCall('/reminders', 'POST', data);
      alert('Lembrete criado com sucesso!');
    }
    
    hideReminderForm();
    loadReminders();
    loadDashboard();
    
  } catch (error) {
    console.error('Erro ao salvar lembrete:', error);
  }
}

async function editReminder(id) {
  try {
    const data = await apiCall(`/reminders/${id}`);
    const reminder = data.data;
    
    currentEditingReminder = reminder;
    
    document.getElementById('form-title').textContent = 'Editar Lembrete';
    document. getElementById('reminder-id').value = reminder.id;
    document.getElementById('reminder-title').value = reminder.title;
    document.getElementById('reminder-description').value = reminder.description || '';
    document.getElementById('reminder-datetime').value = reminder.datetime. slice(0, 16);
    document.getElementById('reminder-recurrence').value = reminder.recurrence;
    document.getElementById('reminder-category').value = reminder.category;
    
    // Carregar checkboxes e marcar selecionados
    await loadRecipientsCheckboxes();
    
    reminder.recipients.forEach(phone => {
      const checkbox = document.querySelector(`input[name="recipient"][value="${phone}"]`);
      if (checkbox) checkbox.checked = true;
    });
    
    document.getElementById('reminder-form-container').style.display = 'block';
    document.getElementById('reminder-form-container').scrollIntoView({ behavior: 'smooth' });
    
  } catch (error) {
    console.error('Erro ao carregar lembrete:', error);
  }
}

async function deleteReminder(id) {
  if (!confirm('Tem certeza que deseja deletar este lembrete? ')) return;
  
  try {
    await apiCall(`/reminders/${id}`, 'DELETE');
    alert('Lembrete deletado com sucesso! ');
    loadReminders();
    loadDashboard();
  } catch (error) {
    console.error('Erro ao deletar lembrete:', error);
  }
}

// ========== CONTATOS ==========

async function loadContacts() {
  try {
    const data = await apiCall('/contacts');
    contacts = data. data;
    
    if (document.getElementById('contacts').classList.contains('active')) {
      renderContactsList(contacts);
    }
    
  } catch (error) {
    console.error('Erro ao carregar contatos:', error);
  }
}

function renderContactsList(contacts) {
  const container = document.getElementById('contacts-list');
  
  if (contacts.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">👥</div>
        <p class="empty-state-text">Nenhum contato cadastrado</p>
      </div>
    `;
    return;
  }
  
  const html = `
    <table>
      <thead>
        <tr>
          <th>Nome</th>
          <th>Telefone</th>
          <th>Favorito</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        ${contacts.map(contact => createContactRow(contact)).join('')}
      </tbody>
    </table>
  `;
  
  container.innerHTML = html;
}

function createContactRow(contact) {
  const favoriteBadge = contact.isFavorite 
    ? '<span class="badge badge-favorite">⭐ Favorito</span>'
    : '';
  
  return `
    <tr>
      <td><strong>${contact.name}</strong></td>
      <td>${contact.phoneNumber}</td>
      <td>${favoriteBadge}</td>
      <td class="table-actions">
        <button class="btn btn-edit" onclick="editContact(${contact.id})">✏️ Editar</button>
        <button class="btn btn-danger" onclick="deleteContact(${contact.id})">🗑️ Deletar</button>
      </td>
    </tr>
  `;
}

function showContactForm() {
  currentEditingContact = null;
  document. getElementById('contact-form-title').textContent = 'Novo Contato';
  document. getElementById('contact-form').reset();
  document.getElementById('contact-id').value = '';
  
  document.getElementById('contact-form-container').style.display = 'block';
  document.getElementById('contact-form-container').scrollIntoView({ behavior: 'smooth' });
}

function hideContactForm() {
  document.getElementById('contact-form-container').style.display = 'none';
  currentEditingContact = null;
}

async function handleContactSubmit(e) {
  e.preventDefault();
  
  const id = document.getElementById('contact-id').value;
  const name = document.getElementById('contact-name').value;
  const phoneNumber = document.getElementById('contact-phone').value;
  const isFavorite = document.getElementById('contact-favorite').checked;
  
  const data = { name, phoneNumber, isFavorite };
  
  try {
    if (id) {
      // Atualizar
      await apiCall(`/contacts/${id}`, 'PUT', data);
      alert('Contato atualizado com sucesso!');
    } else {
      // Criar
      await apiCall('/contacts', 'POST', data);
      alert('Contato criado com sucesso!');
    }
    
    hideContactForm();
    loadContacts();
    loadDashboard();
    
  } catch (error) {
    console.error('Erro ao salvar contato:', error);
  }
}

async function editContact(id) {
  try {
    const data = await apiCall(`/contacts/${id}`);
    const contact = data.data;
    
    currentEditingContact = contact;
    
    document.getElementById('contact-form-title').textContent = 'Editar Contato';
    document.getElementById('contact-id').value = contact.id;
    document.getElementById('contact-name').value = contact.name;
    document.getElementById('contact-phone').value = contact.phoneNumber;
    document.getElementById('contact-favorite').checked = contact.isFavorite === 1;
    
    document.getElementById('contact-form-container').style.display = 'block';
    document.getElementById('contact-form-container').scrollIntoView({ behavior: 'smooth' });
    
  } catch (error) {
    console.error('Erro ao carregar contato:', error);
  }
}

async function deleteContact(id) {
  if (!confirm('Tem certeza que deseja deletar este contato?')) return;
  
  try {
    await apiCall(`/contacts/${id}`, 'DELETE');
    alert('Contato deletado com sucesso! ');
    loadContacts();
    loadDashboard();
  } catch (error) {
    console.error('Erro ao deletar contato:', error);
  }
}

// ========== HISTÓRICO ==========

async function loadHistory() {
  try {
    const data = await apiCall('/reminders/history');
    renderHistoryList(data.data);
  } catch (error) {
    console.error('Erro ao carregar histórico:', error);
  }
}

function renderHistoryList(reminders) {
  const container = document.getElementById('history-list');
  
  if (reminders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📜</div>
        <p class="empty-state-text">Nenhum lembrete enviado ainda</p>
      </div>
    `;
    return;
  }
  
  const html = `
    <table>
      <thead>
        <tr>
          <th>Título</th>
          <th>Categoria</th>
          <th>Enviado em</th>
          <th>Destinatários</th>
          <th>Recorrência</th>
        </tr>
      </thead>
      <tbody>
        ${reminders.map(reminder => createHistoryRow(reminder)).join('')}
      </tbody>
    </table>
  `;
  
  container.innerHTML = html;
}

function createHistoryRow(reminder) {
  const datetime = new Date(reminder.lastSent);
  const dateStr = datetime.toLocaleDateString('pt-BR') + ' ' + datetime.toLocaleTimeString('pt-BR');
  
  const recurrenceMap = {
    'once':  'Único',
    'daily': 'Diário',
    'weekly': 'Semanal',
    'monthly': 'Mensal',
    'yearly': 'Anual'
  };
  
  return `
    <tr>
      <td><strong>${reminder.title}</strong></td>
      <td>${reminder.category}</td>
      <td>${dateStr}</td>
      <td>${reminder.recipients.length} destinatário(s)</td>
      <td>${recurrenceMap[reminder.recurrence]}</td>
    </tr>
  `;
}