import { Pool } from 'pg';

// Hardcode the connection for testing
const pool = new Pool({
  user: 'postgres',
  password: 'Anusha',  // Your password
  host: 'localhost',
  port: 5432,
  database: 'Online_food_management',
});

export default pool;