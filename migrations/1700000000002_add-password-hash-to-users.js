/**
 * Migration: Add password_hash column to the users table.
 * Reversible and preserves existing user records.
 */
exports.up = (pgm) => {
  pgm.addColumn('users', {
    password_hash: {
      type: 'varchar(255)',
      notNull: false
    }
  });
};

exports.down = (pgm) => {
  pgm.dropColumn('users', 'password_hash');
};

