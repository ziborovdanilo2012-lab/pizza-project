const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DB_FILE = path.join(__dirname, 'orders.json');

// Перевіряємо, чи є файл бази даних, якщо немає — створюємо порожній масив всередині
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

const server = http.createServer((req, res) => {
    // 1. АПІ ДЛЯ НАДСИЛАННЯ ЗАМОВЛЕННЯ (POST)
    if (req.url === '/api/order' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            const newOrder = JSON.parse(body);
            newOrder.date = new Date().toLocaleString(); // додаємо час замовлення

            // Читаємо старі замовлення
            const fileData = fs.readFileSync(DB_FILE, 'utf8');
            const orders = JSON.parse(fileData);
            
            orders.push(newOrder); // Додаємо нове

            // Зберігаємо назад у файл orders.json
            fs.writeFileSync(DB_FILE, JSON.stringify(orders, null, 2));

            res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Замовлення успішно прийнято сервером та записано в базу! 🍕');
        });
        return;
    }

    // 2. АПІ ДЛЯ ОТРИМАННЯ СПИСКУ ЗАМОВЛЕНЬ В АДМІНКУ (GET)
    if (req.url === '/api/orders' && req.method === 'GET') {
        const fileData = fs.readFileSync(DB_FILE, 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(fileData);
        return;
    }

    // 3. РОЗДАЧА ЗВИЧАЙНИХ ФАЙЛІВ ФРОНТЕНДУ (HTML, CSS, JS)
    let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
    let extname = path.extname(filePath);
    
    let contentType = 'text/html';
    if (extname === '.css') contentType = 'text/css';
    if (extname === '.js') contentType = 'text/javascript';
    if (extname === '.png') contentType = 'image/png';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Файл не знайдено');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`Сервер запущено! Локальна адреса: http://localhost:${PORT}`);
});