/* ============================================
   ASHBY EXPRESS JAÚ — Main Script (Firebase)
   ============================================ */

import { db } from './firebase-config.js';
import { 
    collection, 
    query, 
    where, 
    getDocs, 
    onSnapshot, 
    doc 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

(function() {
    'use strict';

    let currentSchedule = null;

    // === REVIEWS DATA (Placeholder — será substituído por Google API) ===
    const REVIEWS = [
        { nome: 'Carlos M.', texto: 'Melhor choperia da região! Chopp sempre gelado e as porções são enormes. Atendimento nota 10.', estrelas: 5, data: '2 semanas atrás' },
        { nome: 'Ana Paula S.', texto: 'Ambiente super agradável, perfeito para ir com amigos. A calabresa acebolada é divina!', estrelas: 5, data: '1 mês atrás' },
        { nome: 'Rafael O.', texto: 'Chopp Ashby é outro nível. IPA Nirvana é sensacional. Voltarei com certeza.', estrelas: 5, data: '3 semanas atrás' },
        { nome: 'Fernanda L.', texto: 'Lugar muito bom, limpo e organizado. O chopp pilsen é o melhor que já tomei em Jaú.', estrelas: 4, data: '2 meses atrás' },
        { nome: 'Marcos T.', texto: 'Ótimas porções e cervejas. Preço justo pelo que é oferecido. Recomendo!', estrelas: 5, data: '1 mês atrás' },
        { nome: 'Juliana R.', texto: 'Fui pela primeira vez e adorei. O ambiente é lindo e o atendimento é muito atencioso.', estrelas: 5, data: '1 semana atrás' },
        { nome: 'Pedro H.', texto: 'Combo amigos vale muito a pena! Saímos satisfeitos e gastando pouco. Top demais.', estrelas: 4, data: '3 meses atrás' },
        { nome: 'Camila B.', texto: 'A polenta frita é viciante. Chopp Weiss muito bem servido. Nota 10!', estrelas: 5, data: '2 semanas atrás' },
    ];

    // === HELPERS ===
    function starSVG(filled) {
        return filled
            ? '<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'
            : '<svg viewBox="0 0 24 24" class="empty"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
    }

    // === STATUS & HORÁRIOS ===
    function checkStatus() {
        if (!currentSchedule) return;
        
        const now = new Date();
        const days = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
        const dayName = days[now.getDay()];
        const sched = currentSchedule[dayName];
        
        const badge = document.getElementById('statusBadge');
        if (!badge) return;
        const dot = badge.querySelector('.live-dot');

        let open = false;
        if (sched && sched.aberto) {
            const [oh, om] = sched.abre.split(':').map(Number);
            const [ch, cm] = sched.fecha.split(':').map(Number);
            const nowMins = now.getHours() * 60 + now.getMinutes();
            
            // Lógica para fechamento após meia-noite
            let closeMins = ch * 60 + cm;
            if (closeMins < oh * 60) closeMins += 1440; 
            
            open = nowMins >= oh * 60 + om && nowMins < closeMins;
        }

        if (open) {
            badge.className = 'badge badge-open';
            dot.className = 'live-dot green';
            badge.lastChild.textContent = ' Aberto agora';
        } else {
            badge.className = 'badge badge-closed';
            dot.className = 'live-dot red';
            badge.lastChild.textContent = ' Fechado agora';
        }
    }

    async function initHorarios() {
        onSnapshot(doc(db, "horarios", "config"), (doc) => {
            if (doc.exists()) {
                currentSchedule = doc.data();
                checkStatus();
                
                // Atualizar tabela de horários na seção Localização
                updateHorariosTable(currentSchedule);
            }
        });
    }

    function updateHorariosTable(data) {
        const rows = document.querySelectorAll('.horarios-row');
        const mapping = {
            0: 'domingo', 1: 'segunda', 2: 'terca', 3: 'quarta', 
            4: 'quinta', 5: 'sexta', 6: 'sabado'
        };

        // Como a tabela no HTML é manual, vamos atualizar pelo texto do dia
        rows.forEach(row => {
            const dayText = row.querySelector('.horarios-day').textContent.toLowerCase();
            let key = '';
            if (dayText.includes('domingo')) key = 'domingo';
            else if (dayText.includes('segunda')) key = 'segunda';
            else if (dayText.includes('terça')) key = 'terca';
            else if (dayText.includes('quarta')) key = 'quarta';
            else if (dayText.includes('quinta')) key = 'quinta';
            else if (dayText.includes('sexta')) key = 'sexta';
            else if (dayText.includes('sábado')) key = 'sabado';

            if (key && data[key]) {
                const timeEl = row.querySelector('.horarios-time');
                if (data[key].aberto) {
                    timeEl.textContent = `${data[key].abre} – ${data[key].fecha}`;
                    timeEl.classList.remove('closed');
                } else {
                    timeEl.textContent = 'Fechado';
                    timeEl.classList.add('closed');
                }
            }
        });
    }

    // === MEDIDORES AO VIVO ===
    function initMedidores() {
        onSnapshot(doc(db, "medidores", "atual"), (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                const movEl = document.getElementById('meterMovimento');
                const porEl = document.getElementById('meterPorcao');
                const choEl = document.getElementById('meterChopp');

                if (movEl) {
                    movEl.textContent = data.movimento;
                    movEl.className = `meter-value ${data.movimento === 'Lotado' ? 'red' : (data.movimento === 'Moderado' ? 'yellow' : 'green')}`;
                    movEl.parentElement.previousElementSibling.className = `meter-icon ${movEl.className.split(' ')[1]}`;
                }
                if (porEl) porEl.textContent = `~${data.espera_porcao} min`;
                if (choEl) choEl.textContent = `~${data.espera_chopp} min`;

                // Tempo de atualização
                const timeStr = data.ultima_atualizacao?.toDate() ? `Atualizado em ${data.ultima_atualizacao.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : 'Atualizado agora';
                document.querySelectorAll('.meter-updated').forEach(el => el.textContent = timeStr);
            }
        });
    }

    // === CARDÁPIO ===
    async function renderCardapio(category) {
        const grid = document.getElementById('cardapioGrid');
        if (!grid) return;

        // Mapeamento de categorias das abas para o Firestore
        let filterCats = [category];
        if (category === 'chopps') filterCats = ['chopps', 'chopps_descartaveis'];
        if (category === 'combos') filterCats = ['torres'];

        const q = query(collection(db, "cardapio"), where("categoria", "in", filterCats), where("ativo", "==", true));
        const querySnapshot = await getDocs(q);
        
        grid.innerHTML = '';
        let i = 0;

        querySnapshot.forEach((doc) => {
            const item = doc.data();
            const card = document.createElement('div');
            card.className = 'menu-card reveal revealed'; // Forçamos reveal aqui ou deixamos o engine cuidar
            card.style.transitionDelay = `${i * 50}ms`;

            // Formatação de Preços
            let priceHTML = '';
            const priceKeys = Object.keys(item.precos);
            if (priceKeys.length === 1) {
                priceHTML = `<span class="menu-card-price">R$ ${item.precos[priceKeys[0]].toFixed(2).replace('.', ',')}</span>`;
            } else {
                // Multi-preços
                priceHTML = '<div class="menu-card-prices-grid">';
                priceKeys.forEach(k => {
                    priceHTML += `<div class="price-tag"><strong>${k}:</strong> R$ ${item.precos[k].toFixed(2).replace('.', ',')}</div>`;
                });
                priceHTML += '</div>';
            }

            card.innerHTML = `
                <div class="menu-card-body">
                    <div class="menu-card-name">${item.nome} ${item.detalhe ? `<small>(${item.detalhe})</small>` : ''}</div>
                    ${priceHTML}
                    ${item.destaque ? '<span class="menu-card-badge">Destaque</span>' : ''}
                </div>
            `;
            grid.appendChild(card);
            i++;
        });
    }

    function initCardapioTabs() {
        const tabs = document.getElementById('cardapioTabs');
        if (!tabs) return;

        tabs.addEventListener('click', (e) => {
            const btn = e.target.closest('.tab-item');
            if (!btn) return;

            tabs.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            renderCardapio(btn.dataset.category);
        });

        renderCardapio('chopps');
    }

    // === REVIEWS CAROUSEL ===
    function renderReviews() {
        const track = document.getElementById('reviewsTrack');
        const starsContainer = document.getElementById('ratingStars');
        if (!track) return;

        if (starsContainer && !starsContainer.hasChildNodes()) {
            for (let i = 0; i < 5; i++) starsContainer.innerHTML += starSVG(true);
        }

        const allReviews = [...REVIEWS, ...REVIEWS];
        track.innerHTML = '';
        allReviews.forEach(r => {
            const card = document.createElement('div');
            card.className = 'review-card';
            const initials = r.nome.split(' ').map(w => w[0]).join('');
            let stars = '';
            for (let i = 0; i < 5; i++) stars += starSVG(i < r.estrelas);

            card.innerHTML = `
                <div class="review-header">
                    <div class="review-avatar">${initials}</div>
                    <div class="review-info">
                        <div class="review-name">${r.nome}</div>
                        <div class="review-date">${r.data}</div>
                    </div>
                </div>
                <div class="review-stars">${stars}</div>
                <div class="review-text">${r.texto}</div>
            `;
            track.appendChild(card);
        });

        let scrollPos = 0;
        let paused = false;
        function autoScroll() {
            if (!paused) {
                scrollPos += 0.5;
                if (scrollPos >= track.scrollWidth / 2) scrollPos = 0;
                track.scrollLeft = scrollPos;
            }
            requestAnimationFrame(autoScroll);
        }
        track.addEventListener('mouseenter', () => paused = true);
        track.addEventListener('mouseleave', () => paused = false);
        requestAnimationFrame(autoScroll);
    }

    // === INIT ===
    document.addEventListener('DOMContentLoaded', () => {
        initHorarios();
        initMedidores();
        initCardapioTabs();
        renderReviews();

        if (window.AshbyAnimations) {
            window.AshbyAnimations.init();
        }

        setInterval(checkStatus, 60000);
    });
})();
