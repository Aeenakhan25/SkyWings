const sql = require('mssql/msnodesqlv8');
require('dotenv').config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbName = process.env.DB_NAME || 'skywings_airline';

// Constructing connection string explicitly to use the ODBC driver we know exists on your system
const connectionString = `Driver={ODBC Driver 17 for SQL Server};Server=${dbHost};Database=${dbName};Trusted_Connection=yes;`;

const config = {
    connectionString: connectionString
};

const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('Connected to MSSQL Database using Windows Authentication');
    return pool;
  })
  .catch(err => {
      console.log('Database Connection Failed! Please ensure SQL Server is running and TCP/IP is enabled. Error: ', err.message);
      process.exit(1);
  });

module.exports = {
  sql, poolPromise
};
