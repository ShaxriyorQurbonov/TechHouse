document.addEventListener('DOMContentLoaded', () => {
    console.log("Sayt yuklandi. Qidiruv tizimi tayyor.");

    // 1. GLOBAL BADGELARNI YANGILASH
    updateBadges();
    checkLoginStatus();

    // 2. QIDIRUV MANTIG'I (SEARCH)
    initSearchSystem();

    // 3. MAHSULOTLAR SAHIFASI MANTIG'I (Filterlar)
    initProductPage();

    // 4. SAVAT SAHIFASI MANTIG'I (Hisob-kitob)
    initCartPage();

    // 5. GLOBAL CLICK HANDLER (Savatga qo'shish, Yurakcha)
    initGlobalButtons();

    // 6. LOGIN TIZIMI
    initLoginSystem();
});

/* ==============================================
   1. QIDIRUV TIZIMI (ENG MUHIMI)
   ============================================== */
function initSearchSystem() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.querySelector('.search-btn');

    if (!searchInput) return;

    // A) Qidiruv funksiyasi
    function doSearch() {
        const query = searchInput.value.trim();
        if (query.length > 0) {
            // Agar biz hozir Products sahifasida bo'lmasak -> Yo'naltiramiz
            if (!window.location.pathname.includes('products.html')) {
                window.location.href = `products.html?q=${encodeURIComponent(query)}`;
            } else {
                // Agar Products sahifasida bo'lsak -> Filterlaymiz (Pastdagi funksiya ishlaydi)
                // Bu yerda hech narsa qilish shart emas, chunki 'input' event pastda yozilgan
            }
        }
    }

    // B) "Enter" bosilganda
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault(); // Formani yuborib yubormasligi uchun
            doSearch();
        }
    });

    // C) "Lupa" tugmasi bosilganda
    if (searchBtn) {
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            doSearch();
        });
    }
}

/* ==============================================
   2. MAHSULOTLAR SAHIFASI (FILTER + URL QIDIRUV)
   ============================================== */
function initProductPage() {
    // Agar bu mahsulotlar sahifasi bo'lmasa, kodni to'xtat
    const productGrid = document.getElementById('productsGrid');
    if (!productGrid) return;

    const searchInput = document.getElementById('searchInput');
    const productItems = document.querySelectorAll('.product-item');
    const checkboxes = document.querySelectorAll('.filter-checkbox');
    const priceInput = document.querySelectorAll(".price-input-container input");
    const rangeInput = document.querySelectorAll(".range-input input");
    const countText = document.getElementById('countText');
    const progress = document.getElementById("sliderProgress");

    // A) URL dan Qidiruv so'zini o'qish (Boshqa sahifadan kelganda)
    const urlParams = new URLSearchParams(window.location.search);
    const searchParam = urlParams.get('q');

    if (searchParam && searchInput) {
        // Inputga yozib qo'yamiz va filtrlaymiz
        searchInput.value = decodeURIComponent(searchParam);
        setTimeout(filterProducts, 100); // Ozgina kutib ishlatamiz
    }

    // B) Asosiy Filter Funksiyasi
    function filterProducts() {
        // 1. Qidiruv so'zi
        const searchText = searchInput ? searchInput.value.toLowerCase() : "";

        // 2. Kategoriya va Brendlar
        let checkedBoxes = Array.from(checkboxes).filter(c => c.checked).map(c => c.value);
        let cats = ['oshxona', 'tozalash', 'isitish', 'aqlli'];
        let brands = ['artel', 'samsung', 'lg', 'beko'];
        
        let selCats = checkedBoxes.filter(x => cats.includes(x));
        let selBrands = checkedBoxes.filter(x => brands.includes(x));

        // 3. Narx
        let minP = parseInt(priceInput[0]?.value) || 0;
        let maxP = parseInt(priceInput[1]?.value) || 10000000;

        let visibleCount = 0;

        productItems.forEach(item => {
            let iName = item.querySelector('.product-title').innerText.toLowerCase();
            let iCat = item.getAttribute('data-category');
            let iBrand = item.getAttribute('data-brand');
            let iPrice = parseInt(item.getAttribute('data-price'));

            // MANTIQ
            let isSearch = iName.includes(searchText);
            let isCat = selCats.length === 0 || selCats.includes(iCat);
            let isBrand = selBrands.length === 0 || selBrands.includes(iBrand);
            let isPrice = iPrice >= minP && iPrice <= maxP;

            if (isSearch && isCat && isBrand && isPrice) {
                item.style.display = "block";
                visibleCount++;
            } else {
                item.style.display = "none";
            }
        });

        if(countText) countText.innerText = `${visibleCount} ta mahsulot`;
    }

    // C) Hodisalarni ulash (Events)
    if(searchInput) searchInput.addEventListener('input', filterProducts);
    checkboxes.forEach(cb => cb.addEventListener('change', filterProducts));

    // Reset tugmasi
    const resetBtn = document.getElementById('resetBtn');
    if(resetBtn) {
        resetBtn.addEventListener('click', () => {
            if(searchInput) searchInput.value = "";
            checkboxes.forEach(c => c.checked = false);
            // URL tozalash
            window.history.pushState({}, document.title, window.location.pathname);
            filterProducts();
        });
    }

    // Slider Logikasi
    if(rangeInput.length > 0) {
        rangeInput.forEach(input => {
            input.addEventListener("input", (e) => {
                let minVal = parseInt(rangeInput[0].value);
                let maxVal = parseInt(rangeInput[1].value);
                let gap = 500000;

                if (maxVal - minVal < gap) {
                    if (e.target.className === "range-min") {
                        rangeInput[0].value = maxVal - gap;
                    } else {
                        rangeInput[1].value = minVal + gap;
                    }
                } else {
                    priceInput[0].value = minVal;
                    priceInput[1].value = maxVal;
                    if(progress) {
                        progress.style.left = (minVal / rangeInput[0].max) * 100 + "%";
                        progress.style.right = 100 - (maxVal / rangeInput[1].max) * 100 + "%";
                    }
                    filterProducts();
                }
            });
        });
    }
}

/* ==============================================
   3. GLOBAL BUTTONS (SAVATGA QO'SHISH / YURAK)
   ============================================== */
function initGlobalButtons() {
    document.body.addEventListener('click', (e) => {
        // Savat tugmasi
        const cartBtn = e.target.closest('.cart-btn') || e.target.closest('.btn-cart');
        if (cartBtn) {
            e.preventDefault();
            changeGlobalCount('cartCount', 1);
            
            // Animatsiya
            const oldHtml = cartBtn.innerHTML;
            cartBtn.innerHTML = '<i class="bi bi-check-lg"></i>';
            cartBtn.classList.add('btn-success');
            setTimeout(() => {
                cartBtn.innerHTML = oldHtml;
                cartBtn.classList.remove('btn-success');
            }, 1000);
        }

        // Yurakcha
        if (e.target.classList.contains('bi-heart') || e.target.classList.contains('bi-heart-fill')) {
            if (!e.target.closest('.nav-icon')) {
                e.preventDefault();
                if (e.target.classList.contains('bi-heart')) {
                    e.target.classList.replace('bi-heart', 'bi-heart-fill');
                    e.target.classList.add('text-danger');
                    changeGlobalCount('favCount', 1);
                } else {
                    e.target.classList.replace('bi-heart-fill', 'bi-heart');
                    e.target.classList.remove('text-danger');
                    changeGlobalCount('favCount', -1);
                }
            }
        }
    });
}

/* ==============================================
   4. SAVAT SAHIFASI (HISOB-KITOB)
   ============================================== */
function initCartPage() {
    const summaryTotal = document.querySelector('.summary-total');
    if (!summaryTotal) return; // Savat sahifasi emas

    console.log("Savat sahifasi hisoblanmoqda...");

    const cartItems = document.querySelectorAll('.cart-item');
    
    function calculateTotal() {
        let total = 0;
        let count = 0;
        document.querySelectorAll('.cart-item').forEach(item => {
            const priceText = item.querySelector('.cart-item-price').innerText;
            const price = parseInt(priceText.replace(/[^0-9]/g, ''));
            const qty = parseInt(item.querySelector('.qty-value').innerText);
            total += price * qty;
            count++; // Mahsulot turlari soni
        });

        // Ekranga chiqarish
        const formatted = total.toLocaleString('ru-RU') + " so'm";
        document.querySelector('.text-total-price').innerText = formatted;
        
        // Agar summary row bo'lsa
        const summaryPrice = document.querySelector('.summary-row span.fw-bold');
        if(summaryPrice) summaryPrice.innerText = formatted;
    }

    cartItems.forEach(item => {
        const minus = item.querySelector('.bi-dash-circle-fill').parentElement;
        const plus = item.querySelector('.bi-plus-lg').parentElement;
        const del = item.querySelector('.btn-delete');
        const qtyBox = item.querySelector('.qty-value');

        minus.addEventListener('click', () => {
            let v = parseInt(qtyBox.innerText);
            if(v > 1) { qtyBox.innerText = v - 1; calculateTotal(); }
        });

        plus.addEventListener('click', () => {
            let v = parseInt(qtyBox.innerText);
            qtyBox.innerText = v + 1; calculateTotal();
        });

        del.addEventListener('click', () => {
            if(confirm("O'chirilsinmi?")) {
                item.remove();
                calculateTotal();
                changeGlobalCount('cartCount', -1);
            }
        });
    });

    calculateTotal();
}

/* ==============================================
   5. YORDAMCHI VA LOGIN
   ============================================== */
function changeGlobalCount(key, num) {
    let val = parseInt(localStorage.getItem(key)) || 0;
    val += num;
    if(val < 0) val = 0;
    localStorage.setItem(key, val);
    updateBadges();
}

function updateBadges() {
    const c = localStorage.getItem('cartCount') || 0;
    const f = localStorage.getItem('favCount') || 0;
    document.querySelectorAll('#globalCartCount, #cartBadge, .badge-count.bg-primary').forEach(el => el.textContent = c);
    document.querySelectorAll('#globalFavCount, .badge-count.bg-danger').forEach(el => el.textContent = f);
}

function checkLoginStatus() {
    const icon = document.getElementById('userProfileIcon');
    if(icon) {
        if(localStorage.getItem('isLoggedIn') === 'true') {
            icon.href = 'profile.html';
            icon.classList.add('text-primary');
        } else {
            icon.href = 'login.html';
            icon.classList.remove('text-primary');
        }
    }
}

function initLoginSystem() {
    const loginForm = document.getElementById('loginForm');
    if(loginForm) {
        const lTab = document.getElementById('loginTab');
        const rTab = document.getElementById('registerTab');
        const rForm = document.getElementById('registerForm');
        
        if(lTab && rTab) {
            lTab.addEventListener('click', () => {
                loginForm.classList.remove('d-none');
                rForm.classList.add('d-none');
                lTab.classList.add('active');
                rTab.classList.remove('active');
            });
            rTab.addEventListener('click', () => {
                loginForm.classList.add('d-none');
                rForm.classList.remove('d-none');
                lTab.classList.remove('active');
                rTab.classList.add('active');
            });
        }

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            localStorage.setItem('isLoggedIn', 'true');
            window.location.href = 'profile.html';
        });

        if(rForm) {
            rForm.addEventListener('submit', (e) => {
                e.preventDefault();
                localStorage.setItem('isLoggedIn', 'true');
                window.location.href = 'profile.html';
            });
        }
    }

    const logout = document.querySelector('.profile-link.text-danger');
    if(logout) {
        logout.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('isLoggedIn');
            window.location.href = 'login.html';
        });
    }
}