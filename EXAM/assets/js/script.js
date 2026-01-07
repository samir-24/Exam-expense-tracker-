
let currentUser = null;
let expenses = [];

window.onload = function () {
    currentUser = localStorage.getItem('currentUserEmail');
    if (currentUser) {
        loadUserExpenses();
        showDashboard();
    }
};

function toggleAuth() {
    const title = document.getElementById('authTitle');
    const button = document.getElementById('authButton');
    const link = document.querySelector('#authScreen .link');

    if (title.textContent === 'Login') {
        title.textContent = 'Sign Up';
        button.textContent = 'Sign Up';
        button.onclick = signup;
        link.textContent = 'Already have an account? Login';
    } else {
        title.textContent = 'Login';
        button.textContent = 'Login';
        button.onclick = login;
        link.textContent = "Don't have an account? Sign Up";
    }
    document.getElementById('errorMsg').textContent = '';
}

function signup() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password || password.length < 6) {
        document.getElementById('errorMsg').textContent = 'Valid email and password (min 6 chars) required';
        return;
    }

    if (localStorage.getItem('user_' + email)) {
        document.getElementById('errorMsg').textContent = 'Email already exists. Please login.';
        return;
    }

    localStorage.setItem('user_' + email, password);
    alert('Sign up successful! Please login.');
    toggleAuth();
}

function login() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const savedPass = localStorage.getItem('user_' + email);

    if (!savedPass) {
        document.getElementById('errorMsg').textContent = 'Email not found. Sign up first.';
        return;
    }

    if (savedPass !== password) {
        document.getElementById('errorMsg').textContent = 'Wrong password.';
        return;
    }

    currentUser = email;
    localStorage.setItem('currentUserEmail', email);
    loadUserExpenses();
    showDashboard();
}

function logout() {
    localStorage.removeItem('currentUserEmail');
    currentUser = null;
    document.getElementById('authScreen').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
}

function showDashboard() {
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('userName').textContent = currentUser;
}

function loadUserExpenses() {
    const data = localStorage.getItem('expenses_' + currentUser);
    expenses = data ? JSON.parse(data) : [];
    displayExpenses();
}

function saveExpenses() {
    localStorage.setItem('expenses_' + currentUser, JSON.stringify(expenses));
}

function addExpense() {
    const name = document.getElementById('expName').value.trim();
    const amount = document.getElementById('expAmount').value;
    const date = document.getElementById('expDate').value;
    const category = document.getElementById('expCategory').value;

    if (!name || !amount || !date) {
        document.getElementById('addError').textContent = 'Please fill all fields';
        return;
    }

    expenses.push({
        id: Date.now(),
        name,
        amount: parseFloat(amount),
        date,
        category
    });

    saveExpenses();
    clearForm();
    displayExpenses();
}

function clearForm() {
    document.getElementById('expName').value = '';
    document.getElementById('expAmount').value = '';
    document.getElementById('expDate').value = '';
    document.getElementById('expCategory').value = 'Food';
    document.getElementById('addError').textContent = '';
}

function deleteExpense(id) {
    if (confirm('Delete this expense?')) {
        expenses = expenses.filter(e => e.id !== id);
        saveExpenses();
        displayExpenses();
    }
}

function editExpense(id) {
    const exp = expenses.find(e => e.id === id);
    const newName = prompt('New name:', exp.name);
    const newAmount = prompt('New amount:', exp.amount);
    const newDate = prompt('New date (YYYY-MM-DD):', exp.date);
    const newCat = prompt('New category:', exp.category);

    if (newName && newAmount && newDate && newCat) {
        exp.name = newName.trim();
        exp.amount = parseFloat(newAmount);
        exp.date = newDate;
        exp.category = newCat.trim();
        saveExpenses();
        displayExpenses();
    }
}

function displayExpenses() {
    let list = expenses.slice();

    const cat = document.getElementById('filterCategory').value;
    if (cat) list = list.filter(e => e.category === cat);

    const sort = document.getElementById('sortDate').value;
    list.sort((a, b) => sort === 'desc'
        ? new Date(b.date) - new Date(a.date)
        : new Date(a.date) - new Date(b.date));

    const tbody = document.getElementById('expensesTable');
    tbody.innerHTML = '';

    if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:40px; color:#888;">No expenses yet. Add one!</td></tr>';
        return;
    }

    list.forEach(exp => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${exp.name}</strong></td>
          <td><strong>$${exp.amount.toFixed(2)}</strong></td>
          <td>${exp.date}</td>
          <td>${exp.category}</td>
          <td class="actions">
            <button class="edit-btn" onclick="editExpense(${exp.id})">Edit</button>
            <button class="delete-btn" onclick="deleteExpense(${exp.id})">Delete</button>
          </td>
        `;
        tbody.appendChild(tr);
    });
}