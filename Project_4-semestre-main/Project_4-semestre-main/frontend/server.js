import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const server = http.createServer((req, res) => {
  // Adicionar headers CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Parse URL
  let url = req.url;
  if (url === '/') {
    url = '/pages/index.html';
  }

  // Se for um arquivo HTML sem caminho completo, procurar em pages/
  if (url.endsWith('.html') && !url.includes('pages/') && !url.includes('src/')) {
    url = '/pages' + url;
  }

  // Construir caminho do arquivo
  let filePath = path.join(__dirname, url);
  filePath = path.normalize(filePath);

  // Verificar se o arquivo existe
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 - Arquivo não encontrado</h1>Caminho: ' + filePath);
    return;
  }

  // Verificar se é um diretório
  if (fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end('<h1>404 - index.html não encontrado</h1>');
      return;
    }
  }

  const extname = path.extname(filePath).toLowerCase();
  let contentType = 'text/html';

  switch (extname) {
    case '.js':
      contentType = 'application/javascript';
      break;
    case '.css':
      contentType = 'text/css';
      break;
    case '.json':
      contentType = 'application/json';
      break;
    case '.png':
      contentType = 'image/png';
      break;
    case '.jpg':
    case '.jpeg':
      contentType = 'image/jpeg';
      break;
    case '.svg':
      contentType = 'image/svg+xml';
      break;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/html' });
      res.end('<h1>500 - Erro ao ler arquivo</h1>' + err);
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`🌐 Servidor Frontend rodando em: http://localhost:${PORT}`);
  console.log('📁 Servindo arquivos de: ' + __dirname);
});
