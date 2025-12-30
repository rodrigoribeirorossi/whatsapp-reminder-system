# 📘 Guia de Uso - Sistema de Lembretes WhatsApp

Manual completo de uso da aplicação. 

## 🚀 Primeiros Passos

### 1. Acessar o Sistema

Abra o navegador e acesse: 
- **Frontend**: `http://localhost:3001` (local) ou sua URL do Vercel
- **Backend**:  Deve estar rodando em `http://localhost:3000`

### 2. Interface Principal

A interface possui 4 seções principais:

- 📊 **Dashboard**: Visão geral e estatísticas
- 🔔 **Lembretes**:  Gerenciar lembretes
- 👥 **Contatos**: Gerenciar destinatários
- 📜 **Histórico**: Ver lembretes enviados

## 👥 Gerenciando Contatos

### Criar Novo Contato

1. Clique na aba **"Contatos"**
2. Clique em **"+ Novo Contato"**
3. Preencha:
   - **Nome**: Nome do destinatário
   - **Telefone**: Formato `+5511999998888`
     - `+55`: Código do Brasil
     - `11`: DDD
     - `999998888`: Número
   - **Favorito**: Marque para destacar (opcional)
4. Clique em **"Salvar"**

### Editar Contato

1. Na lista de contatos, clique em **"✏️ Editar"**
2. Modifique os dados
3. Clique em **"Salvar"**

### Deletar Contato

1. Clique em **"🗑️ Deletar"**
2. Confirme a ação

> ⚠️ **Atenção**:  Deletar um contato NÃO afeta lembretes já criados. 

## 🔔 Criando Lembretes

### Lembrete Simples (Uma Vez)

1. Clique na aba **"Lembretes"**
2. Clique em **"+ Novo Lembrete"**
3. Preencha:
   - **Título**: Ex: "Pagar conta de luz"
   - **Descrição**: Detalhes adicionais (opcional)
   - **Data e Hora**: Quando enviar
   - **Recorrência**: Selecione **"Uma vez"**
   - **Categoria**: Escolha a mais adequada
   - **Destinatários**: Marque um ou mais contatos
4. Clique em **"Salvar"**

### Lembrete Recorrente

Funciona igual ao simples, mas escolha a recorrência:

- **Diário**: Envia todo dia no mesmo horário
- **Semanal**: Envia toda semana no mesmo dia/hora
- **Mensal**:  Envia todo mês no mesmo dia/hora
- **Anual**: Envia todo ano na mesma data (aniversários)

**Exemplo - Lembrete Mensal**:
- Título: "Vencimento Cartão Crédito"
- Data: 2026-01-10 08:00
- Recorrência: Mensal
- Resultado: Enviará dia 10 de cada mês às 08:00

### Múltiplos Destinatários

Você pode enviar o mesmo lembrete para várias pessoas:

1. Na seção **"Destinatários"**, marque múltiplos contatos
2. Todos receberão a mensagem no mesmo horário

**Exemplo**:
- Lembrete:  "Reunião Familiar"
- Destinatários: Você, esposa, irmão
- Todos recebem simultaneamente

## 📊 Dashboard

### Estatísticas

- **Lembretes Ativos**: Total de lembretes funcionando
- **Próximos 7 Dias**: Lembretes que serão enviados na próxima semana
- **Enviados Hoje**: Quantos lembretes foram enviados hoje
- **Contatos**: Total de destinatários cadastrados

### Próximos Lembretes

Lista os 10 próximos lembretes em ordem cronológica. 

## 🎨 Categorias

As categorias ajudam a organizar: 

- 💰 **Contas**:  Luz, água, internet, etc.
- 💳 **Pagamentos**: Cartões, empréstimos, parcelas
- 🎉 **Eventos**: Reuniões, consultas, compromissos
- 🎂 **Aniversários**:  Datas especiais (use recorrência anual)
- 📌 **Outros**: Qualquer outra coisa

## 📜 Histórico

Mostra todos os lembretes que já foram enviados:

- Data/hora de envio
- Título e categoria
- Quantidade de destinatários
- Tipo de recorrência

## 📱 Mensagem Enviada

O destinatário receberá algo assim:

```
🔔 Lembrete:  Conta de Luz

📝 Vencimento hoje - R$ 250,00
Código de barras: 1234.5678.9012. 3456

📅 05/01/2026 às 08:00

💰 Categoria: contas
🔄 Recorrência: Mensal

---
Enviado pelo Sistema de Lembretes
```

## ⚙️ Como Funciona

### Sistema de Agendamento

- O backend verifica lembretes **a cada 5 minutos**
- Quando encontra um lembrete pendente, envia via WhatsApp
- Se for recorrente, calcula o próximo envio automaticamente
- Se for único, desativa após enviar

### Recorrência

**Diário**:
- Primeira execução: 2026-01-01 08:00
- Segunda:  2026-01-02 08:00
- Terceira: 2026-01-03 08:00
- ... continua indefinidamente

**Semanal**:
- Primeira:  Segunda-feira 08:00
- Segunda:  Próxima segunda 08:00
- ... 

**Mensal**:
- Primeira: Dia 10 às 08:00
- Segunda:  Próximo dia 10 às 08:00
- ...

**Anual**:
- Primeira:  15/03/2026
- Segunda: 15/03/2027
- ...

### Múltiplos Destinatários

Cada destinatário conta como 1 conversa na Meta API: 
- 1 lembrete para 3 pessoas = 3 conversas
- Limite gratuito:  1. 000 conversas/mês

## 🔧 Dicas e Truques

### Organizando Contatos

- Use **favoritos** (⭐) para contatos mais usados
- Nomeie claramente:  "João Silva (Irmão)" em vez de só "João"

### Lembretes de Contas

Crie lembretes mensais com 2-3 dias de antecedência: 
- Vencimento: dia 10
- Lembrete: dia 07 ou 08

### Aniversários

- Use recorrência **anual**
- Configure para enviar no dia ou 1 dia antes
- Adicione você mesmo como destinatário para não esquecer! 

### Backup de Dados

O banco de dados fica em `backend/database.sqlite`.  
Faça backup periódico: 

```bash
# No servidor
cp ~/whatsapp-reminder-system/backend/database.sqlite ~/backup-$(date +%Y%m%d).sqlite
```

### Editar Lembretes Ativos

- Você pode editar lembretes a qualquer momento
- Alterações afetam o próximo envio
- Para recorrentes, a nova configuração se aplica a partir do próximo envio

## ❓ Perguntas Frequentes

### Como sei se o lembrete foi enviado?

- Verifique a aba **"Histórico"**
- Ou veja os logs do servidor:  `pm2 logs whatsapp-reminder`

### Posso pausar um lembrete?

- Sim!  Edite o lembrete e desmarque "Ativo" (ou delete)

### E se eu quiser mudar o horário de um lembrete recorrente?

- Edite o lembrete e altere a data/hora
- O próximo envio usará o novo horário

### Posso enviar para números sem cadastrar contato?

- Não.  Primeiro cadastre o contato, depois crie o lembrete

### Quantos destinatários posso adicionar em um lembrete?

- Não há limite técnico
- Lembre-se: cada destinatário = 1 conversa na API

### O que acontece se o servidor ficar offline?

- Lembretes não serão enviados durante o período offline
- Ao voltar, envia os lembretes pendentes

### Posso ver se a mensagem foi entregue/lida?

- Esta funcionalidade requer configuração adicional de webhooks
- No escopo atual, não há confirmação de leitura

## 🆘 Problemas Comuns

### Mensagem não foi enviada

1. Verifique se o número do destinatário está correto
2. Confirme que o destinatário tem WhatsApp
3. Veja os logs:  `pm2 logs`
4. Teste a conexão da API (veja WHATSAPP_SETUP. md)

### "Erro ao carregar lembretes"

- Verifique se o backend está rodando
- Teste:  `curl http://localhost:3000`
- Veja os logs: `pm2 logs`

### Lembrete não aparece no Dashboard

- Verifique se a data está no futuro
- Confirme que está marcado como "Ativo"

## 📞 Suporte

- **Issues**: [GitHub Issues](https://github.com/rodrigoribeirorossi/whatsapp-reminder-system/issues)
- **Documentação**: Este guia + README. md

---

**Aproveite o sistema e nunca mais esqueça compromissos importantes!  🎉**