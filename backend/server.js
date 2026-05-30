// backend/server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'tss_hospital_secret_key_2026';

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'hospital_db'
});

db.connect(err => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to MySQL hospital_db.');
});

// --- Auth Middleware ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// --- Auth Endpoints ---

// 1. REGISTER: Accepts multiple profile values
app.post('/api/auth/register', async (req, res) => {
    const { full_name, username, email, password, phone, role } = req.body;
    
    // Check required fields
    if (!full_name || !username || !email || !password) {
        return res.status(400).json({ error: 'Missing required fields (full_name, username, email, password)' });
    }

    // Check if either username OR email is already taken
    db.query('SELECT * FROM users WHERE username = ? OR email = ?', [username, email], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) {
            return res.status(400).json({ error: 'Username or Email is already taken' });
        }

        try {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            const insertQuery = 'INSERT INTO users (full_name, username, email, password, phone, role) VALUES (?, ?, ?, ?, ?, ?)';
            // Fallback default role to 'Staff' if not provided
            const userRole = role || 'Staff'; 

            db.query(insertQuery, [full_name, username, email, hashedPassword, phone, userRole], (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json({ message: 'User registered successfully!' });
            });
        } catch (hashError) {
            res.status(500).json({ error: 'Error processing password' });
        }
    });
});

// 2. LOGIN: Validates strictly using username & password
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Security tip: Keep error messages identical to prevent user enumeration
        if (results.length === 0) return res.status(400).json({ error: 'Invalid username or password' });

        const user = results[0];
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: 'Invalid username or password' });

        // PERFECT AUTH: Sign token with useful roles and details safely
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role, name: user.full_name }, 
            JWT_SECRET, 
            { expiresIn: '4h' }
        );
        
        res.json({ 
            token, 
            username: user.username,
            full_name: user.full_name,
            role: user.role 
        });
    });
});

// --- Patient CRUD (With IDCard and InsuranceCard) ---
app.get('/api/patients', (req, res) => {
    db.query('SELECT * FROM Patient', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/patients', authenticateToken, (req, res) => {
    const { Name, Age, Phone, IDCard, InsuranceCard } = req.body;
    db.query('INSERT INTO Patient (Name, Age, Phone, IDCard, InsuranceCard) VALUES (?, ?, ?, ?, ?)', 
    [Name, Age, Phone, IDCard, InsuranceCard], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ PatientID: result.insertId, Name, Age, Phone, IDCard, InsuranceCard });
    });
});

app.put('/api/patients/:id', authenticateToken, (req, res) => {
    const { Name, Age, Phone, IDCard, InsuranceCard } = req.body;
    db.query('UPDATE Patient SET Name = ?, Age = ?, Phone = ?, IDCard = ?, InsuranceCard = ? WHERE PatientID = ?', 
    [Name, Age, Phone, IDCard, InsuranceCard, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Patient profile updated' });
    });
});

app.delete('/api/patients/:id', authenticateToken, (req, res) => {
    db.query('DELETE FROM Patient WHERE PatientID = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Patient profile deleted' });
    });
});

// --- Doctor CRUD ---
app.get('/api/doctors', (req, res) => {
    db.query('SELECT * FROM Doctor', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/doctors', authenticateToken, (req, res) => {
    const { Name, Specialization } = req.body;
    db.query('INSERT INTO Doctor (Name, Specialization) VALUES (?, ?)', [Name, Specialization], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ DoctorID: result.insertId, Name, Specialization });
    });
});

// --- Appointment CRUD (Handles verification announcement) ---
app.get('/api/appointments', (req, res) => {
    const query = `
        SELECT a.AppointmentID, a.Date, a.AvailabilityStatus, a.ReturnNotes, 
               p.Name AS PatientName, p.IDCard, p.InsuranceCard, d.Name AS DoctorName 
        FROM Appointment a
        JOIN Patient p ON a.PatientID = p.PatientID
        JOIN Doctor d ON a.DoctorID = d.DoctorID`;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/appointments', authenticateToken, (req, res) => {
    const { PatientID, DoctorID, Date, AvailabilityStatus, ReturnNotes } = req.body;
    db.query('INSERT INTO Appointment (PatientID, DoctorID, Date, AvailabilityStatus, ReturnNotes) VALUES (?, ?, ?, ?, ?)', 
    [PatientID, DoctorID, Date, AvailabilityStatus, ReturnNotes], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ AppointmentID: result.insertId, PatientID, DoctorID, Date, AvailabilityStatus, ReturnNotes });
    });
});

app.delete('/api/appointments/:id', authenticateToken, (req, res) => {
    db.query('DELETE FROM Appointment WHERE AppointmentID = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Appointment cancelled' });
    });
});

// --- Payments & Revenue Handling ---
app.get('/api/payments', (req, res) => {
    const query = `
        SELECT py.PaymentID, py.Amount, py.Date, p.Name AS PatientName, p.InsuranceCard 
        FROM Payment py
        JOIN Appointment a ON py.AppointmentID = a.AppointmentID
        JOIN Patient p ON a.PatientID = p.PatientID`;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/payments', authenticateToken, (req, res) => {
    const { AppointmentID, Amount, Date } = req.body;
    db.query('INSERT INTO Payment (AppointmentID, Amount, Date) VALUES (?, ?, ?)', [AppointmentID, Amount, Date], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ PaymentID: result.insertId, AppointmentID, Amount, Date });
    });
});

app.listen(5000, () => console.log('Hospital Backend running on port 5000'));