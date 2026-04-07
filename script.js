/**
 * Nexus Library Management System
 * Vanilla JS Implementation
 */

// --- Global State & Configuration ---
const STATE = {
    currentUser: null, // Admin: { username: 'admin', role: 'admin' }, User: { identifier: string, name: string, role: 'user' }
    books: [], // { id, title, author, isAvailable, borrowedBy, dueDate }
    users: [], // { name, email, password }
    activeView: 'landing'
};

const MAX_BORROW_LIMIT = 3;
const DEFAULT_BORROW_DAYS = 14;

// Helper to generate IDs
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// --- Storage Module ---
const storage = {
    load: () => {
        try {
            const savedBooks = localStorage.getItem('lms_books');
            if (savedBooks) STATE.books = JSON.parse(savedBooks);
            
            const savedUsers = localStorage.getItem('lms_users');
            if (savedUsers) STATE.users = JSON.parse(savedUsers);

            const savedSession = sessionStorage.getItem('lms_session');
            if (savedSession) STATE.currentUser = JSON.parse(savedSession);
        } catch(e) {
            console.error("Error loading localStorage data", e);
        }
    },
    save: () => {
        localStorage.setItem('lms_books', JSON.stringify(STATE.books));
        localStorage.setItem('lms_users', JSON.stringify(STATE.users));
        if (STATE.currentUser) {
            sessionStorage.setItem('lms_session', JSON.stringify(STATE.currentUser));
        } else {
            sessionStorage.removeItem('lms_session');
        }
    }
};

// --- Validation Module ---
const validation = {
    isValidEmail: (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },
    isDuplicateEmail: (email) => {
        return STATE.users.some(u => u.email.toLowerCase() === email.toLowerCase());
    },
    isValidPassword: (password) => {
        return password && password.trim().length >= 6;
    },
    isValidName: (name) => {
        return name && name.trim().length > 0;
    }
};

// --- Localization & Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    storage.load();
    seedMockData(); // Adds default books if empty
    auth.checkSession();
});

function seedMockData() {
    if (STATE.books.length === 0) {
        STATE.books = [
            { id: generateId(), title: "Clean Code", author: "Robert C. Martin", category: "Programming", isAvailable: true, borrowedBy: null, dueDate: null },
            { id: generateId(), title: "The Pragmatic Programmer", author: "Andrew Hunt", category: "Programming", isAvailable: true, borrowedBy: null, dueDate: null },
            { id: generateId(), title: "Design Patterns", author: "Erich Gamma", category: "Programming", isAvailable: true, borrowedBy: null, dueDate: null },
            { id: generateId(), title: "Refactoring", author: "Martin Fowler", category: "Programming", isAvailable: true, borrowedBy: null, dueDate: null },
            { id: generateId(), title: "JavaScript: The Good Parts", author: "Douglas Crockford", category: "Programming", isAvailable: true, borrowedBy: null, dueDate: null },
        ];
        storage.save();
    }
}

// --- UI Utility Module ---
const ui = {
    showToast: (message, type = 'info') => {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerText = message;
        container.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                toast.classList.add('toast-active');
            });
        });

        // Remove after 3 seconds
        setTimeout(() => {
            toast.classList.remove('toast-active');
            setTimeout(() => toast.remove(), 300); // Wait for transition
        }, 3000);
    }
};

// --- Authentication Module ---
const auth = {
    checkSession: () => {
        if (STATE.currentUser) {
            if (STATE.currentUser.role === 'admin') app.navigate('admin-dashboard');
            else app.navigate('user-dashboard');
        } else {
            app.navigate('landing');
        }
    },

    loginAdmin: () => {
        const user = document.getElementById('admin-username').value.trim();
        const pass = document.getElementById('admin-password').value.trim();

        if (user === 'admin' && pass === 'admin123') {
            STATE.currentUser = { username: 'Admin', role: 'admin' };
            storage.save();
            app.navigate('admin-dashboard');
            ui.showToast('Admin login successful', 'success');
            document.getElementById('form-admin-login').reset();
        } else {
            ui.showToast('Invalid admin credentials', 'error');
        }
    },

    signupUser: () => {
        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const pass = document.getElementById('signup-password').value;

        // Validations
        if (!validation.isValidName(name)) {
            return ui.showToast('Please enter a valid name.', 'error');
        }
        if (!validation.isValidEmail(email)) {
            return ui.showToast('Please enter a valid email address.', 'error');
        }
        if (!validation.isValidPassword(pass)) {
            return ui.showToast('Password must be at least 6 characters.', 'error');
        }
        if (validation.isDuplicateEmail(email)) {
            return ui.showToast('An account with this email already exists.', 'error');
        }

        STATE.users.push({ name, email, password: pass });
        storage.save();
        ui.showToast('Account created! Please sign in.', 'success');
        app.navigate('user-login');
        document.getElementById('form-user-signup').reset();
    },

    loginUser: () => {
        const email = document.getElementById('user-email').value.trim();
        const pass = document.getElementById('user-password').value;

        const foundUser = STATE.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);
        
        if (foundUser) {
            STATE.currentUser = { identifier: foundUser.email, name: foundUser.name, role: 'user' };
            storage.save();
            app.navigate('user-dashboard');
            ui.showToast(`Welcome back, ${foundUser.name}`, 'success');
            document.getElementById('form-user-login').reset();
            
            // Notification logic check on login
            const myBooks = STATE.books.filter(b => b.borrowedBy === foundUser.email);
            let nearDeadline = 0;
            myBooks.forEach(book => {
                const due = new Date(book.dueDate);
                const daysLeft = Math.ceil((due - new Date()) / (1000 * 60 * 60 * 24));
                if (daysLeft <= 2) nearDeadline++;
            });
            if (nearDeadline > 0) {
                setTimeout(() => ui.showToast(`Alert: You have ${nearDeadline} book(s) due soon!`, 'error'), 500);
            }
        } else {
            ui.showToast('Invalid email or password. Please try again.', 'error');
        }
    },

    logout: () => {
        STATE.currentUser = null;
        storage.save();
        app.navigate('landing');
        ui.showToast('Logged out successfully', 'info');
    }
};

// --- Router / Core App Logic Module ---
const app = {
    navigate: (viewId) => {
        // Hide all views
        document.querySelectorAll('.view').forEach(el => el.classList.remove('active-view'));
        // Show target view
        document.getElementById(`view-${viewId}`).classList.add('active-view');
        STATE.activeView = viewId;

        // Custom render logic based on view
        if (viewId === 'admin-dashboard') app.renderAdminDashboard();
        if (viewId === 'user-dashboard') app.renderUserDashboard();
    },

    // --- Admin Dashboard Features ---
    renderAdminDashboard: () => {
        if (STATE.currentUser?.role !== 'admin') return app.navigate('landing');

        // Update Stats
        const total = STATE.books.length;
        const borrowed = STATE.books.filter(b => !b.isAvailable).length;
        const available = total - borrowed;
        
        document.getElementById('admin-stat-total').innerText = total;
        document.getElementById('admin-stat-borrowed').innerText = borrowed;
        document.getElementById('admin-stat-available').innerText = available;

        // Render Borrowed List
        const borrowedList = document.getElementById('admin-borrowed-list');
        borrowedList.innerHTML = '';
        STATE.books.filter(b => !b.isAvailable).forEach(book => {
            const tr = document.createElement('tr');
            const isOverdue = new Date(book.dueDate) < new Date() ? 'due-soon' : '';
            tr.innerHTML = `
                <td><strong>${book.title}</strong><br><small>${book.id}</small></td>
                <td>${book.borrowedBy}</td>
                <td class="${isOverdue}">${new Date(book.dueDate).toLocaleDateString()}</td>
            `;
            borrowedList.appendChild(tr);
        });

        // Reset search and filter fields
        const searchInput = document.getElementById('admin-search');
        const categoryFilter = document.getElementById('admin-category-filter');
        if(searchInput) searchInput.value = '';
        if(categoryFilter) categoryFilter.value = '';

        app.renderAdminBooks(STATE.books);
    },

    renderAdminBooks: (booksToRender) => {
        const grid = document.getElementById('admin-books-grid');
        grid.innerHTML = '';
        
        if (booksToRender.length === 0) {
            grid.innerHTML = '<p style="color:var(--text-muted);">No books found.</p>';
            return;
        }

        booksToRender.forEach(book => {
            const statusClass = book.isAvailable ? 'available' : 'borrowed';
            const statusText = book.isAvailable ? 'Available' : 'Borrowed';
            const card = document.createElement('div');
            card.className = 'book-card glass-card';
            // handle missing category for older books
            const categoryText = book.category ? `<br><small style="color:var(--text-muted)">Category: ${book.category}</small>` : '';
            card.innerHTML = `
                <h4>${book.title}</h4>
                <div class="author">by ${book.author}${categoryText}</div>
                <div class="status ${statusClass}">${statusText}</div>
                <div class="actions">
                    <button class="btn btn-outline btn-sm" onclick="app.editBook('${book.id}')" style="flex:1;">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="app.deleteBook('${book.id}')" style="flex:1;">Delete</button>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    addBook: () => {
        const title = document.getElementById('add-book-title').value.trim();
        const author = document.getElementById('add-book-author').value.trim();
        const category = document.getElementById('add-book-category').value;

        if (!title || !author || !category) return ui.showToast('Please fill all fields', 'error');

        STATE.books.unshift({
            id: generateId(), title, author, category, isAvailable: true, borrowedBy: null, dueDate: null
        });
        storage.save();
        app.renderAdminDashboard();
        ui.showToast('Book added successfully', 'success');
        document.getElementById('form-add-book').reset();
    },

    deleteBook: (id) => {
        if (!confirm('Are you sure you want to delete this book?')) return;
        const book = STATE.books.find(b => b.id === id);
        if(!book.isAvailable) {
            if(!confirm('This book is currently borrowed! Continue deletion?')) return;
        }
        STATE.books = STATE.books.filter(b => b.id !== id);
        storage.save();
        app.renderAdminDashboard();
        ui.showToast('Book deleted', 'success');
    },

    editBook: (id) => {
        const book = STATE.books.find(b => b.id === id);
        if(!book) return;
        const newTitle = prompt("Edit Title:", book.title);
        const newAuthor = prompt("Edit Author:", book.author);
        if (newTitle !== null && newAuthor !== null) {
            if (newTitle.trim() === '' || newAuthor.trim() === '') return ui.showToast("Cannot be empty!", "error");
            book.title = newTitle.trim();
            book.author = newAuthor.trim();
            storage.save();
            app.renderAdminDashboard();
            ui.showToast('Book updated', 'success');
        }
    },

    filterAdminBooks: () => {
        const query = (document.getElementById('admin-search')?.value || '').toLowerCase();
        const category = document.getElementById('admin-category-filter')?.value || '';
        
        const filtered = STATE.books.filter(b => {
            const matchesQuery = b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query);
            const matchesCategory = category === '' || b.category === category;
            return matchesQuery && matchesCategory;
        });
        app.renderAdminBooks(filtered);
    },

    // --- User Dashboard Features ---
    renderUserDashboard: () => {
        if (STATE.currentUser?.role !== 'user') return app.navigate('landing');

        document.getElementById('user-greeting').innerText = `Hello, ${STATE.currentUser.name}`;

        // Get My Borrowed Books
        const myBooks = STATE.books.filter(b => b.borrowedBy === STATE.currentUser.identifier);
        document.getElementById('user-stat-borrowed').innerText = myBooks.length;

        // Render My Books
        const myBooksCol = document.getElementById('user-my-books');
        myBooksCol.innerHTML = '';
        
        if (myBooks.length === 0) {
            myBooksCol.innerHTML = '<p style="color:var(--text-muted);">You have not borrowed any books yet.</p>';
        }

        myBooks.forEach(book => {
            const due = new Date(book.dueDate);
            const now = new Date();
            const daysLeft = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
            const isUrgent = daysLeft <= 2;

            const div = document.createElement('div');
            div.className = 'my-book-item';
            div.innerHTML = `
                <div class="my-book-info">
                    <h4>${book.title}</h4>
                    <p class="${isUrgent ? 'due-soon' : ''}">Due: ${due.toLocaleDateString()} (${daysLeft < 0 ? 'Overdue!' : daysLeft + ' days left'})</p>
                </div>
                <button class="btn btn-primary btn-sm" onclick="app.returnBook('${book.id}')">Return</button>
            `;
            myBooksCol.appendChild(div);
        });

        // Reset search field
        const searchInput = document.getElementById('user-search');
        if(searchInput) searchInput.value = '';

        app.renderUserBooks(STATE.books);
    },

    renderUserBooks: (booksToRender) => {
        const grid = document.getElementById('user-books-grid');
        grid.innerHTML = '';

        if (booksToRender.length === 0) {
            grid.innerHTML = '<p style="color:var(--text-muted);">No books found.</p>';
            return;
        }

        booksToRender.forEach(book => {
            const isAvailable = book.isAvailable;
            const statusClass = isAvailable ? 'available' : 'borrowed';
            const statusText = isAvailable ? 'Available' : 'Borrowed';
            
            const card = document.createElement('div');
            card.className = 'book-card glass-card';
            
            let borrowBtn = '';
            if (isAvailable) {
                borrowBtn = `<button class="btn btn-secondary btn-sm" style="width:100%; margin-top:1rem" onclick="app.borrowBook('${book.id}')">Borrow (${DEFAULT_BORROW_DAYS} Days)</button>`;
            } else if (book.borrowedBy === STATE.currentUser.identifier) {
                borrowBtn = `<button class="btn btn-outline btn-sm" style="width:100%; margin-top:1rem" disabled>Currently Borrowing</button>`;
            }

            card.innerHTML = `
                <h4>${book.title}</h4>
                <div class="author">by ${book.author}</div>
                <div class="status ${statusClass}">${statusText}</div>
                ${borrowBtn}
            `;
            grid.appendChild(card);
        });
    },

    borrowBook: (id) => {
        const myBooksCount = STATE.books.filter(b => b.borrowedBy === STATE.currentUser.identifier).length;
        if (myBooksCount >= MAX_BORROW_LIMIT) {
            return ui.showToast(`Limit reached: You can only borrow up to ${MAX_BORROW_LIMIT} books.`, 'error');
        }

        const book = STATE.books.find(b => b.id === id);
        if (!book || !book.isAvailable) return ui.showToast('Book is not available.', 'error');

        // Mark as borrowed
        book.isAvailable = false;
        book.borrowedBy = STATE.currentUser.identifier;
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + DEFAULT_BORROW_DAYS);
        book.dueDate = dueDate.toISOString();

        storage.save();
        app.renderUserDashboard();
        ui.showToast(`You borrowed ${book.title}.`, 'success');
    },

    returnBook: (id) => {
        const book = STATE.books.find(b => b.id === id);
        if (!book || book.borrowedBy !== STATE.currentUser.identifier) return;

        book.isAvailable = true;
        book.borrowedBy = null;
        book.dueDate = null;

        storage.save();
        app.renderUserDashboard();
        ui.showToast(`You returned ${book.title}.`, 'success');
    },

    searchUserBooks: (query) => {
        const q = query.toLowerCase();
        const filtered = STATE.books.filter(b => 
            b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
        );
        app.renderUserBooks(filtered);
    }
};
