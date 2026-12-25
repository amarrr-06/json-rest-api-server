require('dotenv').config();
const { pool } = require('../db/pool');

const sampleUsers = [
  { name: 'Alice Johnson', email: 'alice@example.com', age: 28 },
  { name: 'Bob Smith', email: 'bob@example.com', age: 34 },
  { name: 'Charlie Brown', email: 'charlie@example.com', age: 22 }
];

const sampleProducts = [
  { name: 'Wireless Mouse', price: 24.99 },
  { name: 'Mechanical Keyboard', price: 79.99 },
  { name: 'USB-C Hub', price: 39.50 }
];

async function seed() {
  try {
    console.log('Seeding database...');

    for (const user of sampleUsers) {
      await pool.query(
        `INSERT INTO users (name, email, age)
         VALUES ($1, $2, $3)
         ON CONFLICT (email) DO NOTHING`,
        [user.name, user.email, user.age]
      );
    }

    for (const product of sampleProducts) {
      await pool.query(
        `INSERT INTO products (name, price)
         VALUES ($1, $2)
         ON CONFLICT (name) DO NOTHING`,
        [product.name, product.price]
      );
    }

    console.log('Database seeded successfully.');
  } catch (err) {
    console.error('Error seeding database:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();

