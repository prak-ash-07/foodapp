fetch('/api/tables/')
  .then(res => res.json())
  .then(data => renderTables(data));

function renderTables(tables) {
  const container = document.getElementById('tableContainer');
  container.innerHTML = '';

  tables.forEach(table => {
    let color = 'success';
    if (table.status === 'occupied') color = 'danger';
    if (table.status === 'bill_requested') color = 'warning';

    container.innerHTML += `
      <div class="col-md-3 mb-3">
        <div class="card border-${color}">
          <div class="card-body">
            <h5>Table ${table.table_number}</h5>
            <p>Capacity: ${table.capacity}</p>
            <span class="badge bg-${color}">
              ${table.status.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    `;
  });
}
