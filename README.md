<div align="center">

# 🍽️ Pense Lógico Sabores - Assistente Virtual & Gastronomia Gourmet

**🚀 Assistente Inteligente e Sistema RAG para Restaurante e Supermercado Gourmet em Luanda, Angola — Gemini 3.6 Flash + Voz & TTS + Kwanzas (AOA)**

[Funcionalidades](#-funcionalidades) • [Arquitetura](#️-arquitetura) • [Como Rodar](#-como-rodar-localmente) • [Deploy](#-deploy-no-netlify) • [FAQ](#-faq)

---

## 📋 O que é?

O **Pense Lógico Sabores** é um sistema completo para Restaurante e Supermercado Gourmet localizado em Luanda (Talatona, Baixa de Luanda e Miramar), Angola. O sistema combina atendimento ao cliente por Inteligência Artificial com **Gemini 3.6 Flash**, busca semântica em base de documentos RAG (PDF/CSV/Word), interação por comando de voz e síntese de voz (TTS), catálogo de produtos/pratos em Kwanzas (AOA) e módulo de agendamento de reservas online.

> **Desenvolvido por:** Ebenézer Vilola 🇦🇴

---

## 🎯 Por que usar?

- ⚡ **RAG de Alta Precisão** — busca informações exatas em cardápios e manuais em Kwanzas (AOA)
- 🎙️ **Atendimento por Voz (STT & TTS)** — fale suas dúvidas e ouça as respostas sintetizadas em português
- 🍲 **Pratos Tipicamente Angolanos** — receitas de Muamba de Galinha, Mufete de Cacusso, Caldeirada e mais
- 🛒 **Supermercado Gourmet** — catálogo de produtos importados e hortifruti fresco do Huambo
- 📅 **Reservas Online** — agendamento de mesas com confirmação imediata para Talatona e Marginal
- 🌤️ **Recomendações por Clima** — integração em tempo real com o clima de Luanda e províncias

---

## 🛠️ Tecnologias

<div align="center">

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Gemini_3.6-Flash-8E44AD?style=for-the-badge&logo=google&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

</div>

---

## 🏗️ Arquitetura

```mermaid
graph TD
    A[👤 Usuário / Cliente] --> B{💬 Chat & Voz}
    B --> C[🎙️ Reconhecimento de Voz STT]
    B --> D[📄 Motor RAG & Base de Documentos]
    B --> E[🌤️ Serviço de Clima de Luanda]
    D --> F[🤖 Gemini 3.6 Flash AI Engine]
    C --> F
    E --> F
    F --> G[🔊 Síntese de Voz TTS]
    F --> H[📋 Resposta Inteligente com Citações]
    G --> A
    H --> A

    style A fill:#E05A00,stroke:#333,stroke-width:2px,color:#fff
    style B fill:#0284C7,stroke:#333,stroke-width:2px,color:#fff
    style C fill:#D97706,stroke:#333,stroke-width:2px,color:#fff
    style D fill:#7C3AED,stroke:#333,stroke-width:2px,color:#fff
    style E fill:#059669,stroke:#333,stroke-width:2px,color:#fff
    style F fill:#4338CA,stroke:#333,stroke-width:2px,color:#fff
    style G fill:#DB2777,stroke:#333,stroke-width:2px,color:#fff
    style H fill:#2563EB,stroke:#333,stroke-width:2px,color:#fff
```

### Camadas

| Camada | Tecnologia | Função |
| :--- | :--- | :--- |
| 🎨 **Frontend** | React 18 + Vite + Tailwind CSS | Interface moderna, responsiva em todos os ecrãs |
| 🧠 **IA & RAG** | Gemini 3.6 Flash + Vector Index | Respostas gastronômicas com citação de fontes |
| 🔊 **Voz** | Web Speech API (STT / TTS) | Atendimento hands-free e leitura em áudio |
| 📄 **Documentos** | PDF / CSV / Word / JSON Reader | Leitura e fragmentação semântica de arquivos |
| 🗄️ **Backend** | Node.js + Express | Servidor full-stack e API REST |
| 🐳 **Deploy** | Cloud Run / Docker / Netlify | Hospedagem containerizada de alta performance |

---

## 🚀 Funcionalidades

- 💬 **Agente Virtual Inteligente** — tira dúvidas de pratos, preços em AOA e receitas de Angola
- 🎙️ **Comando de Voz & Áudio TTS** — fale sua mensagem e ouça o assistente responder em alto-falante
- 📄 **Gerenciador RAG** — faça upload de PDFs/CSVs com cardápios e consulte trechos exatos
- 🍲 **Cardápio em Kwanzas (AOA)** — fotos, preços, tempo de preparo e tags de restrição alimentar
- 📅 **Agendamento de Reservas** — formulário de reservas com confirmação instantânea no banco de dados
- 🇦🇴 **Cultura & Regiões de Angola** — guia cultural de ingredientes (Fuba, Óleo de Palma, Múcua, Cacusso)
- 🌤️ **Clima em Tempo Real** — recomendações de pratos quentes ou gelados de acordo com a temperatura de Luanda

---

## 💻 Como Rodar Localmente

### Pré-requisitos
- Node.js 18+
- npm

### Passo a Passo

```bash
# 1. Clone o repositório
git clone https://github.com/tIILUNGI/supermercado-assistent.git
cd supermercado-assistent

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente em .env
cp .env.example .env

# 4. Execute o servidor de desenvolvimento
npm run dev
```

Acesse no seu navegador: **http://localhost:3000**

---

## 🚢 Deploy no Netlify / Cloud Run

### Opção 1: Deploy com Docker (Recomendado)

```bash
# Build da imagem Docker
docker build -t pense-logico-sabores .

# Teste local
docker run -p 3000:3000 -e GEMINI_API_KEY=seu_api_key pense-logico-sabores
```

### Opção 2: Deploy direto no Netlify / Cloud Run

1. **Conecte o repositório** na sua plataforma de hospedagem:
   - Conecte o repositório no Netlify ou GCP Cloud Run
2. **Configuração de Build**:
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. **Variáveis de Ambiente**:
   - `GEMINI_API_KEY` — Chave da API do Google Gemini

---

## 📦 Estrutura do Projeto

```
📦 pense-logico-sabores/
├── server.ts               # Servidor Express + Vite Middleware
├── package.json            # Dependências e scripts de build
├── Dockerfile              # Imagem Docker containerizada
├── netlify.toml            # Configuração de deploy Netlify
├── server/
│   ├── gemini.ts           # Integração com @google/genai SDK
│   ├── ragEngine.ts        # Motor RAG e indexador vetorial
│   ├── database.ts         # Banco de dados do cardápio e reservas
│   ├── weatherService.ts   # Consulta de clima de Luanda
│   └── angolaPipeline.ts   # Pipeline de encadeamento RAG + IA
└── src/
    ├── App.tsx             # Componente raiz com navegação responsiva
    ├── components/
    │   ├── ChatAgent.tsx   # Chat com IA, Voz STT & Síntese TTS
    │   ├── MenuCatalog.tsx # Catálogo do restaurante e supermercado
    │   ├── RagManager.tsx  # Interface de upload de documentos RAG
    │   ├── ReservationSystem.tsx # Módulo de reservas de mesa
    │   └── AngolaCulture.tsx # Guia cultural de pratos e clima
    └── types.ts            # Tipos TypeScript compartilhados
```

---

## 🧪 Testes

### Teste Manual de Funcionalidades

| Funcionalidade | Teste |
| :--- | :--- |
| Chat com IA | Perguntar "Qual o preço da Muamba de Galinha?" |
| Voz (STT & TTS) | Clicar no microfone, falar a pergunta e ouvir a resposta |
| Upload RAG | Enviar PDF/TXT de receitas e fazer busca semântica |
| Cardápio | Filtrar pratos sem glúten e ver preços em Kwanzas (AOA) |
| Reservas | Preencher formulário e visualizar confirmação na tabela |

---

## ❓ FAQ

### **O sistema suporta preços em Kwanzas (AOA)?**

Sim! Todos os preços de refeições e produtos do supermercado gourmet são cotados em Kwanzas (Kz AOA).

### **Como funciona o atendimento por voz?**

Você pode clicar no ícone de microfone no chat para gravar sua pergunta em português (STT). Ao receber a resposta da IA, o sistema pode sintetizar o áudio (TTS) automaticamente.

### **Como adicionar novos documentos ao RAG?**

Basta acessar a aba **"Documentos RAG"**, fazer upload do arquivo (PDF, Word, Excel, CSV ou TXT) e ele será automaticamente indexado para consulta da IA.

---

## 📈 Roadmap

- [x] 🎙️ Reconhecimento e síntese de voz (STT / TTS)
- [x] 📄 Processamento de documentos RAG
- [x] 📱 Layout 100% responsivo para todos os ecrãs
- [ ] 💳 Pagamento integrado via Multicaixa Express
- [ ] 🛵 Rastreamento de entregas de supermercado em tempo real

---

## 🤝 Contribua

1. Faça um Fork do projeto
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit suas alterações: `git commit -m 'feat: nova funcionalidade'`
4. Push para a branch: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

---

<div align="center">

**Desenvolvido com ❤️ por Ebenézer Vilola**

**2026** | 🍽️ Pense Lógico Sabores - Restaurante & Supermercado Gourmet

</div>
