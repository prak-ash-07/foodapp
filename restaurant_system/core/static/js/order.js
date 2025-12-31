document.addEventListener("DOMContentLoaded", () => {
    loadTables();
    loadMenu();
});

// 🔹 Load available tables
function loadTables() {
    fetch('/api/tables/available/')
        .then(res => res.json())
        .then(data => {
            const select = document.getElementById('tableSelect');
            select.innerHTML = '<option value="">Select Table</option>';

            data.forEach(table => {
                select.innerHTML += `
                    <option value="${table.id}">
                        Table ${table.table_number} (Cap: ${table.capacity})
                    </option>
                `;
            });
        });
}

// 🔹 Load menu
function loadMenu() {
    fetch('/api/menu/')
        .then(res => res.json())
        .then(data => {
            const body = document.getElementById('menuBody');
            body.innerHTML = '';

            data.forEach(item => {
                body.innerHTML += `
                    <tr>
                        <td>${item.name}</td>
                        <td>₹${item.price}</td>
                        <td>
                            <input type="number" min="0" value="0"
                                data-id="${item.id}"
                                class="form-control qty">
                        </td>
                    </tr>
                `;
            });
        });
}

// 🔥 Place order
function placeOrder() {
    const tableId = document.getElementById('tableSelect').value;
    if (!tableId) {
        alert("Select table");
        return;
    }

    const items = [];
    document.querySelectorAll('.qty').forEach(input => {
        if (input.value > 0) {
            items.push({
                menu: input.dataset.id,
                quantity: parseInt(input.value)
            });
        }
    });

    if (items.length === 0) {
        alert("Select items");
        return;
    }

    fetch('/api/orders/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        },
        body: JSON.stringify({
            table: tableId,
            items: items
        })
    })
    .then(() => {
        alert("Order placed!");
        loadTables();   // refresh available tables
    });
}

// CSRF
function getCookie(name) {
    let cookieValue = null;
    document.cookie.split(';').forEach(c => {
        const cookie = c.trim();
        if (cookie.startsWith(name + '=')) {
            cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        }
    });
    return cookieValue;
}
