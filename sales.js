// Sales Reporting

// Get sales from localStorage
function getSales() {
    const sales = localStorage.getItem('sales');
    return sales ? JSON.parse(sales) : [];
}

// Save sales to localStorage
function saveSales(sales) {
    localStorage.setItem('sales', JSON.stringify(sales));
}

// Initialize sales view
function initializeSalesView() {
    // Month selector
    populateMonthSelector();
    document.getElementById('month-select').addEventListener('change', renderSalesReport);
    
    // Export button
    document.getElementById('export-sales-btn').addEventListener('click', exportSalesReport);
}

// Populate month selector
function populateMonthSelector() {
    const sales = getSales();
    const select = document.getElementById('month-select');
    
    // Get unique month-year combinations
    const monthYears = new Set();
    sales.forEach(sale => {
        monthYears.add(getMonthYearString(sale.date));
    });
    
    // Add current month if no sales
    if (monthYears.size === 0) {
        monthYears.add(getMonthYearString(new Date()));
    }
    
    // Sort and create options
    const sortedMonths = Array.from(monthYears).sort().reverse();
    
    select.innerHTML = '';
    sortedMonths.forEach(monthYear => {
        const option = document.createElement('option');
        option.value = monthYear;
        const [year, month] = monthYear.split('-');
        const monthName = new Date(year, parseInt(month) - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        option.textContent = monthName;
        select.appendChild(option);
    });
    
    // Select most recent month by default
    if (sortedMonths.length > 0) {
        select.value = sortedMonths[0];
    }
}

// Render sales report
function renderSalesReport() {
    const selectedMonthYear = document.getElementById('month-select').value;
    const sales = getSales();
    
    // Filter sales by selected month
    const filteredSales = sales.filter(sale => getMonthYearString(sale.date) === selectedMonthYear);
    
    const statsContainer = document.getElementById('sales-stats');
    const chartContainer = document.getElementById('sales-chart');
    const emptyState = document.getElementById('sales-empty');
    
    if (filteredSales.length === 0) {
        statsContainer.innerHTML = '';
        chartContainer.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    // Calculate statistics
    const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
    const transactionCount = filteredSales.length;
    const averageTransaction = totalRevenue / transactionCount;
    
    // Group by day
    const dailySales = {};
    filteredSales.forEach(sale => {
        const date = new Date(sale.date);
        const dayKey = date.toISOString().split('T')[0];
        if (!dailySales[dayKey]) {
            dailySales[dayKey] = 0;
        }
        dailySales[dayKey] += sale.total;
    });
    
    const maxDailySales = Math.max(...Object.values(dailySales));
    
    // Render statistics
    statsContainer.innerHTML = `
        <div class="stat-card">
            <div class="stat-label">Total Revenue</div>
            <div class="stat-value">$${formatCurrency(totalRevenue)}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Transactions</div>
            <div class="stat-value">${transactionCount}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Average Transaction</div>
            <div class="stat-value">$${formatCurrency(averageTransaction)}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Days with Sales</div>
            <div class="stat-value">${Object.keys(dailySales).length}</div>
        </div>
    `;
    
    // Render chart
    const sortedDays = Object.keys(dailySales).sort();
    chartContainer.innerHTML = `
        <h3 style="margin-bottom: 1rem;">Daily Sales Breakdown</h3>
        <div class="chart-container">
            ${sortedDays.map(day => {
                const sales = dailySales[day];
                const percentage = maxDailySales > 0 ? (sales / maxDailySales) * 100 : 0;
                const date = new Date(day);
                const dayLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                return `
                    <div class="chart-bar">
                        <div class="chart-label">${dayLabel}</div>
                        <div class="chart-bar-fill" style="width: ${percentage}%">
                            $${formatCurrency(sales)}
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// Export sales report
function exportSalesReport() {
    const selectedMonthYear = document.getElementById('month-select').value;
    const sales = getSales();
    
    // Filter sales by selected month
    const filteredSales = sales.filter(sale => getMonthYearString(sale.date) === selectedMonthYear);
    
    if (filteredSales.length === 0) {
        alert('No sales data to export for the selected month');
        return;
    }
    
    exportSalesToCSV(filteredSales, selectedMonthYear);
}

