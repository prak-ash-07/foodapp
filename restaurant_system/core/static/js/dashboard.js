document.addEventListener("DOMContentLoaded", loadTables);

function loadTables() {
    fetch('/api/tables/')
        .then(response => response.json())
        .then(data => renderTables(data))
        .catch(error => console.error(error));
}

function renderTables(tables) {
    const container = document.getElementById('tableContainer');
    container.innerHTML = '';

    tables.forEach(table => {
        let color = 'success';
        if (table.status === 'occupied') color = 'danger';
        if (table.status === 'bill_requested') color = 'warning';
        if (table.status === 'closed') color = 'secondary';

        container.innerHTML += `
            <div class="col-md-3 mb-4">
                <div class="card border-${color}">
                    <div class="card-body text-center">
                        <h5 class="card-title">Table ${table.table_number}</h5>
                        <p>Capacity: ${table.capacity}</p>
                        <span class="badge bg-${color} status-badge">
                            ${table.status.toUpperCase()}
                        </span>
                    </div>
                </div>
            </div>
        `;
    });
}
