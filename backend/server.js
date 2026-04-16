require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

const authRoutes = require('./routes/auth');
const qrRoutes = require('./routes/qr');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(cors());
app.use(express.json());

// Global state for QR UUID
let currentQRUUID = uuidv4();
app.set('currentQRUUID', currentQRUUID);

// Setup routes
app.use('/auth', authRoutes);
app.use('/qr', qrRoutes);

// QR generation timer: rotate every 60 seconds
setInterval(() => {
  currentQRUUID = uuidv4();
  app.set('currentQRUUID', currentQRUUID);
  
  // Broadcast the new UUID to all connected WebSocket clients
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ type: 'QR_UPDATE', uuid: currentQRUUID }));
    }
  });
  console.log(`[QR-CODE] Rotated QR Code to: ${currentQRUUID}`);
}, 60000);

// WebSocket connection handling
wss.on('connection', (ws, req) => {
  // Simple token based auth via query parameter could be here if needed
  // For now, we will allow connections and send the current QR code
  console.log('[WS] Client connected');
  ws.send(JSON.stringify({ type: 'QR_UPDATE', uuid: currentQRUUID }));

  ws.on('close', () => {
    console.log('[WS] Client disconnected');
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
