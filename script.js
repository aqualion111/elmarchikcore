// 1. ПЛЕЕР (без кнопки стоп)
const playlist = [
    { title: "Chill Vibe #1", file: "chill1.mp3" },
    { title: "Night Lo-Fi #2", file: "chill2.mp3" },
    { title: "Relax Beat #3", file: "chill3.mp3" }
];
let currentTrack = 0;
const music = document.getElementById('bg-music');
const trackName = document.getElementById('track-name');

if (music) {
    music.volume = 0.4;

    function loadTrack(index) {
        currentTrack = (index + playlist.length) % playlist.length;
        music.src = playlist[currentTrack].file;
        trackName.innerText = playlist[currentTrack].title;
    }

    loadTrack(0);

    document.getElementById('next-btn').addEventListener('click', () => {
        loadTrack(currentTrack + 1);
        music.play();
    });

    document.getElementById('prev-btn').addEventListener('click', () => {
        loadTrack(currentTrack - 1);
        music.play();
    });

    music.addEventListener('ended', () => {
        loadTrack(currentTrack + 1);
        music.play();
    });

    document.getElementById('volume-slider').addEventListener('input', (e) => {
        music.volume = e.target.value;
    });

    document.querySelectorAll('video').forEach(vid => {
        vid.addEventListener('play', () => {
            music.pause();
        });
    });
}

// 2. УБЕГАЮЩАЯ КНОПКА И ЛАЙК (с твоим текстом)
const runawayBtn = document.getElementById('runaway-btn');
const excuses = [
    "Бич",
    "Пытайся дальше чмо",
    "Ошибка 404: фанаты не найдены",
    "Пирожки заебок были",
    "Опа братанчик ты шо тоже тут?"
];

if (runawayBtn) {
    function moveButton() {
        const x = Math.random() * 260 - 130;
        const y = Math.random() * 140 - 70;
        runawayBtn.style.transform = `translate(${x}px, ${y}px)`;
        runawayBtn.innerText = excuses[Math.floor(Math.random() * excuses.length)];
    }
    runawayBtn.addEventListener('mouseover', moveButton);
    runawayBtn.addEventListener('click', moveButton);
}

const likeBtn = document.getElementById('like-btn');
if (likeBtn) {
    likeBtn.addEventListener('click', () => {
        document.getElementById('certificate-box').classList.remove('hidden');
    });
}

// 3. ГОЛОСОВАНИЕ (1 ГОЛОС НА ЧЕЛОВЕКА)
const voteCards = document.querySelectorAll('.vote-card');
let myChoice = localStorage.getItem('elmar_my_vote') || null;

function updateVotesUI() {
    voteCards.forEach(card => {
        const key = card.getAttribute('data-vote');
        const span = card.querySelector('.vote-count');
        const baseCount = parseInt(localStorage.getItem('vote_' + key) || '0');
        span.innerText = baseCount;

        if (myChoice === key) {
            card.classList.add('voted-active');
        } else {
            card.classList.remove('voted-active');
        }
    });
}
updateVotesUI();

voteCards.forEach(card => {
    card.addEventListener('click', () => {
        const key = card.getAttribute('data-vote');
        if (myChoice === key) return;

        if (myChoice) {
            const prevVal = Math.max(0, parseInt(localStorage.getItem('vote_' + myChoice) || '1') - 1);
            localStorage.setItem('vote_' + myChoice, prevVal);
        }

        const newVal = parseInt(localStorage.getItem('vote_' + key) || '0') + 1;
        localStorage.setItem('vote_' + key, newVal);
        myChoice = key;
        localStorage.setItem('elmar_my_vote', key);
        updateVotesUI();
    });
});

// 4. СТЕНА ПОЧЕТА
// 4. СТЕНА ПОЧЕТА (с аватарками и удалением комментов)
const wallList = document.getElementById('wall-list');
const wallSend = document.getElementById('wall-send');
if (wallList && wallSend) {
    let savedPosts = JSON.parse(localStorage.getItem('elmar_wall') || '[]');

    function renderWall() {
        const user = JSON.parse(localStorage.getItem('elmar_user_profile') || 'null');
        wallList.innerHTML = savedPosts.length ? '' : '<div class="wall-empty">Пока пусто. Напиши первый вердикт!</div>';
        
        savedPosts.forEach((p, index) => {
            const div = document.createElement('div');
            div.className = 'wall-item';
            const avaHtml = p.ava ? `<img src="${p.ava}" class="comment-ava">` : '';
            // Кнопка удаления доступна автору коммента или если коммент написан без аккаунта
            const canDelete = !p.uid || (user && user.uid === p.uid);
            const delBtnHtml = canDelete ? `<button class="del-comment-btn" data-idx="${index}" title="Удалить">✕</button>` : '';

            div.innerHTML = `
                <div class="comment-body">${avaHtml}<b>${p.name}:</b> <span>${p.text}</span></div>
                ${delBtnHtml}
            `;
            wallList.appendChild(div);
        });
    }
    renderWall();

    wallList.addEventListener('click', (e) => {
        const delBtn = e.target.closest('.del-comment-btn');
        if (!delBtn) return;
        const idx = parseInt(delBtn.getAttribute('data-idx'));
        savedPosts.splice(idx, 1);
        localStorage.setItem('elmar_wall', JSON.stringify(savedPosts));
        renderWall();
    });

    wallSend.addEventListener('click', () => {
        const user = JSON.parse(localStorage.getItem('elmar_user_profile') || 'null');
        const name = document.getElementById('wall-name').value.trim() || (user ? user.nick : "Аноним");
        const text = document.getElementById('wall-text').value.trim();
        if (!text) return;

        savedPosts.unshift({
            name,
            text,
            ava: user ? user.ava : '',
            uid: user ? user.uid : null
        });
        localStorage.setItem('elmar_wall', JSON.stringify(savedPosts));
        document.getElementById('wall-text').value = '';
        renderWall();
    });
}


// 5. МОДАЛКА АНАПА 2010 И ЗАГОЛОВОК (с твоим текстом)
const title = document.getElementById('animated-title');
const anapaModal = document.getElementById('anapa-modal');
const returnPhrases = [
    "Интересны вопросы с ним? Читайте ниже.",
    "2К червяк",
    "Погоняло танцор"
];

document.addEventListener('visibilitychange', () => {
    if (!document.hidden && title) {
        title.innerText = returnPhrases[Math.floor(Math.random() * returnPhrases.length)];
        title.classList.remove('glitch-pop');
        void title.offsetWidth;
        title.classList.add('glitch-pop');
    }
});

document.getElementById('anapa-btn')?.addEventListener('click', () => anapaModal.classList.remove('hidden'));
document.getElementById('close-modal')?.addEventListener('click', () => anapaModal.classList.add('hidden'));
anapaModal?.addEventListener('click', (e) => { if (e.target === anapaModal) anapaModal.classList.add('hidden'); });
