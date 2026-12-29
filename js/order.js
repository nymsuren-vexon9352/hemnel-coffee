import { auth, db } from "./firebase-config.js";
import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// ==========================================
// ХЭМНЭЛ — ЗАХИАЛГА, САГС БА FIRESTORE
// ==========================================
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const orderForm = document.getElementById('orderForm');
const orderPhoneEl = document.getElementById('orderPhone');
const orderAddressEl = document.getElementById('orderAddress');
const addCartBtns = document.querySelectorAll('.btn-add-cart');
const coffeeCards = document.querySelectorAll('.coffee-card');

let cart = [];
try {
    cart = JSON.parse(localStorage.getItem('hemnelCart')) || [];
} catch {
    cart = [];
}

const formatPrice = (price) => `${Number(price).toLocaleString('en-US')}₮`;

const escapeHTML = (str) => String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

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
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2200);
};

const setOrderFeedback = (message = '', type = 'is-info') => {
    if (!orderForm) return;
    let box = orderForm.querySelector('.order-feedback');
    if (!box) {
        box = document.createElement('div');
        box.className = 'order-feedback hidden';
        box.setAttribute('role', 'status');
        orderForm.prepend(box);
    }
    if (!message) {
        box.textContent = '';
        box.className = 'order-feedback hidden';
        return;
    }
    box.textContent = message;
    box.className = `order-feedback ${type}`;
};

// Утасны гарыг зөв тохируулах (утасны дугаар дээр тоон гар нээгдэнэ)
if (orderPhoneEl) {
    orderPhoneEl.setAttribute('inputmode', 'tel');
    orderPhoneEl.setAttribute('autocomplete', 'tel');
    orderPhoneEl.setAttribute('enterkeyhint', 'next');
}
if (orderAddressEl) {
    orderAddressEl.setAttribute('autocomplete', 'street-address');
    orderAddressEl.setAttribute('enterkeyhint', 'done');
}

const renderCart = () => {
    if (!cartItemsEl) return;

    localStorage.setItem('hemnelCart', JSON.stringify(cart));

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    if (cartCountEl) cartCountEl.textContent = totalQty;
    if (cartTotalEl) cartTotalEl.textContent = formatPrice(totalPrice);

    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p class="cart-empty">Сагс хоосон байна. Кофегоо сонгоод нэмнэ үү.</p>';
        return;
    }

    cartItemsEl.innerHTML = cart.map((item) => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${escapeHTML(item.name)}</h4>
                <span>${formatPrice(item.price * item.qty)}</span>
            </div>
            <div class="cart-controls">
                <button type="button" class="qty-btn qty-minus" data-id="${escapeHTML(item.id)}" aria-label="Хасах">-</button>
                <span class="cart-qty">${item.qty}</span>
                <button type="button" class="qty-btn qty-plus" data-id="${escapeHTML(item.id)}" aria-label="Нэмэх">+</button>
                <button type="button" class="remove-btn" data-id="${escapeHTML(item.id)}" aria-label="Устгах">&times;</button>
            </div>
        </div>
    `).join('');
};

// 1. Карт эргүүлэх (утсан дээр нэг удаад зөвхөн нэг карт эргэнэ)
coffeeCards.forEach((card) => {
    card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-add-cart') || e.target.closest('.mobile-quick-add')) return;
        const willFlip = !card.classList.contains('flipped');
        if (window.innerWidth <= 768 && willFlip) {
            coffeeCards.forEach((other) => {
                if (other !== card) other.classList.remove('flipped');
            });
        }
        card.classList.toggle('flipped', willFlip);
    });
});

// 2. Сагсанд нэмэх + утасны шууд "+" товч үүсгэх
addCartBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();

        const id = btn.dataset.id;
        const name = btn.dataset.name;
        const price = Number(btn.dataset.price);

        const existing = cart.find((item) => item.id === id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id, name, price, qty: 1 });
        }

        renderCart();
        setOrderFeedback('');
        showToast(`«${name}» сагсанд нэмэгдлээ`);

        const originalHTML = btn.dataset.origHtml || btn.innerHTML;
        btn.dataset.origHtml = originalHTML;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Нэмэгдлээ';
        clearTimeout(btn._resetTimer);
        btn._resetTimer = setTimeout(() => {
            btn.innerHTML = originalHTML;
        }, 700);
    });
});

coffeeCards.forEach((card) => {
    const front = card.querySelector('.card-front');
    const realAddBtn = card.querySelector('.btn-add-cart');
    if (!front || !realAddBtn || front.querySelector('.mobile-quick-add')) return;

    const quickBtn = document.createElement('button');
    quickBtn.type = 'button';
    quickBtn.className = 'mobile-quick-add';
    quickBtn.setAttribute('aria-label', 'Сагсанд нэмэх');
    quickBtn.innerHTML = '<i class="fa-solid fa-plus"></i>';
    front.appendChild(quickBtn);

    let resetTimer = null;
    quickBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        realAddBtn.click();
        clearTimeout(resetTimer);
        quickBtn.classList.add('added');
        quickBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
        resetTimer = setTimeout(() => {
            quickBtn.classList.remove('added');
            quickBtn.innerHTML = '<i class="fa-solid fa-plus"></i>';
        }, 700);
    });
});

// 3. Тоо ширхэг өөрчлөх / устгах
if (cartItemsEl) {
    cartItemsEl.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;
        const id = target.dataset.id;
        if (!id) return;

        const item = cart.find((i) => i.id === id);
        if (!item) return;

        if (target.classList.contains('qty-plus')) {
            item.qty += 1;
        } else if (target.classList.contains('qty-minus')) {
            item.qty -= 1;
            if (item.qty <= 0) {
                cart = cart.filter((i) => i.id !== id);
            }
        } else if (target.classList.contains('remove-btn')) {
            cart = cart.filter((i) => i.id !== id);
        }

        renderCart();
    });
}

// 4. Захиалгыг Firebase Firestore руу хадгалах
if (orderForm) {
    orderForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        setOrderFeedback('');

        if (cart.length === 0) {
            setOrderFeedback('Захиалах кофегоо эхлээд сагсандаа нэмнэ үү.', 'is-error');
            return;
        }

        const user = auth.currentUser;
        if (!user) {
            setOrderFeedback('Захиалга өгөхийн тулд эхлээд бүртгэлээрээ нэвтэрнэ үү.', 'is-info');
            const authModal = document.getElementById('authModal');
            if (authModal) {
                authModal.classList.remove('hidden');
                const loginForm = document.getElementById('loginForm');
                if (loginForm) {
                    let box = loginForm.querySelector('.auth-feedback');
                    if (!box) {
                        box = document.createElement('div');
                        loginForm.prepend(box);
                    }
                    box.textContent = 'Захиалга өгөхийн тулд эхлээд нэвтэрнэ үү.';
                    box.className = 'auth-feedback is-info';
                }
            }
            return;
        }

        const phone = orderPhoneEl ? orderPhoneEl.value.trim() : '';
        const address = orderAddressEl ? orderAddressEl.value.trim() : '';
        const digitsOnly = phone.replace(/\D/g, '');
        const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const submitBtn = orderForm.querySelector('.btn-submit');
        const defaultText = submitBtn ? submitBtn.textContent : 'Захиалга баталгаажуулах';

        if (digitsOnly.length < 8) {
            setOrderFeedback('Утасны дугаараа зөв оруулна уу (дор хаяж 8 орон).', 'is-error');
            if (orderPhoneEl) orderPhoneEl.focus();
            return;
        }
        if (address.length < 4) {
            setOrderFeedback('Хүргэлтийн хаягаа дэлгэрэнгүй оруулна уу.', 'is-error');
            if (orderAddressEl) orderAddressEl.focus();
            return;
        }

        try {
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Захиалга илгээж байна...';
            }

            const docRef = await addDoc(collection(db, 'orders'), {
                userId: user.uid,
                customerName: user.displayName || user.email,
                customerEmail: user.email,
                phone: phone,
                address: address,
                items: cart,
                total: total,
                status: 'Шинэ захиалга',
                createdAt: serverTimestamp()
            });

            const orderCode = docRef.id.slice(0, 6).toUpperCase();
            cart = [];
            renderCart();
            orderForm.reset();

            setOrderFeedback(
                `Захиалга амжилттай бүртгэгдлээ! Код: #${orderCode} • Нийт: ${formatPrice(total)}`,
                'is-success'
            );
            showToast(`Захиалга #${orderCode} бүртгэгдлээ ☕`);
        } catch (error) {
            console.error('Захиалга хадгалах алдаа:', error);
            setOrderFeedback('Захиалга илгээхэд алдаа гарлаа. Та дахин оролдоно уу.', 'is-error');
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = defaultText;
            }
        }
    });
}

renderCart();