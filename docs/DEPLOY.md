# 🚀 Deploy Gratuito no Oracle Cloud

Guia completo para hospedar o backend do Sistema de Lembretes no Oracle Cloud Free Tier (sempre gratuito).

## 🎯 Por que Oracle Cloud? 

- ✅ **Free Forever**: VM ARM com 4 CPUs e 24GB RAM gratuita
- ✅ **Sem cartão de crédito** (dependendo da região)
- ✅ **200GB de armazenamento**
- ✅ **10TB de tráfego/mês**
- ✅ **IP público fixo**

Perfeito para rodar nosso sistema 24/7 sem custos!

## 📋 Pré-requisitos

- Conta de e-mail válida
- Número de telefone para verificação

## 🚀 Passo a Passo

### 1. Criar Conta no Oracle Cloud

1. Acesse: https://www.oracle.com/cloud/free/
2. Clique em **"Start for free"**
3. Preencha:
   - **País**: Brasil
   - **Nome completo**
   - **E-mail**
4. Verifique o e-mail
5. Complete o cadastro: 
   - Escolha região:  **Brazil East (Sao Paulo)**
   - Home Region (não pode ser alterada depois)
6. Adicione método de pagamento (apenas verificação, não será cobrado)
7. Aguarde aprovação (geralmente instantânea)

### 2. Criar uma VM (Compute Instance)

1. No painel, vá para **"Compute" > "Instances"**
2. Clique em **"Create Instance"**

#### Configurações: 

**Name**: `whatsapp-reminder-server`

**Placement**:
- Deixe o padrão (Availability Domain)

**Image and Shape**:
- Clique em **"Change Image"**
- Selecione:  **"Canonical Ubuntu 22.04"** (ou última LTS)
- Clique em **"Select Image"**

- Clique em **"Change Shape"**
- Selecione **"Ampere"** (ARM)
- Shape: **"VM.Standard.A1.Flex"**
- OCPUs: **2** (ou 4 se disponível)
- Memory: **12 GB** (ou 24GB)
- Clique em **"Select Shape"**

**Networking**:
- Deixe "Create new virtual cloud network" marcado
- Public IP: **"Assign a public IPv4 address"** ✅

**Add SSH Keys**:
- Selecione **"Generate a key pair for me"**
- Clique em **"Save Private Key"** e **"Save Public Key"**
- Guarde esses arquivos em local seguro! 

3.  Clique em **"Create"**
4. Aguarde a instância provisionar (2-3 minutos)

### 3. Configurar Firewall (Security List)

1. Na página da instância, clique no nome da **"Subnet"**
2. Na seção **"Security Lists"**, clique no nome da lista
3. Clique em **"Add Ingress Rules"**

Adicione essas regras:

**Regra 1 - SSH**:
- Source CIDR: `0.0.0.0/0`
- IP Protocol: `TCP`
- Destination Port: `22`
- Description: `SSH`

**Regra 2 - HTTP**:
- Source CIDR: `0.0.0.0/0`
- IP Protocol: `TCP`
- Destination Port: `80`
- Description: `HTTP`

**Regra 3 - HTTPS**:
- Source CIDR: `0.0.0.0/0`
- IP Protocol: `TCP`
- Destination Port: `443`
- Description: `HTTPS`

**Regra 4 - API (Node.js)**:
- Source CIDR: `0.0.0.0/0`
- IP Protocol: `TCP`
- Destination Port: `3000`
- Description: `Node.js API`

### 4. Conectar via SSH

#### No Linux/Mac:

```bash
# Dar permissão à chave
chmod 400 ~/Downloads/ssh-key-*. key

# Conectar (substitua pelo seu IP público)
ssh -i ~/Downloads/ssh-key-*.key ubuntu@SEU_IP_PUBLICO
```

#### No Windows (usando PuTTY):

1. Baixe PuTTY: https://www.putty.org/
2. Converta a chave: 
   - Abra PuTTYgen
   - Load > selecione a chave privada
   - Save private key (. ppk)
3. No PuTTY: 
   - Host: `ubuntu@SEU_IP_PUBLICO`
   - Connection > SSH > Auth > Brow se > selecione . ppk
   - Open

### 5. Configurar o Servidor

Após conectar via SSH:

```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js 20 (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verificar instalação
node --version  # deve mostrar v20.x.x
npm --version

# Instalar PM2 (gerenciador de processos)
sudo npm install -g pm2

# Instalar Git
sudo apt install -y git

# Configurar firewall local
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 3000 -j ACCEPT
sudo netfilter-persistent save
```

### 6. Clonar e Configurar o Projeto

```bash
# Clonar repositório
cd ~
git clone https://github.com/rodrigoribeirorossi/whatsapp-reminder-system.git
cd whatsapp-reminder-system/backend

# Instalar dependências
npm install

# Criar arquivo .env
nano .env
```

Cole no arquivo `.env`:

```env
PORT=3000
WA_PHONE_NUMBER_ID=seu_phone_number_id
WA_ACCESS_TOKEN=seu_access_token
DATABASE_PATH=./database.sqlite
NODE_ENV=production
SCHEDULER_INTERVAL=5
MAX_RETRY_ATTEMPTS=3
```

Salve:  `Ctrl+O`, Enter, `Ctrl+X`

### 7. Iniciar a Aplicação com PM2

```bash
# Iniciar aplicação
pm2 start src/server.js --name whatsapp-reminder

# Configurar para iniciar no boot
pm2 startup
# Execute o comando que aparecer (sudo...)

pm2 save

# Verificar status
pm2 status
pm2 logs whatsapp-reminder
```

### 8. Testar a API

```bash
# Do seu computador local
curl http://SEU_IP_PUBLICO: 3000

# Deve retornar JSON com informações da API
```

### 9. Configurar o Frontend

Edite o arquivo `frontend/js/app.js` localmente:

```javascript
// Substitua localhost pelo IP público do servidor
const API_URL = 'http://SEU_IP_PUBLICO: 3000/api';
```

### 10. Hospedar o Frontend (Vercel - Gratuito)

1. Acesse: https://vercel.com/
2. Faça login com GitHub
3. Clique em **"Add New" > "Project"**
4. Importe o repositório `whatsapp-reminder-system`
5. Configurações:
   - Framework Preset: **"Other"**
   - Root Directory: **"frontend"**
   - Build Command: (deixe vazio)
   - Output Directory: **"."**
6. Clique em **"Deploy"**
7. Após o deploy, acesse a URL fornecida! 

## 🔧 Comandos Úteis PM2

```bash
# Ver logs
pm2 logs whatsapp-reminder

# Reiniciar
pm2 restart whatsapp-reminder

# Parar
pm2 stop whatsapp-reminder

# Ver status
pm2 status

# Monitorar recursos
pm2 monit
```

## 🔄 Atualizar a Aplicação

```bash
cd ~/whatsapp-reminder-system
git pull origin main
cd backend
npm install
pm2 restart whatsapp-reminder
```

## 🔒 Melhorias de Segurança (Opcional)

### Configurar HTTPS com Nginx

```bash
# Instalar Nginx
sudo apt install -y nginx certbot python3-certbot-nginx

# Configurar reverse proxy
sudo nano /etc/nginx/sites-available/whatsapp-reminder
```

Cole:

```nginx
server {
    listen 80;
    server_name SEU_DOMINIO. com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Ativar site
sudo ln -s /etc/nginx/sites-available/whatsapp-reminder /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Obter certificado SSL (se tiver domínio)
sudo certbot --nginx -d SEU_DOMINIO.com
```

### Configurar Firewall UFW

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

## 📊 Monitoramento

### Ver uso de recursos

```bash
# CPU e memória
htop

# Espaço em disco
df -h

# Status do PM2
pm2 status
```

## 🆘 Troubleshooting

### Aplicação não inicia

```bash
# Ver logs detalhados
pm2 logs whatsapp-reminder --lines 100

# Ver erros do sistema
sudo journalctl -xe
```

### Erro de memória

```bash
# Aumentar swap
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### Porta 3000 já em uso

```bash
# Ver processo usando a porta
sudo lsof -i :3000

# Matar processo
sudo kill -9 PID
```

## 💰 Custo Total

| Serviço | Custo |
|---------|-------|
| Oracle Cloud (VM) | **R$ 0,00/mês** |
| Vercel (Frontend) | **R$ 0,00/mês** |
| Meta WhatsApp API | **R$ 0,00/mês** (até 1k msgs) |
| **TOTAL** | **R$ 0,00/mês** |

## 🎉 Deploy Concluído!

Seu sistema está rodando 24/7 na nuvem de graça!

**URLs**:
- Backend: `http://SEU_IP_PUBLICO:3000`
- Frontend: `https://seu-projeto.vercel.app`

---

**Sistema 100% funcional e gratuito! 🚀**