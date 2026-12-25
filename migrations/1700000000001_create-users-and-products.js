/**
 * Migration: Create users and products tables with primary keys,
 * constraints, and timestamps.
 */
exports.up = (pgm) => {
  pgm.createTable('users', {
    id: 'id',
    name: { type: 'varchar(100)', notNull: true },
    email: { type: 'varchar(255)', notNull: true, unique: true },
    age: { type: 'integer' },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    },
    updated_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    }
  });

  pgm.addConstraint('users', 'users_age_positive', {
    check: 'age IS NULL OR age > 0'
  });

  pgm.createTable('products', {
    id: 'id',
    name: { type: 'varchar(150)', notNull: true, unique: true },
    price: { type: 'numeric(10, 2)', notNull: true },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    },
    updated_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    }
  });

  pgm.addConstraint('products', 'products_price_positive', {
    check: 'price > 0'
  });
};

exports.down = (pgm) => {
  pgm.dropTable('products');
  pgm.dropTable('users');
};

