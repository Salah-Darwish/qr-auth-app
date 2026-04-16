const express = require('express');
const requireAuth = require('../middleware/auth');
const router = express.Router();

router.get('/current', requireAuth, (req, res) => {
  const currentQRUUID = req.app.get('currentQRUUID');
  
  if (!currentQRUUID) {
      return res.status(500).json({ error: 'QR UUID not generated yet.' });
  }

  res.json({ uuid: currentQRUUID });
});

module.exports = router;
