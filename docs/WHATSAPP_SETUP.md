# 📱 Configuração da Meta WhatsApp Business API

Guia completo para configurar o WhatsApp Business API e obter as credenciais necessárias. 

## 📋 Pré-requisitos

- Conta no Facebook
- Número de telefone que NÃO esteja registrado no WhatsApp (será usado para o Business)
- Cartão de crédito (apenas para verificação, não será cobrado no tier gratuito)

## 🚀 Passo a Passo

### 1. Criar Conta Meta for Developers

1. Acesse:  https://developers.facebook.com/
2. Clique em **"Começar"** no canto superior direito
3. Faça login com sua conta Facebook
4. Aceite os termos de uso

### 2. Criar um App

1. No painel, clique em **"Meus Apps"** > **"Criar App"**
2. Selecione o tipo: **"Business"**
3. Preencha: 
   - **Nome do App**: "Sistema de Lembretes" (ou outro nome)
   - **E-mail de contato**: seu e-mail
   - **Conta comercial**: Criar nova ou selecionar existente
4. Clique em **"Criar App"**

### 3. Adicionar o Produto WhatsApp

1. No painel do app, procure por **"WhatsApp"**
2. Clique em **"Configurar"**
3. Você será redirecionado para o WhatsApp Business API

### 4. Configurar Número de Teste (Opcional - para testes)

A Meta fornece um número de teste gratuito: 

1. Na seção **"API Setup"**, você verá um número de teste
2. Adicione seu número pessoal como destinatário de teste
3. Você receberá um código de verificação no WhatsApp
4. **Limitação**: Só pode enviar para números pré-aprovados (até 5)

### 5. Adicionar Seu Próprio Número (Recomendado)

Para uso real com qualquer destinatário:

1. Vá para **"WhatsApp" > "Configurações" > "Números de telefone"**
2. Clique em **"Adicionar número de telefone"**
3. Selecione **"Usar meu próprio número"**
4. Insira o número (formato: +5511999998888)
5. Escolha o método de verificação (SMS ou chamada)
6. Insira o código de verificação recebido
7. Aceite os termos

> ⚠️ **Importante**: Este número NÃO pode estar registrado no WhatsApp pessoal. Se estiver, você precisará desativar o WhatsApp nele primeiro.

### 6. Obter o Phone Number ID

1. Após adicionar o número, ele aparecerá na lista
2. Clique no número
3. Copie o **"Phone Number ID"** (formato: 123456789012345)
4. Guarde este valor - você precisará dele no `.env`

Exemplo: 
```
WA_PHONE_NUMBER_ID=123456789012345
```

### 7. Obter o Access Token

Existem dois tipos de token:

#### A) Token Temporário (para testes - 24h)

1. Vá para **"WhatsApp" > "API Setup"**
2. Na seção **"Temporary access token"**, clique em **"Generate"**
3. Copie o token
4. Use no `.env` (válido por 24 horas)

#### B) Token Permanente (Recomendado para produção)

1. Vá para **"Configurações" > "Básico"** (no menu lateral do app)
2. Role até **"Tokens de Acesso do Sistema"**
3. Clique em **"Gerar novo token"**
4. Selecione as permissões: 
   - ✅ `whatsapp_business_messaging`
   - ✅ `whatsapp_business_management`
5. Copie o token gerado
6. **IMPORTANTE**: Guarde em local seguro, ele não será mostrado novamente! 

Adicione ao `.env`:
```
WA_ACCESS_TOKEN=seu_token_aqui
```

### 8. Configurar Perfil do Business (Opcional)

1. Vá para **"WhatsApp" > "Configurações" > "Perfil"**
2. Configure: 
   - Nome da empresa
   - Descrição
   - Foto de perfil
   - Endereço
   - Website

### 9. Aprovar o App para Produção (Opcional - para volumes maiores)

Para enviar mais de 1. 000 conversas/mês:

1. Complete as informações comerciais
2. Preencha o formulário de revisão
3. Aguarde aprovação da Meta (pode levar alguns dias)

## 🧪 Testar a Conexão

No terminal, dentro da pasta `backend`:

```bash
node -e "
const axios = require('axios');
const PHONE_ID = 'seu_phone_number_id';
const TOKEN = 'seu_access_token';

axios.get(\`https://graph.facebook.com/v18.0/\${PHONE_ID}\`, {
  headers: { 'Authorization': \`Bearer \${TOKEN}\` }
})
.then(res => console.log('✅ Conexão OK:', res.data))
.catch(err => console.error('❌ Erro:', err. response?.data || err.message));
"
```

## 📊 Limites da API Gratuita

| Recurso | Limite Gratuito |
|---------|-----------------|
| **Conversas iniciadas pelo negócio** | 1.000/mês |
| **Conversas respondidas (usuário inicia)** | Ilimitado (gratuito por 24h) |
| **Destinatários únicos** | Ilimitado |
| **Taxa de envio** | ~80 msgs/segundo |

### O que é uma "Conversa"?

- Uma conversa = janela de 24 horas após o primeiro envio
- Múltiplas mensagens para o mesmo número em 24h = 1 conversa
- Exemplo: 3 lembretes para o mesmo número no mesmo dia = 1 conversa

## 🔐 Segurança

### Proteger o Access Token

```bash
# Nunca commite o . env no Git! 
echo ". env" >> .gitignore

# Permissões restritas no servidor
chmod 600 .env
```

### Revogar Token (se vazou)

1. Vá para **"Configurações" > "Básico"**
2. Encontre o token na lista
3. Clique em **"Revogar"**
4. Gere um novo

## ❓ Troubleshooting

### Erro:  "Invalid Phone Number"

- Verifique o formato:  `+5511999998888`
- Código do país obrigatório (+55 para Brasil)

### Erro: "Recipient phone number not in allowed list"

- Você está usando número de teste
- Adicione o destinatário na lista de teste OU configure seu próprio número

### Erro:  "Message failed to send"

- Verifique se o destinatário tem WhatsApp ativo
- Confirme que o número está correto
- Verifique os logs da Meta:  https://developers.facebook.com/apps/seu-app-id/whatsapp-business/insights/

### Erro: "Access token has expired"

- Tokens temporários duram 24h
- Gere um token permanente (System User Token)

## 📞 Suporte Oficial

- Documentação:  https://developers.facebook.com/docs/whatsapp
- Comunidade: https://developers.facebook.com/community
- Status da API: https://status.fb.com/

## 🎉 Pronto! 

Após configurar: 

1. Copie o `WA_PHONE_NUMBER_ID` e `WA_ACCESS_TOKEN`
2. Cole no arquivo `.env` do backend
3. Reinicie o servidor
4. Teste criando um lembrete! 

---

**Configuração completa!  Agora você pode enviar lembretes via WhatsApp!  🚀**