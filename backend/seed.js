const { sql, poolPromise } = require('./db');

async function seed() {
    try {
        const pool = await poolPromise;
        const request = pool.request();

        // Check if airports exist
        const result = await request.query('SELECT COUNT(*) as count FROM Airports');
        if (result.recordset[0].count === 0) {
            console.log('Inserting Airports...');
            await request.query(`
                INSERT INTO Airports (AirportCode, AirportName, Location) VALUES 
                ('JFK', 'John F. Kennedy International Airport', 'New York'),
                ('LAX', 'Los Angeles International Airport', 'Los Angeles'),
                ('LHR', 'Heathrow Airport', 'London'),
                ('DXB', 'Dubai International Airport', 'Dubai'),
                ('HND', 'Tokyo Haneda Airport', 'Tokyo')
            `);
        }

        // Check if flights exist
        const flightsResult = await request.query('SELECT COUNT(*) as count FROM Flights');
        if (flightsResult.recordset[0].count === 0) {
            console.log('Inserting Flights...');
            await request.query(`
                INSERT INTO Flights (FlightNumber, DepartureAirportID, ArrivalAirportID, DepartureTime, ArrivalTime, Status) VALUES 
                ('SW101', 1, 2, DATEADD(day, 1, GETDATE()), DATEADD(day, 1, DATEADD(hour, 6, GETDATE())), 'On Time'),
                ('SW102', 2, 1, DATEADD(day, 2, GETDATE()), DATEADD(day, 2, DATEADD(hour, 5, GETDATE())), 'On Time'),
                ('SW201', 1, 3, DATEADD(day, 1, GETDATE()), DATEADD(day, 1, DATEADD(hour, 7, GETDATE())), 'On Time'),
                ('SW301', 3, 4, DATEADD(day, 3, GETDATE()), DATEADD(day, 3, DATEADD(hour, 6, GETDATE())), 'On Time'),
                ('SW401', 4, 5, DATEADD(day, 4, GETDATE()), DATEADD(day, 4, DATEADD(hour, 10, GETDATE())), 'On Time')
            `);
        }

        console.log('Database seeded with sample flights and airports!');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seed();
