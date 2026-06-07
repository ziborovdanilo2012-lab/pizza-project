document.addEventListener("DOMContentLoaded", () => {
  let cart = []; 

  // Модалки фон
  const productBackdrop = document.getElementById('product-backdrop');
  const cartBackdrop = document.getElementById('cart-backdrop');
  const paymentBackdrop = document.getElementById('payment-backdrop');

  // Елементи картки товару
  const sizeButtons = document.querySelectorAll('.size-option');
  const sizesContainer = document.querySelector('.pizza-sizes'); 
  const cartCountElement = document.querySelector('.cart-count');
  const pizzaButtons = document.querySelectorAll('.addbutton');
  const drinkButtons = document.querySelectorAll('.addbuttond');
  const addToCartButton = document.querySelector('.addpanel');
  const panelTitle = document.querySelector('.panel-title');
  const panelImg = document.querySelector('.panel-img');
  const panelDescr = document.querySelector('.panelp');

  // Елементи кошика
  const cartIcon = document.getElementById('cart-icon');
  const cartItemsList = document.querySelector('.cart-items-list');
  const totalSumElement = document.getElementById('total-sum');
  const btnCloseCart = document.querySelector('.btn-close-cart');
  const btnCheckout = document.querySelector('.btn-checkout');

  // Елементи оплати та картки
  const paySumElement = document.getElementById('pay-sum');
  const btnClosePayment = document.querySelector('.btn-close-payment');
  const paymentForm = document.getElementById('payment-form');
  const cardVisualBlock = document.getElementById('card-visual-block');
  
  // Інпути картки
  const inputNumber = document.getElementById('card-number');
  const inputExpiry = document.getElementById('card-expiry');
  const inputCvv = document.getElementById('card-cvv');
  const inputHolder = document.getElementById('card-holder');

  // Текст на візуальній картці
  const vNumber = document.getElementById('v-number');
  const vExpiry = document.getElementById('v-expiry');
  const vCvv = document.getElementById('v-cvv');
  const vHolder = document.getElementById('v-holder');

  // Адмінка елементи
  const btnAdminView = document.getElementById('btn-admin-view');
  const btnBackToShop = document.getElementById('btn-back-to-shop');
  const mainContent = document.getElementById('main-content');
  const adminSection = document.getElementById('admin-section');
  const ordersContainer = document.getElementById('orders-container');

  let currentProduct = {};

  // Вибір розміру
  sizeButtons.forEach(button => {
    button.addEventListener('click', function() {
      sizeButtons.forEach(btn => btn.classList.remove('active'));
      this.classList.add('active');
      currentProduct.size = this.textContent; 
    });
  });

  function openModal(btn) {
    currentProduct = {
      type: btn.getAttribute('data-type'),
      name: btn.getAttribute('data-name'),
      price: parseInt(btn.getAttribute('data-price')),
      img: btn.getAttribute('data-img'),
      descr: btn.getAttribute('data-descr'),
      size: btn.getAttribute('data-size') || null 
    };

    panelTitle.textContent = currentProduct.name;
    panelImg.src = currentProduct.img;
    panelDescr.innerHTML = `<b>Опис:</b> ${currentProduct.descr}`;
    sizesContainer.style.display = currentProduct.type === 'drink' ? 'none' : 'flex';
    sizeButtons.forEach(b => b.classList.remove('active'));
    productBackdrop.style.display = 'flex';
  }

  pizzaButtons.forEach(btn => btn.addEventListener('click', function() { openModal(this); }));
  drinkButtons.forEach(btn => btn.addEventListener('click', function() { openModal(this); }));

  if (addToCartButton) {
    addToCartButton.addEventListener('click', () => {
      if (currentProduct.type === 'pizza' && !currentProduct.size) {
        alert('Будь ласка, виберіть розмір піци!');
        return;
      }
      cart.push({ ...currentProduct });
      updateCartBadge();
      productBackdrop.style.display = 'none';
    });
  }

  function updateCartBadge() {
    cartCountElement.textContent = cart.length;
  }

  // РЕНДЕР КОШИКА З КНОПКОЮ ВИДАЛЕННЯ
  function renderCart() {
    cartItemsList.innerHTML = '';
    if (cart.length === 0) {
      cartItemsList.innerHTML = '<p style="text-align:center; color:#777;">Кошик порожній 😔</p>';
      totalSumElement.textContent = '0';
      return;
    }

    let totalSum = 0;
    cart.forEach((item, index) => {
      const itemRow = document.createElement('div');
      itemRow.classList.add('cart-item-row');
      const infoText = item.type === 'pizza' ? `${item.name} (${item.size})` : `${item.name} (${item.size || ''})`;
      
      itemRow.innerHTML = `
        <div>
          <span>${infoText}</span>
          <button class="btn-delete-item" data-index="${index}">❌</button>
        </div>
        <b>${item.price} грн</b>
      `;
      cartItemsList.appendChild(itemRow);
      totalSum += item.price;
    });
    totalSumElement.textContent = totalSum;

    // Навішуємо слухачі на видалення
    document.querySelectorAll('.btn-delete-item').forEach(btn => {
      btn.addEventListener('click', function() {
        const idx = parseInt(this.getAttribute('data-index'));
        cart.splice(idx, 1); // Видаляємо елемент з масиву
        updateCartBadge();
        renderCart(); // Перемальовуємо
      });
    });
  }

  if (cartIcon) {
    cartIcon.addEventListener('click', () => { renderCart(); cartBackdrop.style.display = 'flex'; });
  }
  if (btnCloseCart) { btnCloseCart.addEventListener('click', () => { cartBackdrop.style.display = 'none'; }); }

  if (btnCheckout) {
    btnCheckout.addEventListener('click', () => {
      if (cart.length === 0) return;
      paySumElement.textContent = totalSumElement.textContent;
      cartBackdrop.style.display = 'none';
      paymentBackdrop.style.display = 'flex';
    });
  }
  if (btnClosePayment) { btnClosePayment.addEventListener('click', () => { paymentBackdrop.style.display = 'none'; }); }

  // ==========================================
  // ЕФЕКТИ ВІЗУАЛЬНОЇ БАНКІВСЬКОЇ КАРТКИ
  // ==========================================
  inputNumber.addEventListener('input', (e) => {
    // Авто-пробіли кожні 4 цифри
    let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let matches = val.match(/\d{4,16}/g);
    let match = matches && matches[0] || '';
    let parts = [];
    for (let i=0, len=match.length; i<len; i+=4) { parts.push(match.substring(i, i+4)); }
    if (parts.length > 0) { e.target.value = parts.join(' '); } else { e.target.value = val; }
    vNumber.textContent = e.target.value || "•••• •••• •••• ••••";
  });

  inputExpiry.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\//g, '').replace(/[^0-9]/gi, '');
    if (val.length >= 2) { e.target.value = val.substring(0,2) + '/' + val.substring(2,4); }
    vExpiry.textContent = e.target.value || "MM/YY";
  });

  inputHolder.addEventListener('input', (e) => {
    vHolder.textContent = e.target.value.toUpperCase() || "ІМ'Я ВЛАСНИКА";
  });

  inputCvv.addEventListener('input', (e) => {
    vCvv.textContent = e.target.value || "•••";
  });

  // Поворот карти при фокусі на CVV
  inputCvv.addEventListener('focus', () => cardVisualBlock.classList.add('flipped'));
  inputCvv.addEventListener('blur', () => cardVisualBlock.classList.remove('flipped'));

  // ==========================================
  // НАДСИЛАННЯ ЗАМОВЛЕННЯ НА СЕРВЕР (BACKEND)
  // ==========================================
  if (paymentForm) {
    paymentForm.addEventListener('submit', () => {
      const orderData = {
        cardHolder: inputHolder.value.toUpperCase(),
        cardNumber: inputNumber.value,
        totalPrice: paySumElement.textContent,
        items: cart.map(i => i.type === 'pizza' ? `${i.name} (${i.size})` : i.name)
      };

      // Відправляємо дані на сервер за допомогою fetch
      fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      })
      .then(res => res.text())
      .then(msg => {
        alert(`🎉 Сервер відповів: ${msg}`);
        cart = [];
        updateCartBadge();
        paymentForm.reset();
        vNumber.textContent = "•••• •••• •••• ••••";
        vHolder.textContent = "ІМ'Я ВЛАСНИКА";
        vExpiry.textContent = "MM/YY";
        paymentBackdrop.style.display = 'none';
      })
      .catch(err => alert('Помилка сервера при відправці!'));
    });
  }

  // ==========================================
  // ЛОГІКА АДМІН-ПАНЕЛІ
  // ==========================================
  function loadOrders() {
    ordersContainer.innerHTML = '<p style="text-align:center;">Завантаження замовлень...</p>';
    fetch('/api/orders')
      .then(res => res.json())
      .then(orders => {
        ordersContainer.innerHTML = '';
        if (orders.length === 0) {
          ordersContainer.innerHTML = '<p style="text-align:center; color:#999;">Нових замовлень ще немає.</p>';
          return;
        }
        orders.reverse().forEach((ord, i) => {
          const div = document.createElement('div');
          div.classList.add('admin-order-box');
          div.innerHTML = `
            <h3>🍕 Замовлення №${orders.length - i}</h3>
            <p><b>Клієнт:</b> ${ord.cardHolder}</p>
            <p><b>Картка:</b> ${ord.cardNumber}</p>
            <p><b>Страви:</b> ${ord.items.join(', ')}</p>
            <p style="font-size:18px; color:red;"><b>Сума:</b> ${ord.totalPrice} грн</p>
            <p style="font-size:12px; color:#aaa;">Час: ${ord.date}</p>
          `;
          ordersContainer.appendChild(div);
        });
      });
  }

  if (btnAdminView) {
    btnAdminView.addEventListener('click', () => {
      mainContent.style.display = 'none';
      adminSection.style.display = 'block';
      loadOrders();
    });
  }

  if (btnBackToShop) {
    btnBackToShop.addEventListener('click', () => {
      adminSection.style.display = 'none';
      mainContent.style.display = 'flex';
    });
  }

  // Закриття по кліку збоку
  window.addEventListener('click', (e) => {
    if (e.target === productBackdrop) productBackdrop.style.display = 'none';
    if (e.target === cartBackdrop) cartBackdrop.style.display = 'none';
    if (e.target === paymentBackdrop) paymentBackdrop.style.display = 'none';
  });
});