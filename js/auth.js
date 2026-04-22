const USERS = [
    { username: "admin", password: "password123", role: "admin" },
    { username: "viewer", password: "viewer123", role: "viewer" }
];

function checkAuth() {
    const user = JSON.parse(localStorage.getItem('user'));
    const isLoginPage = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/');
    
    if (!user && !isLoginPage) {
        window.location.href = 'index.html';
    } else if (user && isLoginPage) {
        window.location.href = 'dashboard.html';
    }
    return user;
}

function login(username, password) {
    const user = USERS.find(u => u.username === username && u.password === password);
    if (user) {
        localStorage.setItem('user', JSON.stringify({ username: user.username, role: user.role }));
        return true;
    }
    return false;
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}
