import { auth, db } from "./firebase-config.js";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// ==========================================
// 1. HTML ЭЛЕМЕНТҮҮД
// ==========================================
const authModal = document.getElementById('authModal');
const openAuthBtn = document.getElementById('openAuthBtn');
const closeBtn = document.querySelector('.modal-close');

const loginTab = document.getElementById('loginTab');
const registerTab = document.getElementById('registerTab');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// Туслах: дэлгэц дээрх түр мэдэгдэл (Toast)
const showToast = (message) => {
    let toast = document.getElementById('hemnelToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'hemnelToast';
        toast.className = 'hemnel-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2600);
};

// Туслах: форм доторх алдаа / амжилтын мэдэгдэл
const setFormFeedback = (form, message = '', type = 'is-error') => {
    if (!form) return;
    let box = form.querySelector('.auth-feedback');
    if (!box) {
        box = document.createElement('div');
        box.className = 'auth-feedback hidden';
        box.setAttribute('role', 'status');
        form.prepend(box);
    }
    if (!message) {
        box.textContent = '';
        box.className = 'auth-feedback hidden';
        return;
    }
    box.textContent = message;
    box.className = `auth-feedback ${type}`;
};

// Туслах: нууц үг харах / нуух товч нэмэх
const enhancePasswordInput = (inputId, autocompleteVal) => {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.setAttribute('autocomplete', autocompleteVal);
    if (input.closest('.password-field')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'password-field';
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'toggle-password';
    toggleBtn.setAttribute('aria-label', 'Нууц үг харах');
    toggleBtn.innerHTML = '<i class="fa-solid fa-eye"></i>';
    wrapper.appendChild(toggleBtn);

    toggleBtn.addEventListener('click', () => {
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        toggleBtn.setAttribute('aria-label', isHidden ? 'Нууц үг нуух' : 'Нууц үг харах');
        toggleBtn.innerHTML = isHidden
            ? '<i class="fa-solid fa-eye-slash"></i>'
            : '<i class="fa-solid fa-eye"></i>';
    });
};

// Утасны гарыг зөв горимд тохируулах
const setupMobileInputs = () => {
    const regName = document.getElementById('regName');
    const regEmail = document.getElementById('regEmail');
    const logEmail = document.getElementById('logEmail');
    if (regName) {
        regName.setAttribute('autocomplete', 'name');
        regName.setAttribute('enterkeyhint', 'next');
    }
    if (regEmail) {
        regEmail.setAttribute('inputmode', 'email');
        regEmail.setAttribute('autocomplete', 'email');
        regEmail.setAttribute('enterkeyhint', 'next');
    }
    if (logEmail) {
        logEmail.setAttribute('inputmode', 'email');
        logEmail.setAttribute('autocomplete', 'email');
        logEmail.setAttribute('enterkeyhint', 'next');
    }
    enhancePasswordInput('logPass', 'current-password');
    enhancePasswordInput('regPass', 'new-password');
    enhancePasswordInput('regConfirm', 'new-password');
};

setupMobileInputs();

// Firebase алдааг монголоор орчуулах
const getErrorMessage = (code) => {
    switch (code) {
        case 'auth/email-already-in-use':
            return 'Энэ имэйл хаягаар өмнө нь бүртгүүлсэн байна.';
        case 'auth/invalid-email':
            return 'Имэйл хаягийн формат буруу байна.';
        case 'auth/weak-password':
            return 'Нууц үг хэт сул байна (дор хаяж 6 тэмдэгт оруулна уу).';
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return 'Имэйл эсвэл нууц үг буруу байна.';
        case 'auth/too-many-requests':
            return 'Хэт олон удаа буруу оролдлоо. Түр хүлээгээд дахин оролдоно уу.';
        default:
            return 'Алдаа гарлаа. Интернэт холболтоо шалгаад дахин оролдоно уу.';
    }
};

// ==========================================
// 2. НЭВТРЭХ ЦОНХ НЭЭХ / ХААХ БА ГАРАХ
// ==========================================
const closeAuthModal = () => {
    if (!authModal) return;
    authModal.classList.add('hidden');
    setFormFeedback(loginForm, '');
    setFormFeedback(registerForm, '');
};

if (openAuthBtn) {
    openAuthBtn.addEventListener('click', async (e) => {
        e.preventDefault();

        if (auth.currentUser) {
            const confirmOut = confirm('Та системээс гарахдаа итгэлтэй байна уу?');
            if (confirmOut) {
                await signOut(auth);
                showToast('Системээс амжилттай гарлаа.');
            }
            return;
        }

        if (authModal) authModal.classList.remove('hidden');
    });
}

if (authModal) {
    if (closeBtn) closeBtn.addEventListener('click', closeAuthModal);

    authModal.addEventListener('click', (e) => {
        if (e.target === authModal) closeAuthModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !authModal.classList.contains('hidden')) {
            closeAuthModal();
        }
    });

    // Таб солих
    if (registerTab && loginTab && registerForm && loginForm) {
        registerTab.addEventListener('click', () => {
            loginForm.classList.add('hidden');
            registerForm.classList.remove('hidden');
            registerTab.classList.add('active');
            loginTab.classList.remove('active');
            setFormFeedback(loginForm, '');
        });

        loginTab.addEventListener('click', () => {
            registerForm.classList.add('hidden');
            loginForm.classList.remove('hidden');
            loginTab.classList.add('active');
            registerTab.classList.remove('active');
            setFormFeedback(registerForm, '');
        });
    }

    // ==========================================
    // 3. БҮРТГҮҮЛЭХ (Firebase Auth + Firestore)
    // ==========================================
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            setFormFeedback(registerForm, '');

            const name = document.getElementById('regName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const pass = document.getElementById('regPass').value;
            const confirmPass = document.getElementById('regConfirm').value;
            const submitBtn = registerForm.querySelector('.btn-submit');
            const defaultText = submitBtn ? submitBtn.textContent : 'Бүртгүүлэх';

            if (name.length < 2) {
                setFormFeedback(registerForm, 'Нэрээ зөв оруулна уу.');
                return;
            }
            if (pass.length < 6) {
                setFormFeedback(registerForm, 'Нууц үг дор хаяж 6 тэмдэгттэй байх ёстой.');
                return;
            }
            if (pass !== confirmPass) {
                setFormFeedback(registerForm, 'Давтаж бичсэн нууц үг таарахгүй байна.');
                return;
            }

            try {
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Бүртгэж байна...';
                }

                const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
                const user = userCredential.user;

                await updateProfile(user, { displayName: name });
                await setDoc(doc(db, 'users', user.uid), {
                    name: name,
                    email: email,
                    role: 'customer',
                    createdAt: serverTimestamp()
                });

                registerForm.reset();
                closeAuthModal();
                showToast(`Тавтай морил, ${name}! ☕`);
            } catch (error) {
                console.error('Бүртгэлийн алдаа:', error.code);
                setFormFeedback(registerForm, getErrorMessage(error.code));
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = defaultText;
                }
            }
        });
    }

    // ==========================================
    // 4. НЭВТРЭХ (Firebase Auth)
    // ==========================================
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            setFormFeedback(loginForm, '');

            const email = document.getElementById('logEmail').value.trim();
            const pass = document.getElementById('logPass').value;
            const submitBtn = loginForm.querySelector('.btn-submit');
            const defaultText = submitBtn ? submitBtn.textContent : 'Нэвтрэх';

            try {
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Нэвтэрч байна...';
                }

                const cred = await signInWithEmailAndPassword(auth, email, pass);
                const displayName = cred.user.displayName || cred.user.email.split('@')[0];

                loginForm.reset();
                closeAuthModal();
                showToast(`Сайн байна уу, ${displayName}!`);
            } catch (error) {
                console.error('Нэвтрэх алдаа:', error.code);
                setFormFeedback(loginForm, getErrorMessage(error.code));
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = defaultText;
                }
            }
        });
    }
}

// ==========================================
// 5. ХЭРЭГЛЭГЧИЙН ТӨЛӨВ
// ==========================================
onAuthStateChanged(auth, (user) => {
    if (!openAuthBtn) return;

    if (user) {
        const displayName = user.displayName || user.email.split('@')[0];
        openAuthBtn.textContent = `${displayName} (Гарах)`;
        openAuthBtn.title = `${displayName} — системээс гарах`;
    } else {
        openAuthBtn.textContent = 'Нэвтрэх';
        openAuthBtn.removeAttribute('title');
    }
});