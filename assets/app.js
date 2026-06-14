// ============================================
// app.js — Juego de Cartas: Relaciona Columnas
// Gemini: La IA de Google al Servicio de tu Vida
// Arrastra cada ejemplo con su descripción
// ICATHI 4.0
// ============================================

const PAIRS = [
    {
        id: 0,
        left: 'Dame una receta de cocina saludable',
        right: 'Prompt simple sin estructura específica'
    },
    {
        id: 1,
        left: 'Actúa como un chef profesional con 10 años de experiencia en cocina saludable',
        right: 'Define solo el ROL, sin instrucción ni contexto'
    },
    {
        id: 2,
        left: 'Para una persona que nunca ha cocinado y quiere aprender desde cero',
        right: 'Aporta solo el CONTEXTO del problema'
    },
    {
        id: 3,
        left: 'Entrégalo en formato lista con ingredientes, cantidades y paso a paso',
        right: 'Indica solo el FORMATO de salida (Ejecución)'
    },
    {
        id: 4,
        left: 'Genera una imagen 4K de un platillo saludable con luz natural, estilo fotorrealista, formato horizontal',
        right: 'Prompt detallado para Nano Banana'
    },
    {
        id: 5,
        left: 'Revisa mi Gmail y mi calendario para encontrar un horario libre para cocinar esta semana',
        right: 'Prompt que integra el ecosistema Google'
    },
    {
        id: 6,
        left: 'Escribe un artículo de 500 palabras sobre alimentación saludable para jóvenes universitarios',
        right: 'Instrucción clara pero sin Rol ni Contexto explícitos'
    },
    {
        id: 7,
        left: 'Haz algo sobre comida',
        right: 'Prompt vago que genera respuestas genéricas'
    },
    {
        id: 8,
        left: 'Actúa como nutricionista. Necesito un plan de comidas semanal para alguien que hace ejercicio 3 veces por semana. Entrégalo en tabla con desayuno, comida y cena.',
        right: 'Prompt completo con estructura RICE'
    },
    {
        id: 9,
        left: 'Busca en Google información actualizada sobre los beneficios de la dieta mediterránea y resúmelos en 5 puntos',
        right: 'Prompt con grounding de búsqueda'
    }
];

// ── State ──────────────────────────────────────
let state = {
    matched: new Set(),
    selectedLeft: null,
    score: 0,
    wrongAttempts: 0,
    totalPairs: PAIRS.length,
    leftOrder: [],
    rightOrder: [],
    gameStarted: false
};

// ── DOM refs ───────────────────────────────────
const mainEl       = document.getElementById('quiz-main');
const progressFill = document.getElementById('progress-fill');
const progressPct  = document.getElementById('progress-pct');
const scoreDisplay = document.getElementById('score-display');
const scoreLabel   = document.getElementById('score-label');

// ── Helpers ────────────────────────────────────
function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function updateProgress() {
    const pct = state.totalPairs > 0
        ? Math.round((state.matched.size / state.totalPairs) * 100)
        : 0;
    progressFill.style.width = pct + '%';
    progressPct.textContent = pct + '%';
}

function updateScore() {
    scoreDisplay.textContent = state.score;
}

// ── Screens ────────────────────────────────────
function renderWelcome() {
    mainEl.innerHTML = `
        <div class="welcome-card">
            <span class="welcome-icon">🃏</span>
            <h1>Relaciona las Cartas</h1>
            <div class="subtitle">Gemini: La IA de Google al Servicio de tu Vida</div>
            <p>Arrastra cada <strong>ejemplo de prompt</strong> (columna izquierda) hacia su <strong>descripción correcta</strong> (columna derecha) para formar pares.</p>
            <ul class="rules">
                <li>${state.totalPairs} pares para relacionar — 10 puntos cada acierto</li>
                <li>Cada error resta 10 puntos — ¡intenta hasta acertar!</li>
                <li>Arrastra la carta de la izquierda sobre su correspondiente de la derecha</li>
                <li>También puedes <strong>clic en izquierda → clic en derecha</strong> para emparejar</li>
                <li>Algunas cartas son similares ¡observa con atención!</li>
            </ul>
            <button class="btn-primary" onclick="startGame()">Comenzar juego</button>
        </div>
    `;
    progressFill.style.width = '0%';
    progressPct.textContent = '0%';
    scoreDisplay.textContent = '0';
}

function startGame() {
    const ids = PAIRS.map(p => p.id);
    state.matched = new Set();
    state.selectedLeft = null;
    state.score = 0;
    state.wrongAttempts = 0;
    state.leftOrder = shuffle(ids);
    state.rightOrder = shuffle(ids);
    state.gameStarted = true;
    updateScore();
    renderBoard();
}

function renderBoard() {
    const half = Math.ceil(PAIRS.length / 2);

    const leftCol1 = state.leftOrder.slice(0, half);
    const leftCol2 = state.leftOrder.slice(half);
    const rightCol1 = state.rightOrder.slice(0, half);
    const rightCol2 = state.rightOrder.slice(half);

    function renderLeftCards(ids) {
        return ids.map(id => {
            const pair = PAIRS[id];
            const matched = state.matched.has(id);
            return `
                <div class="card card-left ${matched ? 'card-matched' : ''}"
                     data-id="${id}"
                     draggable="${!matched}"
                     ondragstart="onDragStart(event)"
                     onclick="onLeftClick(this)">
                    <div class="card-number">${id + 1}</div>
                    <div class="card-content">${pair.left}</div>
                    ${matched ? '<div class="card-check">✓</div>' : '<div class="card-drag-hint">⋮⋮</div>'}
                </div>
            `;
        }).join('');
    }

    function renderRightCards(ids) {
        return ids.map(id => {
            const pair = PAIRS[id];
            const matched = state.matched.has(id);
            return `
                <div class="card card-right ${matched ? 'card-matched' : ''}"
                     data-id="${id}"
                     ondragover="onDragOver(event)"
                     ondrop="onDrop(event)"
                     onclick="onRightClick(this)">
                    <div class="card-content">${pair.right}</div>
                    ${matched ? '<div class="card-check">✓</div>' : ''}
                </div>
            `;
        }).join('');
    }

    mainEl.innerHTML = `
        <div class="board-header">
            <span class="board-col-title left-title">📝 Ejemplos de Prompt</span>
            <span class="board-col-title right-title">📌 Categoría</span>
        </div>
        <div class="board">
            <div class="column col-left-1">${renderLeftCards(leftCol1)}</div>
            <div class="column col-left-2">${renderLeftCards(leftCol2)}</div>
            <div class="column-spacer"></div>
            <div class="column col-right-1">${renderRightCards(rightCol1)}</div>
            <div class="column col-right-2">${renderRightCards(rightCol2)}</div>
        </div>
        <div class="board-status" id="board-status"></div>
    `;

    updateProgress();

    if (state.matched.size === state.totalPairs) {
        setTimeout(renderResults, 500);
    }
}

// ── Drag and Drop ──────────────────────────────
function onDragStart(e) {
    const card = e.target.closest('.card-left');
    if (!card || card.classList.contains('card-matched')) {
        e.preventDefault();
        return;
    }
    e.dataTransfer.setData('text/plain', card.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
    card.classList.add('dragging');
    setTimeout(() => card.classList.remove('dragging'), 0);
}

function onDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const card = e.target.closest('.card-right');
    if (card && !card.classList.contains('card-matched')) {
        card.classList.add('drag-over');
    }
}

document.addEventListener('dragend', () => {
    document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
});

function onDrop(e) {
    e.preventDefault();
    const rightCard = e.target.closest('.card-right');
    if (!rightCard || rightCard.classList.contains('card-matched')) return;
    rightCard.classList.remove('drag-over');

    const leftId = parseInt(e.dataTransfer.getData('text/plain'));
    const rightId = parseInt(rightCard.dataset.id);
    tryMatch(leftId, rightId);
}

// ── Click matching (mobile fallback) ──────────
function onLeftClick(el) {
    if (el.classList.contains('card-matched')) return;

    // Deselect previous
    document.querySelectorAll('.card-left.selected').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    state.selectedLeft = parseInt(el.dataset.id);

    // Clear status
    document.getElementById('board-status').innerHTML = '';
}

function onRightClick(el) {
    if (state.selectedLeft === null) return;
    if (el.classList.contains('card-matched')) return;

    const leftId = state.selectedLeft;
    const rightId = parseInt(el.dataset.id);

    // Deselect
    document.querySelectorAll('.card-left.selected').forEach(c => c.classList.remove('selected'));
    state.selectedLeft = null;

    tryMatch(leftId, rightId);
}

// ── Match logic ────────────────────────────────
function tryMatch(leftId, rightId) {
    if (state.matched.has(leftId) || state.matched.has(rightId)) return;
    if (leftId === rightId) {
        // Correct match!
        state.matched.add(leftId);
        state.score += 10;
        updateScore();
        updateProgress();

        // Animate both cards
        const leftCard = document.querySelector(`.card-left[data-id="${leftId}"]`);
        const rightCard = document.querySelector(`.card-right[data-id="${rightId}"]`);
        if (leftCard) {
            leftCard.classList.remove('card-wrong', 'shake');
            leftCard.classList.add('card-matched', 'card-correct-flash');
        }
        if (rightCard) {
            rightCard.classList.remove('card-wrong', 'shake');
            rightCard.classList.add('card-matched', 'card-correct-flash');
        }

        showStatus('✅', '¡Correcto! +10 puntos', 'correct');

        setTimeout(() => {
            document.querySelectorAll('.card-correct-flash').forEach(c => c.classList.remove('card-correct-flash'));
        }, 600);

        // Re-render board after all matched
        if (state.matched.size === state.totalPairs) {
            setTimeout(renderResults, 800);
        }
    } else {
        // Wrong match!
        const leftCard = document.querySelector(`.card-left[data-id="${leftId}"]`);
        const rightCard = document.querySelector(`.card-right[data-id="${rightId}"]`);
        if (leftCard) leftCard.classList.add('shake');
        if (rightCard) rightCard.classList.add('shake', 'card-wrong');

        state.score -= 10;
        state.wrongAttempts++;
        updateScore();
        showStatus('❌', 'Incorrecto, intenta de nuevo  −10 puntos', 'wrong');

        setTimeout(() => {
            if (leftCard) leftCard.classList.remove('shake');
            if (rightCard) rightCard.classList.remove('shake', 'card-wrong');
        }, 600);
    }
}

function showStatus(icon, text, type) {
    const el = document.getElementById('board-status');
    el.innerHTML = `<span class="status-${type}">${icon} ${text}</span>`;
    el.className = 'board-status visible';
    clearTimeout(el._timeout);
    el._timeout = setTimeout(() => { el.className = 'board-status'; }, 2000);
}

// ── Results ────────────────────────────────────
function renderResults() {
    const total = state.totalPairs;
    const score = state.score;
    const maxScore = 100;
    const pct = Math.round(Math.max(0, Math.min(score, maxScore)) / maxScore * 100);

    let bigIcon, message, stars;
    if (pct === 100) {
        stars = '★★★★★';
        message = '¡Perfecto! Identificaste correctamente todos los tipos de prompt. Estás listo para tu práctica.';
        bigIcon = '🏆';
    } else if (pct >= 80) {
        stars = '★★★★☆';
        message = '¡Excelente! Revisa los pares que fallaste para distinguir mejor entre ROL, CONTEXTO, EJECUCIÓN y RICE completo.';
        bigIcon = '🎉';
    } else if (pct >= 60) {
        stars = '★★★☆☆';
        message = 'Bien. Te recomendamos repasar los elementos de la estructura RICE y los tipos de prompt antes de la práctica.';
        bigIcon = '👍';
    } else if (pct >= 40) {
        stars = '★★☆☆☆';
        message = 'Necesitas repasar. Vuelve a revisar los materiales sobre Gemini, RICE y cómo estructurar prompts.';
        bigIcon = '📖';
    } else {
        stars = '★☆☆☆☆';
        message = 'Te sugerimos estudiar nuevamente los recursos de la unidad. Identifica las diferencias entre cada elemento de un prompt.';
        bigIcon = '💪';
    }

    progressFill.style.width = '100%';
    progressPct.textContent = '100%';

    mainEl.innerHTML = `
        <div class="results-card">
            <span class="big-icon">${bigIcon}</span>
            <h2>Resultados</h2>
            <div class="results-sub">Relaciona las Cartas · Gemini</div>
            <div class="score-display">
                <div class="score-item">
                    <span class="num green">${state.matched.size}</span>
                    <span class="label">Pares acertados</span>
                </div>
                <div class="score-item">
                    <span class="num red">${state.wrongAttempts}</span>
                    <span class="label">Intentos fallidos</span>
                </div>
                <div class="score-item">
                    <span class="num blue">${Math.max(0, score)}</span>
                    <span class="label">Puntos / ${maxScore}</span>
                </div>
            </div>
            <div class="stars-row">
                ${stars.split('').map((s, i) =>
                    `<span class="${s === '★' ? 'star-filled' : 'star-empty'}">${s}</span>`
                ).join('')}
            </div>
            <div class="results-message">${message}</div>
            <div class="results-actions">
                <button class="btn-primary" onclick="startGame()">Volver a jugar</button>
                <button class="btn-secondary" onclick="showWelcome()">Inicio</button>
            </div>
        </div>
    `;
}

function showWelcome() {
    state.matched = new Set();
    state.selectedLeft = null;
    state.score = 0;
    state.wrongAttempts = 0;
    state.gameStarted = false;
    renderWelcome();
}

// ── Init ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', renderWelcome);
