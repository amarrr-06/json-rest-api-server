require('dotenv').config();

process.env.NODE_ENV = 'test';

if (!process.env.TEST_DATABASE_URL && process.env.DATABASE_URL) {
  const url = new URL(process.env.DATABASE_URL);
  url.pathname = '/json_api_test_db';
  process.env.TEST_DATABASE_URL = url.toString();
}

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test_only_jwt_secret_key_for_automated_suite';
}

if (!process.env.JWT_EXPIRES_IN) {
  process.env.JWT_EXPIRES_IN = '1h';
}

