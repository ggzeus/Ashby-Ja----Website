const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para JSON e URL Encoded (útil para o Chatbot futuramente)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos (CSS, JS, Imagens)
// Como o server.js está dentro da pasta /js, precisamos subir um nível para a raiz
const rootPath = path.join(__dirname, '..');
app.use(express.static(rootPath));

// Rota principal
app.get('/', (req, res) => {
    res.sendFile(path.join(rootPath, 'index.html'));
});

// Exemplo de rota de API (Passo 2 do Planejamento)
app.get('/api/status', (req, res) => {
    res.json({
        status: 'online',
        message: 'API Ashby Jaú operando corretamente',
        timestamp: new Date()
    });
});

// Inicialização do servidor
app.listen(PORT, () => {
    console.log(`
    🍺 Ashby Express Jaú - Online
    🚀 Servidor rodando em: http://localhost:${PORT}
    📂 Pasta raiz: ${rootPath}
    `);
});
