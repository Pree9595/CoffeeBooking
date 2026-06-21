const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg'
};

const server = http.createServer((req, res) => {
  // เริ่มต้นหน้าแรกเป็น dashboard.html
  let filePath = req.url === '/' ? '/dashboard.html' : req.url;
  
  // ป้องกันการเข้าถึงไฟล์ในโฟลเดอร์อื่น
  filePath = path.join(__dirname, filePath.split('?')[0]);

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 ไม่พบหน้าเว็บ (Not Found)</h1>', 'utf-8');
      } else {
        res.writeHead(500);
        res.end(`Server Error: ${err.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`✅ Web Server is running!`);
  console.log(`👉 Please open: http://localhost:${PORT}/`);
});
