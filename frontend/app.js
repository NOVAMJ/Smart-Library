// API Base URL
const API_URL = 'http://localhost:5000';

// Global State
let userToken = localStorage.getItem('token');
let userData = null;
let selectedBook = null;

// ==========================================
// 1. UI HELPERS & NAVIGATION
// ==========================================
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : 'fa-circle-exclamation'}"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function switchSection(sectionId) {
    document.querySelectorAll('main > section').forEach(sec => sec.classList.add('hidden'));
    document.getElementById(sectionId).classList.remove('hidden');
    
    // Update active nav button
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.querySelector(`.nav-btn[data-target="${sectionId}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    // Load data based on section
    if (sectionId === 'dashboard-section') loadDashboard();
    if (sectionId === 'catalog-section') loadBooks();
    if (sectionId === 'history-section') loadHistory();
}

// Navigation event listeners
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        switchSection(btn.dataset.target);
    });
});

// ==========================================
// 2. AUTHENTICATION
// ==========================================
document.getElementById('show-signup').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.remove('hidden');
});

document.getElementById('show-login').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('signup-form').classList.add('hidden');
    document.getElementById('login-form').classList.remove('hidden');
});

// LOGIN
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        
        if (res.ok) {
            userToken = data.token;
            localStorage.setItem('token', userToken);
            showToast('Login successful!');
            checkAuth();
        } else {
            showToast(data.message, 'error');
        }
    } catch (error) {
        showToast('Server error', 'error');
    }
});

// SIGNUP
document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        
        if (res.ok) {
            showToast('Account created! Please log in.');
            document.getElementById('show-login').click();
        } else {
            showToast(data.message, 'error');
        }
    } catch (error) {
        showToast('Server error', 'error');
    }
});

// LOGOUT
document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    userToken = null;
    checkAuth();
});

// Check if user is logged in
async function checkAuth() {
    if (!userToken) {
        document.getElementById('sidebar').classList.add('hidden');
        switchSection('auth-section');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/auth/profile`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        
        if (res.ok) {
            userData = await res.json();
            document.getElementById('sidebar').classList.remove('hidden');
            document.getElementById('nav-user-name').textContent = userData.name;
            switchSection('dashboard-section');
        } else {
            localStorage.removeItem('token');
            userToken = null;
            switchSection('auth-section');
        }
    } catch (error) {
        console.error("Auth check failed");
    }
}

// ==========================================
// 3. DASHBOARD & DATA FETCHING
// ==========================================
async function loadDashboard() {
    try {
        const res = await fetch(`${API_URL}/dashboard/summary`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        const data = await res.json();

        document.getElementById('stat-active').textContent = data.activeBorrowsCount;
        document.getElementById('stat-balance').textContent = `$${data.balance}`;
        document.getElementById('stat-paid').textContent = `$${data.totalAmountPaid}`;
        document.getElementById('stat-history').textContent = data.historyCount;

        // Check if there is an active borrow
        const borrowRes = await fetch(`${API_URL}/borrows/active`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        const activeBorrow = await borrowRes.json();

        const banner = document.getElementById('active-borrow-banner');
        if (activeBorrow) {
            banner.classList.remove('hidden');
            document.getElementById('ab-title').textContent = activeBorrow.book.title;
            document.getElementById('ab-author').textContent = activeBorrow.book.author;
            document.getElementById('ab-date').textContent = activeBorrow.borrowDate;
            document.getElementById('ab-due').textContent = activeBorrow.dueDate;
            document.getElementById('ab-cost').textContent = `$${activeBorrow.totalCost}`;
            
            // Setup Return Button
            document.getElementById('return-book-btn').onclick = () => returnBook(activeBorrow.id);
        } else {
            banner.classList.add('hidden');
        }

    } catch (error) {
        console.error(error);
    }
}

// ==========================================
// 4. BOOKS CATALOG & BORROW LOGIC
// ==========================================
let allBooks = []; // Store fetched books for filtering

async function loadBooks() {
    try {
        const res = await fetch(`${API_URL}/books`);
        allBooks = await res.json();
        renderBooks(allBooks);
    } catch (error) {
        showToast('Failed to load books', 'error');
    }
}

function renderBooks(booksToRender) {
    const grid = document.getElementById('books-grid');
    grid.innerHTML = '';

    if (booksToRender.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No books found matching your search.</p>';
        return;
    }

    booksToRender.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card glass-panel';
        card.innerHTML = `
            <i class="fa-solid fa-book-journal-whills book-icon"></i>
            <h3>${book.title}</h3>
            <p class="author">By ${book.author}</p>
            <div class="book-price">
                <span>$${book.pricePerDay}<small>/day</small></span>
                <button class="primary-btn" onclick="openBorrowModal(${book.id}, '${book.title.replace(/'/g, "\\'")}', '${book.author.replace(/'/g, "\\'")}', ${book.pricePerDay})">Borrow</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Live Search Listener
document.getElementById('book-search').addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredBooks = allBooks.filter(book => 
        book.title.toLowerCase().includes(searchTerm) || 
        book.author.toLowerCase().includes(searchTerm)
    );
    renderBooks(filteredBooks);
});

// MODAL LOGIC
const modal = document.getElementById('borrow-modal');
const daysInput = document.getElementById('borrow-days');
let currentBookPrice = 0;

function openBorrowModal(id, title, author, price) {
    selectedBook = id;
    currentBookPrice = price;
    document.getElementById('modal-book-title').textContent = title;
    document.getElementById('modal-book-author').textContent = author;
    document.getElementById('modal-book-price').textContent = `$${price}`;
    
    updateEstimatedTotal();
    modal.classList.remove('hidden');
}

document.querySelector('.close-modal').onclick = () => modal.classList.add('hidden');
daysInput.addEventListener('input', updateEstimatedTotal);

function updateEstimatedTotal() {
    const days = parseInt(daysInput.value) || 1;
    const total = (days * currentBookPrice).toFixed(2);
    document.getElementById('borrow-estimated-total').textContent = `$${total}`;
}

// CONFIRM BORROW
document.getElementById('confirm-borrow-btn').addEventListener('click', async () => {
    const days = parseInt(daysInput.value);
    
    // 1. Validate first
    try {
        const valRes = await fetch(`${API_URL}/borrows/validate`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userToken}`
            },
            body: JSON.stringify({ bookId: selectedBook, days })
        });
        const valData = await valRes.json();

        if (!valRes.ok) {
            showToast(valData.message, 'error');
            return;
        }

        // 2. Actually Borrow
        const borrowRes = await fetch(`${API_URL}/borrows`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userToken}`
            },
            body: JSON.stringify({ bookId: selectedBook, days })
        });
        
        if (borrowRes.ok) {
            showToast('Book borrowed successfully!');
            modal.classList.add('hidden');
            switchSection('dashboard-section'); // Go see it in dashboard
        }
    } catch (error) {
        showToast('Error processing borrow request', 'error');
    }
});

// ==========================================
// 5. RETURN & HISTORY
// ==========================================
async function returnBook(borrowId) {
    const returnDateStr = document.getElementById('return-date-input').value;
    if (!returnDateStr) {
        showToast('Please select a return date to simulate the return', 'error');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/borrows/${borrowId}/submit`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userToken}`
            },
            body: JSON.stringify({ returnDateStr })
        });
        const data = await res.json();

        if (res.ok) {
            let msg = `Book returned. Final Amount: $${data.finalAmount.toFixed(2)}.`;
            if (data.overdueDays > 0) msg += ` (Includes penalty for ${data.overdueDays} days late)`;
            showToast(msg);
            loadDashboard();
        } else {
            showToast(data.message, 'error');
        }
    } catch (error) {
        showToast('Failed to return book', 'error');
    }
}

async function loadHistory() {
    try {
        // Fetch Borrow History
        const histRes = await fetch(`${API_URL}/borrows/history`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        const history = await histRes.json();
        
        const tbody = document.getElementById('history-table-body');
        tbody.innerHTML = '';
        history.forEach(h => {
            const row = `<tr>
                <td>${h.book.title}</td>
                <td>${h.borrowDate}</td>
                <td>${h.returnDate}</td>
                <td class="${h.totalOverdue > 0 ? 'text-red' : ''}">$${h.totalOverdue}</td>
            </tr>`;
            tbody.innerHTML += row;
        });

        // Fetch Payment History
        const payRes = await fetch(`${API_URL}/payments/history`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        const payments = await payRes.json();
        
        const ptbody = document.getElementById('payments-table-body');
        ptbody.innerHTML = '';
        
        let hasPending = false;

        payments.forEach(p => {
            if (p.status === 'Pending') hasPending = true;
            const row = `<tr>
                <td>$${p.amount}</td>
                <td>${new Date(p.createdAt).toLocaleDateString()}</td>
                <td><span class="badge ${p.status === 'Paid' ? 'bg-green' : 'bg-red'}">${p.status}</span></td>
            </tr>`;
            ptbody.innerHTML += row;
        });

        // Show/Hide Pay button
        const payBtn = document.getElementById('pay-dues-btn');
        if (hasPending) {
            payBtn.classList.remove('hidden');
        } else {
            payBtn.classList.add('hidden');
        }

    } catch (error) {
        showToast('Failed to load history', 'error');
    }
}

// PAY DUES
document.getElementById('pay-dues-btn').addEventListener('click', async () => {
    try {
        const res = await fetch(`${API_URL}/payments/pay`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        const data = await res.json();

        if (res.ok) {
            showToast(data.message);
            loadHistory(); // Reload history page
        } else {
            showToast(data.message, 'error');
        }
    } catch (error) {
        showToast('Failed to process payment', 'error');
    }
});

// ==========================================
// INITIALIZATION
// ==========================================
// Start the app by checking if user is already logged in
checkAuth();
