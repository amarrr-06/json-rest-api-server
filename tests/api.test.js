const request = require('supertest');
const app = require('../app');
const { pool } = require('../db/pool');

/**
 * Helper to register a user and return the response.
 */
async function registerUser(userData) {
  return request(app).post('/api/auth/register').send(userData);
}

/**
 * Helper to register and log in a user, returning { user, token }.
 */
async function createAuthenticatedUser(userData) {
  await registerUser(userData);
  const loginRes = await request(app).post('/api/auth/login').send({
    email: userData.email,
    password: userData.password
  });

  return {
    user: loginRes.body.data.user,
    token: loginRes.body.data.token
  };
}

beforeEach(async () => {
  await pool.query('TRUNCATE TABLE users, products RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await pool.query('TRUNCATE TABLE users, products RESTART IDENTITY CASCADE');
  await pool.end();
});

describe('Authentication & User Ownership API', () => {
  const userA = {
    name: 'Alice Tester',
    email: 'alice.test@example.com',
    password: 'Password123!',
    age: 28
  };

  const userB = {
    name: 'Bob Tester',
    email: 'bob.test@example.com',
    password: 'Password456!',
    age: 32
  };

  test('1. Registers a new user successfully without returning password_hash', async () => {
    const res = await registerUser(userA);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      name: userA.name,
      email: userA.email,
      age: userA.age
    });
    expect(res.body.data.id).toBeDefined();
    expect(res.body.data.password).toBeUndefined();
    expect(res.body.data.password_hash).toBeUndefined();
  });

  test('2. Rejects registration with invalid input', async () => {
    const res = await registerUser({
      name: 'A',
      email: 'not-an-email',
      password: '123'
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Validation failed');
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  test('3. Rejects duplicate email registration', async () => {
    await registerUser(userA);
    const res = await registerUser(userA);

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Email is already registered');
  });

  test('4. Logs in successfully and returns JWT token and safe user details', async () => {
    await registerUser(userA);

    const res = await request(app).post('/api/auth/login').send({
      email: userA.email,
      password: userA.password
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe(userA.email);
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  test('5. Rejects login with incorrect password without revealing which field failed', async () => {
    await registerUser(userA);

    const res = await request(app).post('/api/auth/login').send({
      email: userA.email,
      password: 'WrongPassword999'
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid email or password');
  });

  test('6. Rejects accessing protected route without a token', async () => {
    const res = await request(app).get('/api/users/me');

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('7. Rejects accessing protected route with an invalid token', async () => {
    const res = await request(app)
      .get('/api/users/me')
      .set('Authorization', 'Bearer invalid.jwt.token');

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('8. Allows accessing protected route with a valid token', async () => {
    const { token, user } = await createAuthenticatedUser(userA);

    const res = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(user.id);
    expect(res.body.data.email).toBe(userA.email);
    expect(res.body.data.password_hash).toBeUndefined();
  });

  test('9. Prevents User A from accessing User B data', async () => {
    const authA = await createAuthenticatedUser(userA);
    const authB = await createAuthenticatedUser(userB);

    const res = await request(app)
      .get(`/api/users/${authB.user.id}`)
      .set('Authorization', `Bearer ${authA.token}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('10. Prevents User A from modifying User B data', async () => {
    const authA = await createAuthenticatedUser(userA);
    const authB = await createAuthenticatedUser(userB);

    const res = await request(app)
      .put(`/api/users/${authB.user.id}`)
      .set('Authorization', `Bearer ${authA.token}`)
      .send({ name: 'Hacked Name', age: 99 });

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('11. Prevents User A from deleting User B data', async () => {
    const authA = await createAuthenticatedUser(userA);
    const authB = await createAuthenticatedUser(userB);

    const res = await request(app)
      .delete(`/api/users/${authB.user.id}`)
      .set('Authorization', `Bearer ${authA.token}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('12. Allows authenticated user to access, update, and delete their own data without changing email', async () => {
    const { token, user } = await createAuthenticatedUser(userA);

    // Update own profile (attempting to send email should be ignored)
    const updateRes = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Alice Updated',
        age: 29,
        email: 'hacker@example.com'
      });

    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.data.name).toBe('Alice Updated');
    expect(updateRes.body.data.age).toBe(29);
    expect(updateRes.body.data.email).toBe(user.email);

    // Delete own account
    const deleteRes = await request(app)
      .delete('/api/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(deleteRes.statusCode).toBe(200);
    expect(deleteRes.body.success).toBe(true);
  });
});

describe('Existing Level 3 Products API', () => {
  test('Supports creating, listing, updating, and deleting products', async () => {
    const createRes = await request(app)
      .post('/api/products')
      .send({ name: 'Test Monitor', price: 199.99 });

    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.data.name).toBe('Test Monitor');
    expect(createRes.body.data.price).toBe(199.99);

    const productId = createRes.body.data.id;

    const listRes = await request(app).get('/api/products');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.length).toBe(1);

    const updateRes = await request(app)
      .put(`/api/products/${productId}`)
      .send({ name: 'Test Monitor Pro', price: 249.99 });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.data.name).toBe('Test Monitor Pro');

    const deleteRes = await request(app).delete(`/api/products/${productId}`);
    expect(deleteRes.statusCode).toBe(200);
  });
});

