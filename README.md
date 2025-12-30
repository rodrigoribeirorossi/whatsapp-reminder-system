# 📱 Sistema de Lembretes WhatsApp

Sistema completo para gerenciar lembretes pessoais com envio automático via WhatsApp Business API (Meta).

![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)

## ✨ Funcionalidades

- ✅ **Lembretes únicos ou recorrentes** (diário, semanal, mensal, anual)
- ✅ **Múltiplos destinatários** por lembrete
- ✅ **Gerenciamento de contatos** com favoritos
- ✅ **Categorização** de lembretes (contas, pagamentos, eventos, aniversários)
- ✅ **Interface web responsiva** e intuitiva
- ✅ **Envio automático** via WhatsApp Business API
- ✅ **Histórico completo** de lembretes enviados
- ✅ **100% gratuito** para uso pessoal (<1000 mensagens/mês)

## 🚀 Quick Start

### Pré-requisitos

- Node.js 18+ instalado
- Conta Meta Business (gratuita)
- WhatsApp Business API configurada ([veja o guia](docs/WHATSAPP_SETUP.md))

### Instalação

1. **Clone o repositório:**
```bash
git clone https://github.com/rodrigoribeirorossi/whatsapp-reminder-system.git
cd whatsapp-reminder-system
```

2. **Instale as dependências do backend:**
```bash
cd backend
npm install
```

3. **Configure as variáveis de ambiente:**
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais:
```
PORT=3000
WA_PHONE_NUMBER_ID=sua_phone_number_id
WA_ACCESS_TOKEN=seu_access_token
DATABASE_PATH=./database.sqlite
NODE_ENV=development
```

4. **Inicie o servidor:**
```bash
npm start
```

5. **Abra o frontend:**
```bash
cd ../frontend
# Abra o arquivo index.html no navegador
# Ou use um servidor local: 
npx serve . 
```

Acesse:  `http://localhost:3000` (backend) e `http://localhost:3001` (frontend)

## 📦 Tecnologias

### Backend
- **Node.js** + **Express** - API RESTful
- **SQLite** - Banco de dados leve e local
- **node-cron** - Agendamento de tarefas
- **Axios** - Requisições HTTP para WhatsApp API

### Frontend
- **HTML5** + **CSS3** + **JavaScript Vanilla**
- Design responsivo (mobile-first)
- Interface inspirada no WhatsApp

### WhatsApp
- **Meta WhatsApp Business API** (oficial)

## 💰 Custos

| Serviço | Tier Gratuito | Custo Adicional |
|---------|---------------|-----------------|
| **Meta WhatsApp API** | 1.000 conversas/mês | ~R$ 0,15/conversa |
| **Hospedagem Backend** | Oracle Cloud Free Tier | R$ 0 (forever free) |
| **Frontend** | Vercel/Netlify | R$ 0 |
| **TOTAL** | **R$ 0/mês** | Apenas se > 1k msgs |

### Exemplo de uso pessoal:
- 50 lembretes/mês com 2 destinatários = 100 conversas = **R$ 0,00**
- 200 lembretes/mês com 3 destinatários = 600 conversas = **R$ 0,00**

## 📚 Documentação Completa

- 📖 [Configuração WhatsApp Business API](docs/WHATSAPP_SETUP.md)
- 🚀 [Deploy no Oracle Cloud (Gratuito)](docs/DEPLOY.md)
- 📘 [Guia de Uso](docs/USER_GUIDE.md)
- 🔧 [API Reference](docs/API.md)

## 🎯 Casos de Uso

1. **Contas e Pagamentos**
   - Lembrete mensal de contas (luz, água, internet)
   - Vencimento de cartão de crédito
   - Pagamento de aluguel

2. **Datas Especiais**
   - Aniversários (lembrete anual)
   - Casamentos, formaturas
   - Renovação de documentos

3. **Eventos**
   - Consultas médicas
   - Reuniões importantes
   - Compromissos pontuais

4. **Uso Familiar**
   - Enviar lembretes para toda família
   - Notificar sobre contas compartilhadas
   - Avisos de eventos familiares

## 📱 Exemplo de Mensagem

```
🔔 Lembrete: Conta de Luz

📝 Vencimento hoje - R$ 250,00
Código de barras: 1234.5678.9012. 3456

📅 05/01/2026 às 08:00

---
Enviado pelo Sistema de Lembretes
```

## 🔒 Segurança

- ✅ Variáveis de ambiente para credenciais sensíveis
- ✅ CORS configurado
- ✅ Helmet. js para segurança HTTP
- ✅ Validação de dados em backend e frontend
- ✅ Banco de dados local (SQLite)

## 🤝 Contribuindo

Contribuições são bem-vindas!  Sinta-se à vontade para: 
- Reportar bugs
- Sugerir novas funcionalidades
- Enviar pull requests

## 📄 Licença

MIT License - sinta-se livre para usar este projeto! 

## 🆘 Suporte

- 📧 Issues:  [GitHub Issues](https://github.com/rodrigoribeirorossi/whatsapp-reminder-system/issues)
- 📖 Documentação: [Wiki](https://github.com/rodrigoribeirorossi/whatsapp-reminder-system/wiki)

## 🙏 Agradecimentos

- Meta por disponibilizar a WhatsApp Business API
- Oracle Cloud pelo tier gratuito generoso
- Comunidade open-source

---

**Desenvolvido com ❤️ para uso pessoal e gratuito**