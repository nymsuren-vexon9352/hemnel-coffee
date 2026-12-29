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

// Firebase-ийн англи алдааг монголоор орчуулах туслах функц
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
if (openAuthBtn) {
    openAuthBtn.addEventListener('click', async (e) => {
        e.preventDefault();

        // Хэрэв аль хэдийн нэвтэрсэн бол гарах эсэхийг асууна
        if (auth.currentUser) {
            const confirmOut = confirm('Та системээс гарахдаа итгэлтэй байна уу?');
            if (confirmOut) {
                await signOut(auth);
                alert('Системээс амжилттай гарлаа.');
            }
            return;
        }

        // Нэвтрээгүй бол цонхоо нээнэ
        if (authModal) authModal.classList.remove('hidden');
    });
}

if (authModal) {
    closeBtn.addEventListener('click', () => authModal.classList.add('hidden'));

    authModal.addEventListener('click', (e) => {
        if (e.target === authModal) authModal.classList.add('hidden');
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') authModal.classList.add('hidden');
    });

    // Таб солих
    registerTab.addEventListener('click', () => {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
    });

    loginTab.addEventListener('click', () => {
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
    });

    // ==========================================
    // 3. БҮРТГҮҮЛЭХ (Firebase Auth + Firestore)
    // ==========================================
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const pass = document.getElementById('regPass').value;
        const confirmPass = document.getElementById('regConfirm').value;
        const submitBtn = registerForm.querySelector('.btn-submit');

        if (pass.length < 6) {
            alert('Нууц үг дор хаяж 6 тэмдэгттэй байх ёстой!');
            return;
        }
        if (pass !== confirmPass) {
            alert('Давтаж бичсэн нууц үг таарахгүй байна!');
            return;
        }

        try {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Бүртгэж байна...';

            // 1. Authentication дээр шинэ хэрэглэгч үүсгэнэ
            const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
            const user = userCredential.user;

            // 2. Хэрэглэгчийн нэрийг Auth профайл дээр хадгална
            await updateProfile(user, { displayName: name });

            // 3. Firestore-ийн "users" цуглуулгад нэмэлт мэдээллийг хадгална
            await setDoc(doc(db, 'users', user.uid), {
                name: name,
                email: email,
                role: 'customer',
                createdAt: serverTimestamp()
            });

            alert(`Тавтай морил, ${name}! Бүртгэл амжилттай үүслээ.`);
            registerForm.reset();
            authModal.classList.add('hidden');
        } catch (error) {
            console.error('Бүртгэлийн алдаа:', error.code);
            alert(getErrorMessage(error.code));
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Бүртгүүлэх';
        }
    });

    // ==========================================
    // 4. НЭВТРЭХ (Firebase Auth)
    // ==========================================
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('logEmail').value.trim();
        const pass = document.getElementById('logPass').value;
        const submitBtn = loginForm.querySelector('.btn-submit');

        try {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Нэвтэрч байна...';

            await signInWithEmailAndPassword(auth, email, pass);

            loginForm.reset();
            authModal.classList.add('hidden');
        } catch (error) {
            console.error('Нэвтрэх алдаа:', error.code);
            alert(getErrorMessage(error.code));
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Нэвтрэх';
        }
    });
}

// ==========================================
// 5. ХЭРЭГЛЭГЧИЙН ТӨЛӨВИЙГ ХЯНАХ (F5 дарсан ч хадгалагдана)
// ==========================================
onAuthStateChanged(auth, (user) => {
    if (!openAuthBtn) return;

    if (user) {
        const displayName = user.displayName || user.email.split('@')[0];
        openAuthBtn.textContent = `${displayName} (Гарах)`;
    } else {
        openAuthBtn.textContent = 'Нэвтрэх';
    }
});