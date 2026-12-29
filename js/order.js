import { auth, db } from "./firebase-config.js";
import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// ==========================================
// ХЭМНЭЛ — ЗАХИАЛГА БА FIRESTORE ХОЛБОЛТ
// ==========================================
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const orderForm = document.getElementById('orderForm');
const addCartBtns = document.querySelectorAll('.btn-add-cart');
const coffeeCards = document.querySelectorAll('.coffee-card');

let cart = JSON.parse(localStorage.getItem('hemnelCart')) || [];

const formatPrice = (price) => `${price.toLocaleString('en-US')}₮`;

const renderCart = () => {
    if (!cartItemsEl) return;

    localStorage.setItem('hemnelCart', JSON.stringify(cart));

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCountEl.textContent = totalQty;
    cartTotalEl.textContent = formatPrice(totalPrice);

    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p class="cart-empty">Сагс хоосон байна. Кофегоо сонгоод нэмнэ үү.</p>';
        return;
    }

    cartItemsEl.innerHTML = cart.map((item) => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <span>${formatPrice(item.price * item.qty)}</span>
            </div>
            <div class="cart-controls">
                <button type="button" class="qty-btn qty-minus" data-id="${item.id}">-</button>
                <span class="cart-qty">${item.qty}</span>
                <button type="button" class="qty-btn qty-plus" data-id="${item.id}">+</button>
                <button type="button" class="remove-btn" data-id="${item.id}" title="Устгах">&times;</button>
            </div>
        </div>
    `).join('');
};

// 1. Карт эргүүлэх
coffeeCards.forEach((card) => {
    card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-add-cart')) return;
        card.classList.toggle('flipped');
    });
});

// 2. Сагсанд нэмэх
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

        const originalHTML = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Нэмэгдлээ';
        setTimeout(() => {
            btn.innerHTML = originalHTML;
        }, 700);
    });
});

// 3. Тоо ширхэг өөрчлөх / устгах
if (cartItemsEl) {
    cartItemsEl.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        if (!id) return;

        const item = cart.find((i) => i.id === id);
        if (!item) return;

        if (e.target.classList.contains('qty-plus')) {
            item.qty += 1;
        } else if (e.target.classList.contains('qty-minus')) {
            item.qty -= 1;
            if (item.qty <= 0) {
                cart = cart.filter((i) => i.id !== id);
            }
        } else if (e.target.classList.contains('remove-btn')) {
            cart = cart.filter((i) => i.id !== id);
        }

        renderCart();
    });
}

// 4. Захиалгыг Firebase Firestore руу хадгалах
if (orderForm) {
    orderForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (cart.length === 0) {
            alert('Захиалах кофегоо эхлээд сагсандаа нэмнэ үү!');
            return;
        }

        // Хэрэглэгч нэвтэрсэн эсэхийг шалгана
        const user = auth.currentUser;
        if (!user) {
            alert('Захиалга өгөхийн тулд эхлээд нэвтэрнэ үү!');
            const authModal = document.getElementById('authModal');
            if (authModal) authModal.classList.remove('hidden');
            return;
        }

        const phone = document.getElementById('orderPhone').value.trim();
        const address = document.getElementById('orderAddress').value.trim();
        const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const submitBtn = orderForm.querySelector('.btn-submit');

        if (phone.length < 8) {
            alert('Утасны дугаараа зөв оруулна уу (дор хаяж 8 орон).');
            return;
        }

        try {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Захиалга илгээж байна...';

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
            alert(`Захиалга амжилттай бүртгэгдлээ! ☕\nЗахиалгын код: #${orderCode}\nНийт дүн: ${formatPrice(total)}`);

            cart = [];
            renderCart();
            orderForm.reset();
        } catch (error) {
            console.error('Захиалга хадгалах алдаа:', error);
            alert('Захиалга илгээхэд алдаа гарлаа. Та дахин оролдоно уу.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Захиалга баталгаажуулах';
        }
    });
}

renderCart();