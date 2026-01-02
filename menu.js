// Menu Management

// Get menu items from localStorage
function getMenuItems() {
    const menu = localStorage.getItem('menu');
    return menu ? JSON.parse(menu) : [];
}

// Save menu items to localStorage
function saveMenuItems(menuItems) {
    localStorage.setItem('menu', JSON.stringify(menuItems));
}

// Initialize manage view
function initializeManageView() {
    const form = document.getElementById('menu-form');
    const cancelBtn = document.getElementById('cancel-edit-btn');
    
    // Image input tabs
    setupImageTabs();
    
    // Form submission
    form.addEventListener('submit', handleMenuFormSubmit);
    
    // Cancel edit
    cancelBtn.addEventListener('click', cancelEdit);
    
    // Image upload
    document.getElementById('image-upload').addEventListener('change', handleImageUpload);
    
    // Image URL load
    document.getElementById('load-url-btn').addEventListener('click', handleImageURLLoad);
    
    // Image search
    document.getElementById('search-images-btn').addEventListener('click', handleImageSearch);
    
    // Search on Enter key
    document.getElementById('image-search').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleImageSearch();
        }
    });
}

// Setup image input tabs
function setupImageTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            
            // Remove active class from all tabs
            tabButtons.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            // Add active class to selected tab
            btn.classList.add('active');
            document.getElementById(`${tabName}-tab`).classList.add('active');
            
            // Clear previews when switching tabs
            clearImagePreviews();
        });
    });
}

// Handle image upload
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const validation = validateImageFile(file);
    if (!validation.valid) {
        alert(validation.error);
        e.target.value = '';
        return;
    }
    
    fileToBase64(file, (base64) => {
        if (base64) {
            document.getElementById('upload-preview').innerHTML = `<img src="${base64}" alt="Preview">`;
            document.getElementById('upload-preview').setAttribute('data-image', base64);
        } else {
            alert('Failed to load image');
        }
    });
}

// Handle image URL load
function handleImageURLLoad() {
    const url = document.getElementById('image-url').value.trim();
    if (!url) {
        alert('Please enter an image URL');
        return;
    }
    
    const preview = document.getElementById('url-preview');
    preview.innerHTML = '<p>Loading...</p>';
    
    loadImageFromURL(url, (success, imageUrl) => {
        if (success) {
            preview.innerHTML = `<img src="${imageUrl}" alt="Preview">`;
            preview.setAttribute('data-image', imageUrl);
        } else {
            preview.innerHTML = '<p style="color: red;">Failed to load image. Please check the URL.</p>';
            preview.removeAttribute('data-image');
        }
    });
}

// Handle image search (Unsplash API)
async function handleImageSearch() {
    const query = document.getElementById('image-search').value.trim();
    if (!query) {
        alert('Please enter a search term');
        return;
    }
    
    const resultsContainer = document.getElementById('search-preview');
    resultsContainer.innerHTML = '<p>Searching...</p>';
    
    // Note: In production, you would need to use your own Unsplash API key
    // For now, we'll use a placeholder approach or demo
    // You can get a free API key from https://unsplash.com/developers
    
    try {
        // Using Unsplash Source API (no key required, but limited)
        // For production, use: https://api.unsplash.com/search/photos
        const response = await fetch(`https://source.unsplash.com/featured/?${encodeURIComponent(query)}`);
        
        if (response.ok) {
            // For demo, we'll show a single result
            // In production with API key, you'd get multiple results
            resultsContainer.innerHTML = `
                <div class="search-result-item" onclick="selectSearchImage('${response.url}')">
                    <img src="${response.url}" alt="${query}">
                </div>
                <p style="font-size: 0.8rem; color: #7f8c8d; margin-top: 0.5rem;">
                    Note: For full search functionality, add your Unsplash API key in menu.js
                </p>
            `;
        } else {
            // Fallback: Use placeholder or show instructions
            resultsContainer.innerHTML = `
                <p style="color: #7f8c8d;">
                    To use image search, you need an Unsplash API key.<br>
                    Get one free at <a href="https://unsplash.com/developers" target="_blank">unsplash.com/developers</a><br>
                    Then update the API endpoint in menu.js
                </p>
                <p style="font-size: 0.9rem; margin-top: 1rem;">
                    Alternative: Use the Upload or URL tab to add images.
                </p>
            `;
        }
    } catch (error) {
        resultsContainer.innerHTML = `
            <p style="color: red;">Search failed. Please use Upload or URL tab instead.</p>
            <p style="font-size: 0.9rem; margin-top: 0.5rem; color: #7f8c8d;">
                For image search, configure Unsplash API key in menu.js
            </p>
        `;
    }
}

// Select image from search results
function selectSearchImage(imageUrl) {
    document.getElementById('search-preview-selected').innerHTML = `<img src="${imageUrl}" alt="Selected">`;
    document.getElementById('search-preview-selected').setAttribute('data-image', imageUrl);
    
    // Mark selected item
    document.querySelectorAll('.search-result-item').forEach(item => {
        item.classList.remove('selected');
        if (item.querySelector('img').src === imageUrl) {
            item.classList.add('selected');
        }
    });
}

// Clear image previews
function clearImagePreviews() {
    document.querySelectorAll('.image-preview').forEach(preview => {
        preview.innerHTML = '';
        preview.removeAttribute('data-image');
    });
    document.getElementById('image-upload').value = '';
    document.getElementById('image-url').value = '';
    document.getElementById('image-search').value = '';
    document.getElementById('search-preview').innerHTML = '';
}

// Get selected image from active tab
function getSelectedImage() {
    const activeTab = document.querySelector('.tab-btn.active');
    if (!activeTab) return null;
    
    const tabName = activeTab.getAttribute('data-tab');
    let previewElement;
    
    if (tabName === 'upload') {
        previewElement = document.getElementById('upload-preview');
    } else if (tabName === 'url') {
        previewElement = document.getElementById('url-preview');
    } else if (tabName === 'search') {
        previewElement = document.getElementById('search-preview-selected');
    }
    
    return previewElement?.getAttribute('data-image') || null;
}

// Handle menu form submission
function handleMenuFormSubmit(e) {
    e.preventDefault();
    
    const itemId = document.getElementById('item-id').value;
    const name = document.getElementById('item-name').value.trim();
    const description = document.getElementById('item-description').value.trim();
    const price = parseFloat(document.getElementById('item-price').value);
    const category = document.getElementById('item-category').value;
    const image = getSelectedImage();
    
    if (!name || !price || !category) {
        alert('Please fill in all required fields');
        return;
    }
    
    const menuItems = getMenuItems();
    
    if (itemId) {
        // Update existing item
        const index = menuItems.findIndex(item => item.id === itemId);
        if (index !== -1) {
            menuItems[index] = {
                ...menuItems[index],
                name,
                description,
                price,
                category,
                image: image || menuItems[index].image
            };
        }
    } else {
        // Add new item
        const newItem = {
            id: generateId(),
            name,
            description,
            price,
            category,
            image: image || null
        };
        menuItems.push(newItem);
    }
    
    saveMenuItems(menuItems);
    
    // Reset form
    resetMenuForm();
    
    // Refresh menu list
    renderManageMenu();
    
    // Refresh menu view if active
    if (document.getElementById('menu-view').classList.contains('active')) {
        renderMenu();
    }
    
    alert(itemId ? 'Menu item updated successfully' : 'Menu item added successfully');
}

// Reset menu form
function resetMenuForm() {
    document.getElementById('menu-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('form-title').textContent = 'Add New Item';
    document.getElementById('cancel-edit-btn').style.display = 'none';
    clearImagePreviews();
}

// Cancel edit
function cancelEdit() {
    resetMenuForm();
}

// Edit menu item
function editMenuItem(itemId) {
    const menuItems = getMenuItems();
    const item = menuItems.find(i => i.id === itemId);
    
    if (!item) return;
    
    // Populate form
    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-description').value = item.description || '';
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-category').value = item.category;
    document.getElementById('form-title').textContent = 'Edit Item';
    document.getElementById('cancel-edit-btn').style.display = 'inline-block';
    
    // Set image preview if exists
    if (item.image) {
        document.getElementById('upload-preview').innerHTML = `<img src="${item.image}" alt="Preview">`;
        document.getElementById('upload-preview').setAttribute('data-image', item.image);
    }
    
    // Scroll to form
    document.querySelector('.menu-form-section').scrollIntoView({ behavior: 'smooth' });
}

// Delete menu item
function deleteMenuItem(itemId) {
    if (!confirm('Are you sure you want to delete this menu item?')) {
        return;
    }
    
    const menuItems = getMenuItems();
    const filteredItems = menuItems.filter(item => item.id !== itemId);
    saveMenuItems(filteredItems);
    
    // Reset form if editing this item
    if (document.getElementById('item-id').value === itemId) {
        resetMenuForm();
    }
    
    renderManageMenu();
    
    // Refresh menu view if active
    if (document.getElementById('menu-view').classList.contains('active')) {
        renderMenu();
    }
}

// Render manage menu list
function renderManageMenu() {
    const menuItems = getMenuItems();
    const container = document.getElementById('manage-menu-items');
    
    container.innerHTML = '';
    
    if (menuItems.length === 0) {
        container.innerHTML = '<p class="empty-state">No menu items. Add your first item using the form.</p>';
        return;
    }
    
    menuItems.forEach(item => {
        const itemElement = createManageMenuItemElement(item);
        container.appendChild(itemElement);
    });
}

function createManageMenuItemElement(item) {
    const div = document.createElement('div');
    div.className = 'manage-menu-item';
    
    const imageSrc = item.image || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VjZjBmMSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=';
    
    div.innerHTML = `
        <img src="${imageSrc}" alt="${item.name}" class="manage-menu-item-image">
        <div class="manage-menu-item-details">
            <div class="manage-menu-item-name">${item.name}</div>
            <div class="manage-menu-item-category">${item.category.charAt(0).toUpperCase() + item.category.slice(1)}</div>
            ${item.description ? `<div style="color: #7f8c8d; font-size: 0.9rem; margin: 0.25rem 0;">${item.description}</div>` : ''}
            <div class="manage-menu-item-price">$${formatCurrency(item.price)}</div>
        </div>
        <div class="manage-menu-item-actions">
            <button class="btn btn-secondary btn-sm" onclick="editMenuItem('${item.id}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteMenuItem('${item.id}')">Delete</button>
        </div>
    `;
    
    return div;
}

// Make functions globally available
window.editMenuItem = editMenuItem;
window.deleteMenuItem = deleteMenuItem;
window.selectSearchImage = selectSearchImage;

