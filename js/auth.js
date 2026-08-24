// ==============================================
// Local Authentication (localStorage)
// ==============================================

// Users stored as: localStorage['users'] = JSON string of {email: {password, name, createdAt}}
// Current user: localStorage['currentUser'] = email

// ==============================================
// Initialize
// ==============================================
document.addEventListener('DOMContentLoaded', () => {
    checkAuthState();
});

// ==============================================
// Auth State
// ==============================================
let currentUser = null;

function checkAuthState() {
    const storedUser = localStorage.getItem('currentUser');
    const users = JSON.parse(localStorage.getItem('users') || '{}');

    if (storedUser && users[storedUser]) {
        currentUser = {
            email: storedUser,
            displayName: users[storedUser].name,
            uid: btoa(storedUser) // Generate fake uid from email
        };

        // Update UI if functions exist
        if (typeof updateAuthUI === 'function') {
            updateAuthUI(currentUser);
        }

        // Redirect from login page if authenticated
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        if (currentPage === 'index.html' || currentPage === '') {
            window.location.href = 'app.html';
        }
    } else {
        currentUser = null;
        const protectedPages = ['app.html', 'dashboard.html', 'logs.html', 'settings.html'];
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        if (protectedPages.includes(currentPage)) {
            window.location.href = 'index.html';
        }
    }
}

// ==============================================
// Auth Functions
// ==============================================

function registerWithEmail(email, password, displayName) {
    return new Promise((resolve, reject) => {
        showLoading(true);

        setTimeout(() => {
            try {
                const users = JSON.parse(localStorage.getItem('users') || '{}');

                // Check if email already exists
                if (users[email]) {
                    showError('Bu e-posta adresi zaten kullanılıyor.');
                    showLoading(false);
                    reject(new Error('Email already exists'));
                    return;
                }

                // Create user
                users[email] = {
                    password: password, // In production, hash this!
                    name: displayName,
                    createdAt: new Date().toISOString()
                };

                localStorage.setItem('users', JSON.stringify(users));

                // Auto login
                localStorage.setItem('currentUser', email);
                currentUser = {
                    email: email,
                    displayName: displayName,
                    uid: btoa(email)
                };

                showError(null);
                showLoading(false);
                resolve(currentUser);

            } catch (error) {
                showError('Kayıt sırasında bir hata oluştu.');
                showLoading(false);
                reject(error);
            }
        }, 500); // Simulate network delay
    });
}

function loginWithEmail(email, password) {
    return new Promise((resolve, reject) => {
        showLoading(true);

        setTimeout(() => {
            try {
                const users = JSON.parse(localStorage.getItem('users') || '{}');

                // Check if user exists and password matches
                if (!users[email]) {
                    showError('Bu e-posta adresi ile kayıtlı kullanıcı bulunamadı.');
                    showLoading(false);
                    reject(new Error('User not found'));
                    return;
                }

                if (users[email].password !== password) {
                    showError('Yanlış şifre.');
                    showLoading(false);
                    reject(new Error('Wrong password'));
                    return;
                }

                // Login successful
                localStorage.setItem('currentUser', email);
                currentUser = {
                    email: email,
                    displayName: users[email].name,
                    uid: btoa(email)
                };

                showError(null);
                showLoading(false);
                resolve(currentUser);

            } catch (error) {
                showError('Giriş sırasında bir hata oluştu.');
                showLoading(false);
                reject(error);
            }
        }, 500);
    });
}

function signInWithGoogle() {
    return new Promise((resolve, reject) => {
        // Google Sign-in requires HTTPS and proper domain
        // For local development, we'll use a simple email prompt
        const email = prompt('Google hesabınızın e-posta adresini girin:');
        if (!email) {
            showLoading(false);
            return;
        }

        const name = prompt('Adınızı soyadınızı girin:') || email.split('@')[0];

        // Check if user exists, if not create
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        if (!users[email]) {
            users[email] = {
                password: 'google-oauth', // Special marker for Google users
                name: name,
                createdAt: new Date().toISOString()
            };
            localStorage.setItem('users', JSON.stringify(users));
        }

        localStorage.setItem('currentUser', email);
        currentUser = {
            email: email,
            displayName: users[email].name,
            uid: btoa(email)
        };

        if (typeof updateAuthUI === 'function') {
            updateAuthUI(currentUser);
        }

        showLoading(false);
        resolve(currentUser);
    });
}

function logout() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    window.location.href = 'index.html';
}

// ==============================================
// UI Helpers
// ==============================================

function showLoading(show) {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.toggle('hidden', !show);
    }
}

function showError(message) {
    const errorEl = document.getElementById('error-message');
    if (errorEl) {
        if (message) {
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
        } else {
            errorEl.classList.add('hidden');
        }
    }
}

function updateAuthUI(user) {
    const userAvatar = document.getElementById('user-avatar');
    const userInitial = document.getElementById('user-initial');
    const userEmailDisplay = document.getElementById('user-email-display');

    if (user && userAvatar && userInitial) {
        const name = user.displayName || user.email;
        userInitial.textContent = name.charAt(0).toUpperCase();
        if (userEmailDisplay) userEmailDisplay.textContent = user.email;
    }
}

// ==============================================
// Form Handlers
// ==============================================
document.addEventListener('DOMContentLoaded', () => {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (tabLogin && tabRegister) {
        tabLogin.addEventListener('click', () => {
            tabLogin.classList.add('bg-white', 'text-primary-600', 'shadow-sm');
            tabLogin.classList.remove('text-gray-500');
            tabRegister.classList.remove('bg-white', 'text-primary-600', 'shadow-sm');
            tabRegister.classList.add('text-gray-500');
            if (loginForm) loginForm.classList.remove('hidden');
            if (registerForm) registerForm.classList.add('hidden');
        });

        tabRegister.addEventListener('click', () => {
            tabRegister.classList.add('bg-white', 'text-primary-600', 'shadow-sm');
            tabRegister.classList.remove('text-gray-500');
            tabLogin.classList.remove('bg-white', 'text-primary-600', 'shadow-sm');
            tabLogin.classList.add('text-gray-500');
            if (registerForm) registerForm.classList.remove('hidden');
            if (loginForm) loginForm.classList.add('hidden');
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            try {
                await loginWithEmail(email, password);
                window.location.href = 'app.html';
            } catch (error) {
                console.error('Login failed:', error);
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('register-name').value;
            const email = document.getElementById('register-email').value;
            const password = document.getElementById('register-password').value;
            const passwordConfirm = document.getElementById('register-password-confirm').value;

            if (password !== passwordConfirm) {
                showError('Şifreler eşleşmiyor.');
                return;
            }

            if (password.length < 6) {
                showError('Şifre en az 6 karakter olmalıdır.');
                return;
            }

            try {
                await registerWithEmail(email, password, name);
                window.location.href = 'app.html';
            } catch (error) {
                console.error('Register failed:', error);
            }
        });
    }

    const googleBtn = document.getElementById('google-signin');
    if (googleBtn) {
        googleBtn.addEventListener('click', async () => {
            try {
                await signInWithGoogle();
                window.location.href = 'app.html';
            } catch (error) {
                console.error('Google sign in failed:', error);
            }
        });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    const userMenuBtn = document.getElementById('user-menu-btn');
    const userMenu = document.getElementById('user-menu');
    if (userMenuBtn && userMenu) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu.classList.toggle('hidden');
        });
        document.addEventListener('click', () => {
            userMenu.classList.add('hidden');
        });
    }
});

// Export for global use
window.currentUser = currentUser;
