import http, { IncomingMessage, ServerResponse } from 'http';
import fs from 'fs';
import path from 'path';

const dataPath = path.join(__dirname, 'phrases.json');

interface phrasesData {
  phrases: string[]
}

function readPhrases(): string[] {
  const data = fs.readFileSync(dataPath, 'utf8');
  const parsed: phrasesData = JSON.parse(data);
  return parsed.phrases;
}

function savePhrases(phrases: string[]): void {
  const updatedData: phrasesData = { phrases };
  fs.writeFileSync(dataPath, JSON.stringify(updatedData, null, 2));
}

const server = http.createServer((req: IncomingMessage, res: ServerResponse) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.url === '/random' && req.method === 'GET') {
    const phrases = readPhrases();
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ phrase: randomPhrase }));

  } else if (req.url === '/add' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      try {
        const { phrase } = JSON.parse(body);
        if (!phrase) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: 'Missing "phrase" field' }));
        }

        const phrases = readPhrases();
        phrases.push(phrase);
        savePhrases(phrases);

        res.statusCode = 201;
        res.end(JSON.stringify({ message: 'Phrase added successfully!' }));
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });

  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(3000, () => {
  console.log('🚀 Server running on http://localhost:3000');
});