let tg = window.Telegram.WebApp;
tg.expand();
tg.enableClosingConfirmation();

// Товары (загружаются из каталога)
const products = [
    {id: 1, name: "Кухня Даринг 1", category: "Кухни", desc: "Современное оборудование и технологии", img: "https://via.placeholder.com/600x400/4a90e2/ffffff?text=Кухня+Даринг+1"},
    {id: 2, name: "Кухня Дарк", category: "Кухни", desc: "Современный дизайн", img: "https://via.placeholder.com/600x400/34495e/ffffff?text=Кухня+Дарк"},
    {id: 3, name: "Кухня Версаче", category: "Кухни", desc: "Премиум сегмент", img: "https://via.placeholder.com/600x400/2ecc71/ffffff?text=Кухня+Версаче"},
    
    {id: 4, name: "Шкаф Ультра", category: "Шкафы", desc: "Стиль и качество", img: "https://via.placeholder.com/600x400/e74c3c/ffffff?text=Шкаф+Ультра"},
    {id: 5, name: "Шкаф Лофт 1", category: "Шкафы", desc: "Функциональность и стиль", img: "https://via.placeholder.com/600x400/95a5a6/ffffff?text=Шкаф+Лофт+1"},
    
    {id: 6, name: "Гостиная Дрифт", category: "Гостиные", desc: "Индивидуальный подход", img: "https://via.placeholder.com/600x400/9b59b6/ffffff?text=Гостиная+Дрифт"},
    
    {id: 7, name: "Спальня Венеция", category: "Спальни", desc: "Европейские стандарты", img: "https://via.placeholder.com/600x400/1abc9c/ffffff?text=Спальня+Венеция"},
    {id: 8, name: "Спальня Минори", category: "Спальни", desc: "Классический дизайн", img: "https://via.placeholder.com/600x400/f39c12/ffffff?text=Спальня+Минори"},
    {id: 9, name: "Спальня Трест", category: "Спальни", desc: "Современные решения", img: "https://via.placeholder.com/600x400/3498db/ffffff?text=Спальня+Трест"},
    
    {id: 10, name: "Прихожая Конан", category: "Прихожие", desc: "Сертифицированное качество", img: "https://via.placeholder.com/600x400/e67e22/ffffff?text=Прихожая+Конан"},
    {id: 11, name: "Прихожая Интрига", category: "Прихожие", desc: "Компактное решение", img: "https://via.placeholder.com/600x400/16a085/ffffff?text=Прихожая+Интрига"},
    {id: 12, name: "Прихожая Вероника", category: "Прихожие", desc: "Функциональность и эстетика", img: "https://via.placeholder.com/600x400/c0392b/ffffff?text=Прихожая+Вероника"}
];

let cart = [];
let currentCategory = "Все";

// Категории
const categories = ["Все", "Кухни", "Шкафы", "Гостиные", "Спальни", "Прихожие"];

function initCategories() {
    document.getElementById('categories').innerHTML = categories.map(cat => 
        `<button class="category-btn ${cat === currentCategory ? 'active' : ''}" onclick="filterCategory('${cat}')">${cat}</button>`
    ).join('');
}

function renderProducts() {
    const filtered = currentCategory === "Все" 
        ? products 
        : products.filter(p => p.category === currentCategory);
    
    document.getElementById('products').innerHTML = filtered.map(p => `
        <div class="product-card" onclick="addToCart(${p.id})">
            <img src="${p.img}" alt="${p.name}">
            <div class="product-info">
                <div class="product-name">${p.name}</div>
                <div class="product-desc">${p.desc}</div>
                <div class="product-price">Цена по запросу</div>
            </div>
        </div>
    `).join('');
}

function filterCategory(cat) {
    currentCategory = cat;
    initCategories();
    renderProducts();
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(c => c.id === id);
    
    if (existing) {
        existing.qty++;
    } else {
        cart.push({...product, qty: 1});
    }
    
    updateCartCount();
    tg.HapticFeedback.impactOccurred("medium");
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartCount();
    renderCart();
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cart-count').textContent = count;
}

function openCart() {
    if (cart.length === 0) {
        tg.showAlert('Корзина пуста. Добавьте товары для расчёта.');
        return;
    }
    document.getElementById('cart-modal').style.display = 'block';
    renderCart();
}

function closeCart() {
    document.getElementById('cart-modal').style.display = 'none';
}

function renderCart() {
    const cartItemsEl = document.getElementById('cart-items');
    
    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<div class="empty-cart">Корзина пуста</div>';
        return;
    }
    
    cartItemsEl.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-qty">Количество: ${item.qty}</div>
            </div>
            <div class="cart-item-remove" onclick="removeFromCart(${item.id})">×</div>
        </div>
    `).join('');
}

function checkout() {
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const comment = document.getElementById('comment').value.trim();
    
    if (!phone) {
        tg.showAlert('Укажите ваш телефон');
        return;
    }
    
    if (!address) {
        tg.showAlert('Укажите адрес доставки');
        return;
    }
    
    if (cart.length === 0) {
        tg.showAlert('Корзина пуста');
        return;
    }
    
    // Отправляем данные в бота
    tg.sendData(JSON.stringify({
        items: cart,
        phone: phone,
        address: address,
        comment: comment
    }));
}

// Закрытие модалки по клику вне её
window.onclick = function(event) {
    const modal = document.getElementById('cart-modal');
    if (event.target === modal) {
        closeCart();
    }
}

// Инициализация
initCategories();
renderProducts();