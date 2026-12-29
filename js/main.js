// ==========================================
// 1. HERO: УУР АМЬСГАЛ + 3 ХЭМНЭЛИЙН ХӨГЖИМ БА ЗУРАГ
// ==========================================
const moodBtns = document.querySelectorAll('.mood-btn');
const heroTitle = document.querySelector('.hero-left h1');
const heroDesc = document.querySelector('.hero-left p');
const vinylDisc = document.querySelector('.vinyl-disc');
const vinylImg = document.querySelector('.vinyl-disc img');
const vinylHint = document.querySelector('.vinyl-hint');

const moodData = [
    {
        label: 'Өглөөний эрч',
        title: 'Өглөө бүр шинэ хэмнэл.',
        desc: 'Таны сонголт бүрт шинэ хэмнэл — цоглог эхлэлд зориулсан шинэхэн хууралт.',
        audio: 'audio/music.mp3',
        image: 'images/cup-top.jpg'
    },
    {
        label: 'Төвлөрөл',
        title: 'Гүн төвлөрөл, цэвэр ухаан.',
        desc: 'Ажлын бүтээмж, уран бүтээлийн онгодыг хөглөх тэнцвэртэй амт.',
        audio: 'audio/focus.mp3',
        image: 'images/cup-focus.jpg'
    },
    {
        label: 'Үдшийн намуун',
        title: 'Үдшийн намуун аялгуу.',
        desc: 'Өдрийн ядаргааг тайлах зөөлөн, дулаан карамелийн уусалт.',
        audio: 'audio/evening.mp3',
        image: 'images/cup-evening.jpg'
    }
];

let currentMood = 0;
let isPlaying = false;
let imgFadeTimer = null;

const bgMusic = new Audio(moodData[0].audio);
bgMusic.loop = true;
bgMusic.volume = 0.5;

if (vinylDisc) {
    vinylDisc.style.animationPlayState = 'paused';
}

const playCurrentTrack = () => {
    const track = moodData[currentMood];
    bgMusic.play().then(() => {
        isPlaying = true;
        if (vinylDisc) vinylDisc.style.animationPlayState = 'running';
        if (vinylHint) vinylHint.textContent = `♪ ${track.label} эгшиглэж байна... (Зогсоох бол дар)`;
    }).catch((err) => {
        isPlaying = false;
        if (vinylDisc) vinylDisc.style.animationPlayState = 'paused';
        console.error('Дуу тоглуулахад алдаа гарлаа:', err);
        if (vinylHint) vinylHint.textContent = `${track.audio} файлаа оруулаарай!`;
    });
};

if (moodBtns.length > 0 && heroTitle && heroDesc) {
    moodBtns.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            moodBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const track = moodData[index];
            if (!track) return;

            heroTitle.textContent = track.title;
            heroDesc.textContent = track.desc;

            if (currentMood !== index) {
                currentMood = index;

                if (vinylImg) {
                    clearTimeout(imgFadeTimer);
                    vinylImg.style.opacity = '0';
                    imgFadeTimer = setTimeout(() => {
                        vinylImg.src = track.image;
                        vinylImg.alt = track.label;
                        vinylImg.style.opacity = '1';
                    }, 200);
                }

                bgMusic.pause();
                bgMusic.src = track.audio;
                bgMusic.load();

                if (isPlaying) {
                    playCurrentTrack();
                } else if (vinylHint) {
                    vinylHint.textContent = `«${track.label}» сонгогдлоо — аяган дээр дарж сонс ▶`;
                }
            }
        });
    });
}

if (vinylDisc && vinylHint) {
    vinylDisc.addEventListener('click', () => {
        if (!isPlaying) {
            playCurrentTrack();
        } else {
            bgMusic.pause();
            isPlaying = false;
            vinylDisc.style.animationPlayState = 'paused';
            vinylHint.textContent = 'Түр зогслоо — үргэлжлүүлэх бол дар ▶';
        }
    });
}

// ==========================================
// 2. HERO: УДААН ДАРААД АЯГАЛАХ ТОВЧ (Хулгана + Утас)
// ==========================================
const brewBtn = document.querySelector('.btn-brew');
const brewFill = document.querySelector('.brew-fill');
const brewText = document.querySelector('.brew-text');

if (brewBtn && brewFill && brewText) {
    let progress = 0;
    let brewTimer = null;
    let isBrewed = false;

    const startBrew = (e) => {
        e.preventDefault();
        if (isBrewed || brewTimer) return;
        brewText.textContent = 'Аягалж байна...';

        brewTimer = setInterval(() => {
            progress += 2;
            brewFill.style.width = `${progress}%`;

            if (progress >= 100) {
                clearInterval(brewTimer);
                brewTimer = null;
                isBrewed = true;
                brewText.textContent = 'Бэлэн боллоо! ☕';

                setTimeout(() => {
                    const target = document.getElementById('order') || document.getElementById('services');
                    if (target) target.scrollIntoView({ behavior: 'smooth' });

                    setTimeout(() => {
                        progress = 0;
                        isBrewed = false;
                        brewFill.style.width = '0%';
                        brewText.textContent = 'Удаан дараад аягал ☕';
                    }, 2000);
                }, 400);
            }
        }, 20);
    };

    const cancelBrew = () => {
        if (isBrewed) return;
        clearInterval(brewTimer);
        brewTimer = null;
        progress = 0;
        brewFill.style.width = '0%';
        brewText.textContent = 'Удаан дараад аягал ☕';
    };

    brewBtn.addEventListener('contextmenu', (e) => e.preventDefault());
    brewBtn.addEventListener('pointerdown', startBrew);
    brewBtn.addEventListener('pointerup', cancelBrew);
    brewBtn.addEventListener('pointerleave', cancelBrew);
    brewBtn.addEventListener('pointercancel', cancelBrew);
}

// ==========================================
// 4. ХОЛБОО БАРИХ ФОРМ (index.html)
// ==========================================
const contactForm = document.querySelector('.contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Таны санал хүсэлтийг хүлээн авлаа. Баярлалаа! ☕');
        contactForm.reset();
    });
}


// ==========================================
// 5. ГҮЙДЭГ ТООН ҮЗҮҮЛЭЛТҮҮД (about.html)
// ==========================================
const statNums = document.querySelectorAll('.stat-num');

if (statNums.length > 0) {
    const animateCounter = (el) => {
        const target = Number(el.dataset.target);
        let current = 0;
        const step = Math.max(1, Math.ceil(target / 45));

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                el.textContent = target;
                clearInterval(timer);
            } else {
                el.textContent = current;
            }
        }, 25);
    };

    // Дэлгэц дээр харагдах мөчид л тоонуудыг гүйлгэж эхэлнэ
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    statNums.forEach((num) => observer.observe(num));
}


// ==========================================
// 6. АМЬД ХУУРАЛТЫН ХЭМЖИГЧ (about.html)
// ==========================================
const roastSlider = document.querySelector('.roast-slider');
const roastCircle = document.querySelector('.roast-circle');
const roastTemp = document.querySelector('.roast-temp');
const roastBpm = document.querySelector('.roast-bpm');
const roastName = document.querySelector('.roast-name');
const roastDesc = document.querySelector('.roast-desc');

const roastLevels = {
    1: {
        name: 'Цайвар хууралт',
        temp: '195°C',
        bpm: '♪ 115 BPM • Сэргэлэн Jazz',
        desc: 'Цэцэгс, цитрус жимсний сэнгэнэсэн, хөнгөн хүчиллэг амт.',
        color: '#A67B5B',
        shadow: '0 0 35px rgba(166, 123, 91, 0.5)'
    },
    2: {
        name: 'Дунд хууралт',
        temp: '205°C',
        bpm: '♪ 95 BPM • Намуун Lo-fi',
        desc: 'Карамель, самар, зөөлөн жимсний тэнцвэртэй амт.',
        color: '#6F4E37',
        shadow: '0 0 35px rgba(184, 115, 51, 0.45)'
    },
    3: {
        name: 'Гүн хууралт',
        temp: '220°C',
        bpm: '♪ 75 BPM • Гүн Blues',
        desc: 'Хар шоколад, утаалаг карамелийн гүн, өтгөн амт.',
        color: '#2E1A12',
        shadow: '0 0 35px rgba(184, 115, 51, 0.75)'
    }
};

if (roastSlider && roastCircle) {
    const updateRoast = (level) => {
        const data = roastLevels[level];
        if (!data) return;

        roastName.textContent = data.name;
        roastTemp.textContent = data.temp;
        roastBpm.textContent = data.bpm;
        roastDesc.textContent = data.desc;
        roastCircle.style.backgroundColor = data.color;
        roastCircle.style.boxShadow = data.shadow;
    };

    // Гулсуур чирэх бүрт өөрчилнө
    roastSlider.addEventListener('input', () => {
        updateRoast(roastSlider.value);
    });

    // Хуудас ачаалагдахад анхны утгаа тааруулна
    updateRoast(roastSlider.value);
}


// ==========================================
// 7. УТАСНЫ UX: ☰ ЦЭС + ХӨВӨГЧ САГС + ЦОНХНЫ ТҮГЖЭЭ
// ==========================================
(() => {
    // 1. Утасны ☰ цэс
    const header = document.querySelector('header');
    const nav = header ? header.querySelector('nav') : null;

    if (header && nav && !header.querySelector('.menu-toggle')) {
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'menu-toggle';
        toggle.setAttribute('aria-label', 'Цэс нээх');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = '<span></span><span></span><span></span>';
        header.appendChild(toggle);

        const closeMenu = () => {
            header.classList.remove('nav-open');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', 'Цэс нээх');
        };

        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = header.classList.toggle('nav-open');
            toggle.setAttribute('aria-expanded', String(isOpen));
            toggle.setAttribute('aria-label', isOpen ? 'Цэс хаах' : 'Цэс нээх');
        });

        nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
        document.addEventListener('click', (e) => {
            if (!header.contains(e.target)) closeMenu();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMenu();
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) closeMenu();
        });
    }

    // 2. Утасны хөвөгч сагсны товч (тоо + нийт дүнгээ автоматаар шинэчилнэ)
    const cartBox = document.querySelector('.cart-box');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotal');

    if (cartBox && cartCount && !document.getElementById('mobileCartFab')) {
        const fab = document.createElement('button');
        fab.type = 'button';
        fab.id = 'mobileCartFab';
        fab.className = 'mobile-cart-fab fab-hidden';
        fab.setAttribute('aria-label', 'Сагс руу очих');
        fab.innerHTML = '<i class="fa-solid fa-mug-hot"></i><span>Сагс</span><span class="fab-total"></span><strong>0</strong>';
        document.body.appendChild(fab);

        const badge = fab.querySelector('strong');
        const totalSpan = fab.querySelector('.fab-total');
        let cartInView = false;

        const syncFab = () => {
            const count = Number(cartCount.textContent.trim()) || 0;
            badge.textContent = count;
            if (totalSpan && cartTotal) {
                totalSpan.textContent = count > 0 ? cartTotal.textContent.trim() : '';
            }
            fab.classList.toggle('fab-hidden', cartInView || count === 0);
        };

        fab.addEventListener('click', () => {
            cartBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        const observer = new MutationObserver(syncFab);
        observer.observe(cartCount, { childList: true, characterData: true, subtree: true });
        if (cartTotal) {
            observer.observe(cartTotal, { childList: true, characterData: true, subtree: true });
        }

        new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                cartInView = entry.isIntersecting;
                syncFab();
            });
        }, { threshold: 0.12 }).observe(cartBox);

        syncFab();
    }

    // 3. Нэвтрэх цонх нээлттэй үед арын хуудсыг түгжих
    const authModal = document.getElementById('authModal');
    if (authModal) {
        const syncModalLock = () => {
            document.body.classList.toggle('modal-open', !authModal.classList.contains('hidden'));
        };
        syncModalLock();
        new MutationObserver(syncModalLock).observe(authModal, {
            attributes: true,
            attributeFilter: ['class']
        });
    }
})();