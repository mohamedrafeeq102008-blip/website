// Utility Functions

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Format currency
function formatCurrency(amount) {
    return parseFloat(amount).toFixed(2);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Get month/year string for filtering
function getMonthYearString(date) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// Generate QR Code
function generateQRCode(elementId, text) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    // Clear existing QR code
    element.innerHTML = '';
    
    // Create QR code
    new QRCode(element, {
        text: text,
        width: 200,
        height: 200,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });
}

// Print Bill
function printBill(orderData) {
    // Populate bill template
    document.getElementById('bill-date').textContent = formatDate(orderData.date);
    document.getElementById('bill-order-id').textContent = `Order ID: ${orderData.id}`;
    
    const billItemsContainer = document.getElementById('bill-items');
    billItemsContainer.innerHTML = '';
    
    orderData.items.forEach(item => {
        const billItem = document.createElement('div');
        billItem.className = 'bill-item';
        billItem.innerHTML = `
            <div>
                <strong>${item.name}</strong> x ${item.quantity}
            </div>
            <div>$${formatCurrency(item.price * item.quantity)}</div>
        `;
        billItemsContainer.appendChild(billItem);
    });
    
    document.getElementById('bill-total').textContent = formatCurrency(orderData.total);
    
    // Generate QR code
    const qrData = `${orderData.id}|${orderData.total}|${orderData.date}`;
    generateQRCode('bill-qr', qrData);
    
    // Wait for QR code to render, then print
    setTimeout(() => {
        window.print();
    }, 500);
}

// Export sales data to CSV
function exportSalesToCSV(salesData, monthYear) {
    const headers = ['Date', 'Order ID', 'Total', 'Items Count'];
    const rows = salesData.map(sale => [
        formatDate(sale.date),
        sale.id,
        formatCurrency(sale.total),
        sale.items.length
    ]);
    
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${monthYear}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Load image from URL and validate
function loadImageFromURL(url, callback) {
    const img = new Image();
    img.onload = () => callback(true, url);
    img.onerror = () => callback(false, null);
    img.src = url;
}

// Convert file to base64
function fileToBase64(file, callback) {
    const reader = new FileReader();
    reader.onload = (e) => callback(e.target.result);
    reader.onerror = () => callback(null);
    reader.readAsDataURL(file);
}

// Validate image file
function validateImageFile(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    if (!validTypes.includes(file.type)) {
        return { valid: false, error: 'Please select a valid image file (JPEG, PNG, GIF, or WebP)' };
    }
    
    if (file.size > maxSize) {
        return { valid: false, error: 'Image size must be less than 5MB' };
    }
    
    return { valid: true };
}

