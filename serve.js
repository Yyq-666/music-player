// 极简静态文件服务器 - 监听 0.0.0.0:8000
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = 8000;
const HOST = '0.0.0.0';
const ROOT = __dirname;

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css':  'text/css; charset=utf-8',
    '.js':   'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png':  'image/png',
    '.jpg':  'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif':  'image/gif',
    '.svg':  'image/svg+xml',
    '.ico':  'image/x-icon',
    '.mp3':  'audio/mpeg',
    '.wav':  'audio/wav',
    '.ogg':  'audio/ogg',
    '.txt':  'text/plain; charset=utf-8'
};

function getLanIPs() {
    const ifs = os.networkInterfaces();
    const list = [];
    for (const name of Object.keys(ifs)) {
        for (const info of ifs[name]) {
            if (info.family === 'IPv4' && !info.internal && !info.address.startsWith('169.254.')) {
                list.push({ name, address: info.address });
            }
        }
    }
    return list;
}

const server = http.createServer((req, res) => {
    let urlPath = decodeURIComponent(req.url.split('?')[0]);
    if (urlPath === '/') urlPath = '/index.html';

    const safePath = path.normalize(path.join(ROOT, urlPath));
    if (!safePath.startsWith(ROOT)) {
        res.writeHead(403); res.end('Forbidden'); return;
    }

    fs.stat(safePath, (err, stat) => {
        if (err || !stat.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 Not Found: ' + urlPath);
            console.log(`[404] ${req.method} ${urlPath}`);
            return;
        }
        const ext = path.extname(safePath).toLowerCase();
        const mime = MIME[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': mime, 'Content-Length': stat.size });
        fs.createReadStream(safePath).pipe(res);
        console.log(`[200] ${req.method} ${urlPath}  (${stat.size} bytes, ${mime})`);
    });
});

server.listen(PORT, HOST, () => {
    console.log('========================================');
    console.log('  音乐播放器静态服务器已启动');
    console.log('========================================');
    console.log(`  本机访问 : http://localhost:${PORT}/`);
    console.log('  局域网 IP:');
    for (const ip of getLanIPs()) {
        console.log(`    - http://${ip.address}:${PORT}/   (${ip.name})`);
    }
    console.log('========================================');
    console.log('  按 Ctrl+C 停止');
});
