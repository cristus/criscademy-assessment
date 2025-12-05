export const AuthService = {
    isAuthenticated: () => {
        return sessionStorage.getItem('admin_auth') === 'true';
    },

    login: (password) => {
        // Hardcoded password for demonstration
        if (password === 'admin123') {
            sessionStorage.setItem('admin_auth', 'true');
            return true;
        }
        return false;
    },

    logout: () => {
        sessionStorage.removeItem('admin_auth');
    }
};
