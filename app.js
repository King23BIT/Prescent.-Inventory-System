const API_URL = 'http://localhost:3000';

// Manajemen UI
function toggleView() {
    const token = localStorage.getItem('accessToken');
    if (token) {
        document.getElementById('authSection').classList.add('hidden');
        document.getElementById('dashboardSection').classList.remove('hidden');
        fetchProducts();
    } else {
        document.getElementById('authSection').classList.remove('hidden');
        document.getElementById('dashboardSection').classList.add('hidden');
    }
}

// Fungsi Fetch dengan Auth
async function fetchWithAuth(url, options = {}) {
    let token = localStorage.getItem('accessToken');
    options.headers = { ...options.headers, 'Authorization': `Bearer ${token}` };
    
    let response = await fetch(url, options);
    if (response.status === 403 || response.status === 401) {
        alert('Sesi habis, silakan login kembali.');
        logout();
    }
    return response;
}

// --- FUNGSI AUTENTIKASI ---
async function register() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    alert('Registrasi sukses! Silakan login.');
}

async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    
    if (res.ok) {
        const data = await res.json();
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        toggleView();
    } else {
        alert('Login gagal!');
    }
}

async function logout() {
    const token = localStorage.getItem('refreshToken');
    await fetch(`${API_URL}/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
    });
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    toggleView();
}

// --- FUNGSI CRUD RESOURCE ---
async function fetchProducts() {
    const res = await fetchWithAuth(`${API_URL}/products`);
    if (res.ok) {
        const products = await res.json();
        const list = document.getElementById('productList');
        list.innerHTML = '';
        products.forEach(p => {
            // Bagian ini yang diubah agar HTML-nya sesuai dengan desain CSS baru
            list.innerHTML += `
                <li>
                    <div class="product-info">
                        <strong>${p.name}</strong>
                        <span class="product-notes">${p.notes} • Rp ${p.price.toLocaleString('id-ID')}</span>
                    </div>
                    <button class="btn-danger" onclick="deleteProduct(${p.id})">Hapus</button>
                </li>
            `;
        });
    }
}

async function addProduct() {
    const name = document.getElementById('prodName').value;
    const notes = document.getElementById('prodNotes').value;
    const price = document.getElementById('prodPrice').value;

    await fetchWithAuth(`${API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, notes, price })
    });
    fetchProducts();
}

async function deleteProduct(id) {
    await fetchWithAuth(`${API_URL}/products/${id}`, { method: 'DELETE' });
    fetchProducts();
}

// Jalankan saat pertama kali dibuka
toggleView();