const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const multer = require('multer');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables initially
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configure Multer for memory storage with 10MB limit and MIME type validation
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedMimeTypes = [
            'image/jpeg',
            'image/png',
            'image/jpg',
            'image/gif',
            'image/webp',
            'image/svg+xml',
            'application/pdf'
        ];
        const isPdfExt = file.originalname ? file.originalname.toLowerCase().endsWith('.pdf') : false;
        
        if (allowedMimeTypes.includes(file.mimetype) || file.mimetype.startsWith('image/') || isPdfExt) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file format. Only images (PNG, JPG, WEBP, GIF, SVG) and PDF documents are allowed.'));
        }
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from current directory
app.use(express.static(path.join(__dirname)));

// Health check endpoint
app.get('/api/health', (req, res) => {
    dotenv.config({ override: true }); // reload env
    const gmailUser = process.env.GMAIL_USER || 'jabzahmy@gmail.com';
    const gmailPass = process.env.GMAIL_APP_PASSWORD || 'mykwxsfhjhfcjzom';
    const isConfigured = Boolean(gmailUser && gmailPass && !gmailPass.includes('your_'));
    
    res.json({
        status: 'ok',
        smtpConfigured: isConfigured,
        targetEmail: process.env.TO_EMAIL || 'jabzahmy@gmail.com',
        user: gmailUser
    });
});

// Contact Form Endpoint (Gmail SMTP with Attachment)
app.post('/api/contact', (req, res) => {
    upload.single('attachment')(req, res, async (err) => {
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ success: false, error: 'File size exceeds the maximum allowed limit of 10MB.' });
            }
            return res.status(400).json({ success: false, error: `File upload error: ${err.message}` });
        } else if (err) {
            return res.status(400).json({ success: false, error: err.message });
        }

        // Reload .env on every request so changes in .env take effect immediately
        dotenv.config({ override: true });

        const { name, email, message } = req.body;

        // Server-side validation
        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, error: 'Name is required.' });
        }
        if (!email || !email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({ success: false, error: 'A valid email address is required.' });
        }
        if (!message || !message.trim()) {
            return res.status(400).json({ success: false, error: 'Message content is required.' });
        }

        // Server-side file size secondary safety check
        if (req.file && req.file.size > 10 * 1024 * 1024) {
            return res.status(400).json({ success: false, error: 'Attachment file exceeds 10MB limit.' });
        }

        const gmailUser = process.env.GMAIL_USER || 'jabzahmy@gmail.com';
        let gmailPass = (process.env.GMAIL_APP_PASSWORD || 'mykwxsfhjhfcjzom').trim().replace(/\s+/g, '');
        const recipientEmail = process.env.TO_EMAIL || 'jabzahmy@gmail.com';

        // Check if App Password is set
        if (!gmailPass || gmailPass.includes('your_')) {
            console.warn('⚠️ [SMTP Warning] GMAIL_APP_PASSWORD is not set in .env');
            return res.status(400).json({
                success: false,
                error: 'Gmail App Password is not set in .env file.',
                help: 'Generate a 16-character App Password at https://myaccount.google.com/apppasswords and set GMAIL_APP_PASSWORD in .env'
            });
        }

        try {
            // Create Nodemailer Transporter using Gmail SMTP with explicit host/port for maximum server compatibility
            const transporter = nodemailer.createTransport({
                host: 'smtp.gmail.com',
                port: 465,
                secure: true, // SSL
                auth: {
                    user: gmailUser,
                    pass: gmailPass
                },
                tls: {
                    rejectUnauthorized: false // Handles local network/antivirus/SSL proxies
                }
            });

            // Prepare Nodemailer attachment array
            const attachments = req.file ? [{
                filename: req.file.originalname,
                content: req.file.buffer,
                contentType: req.file.mimetype
            }] : [];

            const formattedSize = req.file ? (req.file.size / (1024 * 1024)).toFixed(2) : 0;

            // Email options
            const mailOptions = {
                from: `"${name.trim()} (Portfolio Contact)" <${gmailUser}>`,
                replyTo: email.trim(),
                to: recipientEmail,
                subject: `📬 New Portfolio Message from ${name.trim()}${req.file ? ' [📎 Attachment Included]' : ''}`,
                text: `Name: ${name.trim()}\nEmail: ${email.trim()}\nDate: ${new Date().toLocaleString()}\n${req.file ? `Attachment: ${req.file.originalname} (${formattedSize} MB)\n` : ''}\nMessage:\n${message.trim()}`,
                html: `
                    <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
                        <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: #ffffff; padding: 24px; text-align: center;">
                            <h2 style="margin: 0; font-size: 22px;">New Portfolio Contact Message</h2>
                            <p style="margin: 6px 0 0 0; opacity: 0.9; font-size: 14px;">Submitted via Jabar Saleem's Portfolio Website</p>
                        </div>
                        <div style="padding: 24px; color: #1e293b;">
                            <div style="margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid #f1f5f9; font-size: 14px; line-height: 1.8;">
                                <strong style="color: #6366f1;">Sender Name:</strong> ${name.trim()}<br/>
                                <strong style="color: #6366f1;">Sender Email:</strong> <a href="mailto:${email.trim()}" style="color: #4f46e5; text-decoration: none;">${email.trim()}</a><br/>
                                <strong style="color: #6366f1;">Date Received:</strong> ${new Date().toLocaleString()}
                                ${req.file ? `<br/><strong style="color: #6366f1;">Attachment:</strong> ${req.file.originalname} (${formattedSize} MB)` : ''}
                            </div>

                            ${req.file ? `
                            <div style="margin-bottom: 20px; padding: 12px 16px; background-color: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; color: #0369a1; font-size: 14px;">
                                📎 <strong>File Attached:</strong> ${req.file.originalname} (${formattedSize} MB) - <em>Check Gmail attachments below.</em>
                            </div>
                            ` : ''}

                            <div>
                                <strong style="color: #6366f1; display: block; margin-bottom: 8px; font-size: 14px;">Message Content:</strong>
                                <div style="background-color: #f8fafc; padding: 18px; border-left: 4px solid #6366f1; border-radius: 8px; white-space: pre-wrap; font-size: 15px; line-height: 1.6; color: #0f172a;">
${message.trim()}
                                </div>
                            </div>
                        </div>
                        <div style="background-color: #f8fafc; padding: 14px 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #f1f5f9;">
                            Reply directly to this email to respond to ${email.trim()}.
                        </div>
                    </div>
                `,
                attachments: attachments
            };

            // Send Email
            const info = await transporter.sendMail(mailOptions);
            console.log('✅ Email sent successfully via Gmail SMTP with attachment status:', Boolean(req.file), info.messageId);

            return res.status(200).json({
                success: true,
                message: 'Your message and attachment have been sent successfully to the inbox!',
                messageId: info.messageId
            });

        } catch (error) {
            console.error('❌ Gmail SMTP error:', error);
            
            const errText = error.message || '';
            let userHelp = '';

            if (errText.includes('Invalid login') || errText.includes('Application-specific password required') || errText.includes('534')) {
                userHelp = 'Google rejected the login because Gmail SMTP requires a 16-character App Password (not your regular account password or email address). Generate one at https://myaccount.google.com/apppasswords and set GMAIL_APP_PASSWORD in .env';
            }

            return res.status(500).json({
                success: false,
                error: errText,
                help: userHelp
            });
        }
    });
});

// Fallback to index.html for SPA routing if needed
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`====================================================`);
        console.log(`🚀 Portfolio Server running at: http://localhost:${PORT}`);
        console.log(`📧 Gmail SMTP Target: ${process.env.TO_EMAIL || 'jabzahmy@gmail.com'}`);
        console.log(`====================================================`);
    });
}

module.exports = app;
