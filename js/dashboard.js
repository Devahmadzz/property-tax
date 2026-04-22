document.addEventListener('DOMContentLoaded', () => {
    const user = checkAuth();
    if (user) {
        document.getElementById('user-display').textContent = user.username;
    }

    loadDashboardData();
});

async function loadDashboardData() {
    try {
        const response = await fetch('data/properties.json');
        const properties = await response.json();
        
        // Calculate stats
        const total = properties.length;
        const paid = properties.filter(p => p.status === 'Paid').length;
        const unpaid = properties.filter(p => p.status === 'Owing').length;
        const revenue = properties
            .filter(p => p.status === 'Paid')
            .reduce((sum, p) => sum + p.amount_due, 0);

        // Update UI
        document.getElementById('total-props').textContent = total;
        document.getElementById('paid-props').textContent = paid;
        document.getElementById('unpaid-props').textContent = unpaid;
        document.getElementById('total-revenue').textContent = `₦${revenue.toLocaleString()}`;

        // Fill table (first 10 properties)
        const tableBody = document.getElementById('dashboard-table-body');
        tableBody.innerHTML = '';
        
        properties.slice(0, 10).forEach(prop => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${prop.id}</td>
                <td>${prop.owner_name}</td>
                <td>${prop.last_payment_date}</td>
                <td>₦${prop.amount_due.toLocaleString()}</td>
                <td><span class="status-badge ${prop.status === 'Paid' ? 'status-paid' : 'status-owing'}">${prop.status}</span></td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading property data:', error);
    }
}
