const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { sql, poolPromise } = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

app.use(cors());
app.use(express.json());

// Auth Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Access denied. Token missing.' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token.' });
        req.user = user;
        next();
    });
};

// --- AUTH ROUTES ---

// Task 1: Create POST /api/register endpoint
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        const pool = await poolPromise;
        const request = pool.request();
        
        await request
            .input('name', sql.VarChar, name)
            .input('email', sql.VarChar, email)
            .input('hashedPassword', sql.VarChar, hashedPassword)
            .query('INSERT INTO users (name, email, hashed_password) VALUES (@name, @email, @hashedPassword)');

        res.status(201).json({ success: true, message: 'Registration successful' });
    } catch (err) {
        if (err.number === 2627) { // 2627 is Unique constraint violation in SQL Server
            return res.status(400).json({ error: 'Email already exists' });
        }
        console.error(err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Task 1: Create POST /api/login endpoint
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const pool = await poolPromise;
        const result = await pool.request()
            .input('email', sql.VarChar, email)
            .query('SELECT * FROM users WHERE email = @email');
            
        const users = result.recordset;
        
        if (users.length === 0) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }
        
        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.hashed_password);
        
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign({ id: user.id, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ 
            success: true, 
            message: 'Login successful',
            token, 
            user: { id: user.id, name: user.name, email: user.email } 
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Login failed' });
    }
});

// --- FLIGHT ROUTES ---
app.get('/api/flights', async (req, res) => {
    try {
        const { date, origin, destination } = req.query;
        let query = `
            SELECT f.FlightID, f.FlightNumber, a1.AirportName AS Origin, a2.AirportName AS Destination, 
                   f.DepartureTime, f.ArrivalTime, f.Status
            FROM Flights f
            JOIN Airports a1 ON f.DepartureAirportID = a1.AirportID
            JOIN Airports a2 ON f.ArrivalAirportID = a2.AirportID
        `;
        let conditions = [];
        
        const pool = await poolPromise;
        const request = pool.request();
        
        if (date) { 
            conditions.push("CAST(f.DepartureTime AS DATE) = @date"); 
            request.input('date', sql.Date, date);
        }
        if (origin) { 
            conditions.push("(a1.AirportName LIKE @origin OR a1.Location LIKE @origin)"); 
            request.input('origin', sql.VarChar, `%${origin}%`);
        }
        if (destination) { 
            conditions.push("(a2.AirportName LIKE @destination OR a2.Location LIKE @destination)"); 
            request.input('destination', sql.VarChar, `%${destination}%`);
        }
        if (conditions.length > 0) query += " WHERE " + conditions.join(" AND ");
        
        const result = await request.query(query);
        res.json(result.recordset);
    } catch (err) { 
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch flights' }); 
    }
});

// --- BOOKING ROUTES ---

app.post('/api/bookings', authenticateToken, async (req, res) => {
    const { flightID, bookingDate, seatNumber, totalAmount, passengers } = req.body;
    const userID = req.user.id;

    if (!flightID || !bookingDate || !seatNumber || !totalAmount || !passengers || passengers.length === 0) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);
    
    try {
        await transaction.begin();
        const request = new sql.Request(transaction);
        const bookingResult = await request
            .input('userID', sql.Int, userID)
            .input('flightID', sql.Int, flightID)
            .input('bookingDate', sql.DateTime, new Date(bookingDate))
            .input('seatNumber', sql.VarChar, seatNumber)
            .input('totalAmount', sql.Decimal, totalAmount)
            .query('INSERT INTO Bookings (UserID, FlightID, BookingDate, SeatNumber, TotalAmount) OUTPUT INSERTED.BookingID VALUES (@userID, @flightID, @bookingDate, @seatNumber, @totalAmount)');
            
        const bookingID = bookingResult.recordset[0].BookingID;
        
        for (const p of passengers) {
            const pRequest = new sql.Request(transaction);
            await pRequest
                .input('bookingID', sql.Int, bookingID)
                .input('name', sql.VarChar, p.name)
                .input('age', sql.Int, p.age)
                .input('gender', sql.VarChar, p.gender)
                .query('INSERT INTO Passengers (BookingID, Name, Age, Gender) VALUES (@bookingID, @name, @age, @gender)');
        }
        await transaction.commit();
        res.status(201).json({ success: true, bookingID, confirmationNumber: `SW-${bookingID}-${Math.floor(1000 + Math.random() * 9000)}` });
    } catch (err) {
        await transaction.rollback();
        console.error(err);
        res.status(500).json({ error: 'Booking failed' });
    }
});

app.get('/api/bookings/my-bookings', authenticateToken, async (req, res) => {
    try {
        const query = `
            SELECT b.BookingID, f.FlightNumber, a1.AirportName AS Origin, a2.AirportName AS Destination,
                   f.DepartureTime, b.SeatNumber, b.TotalAmount, b.BookingDate
            FROM Bookings b
            JOIN Flights f ON b.FlightID = f.FlightID
            JOIN Airports a1 ON f.DepartureAirportID = a1.AirportID
            JOIN Airports a2 ON f.ArrivalAirportID = a2.AirportID
            WHERE b.UserID = @userID
            ORDER BY f.DepartureTime DESC
        `;
        const pool = await poolPromise;
        const result = await pool.request()
            .input('userID', sql.Int, req.user.id)
            .query(query);
            
        res.json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
});

app.delete('/api/bookings/:id', authenticateToken, async (req, res) => {
    try {
        const pool = await poolPromise;
        const bookingID = req.params.id;
        const userID = req.user.id;
        
        // Delete Passengers first due to foreign key
        await pool.request()
            .input('bookingID', sql.Int, bookingID)
            .query('DELETE FROM Passengers WHERE BookingID = @bookingID');
            
        const result = await pool.request()
            .input('bookingID', sql.Int, bookingID)
            .input('userID', sql.Int, userID)
            .query('DELETE FROM Bookings WHERE BookingID = @bookingID AND UserID = @userID');
        
        if (result.rowsAffected[0] === 0) return res.status(404).json({ error: 'Booking not found' });
        res.json({ success: true, message: 'Booking cancelled' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Cancellation failed' });
    }
});

app.listen(PORT, () => {
    console.log(`SkyWings API running on port ${PORT}`);
});
