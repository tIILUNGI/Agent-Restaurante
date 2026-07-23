# 🍽️ Pense Lógico Sabores - Restaurante & Supermercado Gourmet

**🚀 Sistema completo para Restaurante e Supermercado Gourmet em Luanda, Angola — Voz & TTS + Kwanzas (AOA) + Atendimento Inteligente**

[Funcionalidades](#-funcionalidades) • [Arquitetura](#️-arquitetura) • [Como Rodar](#-como-rodar-localmente) • [Deploy](#-deploy-no-netlify) • [FAQ](#-faq)

---

## 📋 O que é?

O **Pense Lógico Sabores** é um sistema completo para Restaurante e Supermercado Gourmet localizado em Luanda (Talatona, Baixa de Luanda e Miramar), Angola. O sistema combina atendimento ao cliente, busca semântica em base de documentos RAG (PDF/CSV/Word), interação por comando de voz e síntese de voz (TTS), catálogo de produtos/pratos em Kwanzas (AOA) e módulo de agendamento de reservas online.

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
    C --> F
    D --> F
    E --> F
    F[📋 Resposta Inteligente com Citações] --> G[🔊 Síntese de Voz TTS]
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
| 🔊 **Voz** | Web Speech API (STT / TTS) | Atendimento hands-free e leitura em áudio |
| 📄 **Documentos** | PDF / CSV / Word / JSON Reader | Leitura e fragmentação semântica de arquivos |
| 🗄️ **Backend** | Node.js + Express | Servidor full-stack e API REST |
| 🐳 **Deploy** | Cloud Run / Docker / Netlify | Hospedagem containerizada de alta performance |

---

## 🚀 Funcionalidades

- 💬 **Atendimento Virtual** — tira dúvidas de pratos, preços em AOA e receitas de Angola
- 🎙️ **Comando de Voz & Áudio TTS** — fale sua mensagem e ouça as respostas sintetizadas em português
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
    - `PORT` — Porta do servidor (opcional, padrão 3000)

---

## 📦 Estrutura do Projeto

```
📦 pense-logico-sabores/
├── server.ts               # Servidor Express + Vite Middleware
├── package.json            # Dependências e scripts de build
├── Dockerfile              # Imagem Docker containerizada
├── netlify.toml            # Configuração de deploy Netlify
├── server/
│   ├── ragEngine.ts        # Motor RAG e indexador vetorial
│   ├── database.ts         # Banco de dados do cardápio e reservas
│   ├── weatherService.ts   # Consulta de clima de Luanda
│       └── angolaPipeline.ts   # Pipeline de encadeamento RAG + Banco de Dados + Clima
└── src/
    ├── App.tsx             # Componente raiz com navegação responsiva
    ├── components/
    │   ├── ChatAgent.tsx   # Chat com atendimento, Voz STT & Síntese TTS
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
| Chat | "Qual o preço da Muamba de Galinha?" |
| Voz (STT & TTS) | Clicar no microfone, falar a pergunta e ouvir a resposta |
| Upload RAG | Enviar PDF/TXT de receitas e fazer busca semântica |
| Cardápio | Filtrar pratos sem glúten e ver preços em Kwanzas (AOA) |
| Reservas | Preencher formulário e visualizar confirmação na tabela |

### Exemplos de perguntas e respostas do atendimento (Culinária Angolana)

| Pergunta | Resposta |
| :--- | :--- |
| **"Me ajuda com uma receita de Muamba de Galinha?"** | A Muamba tradicional leva galinha, dendém, quiabo, cebola, alho e gindo. O acompanhamento clássico é funje de mandioca. O tempo de preparo é de cerca de 45 minutos para 4 pessoas. |
| **"Onde posso encontrar tomate fresco em Luanda?"** | O melhor tomate fresco de rama está disponível no nosso Supermercado Gourmet do Huambo, no Mercado do Kinaxixe e nos mercados municipais de Talatona e Maianga. |
| **"Tem receitas para veganos?"** | Sim! Temos Feijão de Óleo de Palma Vegano, Mufete Vegano de Feijão com Abacate, Salada Tropical de Cabinda e Arroz de Coco com Camarão (podendo substituir o camarão por legumes grelhados). |
| **"Quanto tempo demora o prato Mufete de Cacusso?"** | O tempo de preparo do Mufete é de cerca de 25 minutos. O peixe cacusso grelhado na brasa fica pronto mais rápido e o acompanhamento é preparado simultaneamente. |
| **"O que é Kissangua?"** | Kissangua é uma bebida tradicional angolana fermentada de milho, refrescante e nutritiva. É servida gelada, muitas vezes com um toque de amendoim torrado. |
| **"Quais ingredientes tipicamente angolanos posso usar?"** | Os ingredientes mais tradicionais são: Óleo de Palma (Dendém), Gindo, Quiabo, Funje de Mandioca, Múcua (fruto do baobá), Banana Pão, Cacusso, Carne Seca e Feijão Preto. |
| **"Tem prato sem glúten para pessoa celíaca?"** | Sim. A Muamba de Galinha, Mufete de Cacusso, Caldeirada de Cabrito, Calulu e Kizaka são naturalmente sem glúten, pois usam mandioca e milho no lugar de trigo. |
| **"Qual a diferença entre Muamba e Calulu?"** | A Muamba é preparada com galinha, dendém e quiabo, de sabor mais encorpado e oleoso. O Calulu usa peixe seco e camarão, com base de quiabo e berinjela, de sabor mais acentuado e fresco. |
| **"Posso acompanhar a Caldeirada com que bebida?"** | A Caldeirada de Cabrito harmoniza perfeitamente com Vinho Tinto Reserva (Alentejano ou Dão), Cerveja Cuca ou Licor de Múcua. |
| **"Onde comprar kizaka fresca em Luanda?"** | Kizaka fresca pode ser encontrada no Mercado do Kinaxixe, Mercado da Maianga, Supermercado Kero e diretamente nos fornecedores do Huambo que abastecem o nosso Supermercado Gourmet. |
| **"Me passa dica para fazer um molho de cebola gostoso?"** | Corte cebola roxa em cubos bem pequenos, misture com gindo picado, azeite, vinagre, sumo de limão e sal. Deixe descansar por 10 minutos. É o molho clássico do Mufete. |
| **"Tem receita de bolo típico angolano?"** | Temos o Bolo de Fuba de Mandioca com Múcua, que é doce, fofo e feito com ingredientes locais. O tempo de preparo é de 25 minutos. Serve 8 pessoas. |
| **"Quais pratos angolanos vocês servem?"** | Servimos pratos típicos como Muamba de Galinha (Kz 14.500), Mufete de Cacusso (Kz 16.500), Caldeirada de Cabrito (Kz 18.500), Calulu de Peixe (Kz 17.500), Kizaka (Kz 13.500), Feijão de Óleo de Palma (Kz 11.000) e Arroz de Coco com Camarão (Kz 19.000). |
| **"Que peixe grelhado tem no cardápio?"** | Temos o Mufete de Cacusso Grelhado (Kz 16.500) — peixe cacusso fresco grelhado na brasa com feijão de óleo de palma, banana pão assada e molho de cebola. Também temos o Choco Grelhado de Benguela com ginguba (Kz 12.000). |
| **"Como fazer cabrito assado angolano?"** | A nossa Caldeirada de Cabrito da Huíla é feita com cabrito marinado em vinho tinto, alho, louro, pimentão e batata doce, cozinhado lentamente por 40 minutos. Preço: Kz 18.500 AOA. |
| **"Onde comprar óleo de palma em Luanda?"** | O óleo de palma (dendém) pode ser encontrado no Supermercado Kero, Shoprite, Supermercado Pão de Açúcar e no nosso Supermercado Gourmet Pense Lógico Sabores. |
| **"Tens receita de canja de galinha?"** | Sim! A Canja de Galinha Tradicional Angolana leva galinha caipira, arroz, cenoura, coentros e um toque de gingo. Tempo de preparo: 50 minutos. Preço: Kz 6.500 AOA. |
| **"Que bebida acompanha bem a Muamba?"** | A Muamba de Galinha harmoniza perfeitamente com Cerveja Cuca bem gelada ou Suco Natural de Múcua — as bebidas mais tradicionais de Angola! |

---

## ❓ FAQ

### **O sistema suporta preços em Kwanzas (AOA)?**

Sim! Todos os preços de refeições e produtos do supermercado gourmet são cotados em Kwanzas (Kz AOA).

### **Como funciona o atendimento por voz?**

Você pode clicar no ícone de microfone no chat para gravar sua pergunta em português (STT). Ao receber a resposta, o sistema pode sintetizar o áudio (TTS) automaticamente.

### **Como adicionar novos documentos ao RAG?**

Basta acessar a aba "Documentos RAG", fazer upload do arquivo (PDF, Word, Excel, CSV ou TXT) e ele será automaticamente indexado para consulta da base de conhecimento.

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
