let propertiesData = [];
let filteredData = [];

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadProperties();

    document.getElementById('search-input').addEventListener('input', applyFilters);
    document.getElementById('status-filter').addEventListener('change', applyFilters);
});

async function loadProperties() {
    try {
        const response = await fetch('data/properties.json');
        propertiesData = await response.json();
        filteredData = [...propertiesData];
        renderTable();
    } catch (error) {
        console.error('Error loading properties:', error);
    }
}

function applyFilters() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const statusFilter = document.getElementById('status-filter').value;

    filteredData = propertiesData.filter(prop => {
        const matchesSearch = prop.id.toLowerCase().includes(searchTerm) || 
                              prop.owner_name.toLowerCase().includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || prop.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    renderTable();
}

function renderTable() {
    const tableBody = document.getElementById('properties-table-body');
    tableBody.innerHTML = '';

    filteredData.forEach(prop => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${prop.id}</td>
            <td>${prop.owner_name}</td>
            <td>${prop.last_payment_date}</td>
            <td>₦${prop.amount_due.toLocaleString()}</td>
            <td><span class="status-badge ${prop.status === 'Paid' ? 'status-paid' : 'status-owing'}">${prop.status}</span></td>
            <td><button onclick="showDetails('${prop.id}')" style="cursor:pointer; padding: 0.3rem 0.6rem; background: var(--accent-color); color: white; border: none; border-radius: 4px;">View</button></td>
        `;
        tableBody.appendChild(row);
    });
}

function showDetails(id) {
    const prop = propertiesData.find(p => p.id === id);
    if (!prop) return;

    const modal = document.getElementById('property-modal');
    const modalBody = document.getElementById('modal-body');
    const payBtn = document.getElementById('pay-btn');

    modalBody.innerHTML = `
        <p><strong>Property ID:</strong> ${prop.id}</p>
        <p><strong>Owner:</strong> ${prop.owner_name}</p>
        <p><strong>Latitude:</strong> ${prop.latitude}</p>
        <p><strong>Longitude:</strong> ${prop.longitude}</p>
        <p><strong>Last Payment Date:</strong> ${prop.last_payment_date}</p>
        <p><strong>Amount Due:</strong> ₦${prop.amount_due.toLocaleString()}</p>
        <p><strong>Status:</strong> <span id="modal-status" class="status-badge ${prop.status === 'Paid' ? 'status-paid' : 'status-owing'}">${prop.status}</span></p>
    `;

    if (prop.status === 'Paid') {
        payBtn.style.display = 'none';
    } else {
        payBtn.style.display = 'inline-block';
        payBtn.onclick = () => simulatePayment(prop.id);
    }

    modal.style.display = 'block';
}

function closeModal() {
    document.getElementById('property-modal').style.display = 'none';
}

function simulatePayment(id) {
    const prop = propertiesData.find(p => p.id === id);
    if (prop) {
        prop.status = 'Paid';
        alert(`Payment successful for Property ${id}!`);
        
        // Update UI in modal
        const statusBadge = document.getElementById('modal-status');
        statusBadge.textContent = 'Paid';
        statusBadge.className = 'status-badge status-paid';
        document.getElementById('pay-btn').style.display = 'none';
        
        // Update main table
        renderTable();
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('property-modal');
    if (event.target == modal) {
        closeModal();
    }
}
