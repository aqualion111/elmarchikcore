const music = document.getElementById('bg-music');
const muteBtn = document.getElementById('mute-btn');
const volumeSlider = document.getElementById('volume-slider');

if (music) {
    music.volume = 0.5;
    muteBtn.addEventListener('click', () => {
        if (music.paused) {
            music.play();
            muteBtn.innerText = '⏸';
        } else {
            music.pause();
            muteBtn.innerText = '▶️';
        }
    });
    volumeSlider.addEventListener('input', () => {
        music.volume = volumeSlider.value;
    });
}

// 2. ХРАНИЛИЩЕ РЕАКЦИЙ И КОММЕНТОВ
const galleryGrid = document.getElementById('gallery-grid');
let reactionsDB = JSON.parse(localStorage.getItem('elmar_photo_reactions') || '{}');
let myReactions = JSON.parse(localStorage.getItem('elmar_my_photo_reacts') || '{}');
let commentsDB = JSON.parse(localStorage.getItem('elmar_photo_comments') || '{}');

function saveSocial() {
    localStorage.setItem('elmar_photo_reactions', JSON.stringify(reactionsDB));
    localStorage.setItem('elmar_my_photo_reacts', JSON.stringify(myReactions));
    localStorage.setItem('elmar_photo_comments', JSON.stringify(commentsDB));
}

function getPhotoStats(photoId) {
    if (!reactionsDB[photoId]) {
        reactionsDB[photoId] = { like: 0, dislike: 0, fire: 0, skull: 0, clown: 0, heart: 0 };
    }
    if (!commentsDB[photoId]) {
        commentsDB[photoId] = [];
    }
    return { reacts: reactionsDB[photoId], comments: commentsDB[photoId] };
}

function toggleReaction(photoId, type) {
    const stats = getPhotoStats(photoId);
    const userKey = `${photoId}_${type}`;

    if (myReactions[userKey]) {
        stats.reacts[type] = Math.max(0, (stats.reacts[type] || 1) - 1);
        delete myReactions[userKey];
    } else {
        stats.reacts[type] = (stats.reacts[type] || 0) + 1;
        myReactions[userKey] = true;
    }
    saveSocial();
    refreshAllCardsUI();
    if (activePhotoId === photoId) refreshLightboxUI(photoId);
}

function refreshAllCardsUI() {
    document.querySelectorAll('.photo-card').forEach(card => {
        const pid = card.getAttribute('data-id');
        const stats = getPhotoStats(pid);

        card.querySelectorAll('.react-btn').forEach(btn => {
            const type = btn.getAttribute('data-type');
            btn.querySelector('.r-count').innerText = stats.reacts[type] || 0;
            btn.classList.toggle('active-react', !!myReactions[`${pid}_${type}`]);
        });

        const cCount = card.querySelector('.c-count');
        if (cCount) cCount.innerText = stats.comments.length;
    });
}
// 3. ЛАЙТБОКС С КОММЕНТАРИЯМИ
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCaption = document.getElementById('lb-caption');
const lbCommentsList = document.getElementById('lb-comments-list');
let currentIndex = 0;
let activePhotoId = null;

function getCards() {
    return Array.from(document.querySelectorAll('.photo-card'));
}

function refreshLightboxUI(photoId) {
    const stats = getPhotoStats(photoId);

    document.querySelectorAll('#lb-reactions .react-btn').forEach(btn => {
        const type = btn.getAttribute('data-type');
        btn.querySelector('.r-count').innerText = stats.reacts[type] || 0;
        btn.classList.toggle('active-react', !!myReactions[`${photoId}_${type}`]);
    });

    lbCommentsList.innerHTML = stats.comments.length
        ? ''
        : '<div class="wall-empty">Комментов пока нет. Напиши первым!</div>';

    stats.comments.forEach(c => {
        const div = document.createElement('div');
        div.className = 'lb-comment-item';
        div.innerHTML = `<b>${c.name}:</b> <span>${c.text}</span>`;
        lbCommentsList.appendChild(div);
    });
}

    lbCommentsList.innerHTML = stats.comments.length
        ? ''
        : '<div class="wall-empty">Комментов пока нет. Напиши первым!</div>';

    const user = JSON.parse(localStorage.getItem('elmar_user_profile') || 'null');
    stats.comments.forEach((c, idx) => {
        const div = document.createElement('div');
        div.className = 'lb-comment-item';
        const avaHtml = c.ava ? `<img src="${c.ava}" class="comment-ava">` : '';
        const canDelete = !c.uid || (user && user.uid === c.uid);
        const delBtnHtml = canDelete ? `<button class="del-comment-btn" data-idx="${idx}" title="Удалить">✕</button>` : '';

        div.innerHTML = `
            <div class="comment-body">${avaHtml}<b>${c.name}:</b> <span>${c.text}</span></div>
            ${delBtnHtml}
        `;
        lbCommentsList.appendChild(div);
    });


lbCommentsList.addEventListener('click', (e) => {
    const delBtn = e.target.closest('.del-comment-btn');
    if (!delBtn || !activePhotoId) return;
    const idx = parseInt(delBtn.getAttribute('data-idx'));
    const stats = getPhotoStats(activePhotoId);
    stats.comments.splice(idx, 1);
    saveSocial();
    refreshLightboxUI(activePhotoId);
    refreshAllCardsUI();
});

function openLightbox(index) {
    const cards = getCards();
    currentIndex = (index + cards.length) % cards.length;
    const card = cards[currentIndex];
    activePhotoId = card.getAttribute('data-id');

    lbImg.src = card.querySelector('img').src;
    lbCaption.innerText = card.getAttribute('data-caption');
    refreshLightboxUI(activePhotoId);
    lightbox.classList.remove('hidden');
}

galleryGrid.addEventListener('click', (e) => {
    const reactBtn = e.target.closest('.react-btn');
    const card = e.target.closest('.photo-card');
    if (!card) return;

    if (reactBtn) {
        e.stopPropagation();
        toggleReaction(card.getAttribute('data-id'), reactBtn.getAttribute('data-type'));
        return;
    }

    openLightbox(getCards().indexOf(card));
});

document.getElementById('lb-reactions').addEventListener('click', (e) => {
    const reactBtn = e.target.closest('.react-btn');
    if (!reactBtn || !activePhotoId) return;
    toggleReaction(activePhotoId, reactBtn.getAttribute('data-type'));
});

document.getElementById('lb-comment-send').addEventListener('click', () => {
    if (!activePhotoId) return;
    const user = JSON.parse(localStorage.getItem('elmar_user_profile') || 'null');
    const nameInput = document.getElementById('lb-comment-name');
    const textInput = document.getElementById('lb-comment-text');
    const name = nameInput.value.trim() || (user ? user.nick : 'Аноним');
    const text = textInput.value.trim();
    if (!text) return;

    const stats = getPhotoStats(activePhotoId);
    stats.comments.push({
        name,
        text,
        ava: user ? user.ava : '',
        uid: user ? user.uid : null
    });
    saveSocial();

    textInput.value = '';
    refreshLightboxUI(activePhotoId);
    refreshAllCardsUI();
});

document.getElementById('lb-comment-send').addEventListener('click', () => {
    if (!activePhotoId) return;
    const nameInput = document.getElementById('lb-comment-name');
    const textInput = document.getElementById('lb-comment-text');
    const name = nameInput.value.trim() || 'Аноним';
    const text = textInput.value.trim();
    if (!text) return;

    const stats = getPhotoStats(activePhotoId);
    stats.comments.push({ name, text });
    saveSocial();

    textInput.value = '';
    refreshLightboxUI(activePhotoId);
    refreshAllCardsUI();
});

document.getElementById('lb-close').addEventListener('click', () => lightbox.classList.add('hidden'));
document.getElementById('lb-prev').addEventListener('click', (e) => { e.stopPropagation(); openLightbox(currentIndex - 1); });
document.getElementById('lb-next').addEventListener('click', (e) => { e.stopPropagation(); openLightbox(currentIndex + 1); });
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.add('hidden'); });
document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') lightbox.classList.add('hidden');
    if (e.key === 'ArrowRight' && document.activeElement.tagName !== 'INPUT') openLightbox(currentIndex + 1);
    if (e.key === 'ArrowLeft' && document.activeElement.tagName !== 'INPUT') openLightbox(currentIndex - 1);
});

// 4. ЗАГРУЗКА СВОИХ ФОТОК В ГАЛЕРЕЮ
const photoInput = document.getElementById('photo-upload');
const fileChosen = document.getElementById('file-chosen');
const authorInput = document.getElementById('photo-author-input');
const captionInput = document.getElementById('photo-caption-input');
const addPhotoBtn = document.getElementById('add-photo-btn');

function appendPhotoCard(id, imgSrc, caption, num, author) {
    const fullCaption = author ? `${caption} (от: ${author})` : caption;
    const card = document.createElement('div');
    card.className = 'photo-card';
    card.setAttribute('data-id', id);
    card.setAttribute('data-caption', fullCaption);
    card.innerHTML = `
        <img src="${imgSrc}" alt="Улика #${num}">
        <div class="photo-info">
            <span class="photo-num">#${num < 10 ? '0' + num : num} // ПРЕДЛОЖКА</span>
            <p>${fullCaption}</p>
            <div class="card-reactions">
                <button class="react-btn" data-type="like">👍 <span class="r-count">0</span></button>
                <button class="react-btn" data-type="dislike">👎 <span class="r-count">0</span></button>
                <button class="react-btn" data-type="fire">🔥 <span class="r-count">0</span></button>
                <button class="react-btn" data-type="skull">💀 <span class="r-count">0</span></button>
                <button class="open-comments-btn">💬 <span class="c-count">0</span></button>
            </div>
        </div>
    `;
    galleryGrid.appendChild(card);
}

let userPhotos = JSON.parse(localStorage.getItem('elmar_user_photos') || '[]');
userPhotos.forEach((p, idx) => appendPhotoCard(p.id, p.src, p.caption, 6 + idx, p.author));
refreshAllCardsUI();

photoInput.addEventListener('change', () => {
    fileChosen.innerText = photoInput.files[0] ? photoInput.files[0].name : 'Файл не выбран';
});

addPhotoBtn.addEventListener('click', () => {
    const file = photoInput.files[0];
    if (!file) {
        alert('Сначала выбери фотку!');
        return;
    }
    const caption = captionInput.value.trim() || 'Секретный материал от анонима';
    const author = authorInput.value.trim();
    const reader = new FileReader();

    reader.onload = function(e) {
        const imgData = e.target.result;
        const newId = 'user_photo_' + Date.now();
        const nextNum = getCards().length + 1;

        appendPhotoCard(newId, imgData, caption, nextNum, author);
        refreshAllCardsUI();

        try {
            userPhotos.push({ id: newId, src: imgData, caption, author });
            localStorage.setItem('elmar_user_photos', JSON.stringify(userPhotos));
        } catch (err) {
            console.log('Фотка слишком большая для кэша, показана до перезагрузки');
        }

        photoInput.value = '';
        captionInput.value = '';
        fileChosen.innerText = 'Файл не выбран';
    };
    reader.readAsDataURL(file);
});
