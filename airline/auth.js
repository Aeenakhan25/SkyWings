const AUTH_API = 'http://localhost:5000/api';

const Auth = {
    // Save token and user info to localStorage
    saveSession(token, user) {
        localStorage.setItem('sw_token', token);
        localStorage.setItem('sw_user', JSON.stringify(user));
    },

    // Get token from localStorage
    getToken() {
        return localStorage.getItem('sw_token');
    },

    // Get user info
    getUser() {
        const user = localStorage.getItem('sw_user');
        return user ? JSON.parse(user) : null;
    },

    // Check if logged in
    isLoggedIn() {
        return !!this.getToken();
    },

    // Logout
    logout() {
        localStorage.removeItem('sw_token');
        localStorage.removeItem('sw_user');
        window.location.href = 'login.html';
    },

    // Generic fetch with auth header
    async fetchWithAuth(url, options = {}) {
        const token = this.getToken();
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, { ...options, headers });

        if (response.status === 401 || response.status === 403) {
            this.logout();
            return null;
        }

        return response;
    },

    // Update Navigation UI based on auth state
    updateNav() {
        const navUl = document.querySelector('nav ul');
        if (!navUl) return;

        const isLoggedIn = this.isLoggedIn();

        // Remove existing dynamic links if any
        const existingAuthLinks = navUl.querySelectorAll('.auth-link');
        existingAuthLinks.forEach(link => link.remove());

        if (isLoggedIn) {
            const user = this.getUser();
            navUl.insertAdjacentHTML('beforeend', `
                <li class="auth-link"><a href="my-bookings.html">My Bookings</a></li>
                <li class="auth-link"><a href="#" id="logoutBtn">Logout (${user.name})</a></li>
            `);
            document.getElementById('logoutBtn').addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        } else {
            navUl.insertAdjacentHTML('beforeend', `
                <li class="auth-link"><a href="login.html">Login</a></li>
                <li class="auth-link"><a href="register.html">Register</a></li>
            `);
        }
    }
};

// Auto-update nav on load if DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Auth.updateNav();
});
