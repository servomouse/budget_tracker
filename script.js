let budgetData = {};
let myPieChart;
const EXCHANGE_RATE = 500; // 1 USD = 500 Costa Rican colones
let currentView = 'categories'; // Track current view: 'categories' or 'groups'
let currentCategory = null; // Track which category we're viewing groups for

// Initialize chart
function initChart() {
    const ctx = document.getElementById('pie-chart').getContext('2d');
    myPieChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF',
                    '#FF9F40',
                    '#8AC926',
                    '#1982C4',
                    '#6A4C93',
                    '#F15BB5'
                ],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    callbacks: {
                        label: function(tooltipItem) {
                            const label = tooltipItem.label || '';
                            const value = tooltipItem.raw || 0;
                            return `${label}: $${value.toFixed(2)}`;
                        }
                    }
                }
            },
            onClick: function(event, elements) {
                handleChartClick(event, elements);
            }
        }
    });
}

// Handle chart click events
function handleChartClick(event, elements) {
    if (elements.length > 0) {
        // Get the index of the clicked element
        const index = elements[0].index;
        const label = myPieChart.data.labels[index];
        
        if (currentView === 'categories') {
            // Switch to groups view for the selected category
            currentView = 'groups';
            currentCategory = label;
            updateChart();
        }
    } else if (currentView === 'groups') {
        // If clicked outside a sector and in groups view, go back to categories
        currentView = 'categories';
        currentCategory = null;
        updateChart();
    }
}

// Fetch data from server
function fetchData() {
    fetch('/api/data')
        .then(response => response.json())
        .then(data => {
            budgetData = data;
            updateChart();
            // updateDateRange();
            updateCategoryDatalist(); // Update category datalist with fetched data
            updateGroupDatalist(); // Update group datalist based on selected category
        })
        .catch(error => console.error('Error fetching data:', error));
}

// Update chart with current data and date range
function updateChart() {
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;
    
    let aggregated;
    let title = '';
    
    if (currentView === 'categories') {
        // Show categories
        aggregated = aggregateDataByCategory(startDate, endDate);
        // title = 'Expenses by Category';
    } else {
        // Show groups for the selected category
        aggregated = aggregateDataByGroup(currentCategory, startDate, endDate);
        // title = `Expenses in "${currentCategory}"`;
    }
    
    const labels = Object.keys(aggregated);
    const values = Object.values(aggregated);
    
    myPieChart.data.labels = labels;
    myPieChart.data.datasets[0].data = values;
    myPieChart.update();
    
    // Update total
    const total = values.reduce((sum, val) => sum + val, 0);
    document.getElementById('total-label').textContent = `Total: $${total.toFixed(2)}`;
    
    // Update chart title
    document.querySelector('#pie-chart-div h2')?.remove();
    const chartTitle = document.createElement('h2');
    chartTitle.textContent = title;
    chartTitle.style.textAlign = 'center';
    chartTitle.style.marginBottom = '10px';
    document.getElementById('pie-chart-div').prepend(chartTitle);
}

// Aggregate data by category within date range
function aggregateDataByCategory(startDate, endDate) {
    const result = {};
    
    for (const date in budgetData) {
        // Skip if outside date range
        if (startDate && date < startDate) continue;
        if (endDate && date > endDate) continue;
        
        for (const category in budgetData[date]) {
            if (!result[category]) {
                result[category] = 0;
            }
            
            for (const group in budgetData[date][category]) {
                const prices = budgetData[date][category][group];
                for (const price of prices) {
                    result[category] += price;
                }
            }
        }
    }
    
    return result;
}

// Aggregate data by group for a specific category within date range
function aggregateDataByGroup(category, startDate, endDate) {
    const result = {};
    
    for (const date in budgetData) {
        // Skip if outside date range
        if (startDate && date < startDate) continue;
        if (endDate && date > endDate) continue;
        
        // Only process the specified category
        if (budgetData[date][category]) {
            for (const group in budgetData[date][category]) {
                if (!result[group]) {
                    result[group] = 0;
                }
                
                const prices = budgetData[date][category][group];
                for (const price of prices) {
                    result[group] += price;
                }
            }
        }
    }
    
    return result;
}

// Set date range to cover all data
function updateDateRange() {
    if (Object.keys(budgetData).length === 0) return;
    
    const dates = Object.keys(budgetData).sort();
    document.getElementById('start-date').value = dates[0];
    document.getElementById('end-date').value = dates[dates.length - 1];
}

// Update category datalist with all categories from the data (sorted alphabetically)
function updateCategoryDatalist() {
    // Extract all unique categories
    const categories = new Set();
    
    // Iterate through all data to collect categories
    for (const date in budgetData) {
        for (const category in budgetData[date]) {
            categories.add(category);
        }
    }
    
    // Convert to array and sort alphabetically
    const sortedCategories = Array.from(categories).sort();
    
    // Update category datalist
    const categoryDatalist = document.getElementById('category-options');
    categoryDatalist.innerHTML = ''; // Clear existing options
    sortedCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        categoryDatalist.appendChild(option);
    });
}

// Update group datalist with groups for the selected category (sorted alphabetically)
function updateGroupDatalist() {
    const selectedCategory = document.getElementById('category-input').value;
    const groupDatalist = document.getElementById('group-options');
    groupDatalist.innerHTML = ''; // Clear existing options
    
    // If no category is selected, don't show any groups
    if (!selectedCategory) return;
    
    // Extract all unique groups for the selected category
    const groups = new Set();
    
    // Iterate through all data to collect groups for the selected category
    for (const date in budgetData) {
        if (budgetData[date][selectedCategory]) {
            for (const group in budgetData[date][selectedCategory]) {
                groups.add(group);
            }
        }
    }
    
    // Convert to array and sort alphabetically
    const sortedGroups = Array.from(groups).sort();
    
    // Update group datalist
    sortedGroups.forEach(group => {
        const option = document.createElement('option');
        option.value = group;
        groupDatalist.appendChild(option);
    });
}

// Process price input to handle currency conversion and multiple values
function processPriceInput(input) {
    const prices = [];
    
    // Split by commas to handle multiple values
    const parts = input.split(',');
    
    for (const part of parts) {
        const trimmed = part.trim();
        
        if (trimmed === '') continue;
        
        // Check if it ends with $ (dollar sign)
        if (trimmed.endsWith('$')) {
            // Remove dollar sign and convert to number
            const value = parseFloat(trimmed.substring(0, trimmed.length - 1));
            if (!isNaN(value)) {
                prices.push(value); // Already in dollars
            }
        } else {
            // Convert from colones to dollars
            const value = parseFloat(trimmed);
            if (!isNaN(value)) {
                prices.push(value / EXCHANGE_RATE);
            }
        }
    }
    
    return prices;
}

// Add new budget item
function addItem() {
    const date = document.getElementById('date-input').value;
    const category = document.getElementById('category-input').value;
    const group = document.getElementById('group-input').value;
    const priceInput = document.getElementById('price-input').value;
    
    if (!date || !category || !group || !priceInput) {
        alert('Please fill all fields');
        return;
    }
    
    // Process the price input
    const prices = processPriceInput(priceInput);
    
    if (prices.length === 0) {
        alert('Please enter valid price values');
        return;
    }
    
    fetch('/api/add_item', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            date: date,
            category: category,
            group: group,
            prices: prices
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            // Clear only group and price inputs
            document.getElementById('group-input').value = '';
            document.getElementById('price-input').value = '';
            
            // Set focus back to group input for easier entry of next item
            document.getElementById('group-input').focus();

            fetchData();
            
            // If we're currently viewing the category that was just updated, refresh the chart
            if (currentView === 'categories' || currentCategory === category) {
                updateChart();
            }
            
            // Refresh datalists
            updateCategoryDatalist();
            updateGroupDatalist();
        } else {
            alert('Error adding item');
        }
    })
    .catch(error => console.error('Error adding item:', error));
}

// Import data from file
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = e => {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);
        
        fetch('/api/import', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                // Reset view to categories
                currentView = 'categories';
                currentCategory = null;
                fetchData();
                updateDateRange();
            } else {
                alert('Error importing file: ' + data.error);
            }
        })
        .catch(error => console.error('Error importing file:', error));
    };
    
    input.click();
}

// Export data to file
function exportData() {
    window.location.href = '/api/export';
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initChart();
    fetchData();
    updateDateRange();
    
    // Set today's date as default
    document.getElementById('date-input').valueAsDate = new Date();
    
    // Event listeners
    document.getElementById('add-button').addEventListener('click', addItem);
    document.getElementById('import-button').addEventListener('click', importData);
    document.getElementById('export-button').addEventListener('click', exportData);
    
    // Date range change listeners
    document.getElementById('start-date').addEventListener('change', () => {
        // Reset to categories view when date range changes
        currentView = 'categories';
        currentCategory = null;
        updateChart();
    });
    
    document.getElementById('end-date').addEventListener('change', () => {
        // Reset to categories view when date range changes
        currentView = 'categories';
        currentCategory = null;
        updateChart();
    });
    
    // Category input change listener - update group datalist when category changes
    document.getElementById('category-input').addEventListener('change', updateGroupDatalist);
    
    // Also update group datalist when category input loses focus (in case user types without selecting from datalist)
    document.getElementById('category-input').addEventListener('blur', updateGroupDatalist);
});