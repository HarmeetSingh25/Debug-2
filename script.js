// Helper Selector
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// DOM Elements
const balance = $('#total-balance');
const income = $('#total-income');
const expense = $('#total-expense');
const list = $('#transaction-list');
const form = $('#transaction-form');
const text = $('#text');
const amount = $('#amount');
const modal = $('#modalOverlay');
const openModalBtn = $('#openModal');
const closeModalBtn = $('#closeModal');
const searchInput = $('#search-input');
const filterBtns = $$('.filter-btn');

// Category Icons
const categoryIcons = {
    salary: '💰',
    food: '🍔',
    entertainment: '🎬',
    shopping: '🛍️',
    utilities: '⚡',
    other: '📦'
};

// Initial State
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentFilter = 'all';


// Add Transaction
function addTransaction(e) {
    e.preventDefault();

    const type = $('input[name="transaction-type"]:checked').value;
    const category = $('#category').value;

    if (text.value.trim() === '' || amount.value === '') {
        alert("Please enter description and amount");
        return;
    }

    const transaction = {
        id: Date.now(),
        text: text.value,
        amount: type === "expense"
            ? -Math.abs(parseFloat(amount.value))
            : parseFloat(amount.value),
        type: type,
        category: category,
        date: new Date().toLocaleDateString()
    };

    transactions.push(transaction);

    updateLocalStorage();
    init();

    form.reset();
    modal.classList.remove('active');
}


// Remove Transaction
function removeTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);

    updateLocalStorage();
    init();
}


// Save to Local Storage
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}


// Calculate Totals
function updateValues() {

    const amounts = transactions.map(t => Number(t.amount));

    const total = amounts.reduce((acc, item) => acc + item, 0);

    const inc = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => acc + item, 0);

    const exp = amounts
        .filter(item => item < 0)
        .reduce((acc, item) => acc + item, 0);

    balance.innerText = `$${total.toFixed(2)}`;
    income.innerText = `$${inc.toFixed(2)}`;
    expense.innerText = `$${Math.abs(exp).toFixed(2)}`;
}
// localStorage.removeItem("transactions")


// Render Transactions
function renderTransactions() {
const amt = Number(transactions.amount);
const sign = amt < 0 ? '-' : '+';
const itemClass = amt < 0 ? 'amount-expense' : 'amount-income';
    list.innerHTML = '';

    let filtered = transactions;

    const query = searchInput.value;

    // Search filter
    if (query) {
        filtered = filtered.filter(t =>
            t.text.toLowerCase().includes(query.toLowerCase())
        );
    }

    // Type filter
    if (currentFilter !== 'all') {
        filtered = filtered.filter(t => t.type === currentFilter);
    }

    filtered.forEach(transaction => {

        const sign = transaction.amount < 0 ? '-' : '+';
        const itemClass =
            transaction.amount < 0 ? 'amount-expense' : 'amount-income';

        const item = document.createElement('li');

        item.classList.add('transaction-item');

        item.innerHTML = `
            <div class="item-icon">
                ${categoryIcons[transaction.category] || '📦'}
            </div>

            <div class="item-details">
                <p>${transaction.text}</p>
                <span>${transaction.date}</span>
            </div>

            <div class="item-amount ${itemClass}">
                ${sign}$${Math.abs(transaction.amount)}
            </div>

            <button class="delete-btn" onclick="removeTransaction(${transaction.id})">
                🗑️
            </button>
        `;

        list.appendChild(item);
    });
}


// Initialize App
function init() {
    renderTransactions();
    updateValues();
}


// Event Listeners
form.addEventListener('submit', addTransaction);

openModalBtn.addEventListener('click', () => {
    modal.classList.add('active');
});

closeModalBtn.addEventListener('click', () => {
    modal.classList.remove('active');
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
    }
});

searchInput.addEventListener('input', renderTransactions);


// Filter Buttons
filterBtns.forEach(btn => {

    btn.addEventListener('click', () => {

        filterBtns.forEach(b => b.classList.remove('active'));

        btn.classList.add('active');

        currentFilter = btn.dataset.filter;

        renderTransactions();
    });
});


// Start App
init();