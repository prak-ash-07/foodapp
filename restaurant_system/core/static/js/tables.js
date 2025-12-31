document.addEventListener("DOMContentLoaded", () => {
    loadTables();
});

// Load all tables
function loadTables() {
    fetch('/api/tables/')
        .then(res => res.json())
        .then(data => renderTables(data));
}

function renderTables(tables) {
    const tbody = document.querySelector('#tableList tbody');
    tbody.innerHTML = '';

    tables.forEach(table => {
        tbody.innerHTML += `
            <tr>
                <td>${table.id}</td>
                <td>${table.table_number}</td>
                <td>${table.capacity}</td>
                <td>${table.status}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editTable(${table.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteTable(${table.id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

// Add Table
document.getElementById('addTable').addEventListener('click', () => {
    const table_number = parseInt(document.getElementById('tableNumber').value);
    const capacity = parseInt(document.getElementById('tableCapacity').value);
    const status = document.getElementById('tableStatus').value;

    if(!table_number || !capacity) {
        alert("Please enter Table Number and Capacity");
        return;
    }

    fetch('/api/tables/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        },
        body: JSON.stringify({ table_number, capacity, status })
    })
    .then(() => loadTables())
    .catch(err => console.error(err));
});

// Edit Table
function editTable(id) {
    const newCapacity = prompt("Enter new seating capacity:");
    if(!newCapacity) return;

    const newStatus = prompt("Enter new status (available/occupied/bill_requested/closed):", "available");
    if(!newStatus) return;

    fetch(`/api/tables/${id}/`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        },
        body: JSON.stringify({ capacity: parseInt(newCapacity), status: newStatus })
    })
    .then(() => loadTables())
    .catch(err => console.error(err));
}

// Delete Table
function deleteTable(id) {
    if(!confirm("Are you sure?")) return;

    fetch(`/api/tables/${id}/`, {
        method: 'DELETE',
        headers: {
            'X-CSRFToken': getCookie('csrftoken')
        }
    })
    .then(() => loadTables())
    .catch(err => console.error(err));
}

// CSRF helper
function getCookie(name) {
    let cookieValue = null;
    if(document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for(let i=0; i<cookies.length; i++) {
            const cookie = cookies[i].trim();
            if(cookie.substring(0, name.length+1) === (name+'=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length+1));
                break;
            }
        }
    }
    return cookieValue;
}
