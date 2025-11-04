const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const nodemailer = require('nodemailer');
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'views', 'index.html')));
app.get('/about', (req, res) => res.sendFile(path.join(__dirname, 'views', 'about.html')));
app.get('/projects', (req, res) => res.sendFile(path.join(__dirname, 'views', 'projects.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'views', 'dashboard.html')));
app.get('/contact', (req, res) => res.sendFile(path.join(__dirname, 'views', 'contact.html')));
app.get('/resume', (req, res) => res.sendFile(path.join(__dirname, 'public', 'files', 'resume.pdf')));

app.post('/send-message', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if(!name || !email || !message) return res.status(400).json({ status: 'error', error: 'Missing fields' });
    const entry = { name, email, message, receivedAt: new Date().toISOString() };
    const dataPath = path.join(__dirname, 'data', 'messages.json');
    let arr = [];
    try { if(fs.existsSync(dataPath)) arr = JSON.parse(fs.readFileSync(dataPath)); } catch(e){ arr = []; }
    arr.push(entry);
    fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2));
    // Send email if SMTP env vars set
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_TO } = process.env;
    if(SMTP_HOST && SMTP_USER && SMTP_PASS && MAIL_TO){
      let transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: parseInt(SMTP_PORT || '587',10),
        secure: false,
        auth: { user: SMTP_USER, pass: SMTP_PASS }
      });
      const mailOptions = {
        from: SMTP_USER,
        to: MAIL_TO,
        subject: `Portfolio Contact: ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
      };
      await transporter.sendMail(mailOptions);
    }
    return res.json({ status: 'ok' });
  } catch(err){
    console.error('Error in /send-message', err);
    return res.status(500).json({ status: 'error', error: 'Internal server error' });
  }
});

app.listen(PORT, ()=> console.log(`Server listening on http://localhost:${PORT}`));
