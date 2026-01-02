// Cart Management

// Get cart from localStorage
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Add item to cart
function addToCart(itemId) {
    const menuItems = getMenuItems();
    const item = menuItems.find(i => i.id === itemId);
    
    if (!item) {
        alert('Item not found');
        return;
    }
    
    const cart = getCart();
    const existingItem = cart.find(c => c.itemId === itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            itemId: itemId,
            quantity: 1,
            price: item.price
        });
    }
    
    saveCart(cart);
    
    // Update cart display if cart view is active
    if (document.getElementById('cart-view').classList.contains('active')) {
        renderCart();
    }
}

// Remove item from cart
function removeFromCart(itemId) {
    const cart = getCart();
    const filteredCart = cart.filter(c => c.itemId !== itemId);
    saveCart(filteredCart);
    renderCart();
}

// Update item quantity in cart
function updateCartQuantity(itemId, quantity) {
    if (quantity <= 0) {
        removeFromCart(itemId);
        return;
    }
    
    const cart = getCart();
    const item = cart.find(c => c.itemId === itemId);
    if (item) {
        item.quantity = parseInt(quantity);
        saveCart(cart);
        renderCart();
    }
}

// Clear cart
function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        saveCart([]);
        renderCart();
    }
}

// Get cart total
function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Initialize cart view
function initializeCartView() {
    // Clear cart button
    document.getElementById('clear-cart-btn').addEventListener('click', clearCart);
    
    // Pay now button
    document.getElementById('pay-now-btn').addEventListener('click', processPayment);
}

// Render cart
function renderCart() {
    const cart = getCart();
    const menuItems = getMenuItems();
    const container = document.getElementById('cart-items');
    const emptyState = document.getElementById('cart-empty');
    const summary = document.getElementById('cart-summary');
    
    container.innerHTML = '';
    
    if (cart.length === 0) {
        emptyState.style.display = 'block';
        summary.style.display = 'none';
        return;
    }
    
    emptyState.style.display = 'none';
    summary.style.display = 'block';
    
    cart.forEach(cartItem => {
        const menuItem = menuItems.find(m => m.id === cartItem.itemId);
        if (!menuItem) return;
        
        const cartItemElement = createCartItemElement(menuItem, cartItem);
        container.appendChild(cartItemElement);
    });
    
    // Update total
    document.getElementById('cart-total').textContent = formatCurrency(getCartTotal());
}

function createCartItemElement(menuItem, cartItem) {
    const div = document.createElement('div');
    div.className = 'cart-item';
    
    const imageSrc = menuItem.image || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiBmaWxsPSIjZWNmMGYxIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';
    
    div.innerHTML = `
        <img src="${imageSrc}" alt="${menuItem.name}" class="cart-item-image">
        <div class="cart-item-details">
            <div class="cart-item-name">${menuItem.name}</div>
            <div class="cart-item-price">$${formatCurrency(cartItem.price)} each</div>
        </div>
        <div class="cart-item-controls">
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateCartQuantity('${cartItem.itemId}', ${cartItem.quantity - 1})">-</button>
                <input type="number" class="quantity-input" value="${cartItem.quantity}" min="1" 
                       onchange="updateCartQuantity('${cartItem.itemId}', this.value)">
                <button class="quantity-btn" onclick="updateCartQuantity('${cartItem.itemId}', ${cartItem.quantity + 1})">+</button>
            </div>
        </div>
        <div class="cart-item-total">$${formatCurrency(cartItem.price * cartItem.quantity)}</div>
        <button class="btn btn-danger btn-sm" onclick="removeFromCart('${cartItem.itemId}')">Remove</button>
    `;
    
    return div;
}

// Process payment
function processPayment() {
    const cart = getCart();
    const menuItems = getMenuItems();
    
    if (cart.length === 0) {
        alert('Cart is empty');
        return;
    }
    
    // Create order data
    const orderData = {
        id: generateId(),
        date: new Date().toISOString(),
        items: cart.map(cartItem => {
            const menuItem = menuItems.find(m => m.id === cartItem.itemId);
            return {
                name: menuItem ? menuItem.name : 'Unknown Item',
                quantity: cartItem.quantity,
                price: cartItem.price
            };
        }),
        total: getCartTotal()
    };
    
    // Save to sales
    const sales = getSales();
    sales.push(orderData);
    saveSales(sales);
    
    // Print bill with QR code
    printBill(orderData);
    
    // Clear cart
    saveCart([]);
    
    // Update cart display
    setTimeout(() => {
        renderCart();
        alert('Payment processed successfully!');
    }, 1000);
}


// Make functions globally available
window.updateCartQuantity = updateCartQuantity;
window.removeFromCart = removeFromCart;

