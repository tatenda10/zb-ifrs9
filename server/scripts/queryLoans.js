const db = require('../config/database');

async function main() {
  const date = process.argv[2];
  const limit = parseInt(process.argv[3] || '5', 10);
  if (!date) {
    console.log('Usage: node server/scripts/queryLoans.js <YYYY-MM-DD> [limit]');
    process.exit(1);
  }
  let conn;
  try {
    conn = await db.getConnection();
    const [countRows] = await conn.query(
      'SELECT COUNT(1) AS total FROM Loan_Contracts_Streamlined WHERE fic_mis_date = ?',
      [date]
    );
    const total = countRows[0]?.total || 0;
    console.log('Date:', date, 'Total rows:', total);
    if (total > 0) {
      const [rows] = await conn.query(
        'SELECT * FROM Loan_Contracts_Streamlined WHERE fic_mis_date = ? ORDER BY v_account_number LIMIT ?',
        [date, limit]
      );
      console.log('Sample rows (limit', limit + '):');
      console.log(JSON.stringify(rows, null, 2));
    }
  } catch (e) {
    console.error('Query error:', e.message);
    process.exit(1);
  } finally {
    if (conn) conn.release();
  }
}

main();
