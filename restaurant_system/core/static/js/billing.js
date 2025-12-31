document.addEventListener("DOMContentLoaded", () => {
    loadTables();
});

function loadTables() {
    fetch('/api/tables/')
        .then(res => res.json())
        .then(data => {
            const select = document.getElementById('tableSelect');
            select.innerHTML = '';
            data.forEach(table => {
                if(table.status === 'occupied' || table.status === 'bill_requested') {
                    select.innerHTML += `<option value="${table.id}">Table ${table.table_number}</option>`;
                }
            });
        });
}

// Generate Bill
document.getElementById('generateBill').addEventListener('click', () => {
    const tableId = document.getElementById('tableSelect').value;
    if(!tableId) {
        alert("Please select a table");
        return;
    }

    fetch(`/api/bill/${tableId}/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        }
    })
    .then(res => res.json())
    .then(data => renderBill(data))
    .catch(err => console.error(err));
});

function renderBill(bill) {
    const container = document.getElementById('billContainer');
    container.innerHTML = `
        <div class="card shadow mt-3">
            <div class="card-header bg-success text-white">
                Bill Summary – Table ${bill.table_number}
            </div>
            <div class="card-body">
                <p><strong>Total Amount:</strong> ₹${bill.total_amount}</p>
                <p><strong>Tax:</strong> ₹${bill.tax}</p>
                <p>
                    <strong>Status:</strong>
                    <span class="badge bg-warning text-dark">
                        ${bill.status.toUpperCase()}
                    </span>
                </p>

                <button id="payBill" class="btn btn-success w-100 mt-3">
                    💳 Mark as Paid
                </button>
            </div>
        </div>
    `;

    document.getElementById('payBill').addEventListener('click', () => {
        fetch(`/api/bill/pay/${bill.id}/`, {
            method: 'POST',
            headers: { 'X-CSRFToken': getCookie('csrftoken') }
        })
        .then(() => {
            alert("Payment Successful");
            container.innerHTML = '';
            loadTables();
        });
    });
}


// CSRF token helper
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i=0; i<cookies.length; i++){
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length+1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length+1));
                break;
            }
        }
    }
    return cookieValue;
}
