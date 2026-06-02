const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Caminho para a chave da Service Account
const serviceAccount = require('../ashbyjau-firebase-adminsdk-fbsvc-7fea4062c9.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function migrate() {
    console.log('🚀 Iniciando migração para o Firestore...');

    const menuPath = path.join(__dirname, '../artifacts/cardapio.md');
    const content = fs.readFileSync(menuPath, 'utf8');
    const lines = content.split('\n');

    let currentCategory = '';
    const cardapio = [];

    for (let line of lines) {
        line = line.trim();
        if (!line) continue;

        // Detectar Categoria
        if (line.startsWith('**') || line.startsWith('###')) {
            if (line.includes('CHOPPS ASHBY') && !line.includes('DESCARTÁVEL')) currentCategory = 'chopps';
            else if (line.includes('TORRE')) currentCategory = 'torres';
            else if (line.includes('BEBIDAS')) currentCategory = 'bebidas';
            else if (line.includes('PORÇÕES')) currentCategory = 'porcoes';
            else if (line.includes('DESCARTÁVEL')) currentCategory = 'chopps_descartaveis';
            continue;
        }

        // Parsear Item
        if (currentCategory && line.includes('R$')) {
            const parts = line.split(' = ');
            const nameWithInfo = parts[0].replace(/^- /, '');
            
            // Extrair preços (ex: 300ml = R$5,50 - 600ml = R$10,00)
            const priceString = line.split(' = ')[1] || '';
            const prices = {};
            
            // Regex para pegar Tamanho e Preço
            // Caso simples: R$19,99
            // Caso composto: 300ml = R$5,50 - 600ml = R$11,00
            if (line.includes('ml =') || line.includes('L =')) {
                const matches = line.matchAll(/(\d+ml|\d+,?\d*L) = R\$([\d,]+)/g);
                for (const match of matches) {
                    prices[match[1]] = parseFloat(match[2].replace(',', '.'));
                }
                // Se não pegou nada pelo regex acima, tenta pegar o nome base
                if (Object.keys(prices).length === 0) {
                    const singleMatch = line.match(/R\$([\d,]+)/);
                    if (singleMatch) prices['unidade'] = parseFloat(singleMatch[1].replace(',', '.'));
                }
            } else {
                const match = line.match(/R\$([\d,]+)/);
                if (match) prices['unidade'] = parseFloat(match[1].replace(',', '.'));
            }

            cardapio.push({
                nome: nameWithInfo.split(' - ')[0].trim(),
                detalhe: nameWithInfo.split(' - ')[1] || '',
                categoria: currentCategory,
                precos: prices,
                ativo: true,
                timestamp: admin.firestore.FieldValue.serverTimestamp()
            });
        }
    }

    // 1. Limpar e Subir Cardápio
    const batch = db.batch();
    const cardapioRef = db.collection('cardapio');
    
    // (Opcional: Limpar coleção anterior se quiser)
    
    cardapio.forEach(item => {
        const docRef = cardapioRef.doc();
        batch.set(docRef, item);
    });

    // 2. Inicializar Medidores
    const medidoresRef = db.collection('medidores').doc('atual');
    batch.set(medidoresRef, {
        movimento: 'Tranquilo',
        espera_porcao: 25,
        espera_chopp: 5,
        ultima_atualizacao: admin.firestore.FieldValue.serverTimestamp()
    });

    // 3. Inicializar Horários
    const horariosRef = db.collection('horarios').doc('config');
    batch.set(horariosRef, {
        segunda: { aberto: false },
        terca: { aberto: true, abre: '18:00', fecha: '23:00' },
        quarta: { aberto: true, abre: '18:00', fecha: '23:00' },
        quinta: { aberto: true, abre: '18:00', fecha: '23:00' },
        sexta: { aberto: true, abre: '17:00', fecha: '23:30' },
        sabado: { aberto: true, abre: '17:00', fecha: '23:30' },
        domingo: { aberto: false }
    });

    await batch.commit();
    console.log(`✅ Sucesso! ${cardapio.length} itens migrados.`);
    console.log('✅ Medidores e Horários inicializados.');
    process.exit(0);
}

migrate().catch(err => {
    console.error('❌ Erro na migração:', err);
    process.exit(1);
});
