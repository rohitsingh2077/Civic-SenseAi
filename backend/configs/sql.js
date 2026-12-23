import "dotenv/config";
import mysql from "mysql2";

const pool = mysql.createPool({
  host: 'localhost',
  user: process.env.SQLUSER,
  password: process.env.SQLPASSWORD,
  database: process.env.SQLDB,
  allowPublicKeyRetrieval: true,
  waitForConnections:true,
  connectionLimit:20,
  queueLimit:10
});

export const db =  pool.promise();