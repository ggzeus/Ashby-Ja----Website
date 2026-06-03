import { db } from './firebase-config.js';
import {
    collection,
    doc,
    getDocs,
    onSnapshot,
    query,
    where
} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js';

(function() {
    'use strict';

    let currentSchedule = null;

    const REVIEWS = [
        { nome: 'Mariana C.', texto: 'O chope chega no ponto perfeito e o clima do lugar faz a gente querer ficar ate o ultimo papo da noite.', estrelas: 5, data: 'ha 1 semana' },
        { nome: 'Felipe R.', texto: 'Ambiente bonito, atendimento atento e uma experiencia muito acima do comum para quem gosta de cerveja de verdade.', estrelas: 5, data: 'ha 2 semanas' },
        { nome: 'Ana Paula S.', texto: 'Lugar ideal para encontrar amigos. Tudo parece pensado com cuidado, do servico aos petiscos.', estrelas: 5, data: 'ha 3 semanas' },
        { nome: 'Caio M.', texto: 'A IPA Nirvana servida na Ashby tem presenca. Vale a visita so pela experiencia da caneca bem tirada.', estrelas: 5, data: 'ha 1 mes' },
        { nome: 'Julia T.', texto: 'Da fachada ao atendimento, a noite inteira passa sensacao de qualidade e acolhimento.', estrelas: 4, data: 'ha 1 mes' },
        { nome: 'Bruno L.', texto: 'A melhor opcao para quem quer reunir a turma em Jau sem cair em um lugar generico.', estrelas: 5, data: 'ha 5 dias' }
    ];

    function starSVG(filled) {
        return filled
            ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'
            : '<svg viewBox="0 0 24 24" class="empty" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
    }

    function formatPrice(value) {
        return `R$ ${Number(value).toFixed(2).replace('.', ',')}`;
    }

    function setMovementTone(value) {
        if (!value) return '';
        const normalized = String(value).toLowerCase();
        if (normalized.includes('lotado')) return 'warm';
        if (normalized.includes('moderado')) return 'gold';
        return 'green';
    }

    function applyTone(element, tone) {
        if (!element) return;
        element.dataset.tone = tone || '';
    }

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

        if (sched?.aberto) {
            const [openHour, openMinute] = sched.abre.split(':').map(Number);
            const [closeHour, closeMinute] = sched.fecha.split(':').map(Number);
            const nowMinutes = now.getHours() * 60 + now.getMinutes();
            const opening = openHour * 60 + openMinute;
            let closing = closeHour * 60 + closeMinute;

            if (closing < opening) closing += 1440;

            open = nowMinutes >= opening && nowMinutes < closing;
        }

        badge.className = `badge ${open ? 'badge-live' : 'badge-neutral'}`;
        badge.innerHTML = `
            <span class="live-dot ${open ? 'green' : 'red'}"></span>
            ${open ? 'Aberto agora' : 'Fechado agora'}
        `;
        if (dot) dot.className = `live-dot ${open ? 'green' : 'red'}`;
    }

    function updateHorariosTable(data) {
        const rows = document.querySelectorAll('.horarios-row');
        rows.forEach((row) => {
            const dayText = row.querySelector('.horarios-day')?.textContent?.trim().toLowerCase();
            const timeEl = row.querySelector('.horarios-time');
            if (!dayText || !timeEl) return;

            const key = dayText.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            const schedule = data[key];
            if (!schedule) return;

            if (schedule.aberto) {
                timeEl.textContent = `${schedule.abre} - ${schedule.fecha}`;
                timeEl.classList.remove('closed');
            } else {
                timeEl.textContent = 'Fechado';
                timeEl.classList.add('closed');
            }
        });
    }

    function initHorarios() {
        try {
            onSnapshot(doc(db, 'horarios', 'config'), (snapshot) => {
                if (!snapshot.exists()) return;
                currentSchedule = snapshot.data();
                updateHorariosTable(currentSchedule);
                checkStatus();
            });
        } catch (error) {
            console.error('Nao foi possivel carregar horarios.', error);
        }
    }

    function initMedidores() {
        try {
            onSnapshot(doc(db, 'medidores', 'atual'), (snapshot) => {
                if (!snapshot.exists()) return;
                const data = snapshot.data();

                const movement = document.getElementById('meterMovimento');
                const beer = document.getElementById('meterChopp');
                const kitchen = document.getElementById('meterPorcao');

                if (movement) {
                    movement.textContent = data.movimento || 'Tranquilo';
                    applyTone(movement, setMovementTone(data.movimento));
                }
                if (beer) {
                    beer.textContent = `~${data.espera_chopp ?? 5} min`;
                    applyTone(beer, 'green');
                }
                if (kitchen) {
                    kitchen.textContent = `~${data.espera_porcao ?? 25} min`;
                    applyTone(kitchen, 'gold');
                }
            });
        } catch (error) {
            console.error('Nao foi possivel carregar medidores.', error);
        }
    }

    function buildCardMarkup(item, category) {
        const priceKeys = Object.keys(item.precos || {});
        const hasSinglePrice = priceKeys.length === 1;
        const description = item.descricao || item.detalhe || 'Selecionado para acompanhar noites longas e boas conversas.';
        const categoryLabel = category === 'chopps' ? 'Chope em destaque' : category === 'porcoes' ? 'Para compartilhar' : category === 'bebidas' ? 'Selecao da casa' : 'Momento Ashby';

        let priceHTML = '<span class="menu-card-price">Consulte</span>';

        if (priceKeys.length > 0 && hasSinglePrice) {
            priceHTML = `<span class="menu-card-price">${formatPrice(item.precos[priceKeys[0]])}</span>`;
        } else if (priceKeys.length > 1) {
            priceHTML = '<div class="menu-card-prices-grid">';
            priceKeys.forEach((key) => {
                priceHTML += `<div class="price-tag"><strong>${key}</strong><span>${formatPrice(item.precos[key])}</span></div>`;
            });
            priceHTML += '</div>';
        }

        return `
            <div class="menu-card-top">
                <span class="menu-card-kicker">${item.destaque ? 'Mais pedido' : categoryLabel}</span>
                ${item.destaque ? '<span class="menu-card-badge">Ashby pick</span>' : ''}
            </div>
            <div class="menu-card-body">
                <h3 class="menu-card-name">
                    ${item.nome}
                    ${item.detalhe ? `<small>${item.detalhe}</small>` : ''}
                </h3>
                <p class="menu-card-desc">${description}</p>
            </div>
            <div class="menu-card-footer">
                ${priceHTML}
            </div>
        `;
    }

    async function renderCardapio(category) {
        const grid = document.getElementById('cardapioGrid');
        if (!grid) return;

        const filters = category === 'chopps'
            ? ['chopps', 'chopps_descartaveis']
            : category === 'combos'
                ? ['torres']
                : [category];

        grid.innerHTML = '';

        try {
            const cardapioQuery = query(
                collection(db, 'cardapio'),
                where('categoria', 'in', filters),
                where('ativo', '==', true)
            );

            const snapshot = await getDocs(cardapioQuery);
            let index = 0;

            snapshot.forEach((itemDoc) => {
                const item = itemDoc.data();
                const card = document.createElement('article');
                card.className = 'menu-card reveal revealed';
                card.style.transitionDelay = `${index * 60}ms`;
                card.innerHTML = buildCardMarkup(item, category);
                grid.appendChild(card);
                index += 1;
            });

            if (!snapshot.size) {
                grid.innerHTML = `
                    <article class="menu-card reveal revealed">
                        <div class="menu-card-top">
                            <span class="menu-card-kicker">Em atualizacao</span>
                        </div>
                        <div class="menu-card-body">
                            <h3 class="menu-card-name">Novidades a caminho</h3>
                            <p class="menu-card-desc">Estamos preparando a proxima selecao do cardapio. Fale com a equipe pelo WhatsApp para ver o menu completo.</p>
                        </div>
                    </article>
                `;
            }
        } catch (error) {
            console.error('Nao foi possivel carregar o cardapio.', error);
            grid.innerHTML = `
                <article class="menu-card reveal revealed">
                    <div class="menu-card-top">
                        <span class="menu-card-kicker">Indisponivel agora</span>
                    </div>
                    <div class="menu-card-body">
                        <h3 class="menu-card-name">Cardapio em sincronizacao</h3>
                        <p class="menu-card-desc">Use o botao de reserva para falar com a equipe e receber as opcoes atualizadas.</p>
                    </div>
                </article>
            `;
        }
    }

    function initCardapioTabs() {
        const tabs = document.getElementById('cardapioTabs');
        if (!tabs) return;

        tabs.addEventListener('click', (event) => {
            const button = event.target.closest('.tab-item');
            if (!button) return;

            tabs.querySelectorAll('.tab-item').forEach((item) => item.classList.remove('active'));
            button.classList.add('active');
            renderCardapio(button.dataset.category);
        });

        renderCardapio('chopps');
    }

    function renderReviews() {
        const track = document.getElementById('reviewsTrack');
        const starsContainer = document.getElementById('ratingStars');
        const ratingBig = document.getElementById('ratingBig');
        if (!track || !starsContainer) return;

        starsContainer.innerHTML = Array.from({ length: 5 }, () => starSVG(true)).join('');
        if (ratingBig) ratingBig.textContent = '4.9';

        const reviewSet = [...REVIEWS, ...REVIEWS];
        track.innerHTML = '';

        reviewSet.forEach((review) => {
            const card = document.createElement('article');
            const initials = review.nome.split(' ').map((part) => part[0]).join('').slice(0, 2);
            const stars = Array.from({ length: 5 }, (_, index) => starSVG(index < review.estrelas)).join('');

            card.className = 'review-card';
            card.innerHTML = `
                <div class="review-header">
                    <div class="review-avatar">${initials}</div>
                    <div>
                        <div class="review-name">${review.nome}</div>
                        <div class="review-date">${review.data}</div>
                    </div>
                </div>
                <div class="review-stars">${stars}</div>
                <p class="review-text">${review.texto}</p>
            `;

            track.appendChild(card);
        });

        let scrollPosition = 0;
        let paused = false;

        const animate = () => {
            if (!paused) {
                scrollPosition += 0.35;
                if (scrollPosition >= track.scrollWidth / 2) scrollPosition = 0;
                track.scrollLeft = scrollPosition;
            }
            window.requestAnimationFrame(animate);
        };

        track.addEventListener('mouseenter', () => { paused = true; });
        track.addEventListener('mouseleave', () => { paused = false; });

        window.requestAnimationFrame(animate);
    }

    document.addEventListener('DOMContentLoaded', () => {
        initHorarios();
        initMedidores();
        initCardapioTabs();
        renderReviews();

        if (window.AshbyAnimations) {
            window.AshbyAnimations.init();
        }

        window.setInterval(checkStatus, 60000);
    });
})();
