document.addEventListener("DOMContentLoaded", () => {
    loadMenu();
});

// Load Menu Items
function loadMenu() {
    fetch('/api/menu/')
        .then(res => res.json())
        .then(data => renderMenu(data))
        .catch(err => console.error(err));
}

function renderMenu(items) {
    const tbody = document.querySelector('#menuTable tbody');
    tbody.innerHTML = '';

    items.forEach(item => {
        tbody.innerHTML += `
            <tr>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.category}</td>
                <td>₹${item.price}</td>
                <td>${item.available ? 'Yes' : 'No'}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editItem(${item.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteItem(${item.id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

// Add Menu Item
document.getElementById('addItem').addEventListener('click', () => {
    const name = document.getElementById('itemName').value;
    const category = document.getElementById('itemCategory').value;
    const price = parseFloat(document.getElementById('itemPrice').value);
    const available = document.getElementById('itemAvailable').value === 'true';

    if (!name || !price) {
        alert("Please enter Name and Price");
        return;
    }

    fetch('/api/menu/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        },
        body: JSON.stringify({ name, category, price, available })
    })
    .then(() => {
        loadMenu();
        document.getElementById('itemName').value = '';
        document.getElementById('itemPrice').value = '';
    })
    .catch(err => console.error(err));
});

// Edit price
function editItem(id) {
    const newPrice = prompt("Enter new price:");
    if (!newPrice) return;

    fetch(`/api/menu/${id}/`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        },
        body: JSON.stringify({ price: parseFloat(newPrice) })
    })
    .then(() => loadMenu())
    .catch(err => console.error(err));
}

// Delete Menu Item
function deleteItem(id) {
    if (!confirm("Are you sure?")) return;

    fetch(`/api/menu/${id}/`, {
        method: 'DELETE',
        headers: {
            'X-CSRFToken': getCookie('csrftoken')
        }
    })
    .then(() => loadMenu())
    .catch(err => console.error(err));
}

// CSRF helper
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}
