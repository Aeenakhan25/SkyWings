const sql = require('mssql/msnodesqlv8');
require('dotenv').config();

async function setup() {
    const dbHost = process.env.DB_HOST || 'localhost';
    const dbName = process.env.DB_NAME || 'skywings_airline';
    
    // Connect to master database first to create the airline DB
    const configMaster = {
        connectionString: `Driver={ODBC Driver 17 for SQL Server};Server=${dbHost};Database=master;Trusted_Connection=yes;`
    };

    try {
        let pool = await sql.connect(configMaster);
        console.log('Connected to MSSQL server (master) using Windows Authentication.');
        
        // Create database if not exists
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = '${dbName}')
            BEGIN
                CREATE DATABASE ${dbName};
            END
        `);
        console.log(`Database \`${dbName}\` ensured.`);
        
        await pool.close();
        
        // Connect to the new database
        const configDb = {
            connectionString: `Driver={ODBC Driver 17 for SQL Server};Server=${dbHost};Database=${dbName};Trusted_Connection=yes;`
        };
        
        pool = await sql.connect(configDb);
        console.log(`Connected to \`${dbName}\`.`);

        // Create tables
        const createTables = `
            IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[users]') AND type in (N'U'))
            CREATE TABLE users (
                id INT IDENTITY(1,1) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                hashed_password VARCHAR(255) NOT NULL,
                created_at DATETIME DEFAULT GETDATE()
            );

            IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Airports]') AND type in (N'U'))
            CREATE TABLE Airports (
                AirportID INT IDENTITY(1,1) PRIMARY KEY,
                AirportCode VARCHAR(10) NOT NULL UNIQUE,
                AirportName VARCHAR(100) NOT NULL,
                Location VARCHAR(100) NOT NULL
            );

            IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Flights]') AND type in (N'U'))
            CREATE TABLE Flights (
                FlightID INT IDENTITY(1,1) PRIMARY KEY,
                FlightNumber VARCHAR(10) NOT NULL,
                DepartureAirportID INT,
                ArrivalAirportID INT,
                DepartureTime DATETIME NOT NULL,
                ArrivalTime DATETIME NOT NULL,
                Status VARCHAR(20) DEFAULT 'On Time',
                AircraftID INT,
                FOREIGN KEY (DepartureAirportID) REFERENCES Airports(AirportID),
                FOREIGN KEY (ArrivalAirportID) REFERENCES Airports(AirportID)
            );

            IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Bookings]') AND type in (N'U'))
            CREATE TABLE Bookings (
                BookingID INT IDENTITY(1,1) PRIMARY KEY,
                UserID INT,
                FlightID INT,
                BookingDate DATETIME NOT NULL,
                SeatNumber VARCHAR(10) NOT NULL,
                TotalAmount DECIMAL(10, 2) NOT NULL,
                FOREIGN KEY (UserID) REFERENCES users(id),
                FOREIGN KEY (FlightID) REFERENCES Flights(FlightID)
            );

            IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Passengers]') AND type in (N'U'))
            CREATE TABLE Passengers (
                PassengerID INT IDENTITY(1,1) PRIMARY KEY,
                BookingID INT,
                Name VARCHAR(100) NOT NULL,
                Age INT,
                Gender VARCHAR(10),
                FOREIGN KEY (BookingID) REFERENCES Bookings(BookingID)
            );
        `;

        await pool.request().query(createTables);
        console.log('Tables ensured with correct schema.');

        await pool.close();
        console.log('Setup complete.');

    } catch (err) {
        console.error('Error setting up database: Please ensure SQL Server is running, TCP/IP is enabled, and your instance is accessible.');
        console.error('Details:', err.message);
        process.exit(1);
    }
}

setup();
