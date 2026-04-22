let map;
let propertiesData = [];

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initMap();
    loadMapData();
});

function initMap() {
    // Center on Karu, Nigeria
    map = L.map('map').setView([9.015, 7.635], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
}

async function loadMapData() {
    try {
        const response = await fetch('data/properties.json');
        propertiesData = await response.json();
        
        propertiesData.forEach(prop => {
            const markerColor = prop.status === 'Paid' ? '#27ae60' : '#e74c3c';
            const marker = L.circleMarker([prop.latitude, prop.longitude], {
                radius: 8,
                fillColor: markerColor,
                color: '#fff',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.8
            }).addTo(map);

            marker.bindPopup(`
                <b>${prop.id}</b><br>
                Owner: ${prop.owner_name}<br>
                Status: <span style="color:${markerColor}">${prop.status}</span><br>
                <button onclick="showPropertyDetails('${prop.id}')" style="margin-top:5px; cursor:pointer;">View Details</button>
            `);
        });
    } catch (error) {
        console.error('Error loading map data:', error);
    }
}

function showPropertyDetails(id) {
    const prop = propertiesData.find(p => p.id === id);
    if (!prop) return;

    const modal = document.getElementById('property-modal');
    const modalBody = document.getElementById('modal-body');
    const payBtn = document.getElementById('pay-btn');

    modalBody.innerHTML = `
        <p><strong>Property ID:</strong> ${prop.id}</p>
        <p><strong>Owner:</strong> ${prop.owner_name}</p>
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
        
        // In a real app, we'd save to DB. Here we just update local state for the session.
        // We could also refresh the map markers if needed.
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('property-modal');
    if (event.target == modal) {
        closeModal();
    }
}
