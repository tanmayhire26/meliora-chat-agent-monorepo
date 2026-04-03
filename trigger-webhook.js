const crypto = require('crypto');
const http = require('http');

const secret = 'your_webhook_secret';
const payload = {
  action: 'opened',
  pull_request: {
    number: Math.floor(Math.random() * 1000) + 1,
    user: { login: 'testuser' }
  },
  repository: {
    name: 'meliora-ai',
    owner: { login: 'testuser' },
    full_name: 'testuser/meliora-ai'
  }
};

const body = JSON.stringify(payload);
const hmac = crypto.createHmac('sha256', secret);
const digest = 'sha256=' + hmac.update(body).digest('hex');

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/api/webhook/github',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-github-event': 'pull_request',
    'x-hub-signature-256': digest,
    'Content-Length': Buffer.byteLength(body)
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log(`Response Status: ${res.statusCode}`);
    console.log(`Response Body: ${data}`);
  });
});

req.on('error', error => console.error(error));
req.write(body);
req.end();
