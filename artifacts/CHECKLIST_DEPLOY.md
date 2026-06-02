# 🚀 Checklist Pré-Deploy — Ashby Express Jaú

Este documento detalha todas as etapas pendentes para transformar a interface atual em um sistema funcional e pronto para o público.

---

## 1. 🏗️ Integrações Técnicas (Backend)
Atualmente o site usa dados estáticos (placeholders). Precisamos conectar o "cérebro" do projeto.

- [ ] **Configuração Firebase:** Criar o projeto no console do Firebase e obter as chaves de API.
- [ ] **Firestore (Banco de Dados):**
    - [ ] Migrar o cardápio estático do `js/script.js` para uma coleção no Firestore.
    - [ ] Criar coleção para os **Medidores ao Vivo**.
    - [ ] Criar coleção para os **Horários de Funcionamento**.
- [ ] **Painel Administrativo (`/admin-login`):**
    - [ ] Criar tela de login com Firebase Auth.
    - [ ] Desenvolver dashboard para o dono alterar preços, medidores e horários sem mexer no código.
- [ ] **WhatsApp Cloud API:**
    - [ ] Configurar o Webhook no `server.js` para receber mensagens.
    - [ ] Implementar a lógica: Quando o número `14996942120` enviar "medidor", o bot responde com botões para atualizar o site.
- [ ] **Google Places API:**
    - [ ] Substituir os feedbacks fictícios por avaliações reais puxadas automaticamente do Google Maps.

---

## 2. 📝 Conteúdo e Ativos (Real)
Precisamos substituir o "Lero-Lero" pelos dados reais do estabelecimento.

- [ ] **Cardápio Oficial:** Validar preços e descrições de todos os itens.
- [ ] **Imagens Realistas:** 
    - [ ] Fotos das porções reais.
    - [ ] Fotos internas da choperia para a seção "História".
    - [ ] Logo oficial em alta resolução (atualmente usando texto/emoji).
- [ ] **Seção História:** Escrever o texto definitivo da timeline (hoje está genérico).
- [ ] **Links Sociais:** Inserir os links reais do Instagram e Facebook nos botões do footer.

---

## 3. 🛠️ Otimização e SEO
Garantir que o Google encontre o site e que ele carregue instantaneamente.

- [ ] **SEO Local:** Configurar JSON-LD (Schema.org) para que o Google entenda que é um restaurante em Jaú e mostre no "Maps" de busca.
- [ ] **Favicon Profissional:** Criar um ícone de aba customizado com a logo da Ashby.
- [ ] **Performance:** Comprimir as imagens da pasta `imgs` para carregar rápido em conexões 4G.
- [ ] **PWA (Opcional):** Permitir que o cliente "instale" o site no celular como um app para ver o cardápio rápido.

---

## 4. 🌐 Hospedagem e Domínio
Colocar o site "no ar".

- [ ] **Firebase Hosting:** Configurar o deploy automático.
- [ ] **Domínio:** Registrar ou apontar um domínio (ex: `ashbyexpressjau.com.br`).
- [ ] **SSL:** Garantir que o cadeado de segurança (HTTPS) esteja ativo.

---

## 🎯 Próximo Passo Sugerido
Recomendo começarmos pela **Fase 4: Integração Firebase**. Sem ela, o site é apenas uma vitrine bonita; com ela, ele se torna uma ferramenta de gestão.
