// СИСТЕМА НЕОБЯЗАТЕЛЬНОЙ РЕГИСТРАЦИИ / ПРОФИЛЯ
document.addEventListener('DOMContentLoaded', () => {
    const profileBar = document.createElement('div');
    profileBar.className = 'profile-widget';
    profileBar.innerHTML = `<button id="profile-open-btn" class="profile-btn">👤 Войти / Регистрация</button>`;
    document.body.appendChild(profileBar);

    const authModal = document.createElement('div');
    authModal.id = 'auth-modal';
    authModal.className = 'modal hidden';
    authModal.innerHTML = `
        <div class="dossier-paper auth-box">
            <span id="auth-close" class="close-btn">✕</span>
            <div class="stamp">АККАУНТ</div>
            <h2 id="auth-title">РЕГИСТРАЦИЯ</h2>
            <p class="auth-sub">Необязательно, но с профилем твой ник подставится в комменты, и ты сможешь их удалять.</p>
            
            <div id="auth-form-view">
                <div class="ava-upload-box">
                    <img id="reg-ava-preview" src="" class="ava-preview hidden" alt="Ава">
                    <div id="reg-ava-placeholder" class="ava-placeholder">👤</div>
                    <label for="reg-ava-file" class="file-label">📷 Загрузить фото на аву</label>
                    <input type="file" id="reg-ava-file" accept="image/*" hidden>
                </div>

                <input type="text" id="reg-nick" class="auth-input" placeholder="Придумай никнейм" maxlength="20">
                <input type="text" id="reg-status" class="auth-input" placeholder="Статус (необязательно)" maxlength="35">
                <button id="reg-save-btn" class="btn btn-gallery" style="width: 100%; margin-top: 8px;">СОХРАНИТЬ ПРОФИЛЬ</button>
            </div>

            <div id="auth-logged-view" class="hidden">
                <div class="profile-card-info">
                    <img id="prof-ava-img" src="" class="ava-preview hidden" alt="Ава">
                    <div id="prof-ava-fallback" class="ava-placeholder">👤</div>
                    <div>
                        <h3 id="prof-nick-display">Ник</h3>
                        <p id="prof-status-display" class="prof-status-text">Статус</p>
                    </div>
                </div>
                <button id="reg-logout-btn" class="btn btn-dossier" style="width: 100%; margin-top: 15px;">ВЫЙТИ ИЗ АККАУНТА</button>
            </div>
        </div>
    `;
    document.body.appendChild(authModal);

    let uploadedAvaData = '';
    const openBtn = document.getElementById('profile-open-btn');
    const closeBtn = document.getElementById('auth-close');
    const formView = document.getElementById('auth-form-view');
    const loggedView = document.getElementById('auth-logged-view');

    // Сжатие аватарки до 150x150, чтобы легко сохранялась в браузере
    document.getElementById('reg-ava-file').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = 150;
                canvas.height = 150;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, 150, 150);
                uploadedAvaData = canvas.toDataURL('image/jpeg', 0.8);

                const preview = document.getElementById('reg-ava-preview');
                preview.src = uploadedAvaData;
                preview.classList.remove('hidden');
                document.getElementById('reg-ava-placeholder').classList.add('hidden');
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    });

    function syncUserUI() {
        const currentUser = JSON.parse(localStorage.getItem('elmar_user_profile') || 'null');

        if (currentUser) {
            const miniAva = currentUser.ava
                ? `<img src="${currentUser.ava}" class="mini-ava">`
                : `👤`;
            openBtn.innerHTML = `${miniAva} <b>${currentUser.nick}</b>`;
            openBtn.classList.add('logged-in');
            formView.classList.add('hidden');
            loggedView.classList.remove('hidden');
            document.getElementById('auth-title').innerText = 'ТВОЙ ПРОФИЛЬ';
            document.getElementById('prof-nick-display').innerText = currentUser.nick;
            document.getElementById('prof-status-display').innerText = currentUser.status || 'В сети';

            const profImg = document.getElementById('prof-ava-img');
            const profFallback = document.getElementById('prof-ava-fallback');
            if (currentUser.ava) {
                profImg.src = currentUser.ava;
                profImg.classList.remove('hidden');
                profFallback.classList.add('hidden');
            } else {
                profImg.classList.add('hidden');
                profFallback.classList.remove('hidden');
            }

            ['wall-name', 'lb-comment-name', 'photo-author-input'].forEach(id => {
                const el = document.getElementById(id);
                if (el && !el.value) el.value = currentUser.nick;
            });
        } else {
            openBtn.innerHTML = `👤 Войти / Рег`;
            openBtn.classList.remove('logged-in');
            formView.classList.remove('hidden');
            loggedView.classList.add('hidden');
            document.getElementById('auth-title').innerText = 'РЕГИСТРАЦИЯ';
        }
    }

    syncUserUI();

    document.getElementById('reg-save-btn').addEventListener('click', () => {
        const nick = document.getElementById('reg-nick').value.trim();
        const status = document.getElementById('reg-status').value.trim();
        if (!nick) {
            alert('Введи никнейм!');
            return;
        }
        const uid = 'u_' + Date.now();
        localStorage.setItem('elmar_user_profile', JSON.stringify({ uid, nick, status, ava: uploadedAvaData }));
        syncUserUI();
        authModal.classList.add('hidden');
    });

    document.getElementById('reg-logout-btn').addEventListener('click', () => {
        localStorage.removeItem('elmar_user_profile');
        uploadedAvaData = '';
        ['wall-name', 'lb-comment-name', 'photo-author-input'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        syncUserUI();
    });

    openBtn.addEventListener('click', () => {
        syncUserUI();
        authModal.classList.remove('hidden');
    });
    closeBtn.addEventListener('click', () => authModal.classList.add('hidden'));
    authModal.addEventListener('click', (e) => {
        if (e.target === authModal) authModal.classList.add('hidden');
    });
});