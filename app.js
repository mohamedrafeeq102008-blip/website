// Main Application Logic

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Initialize navigation
    setupNavigation();
    
    // Initialize views
    initializeMenuView();
    initializeCartView();
    initializeSalesView();
    initializeManageView();
    
    // Load initial data
    if (getMenuItems().length === 0) {
        // Add some sample menu items if empty
        loadSampleMenuItems();
    }
    
    // Show menu view by default
    showView('menu');
}

// Navigation
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.getAttribute('data-view');
            showView(view);
        });
    });
}

function showView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    
    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected view
    const selectedView = document.getElementById(`${viewName}-view`);
    if (selectedView) {
        selectedView.classList.add('active');
    }
    
    // Activate corresponding nav button
    const selectedBtn = document.querySelector(`.nav-btn[data-view="${viewName}"]`);
    if (selectedBtn) {
        selectedBtn.classList.add('active');
    }
    
    // Refresh view data
    if (viewName === 'menu') {
        renderMenu();
    } else if (viewName === 'cart') {
        renderCart();
    } else if (viewName === 'sales') {
        renderSalesReport();
    } else if (viewName === 'manage') {
        renderManageMenu();
    }
}

// Menu View
function initializeMenuView() {
    // Category filter
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderMenu(btn.getAttribute('data-category'));
        });
    });
}

function renderMenu(category = 'all') {
    const menuItems = getMenuItems();
    const container = document.getElementById('menu-items');
    const emptyState = document.getElementById('menu-empty');
    
    container.innerHTML = '';
    
    let filteredItems = menuItems;
    if (category !== 'all') {
        filteredItems = menuItems.filter(item => item.category === category);
    }
    
    if (filteredItems.length === 0) {
        container.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    container.style.display = 'grid';
    emptyState.style.display = 'none';
    
    filteredItems.forEach(item => {
        const menuItem = createMenuItemElement(item);
        container.appendChild(menuItem);
    });
}

function createMenuItemElement(item) {
    const div = document.createElement('div');
    div.className = 'menu-item';
    
    const imageSrc = item.image || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VjZjBmMSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=';
    
    div.innerHTML = `
        ${item.image ? `<img src="${item.image}" alt="${item.name}" class="menu-item-image">` : ''}
        <div class="menu-item-content">
            <div class="menu-item-name">${item.name}</div>
            ${item.description ? `<div class="menu-item-description">${item.description}</div>` : ''}
            <div class="menu-item-footer">
                <div class="menu-item-price">$${formatCurrency(item.price)}</div>
                <button class="btn btn-primary" onclick="addToCart('${item.id}')">Add to Cart</button>
            </div>
        </div>
    `;
    
    return div;
}

// Sample menu items
function loadSampleMenuItems() {
    const sampleItems = [
        {
            id: generateId(),
            name: 'Caesar Salad',
            description: 'Fresh romaine lettuce with Caesar dressing',
            price: 8.99,
            category: 'appetizer'
        },
        {
            id: generateId(),
            name: 'Grilled Chicken',
            description: 'Tender grilled chicken breast with herbs',
            price: 15.99,
            category: 'main'
        },
        {
            id: generateId(),
            name: 'Chocolate Cake',
            description: 'Rich chocolate cake with vanilla frosting',
            price: 6.99,
            category: 'dessert'
        },
        {
            id: generateId(),
            name: 'Fresh Orange Juice',
            description: 'Freshly squeezed orange juice',
            price: 3.99,
            category: 'drink'
        }
    ];
    
    saveMenuItems(sampleItems);
}

// Make functions globally available
window.showView = showView;
window.addToCart = addToCart;

