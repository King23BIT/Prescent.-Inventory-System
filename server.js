const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = 'prescent_secret_key_rahasia';
const REFRESH_SECRET_KEY = 'prescent_refresh_secret_key';

// Database Mock (In-Memory)
let users = [];
let refreshTokens = [];
let products = [
    { id: 1, name: 'Prescent. Signature', notes: 'Vanilla, Woody', price: 150000 }
];

// --- ENDPOINT AUTENTIKASI ---
app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    users.push({ username, password: hashedPassword });
    res.status(201).json({ message: 'Registrasi berhasil!' });
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username);
    if (user && await bcrypt.compare(password, user.password)) {
        const accessToken = jwt.sign({ username: user.username }, SECRET_KEY, { expiresIn: '15m' });
        const refreshToken = jwt.sign({ username: user.username }, REFRESH_SECRET_KEY);
        refreshTokens.push(refreshToken);
        res.json({ accessToken, refreshToken });
    } else {
        res.status(401).json({ message: 'Username atau password salah' });
    }
});

app.post('/refresh', (req, res) => {
    const { token } = req.body;
    if (!token || !refreshTokens.includes(token)) return res.sendStatus(403);
    jwt.verify(token, REFRESH_SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        const accessToken = jwt.sign({ username: user.username }, SECRET_KEY, { expiresIn: '15m' });
        res.json({ accessToken });
    });
});

app.post('/logout', (req, res) => {
    const { token } = req.body;
    refreshTokens = refreshTokens.filter(t => t !== token);
    res.json({ message: 'Logout berhasil' });
});

// --- MIDDLEWARE JWT ---
const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
        const token = authHeader.split(' ')[1];
        jwt.verify(token, SECRET_KEY, (err, user) => {
            if (err) return res.sendStatus(403);
            req.user = user;
            next();
        });
    } else {
        res.sendStatus(401);
    }
};

// --- ENDPOINT CRUD RESOURCE (Katalog Parfum) ---
app.get('/products', authenticateJWT, (req, res) => {
    res.json(products);
});

app.post('/products', authenticateJWT, (req, res) => {
    const newProduct = { id: Date.now(), ...req.body };
    products.push(newProduct);
    res.status(201).json(newProduct);
});

app.put('/products/:id', authenticateJWT, (req, res) => {
    const { id } = req.params;
    const index = products.findIndex(p => p.id == id);
    if (index !== -1) {
        products[index] = { id: Number(id), ...req.body };
        res.json(products[index]);
    } else {
        res.status(404).json({ message: 'Produk tidak ditemukan' });
    }
});

app.delete('/products/:id', authenticateJWT, (req, res) => {
    const { id } = req.params;
    products = products.filter(p => p.id != id);
    res.json({ message: 'Produk dihapus' });
});

app.listen(3000, () => console.log('Backend berjalan di http://localhost:3000'));