const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// SMS endpoint (uses Africa's Talking free sandbox)
app.post('/api/send-sms', async (req, res) => {
  const { phone, pin, planName } = req.body;
  const apiKey = process.env.AT_API_KEY || 'sandbox';
  const username = process.env.AT_USERNAME || 'sandbox';

  try {
    const params = new URLSearchParams({
      username,
      to: phone.startsWith('0') ? '+254' + phone.slice(1) : phone,
      message: `MyWiFi Hub: Your PIN is ${pin}. Plan: ${planName}. Connect to MyWiFi Hub network and enter this PIN. Enjoy!`,
      from: ''
    });

    const response = await fetch('https://api.africastalking.com/version1/messaging', {
      method: 'POST',
      headers: {
        'apiKey': apiKey,
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      },
      body: params
    });

    const data = await response.json();
    res.json({ success: true, data });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`MyWiFi Hub running on port ${PORT}`);
});
