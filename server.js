const express = require('express');
const cors    = require('cors');
const fetch   = require('node-fetch');

const app    = express();
const PORT   = 3001;
const AUTHKEY = '506650AvGhzLnfiK0i69d53410P1';

app.use(cors());
app.use(express.json());
app.use(express.static('.'));   // serve signup.html from same folder

// ── Health check ──────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// ── Send Welcome SMS ──────────────────────────────────────────────
app.post('/api/notify/sms', async (req, res) => {
  const { mobile, name } = req.body;
  try {
    const response = await fetch('https://api.msg91.com/api/v5/flow/', {
      method: 'POST',
      headers: { 'authkey': AUTHKEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        template_id: 'YOUR_SMS_TEMPLATE_ID',  // ← replace with your Flow ID
        short_url: '0',
        mobiles: '91' + mobile,
        name: name
      })
    });
    const data = await response.json();
    console.log('[SMS]', data);
    res.json(data);
  } catch (err) {
    console.error('[SMS Error]', err.message);
    res.status(500).json({ type: 'error', message: err.message });
  }
});

// ── Send Welcome WhatsApp ─────────────────────────────────────────
app.post('/api/notify/whatsapp', async (req, res) => {
  const { mobile, name } = req.body;
  try {
    const response = await fetch('https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/', {
      method: 'POST',
      headers: { 'authkey': AUTHKEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        integrated_number: '15559327752',
        content_type: 'template',
        payload: {
          messaging_product: 'whatsapp',
          type: 'template',
          template: {
            name: 'test',                      // ← your approved template name
            language: { code: 'en_US', policy: 'deterministic' },
            namespace: '493e3808_1001_45a2_92f1_183668e7219a',
            to_and_components: [{
              to: ['91' + mobile],
              components: {
                body_1: { type: 'text', value: name }
              }
            }]
          }
        }
      })
    });
    const data = await response.json();
    console.log('[WhatsApp]', data);
    res.json(data);
  } catch (err) {
    console.error('[WhatsApp Error]', err.message);
    res.status(500).json({ type: 'error', message: err.message });
  }
});

// ── Send Welcome Email ────────────────────────────────────────────
app.post('/api/notify/email', async (req, res) => {
  const { email, name } = req.body;
  try {
    const response = await fetch('https://api.msg91.com/api/v5/email/send', {
      method: 'POST',
      headers: { 'authkey': AUTHKEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipients: [{ to: [{ email, name }] }],
        from: { email: 'no-reply@yourdomain.com', name: 'Your App' },
        domain: 'yourdomain.com',              // ← replace with your verified domain
        template_id: 'YOUR_EMAIL_TEMPLATE_ID', // ← replace with your template ID
        subject: 'Account Created Successfully!'
      })
    });
    const data = await response.json();
    console.log('[Email]', data);
    res.json(data);
  } catch (err) {
    console.error('[Email Error]', err.message);
    res.status(500).json({ type: 'error', message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Notification server running at http://localhost:${PORT}`);
  console.log(`📄 Signup page: http://localhost:${PORT}/signup.html`);
});
