/**
 * Remove Sample Records Script for Streamlined Loan Contracts
 * 
 * This script removes all sample/test records from the 
 * Loan_Contracts_Streamlined table.
 * 
 * Usage:
 *   node remove_sample_records.js
 */

const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ifrs9_db',
    multipleStatements: true
};

// Colors for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

async function removeSampleRecords() {
    let connection;
    
    try {
        log('🗑️  Starting Sample Records Removal...', 'cyan');
        log('=' .repeat(50), 'blue');
        
        // Step 1: Connect to database
        log('📡 Connecting to database...', 'yellow');
        connection = await mysql.createConnection(dbConfig);
        log('✅ Connected to database', 'green');
        
        // Step 2: Check current record count
        log('📊 Checking current records...', 'yellow');
        const [countResult] = await connection.execute(
            'SELECT COUNT(*) as total FROM Loan_Contracts_Streamlined'
        );
        const totalRecords = countResult[0].total;
        log(`📋 Found ${totalRecords} records in the table`, 'cyan');
        
        if (totalRecords === 0) {
            log('ℹ️  No records found in the table', 'yellow');
            return;
        }
        
        // Step 3: Show sample records that will be deleted
        log('👀 Sample records to be removed:', 'cyan');
        const [sampleRecords] = await connection.execute(`
            SELECT 
                id,
                fic_mis_date,
                v_account_number,
                v_cust_ref_code,
                v_loan_type,
                v_ccy_code,
                n_curr_interest_rate,
                n_eop_bal,
                created_at
            FROM Loan_Contracts_Streamlined 
            ORDER BY id 
            LIMIT 10
        `);
        
        if (sampleRecords.length > 0) {
            console.table(sampleRecords);
        }
        
        // Step 4: Confirm deletion
        log('⚠️  WARNING: This will delete ALL records from the table!', 'red');
        log('   Make sure you have backed up any important data.', 'red');
        log('', 'white');
        
        // Step 5: Delete all records
        log('🗑️  Deleting all records...', 'yellow');
        const [deleteResult] = await connection.execute(
            'DELETE FROM Loan_Contracts_Streamlined'
        );
        
        const deletedCount = deleteResult.affectedRows;
        log(`✅ Successfully deleted ${deletedCount} records`, 'green');
        
        // Step 6: Verify deletion
        log('🔍 Verifying deletion...', 'yellow');
        const [verifyResult] = await connection.execute(
            'SELECT COUNT(*) as total FROM Loan_Contracts_Streamlined'
        );
        const remainingRecords = verifyResult[0].total;
        
        if (remainingRecords === 0) {
            log('✅ All records have been successfully removed', 'green');
        } else {
            log(`⚠️  Warning: ${remainingRecords} records still remain`, 'yellow');
        }
        
        // Step 7: Reset auto-increment counter
        log('🔄 Resetting auto-increment counter...', 'yellow');
        await connection.execute('ALTER TABLE Loan_Contracts_Streamlined AUTO_INCREMENT = 1');
        log('✅ Auto-increment counter reset', 'green');
        
        // Success message
        log('=' .repeat(50), 'green');
        log('🎉 SAMPLE RECORDS REMOVAL COMPLETED!', 'bright');
        log('=' .repeat(50), 'green');
        log('📋 Summary:', 'cyan');
        log(`   • Records deleted: ${deletedCount}`, 'white');
        log(`   • Remaining records: ${remainingRecords}`, 'white');
        log(`   • Table is now empty and ready for real data`, 'white');
        log('', 'white');
        log('🚀 Your table is ready for production data upload!', 'bright');
        
    } catch (error) {
        log('❌ ERROR: Sample records removal failed!', 'red');
        log(`   ${error.message}`, 'red');
        log('', 'white');
        log('🔧 Troubleshooting:', 'yellow');
        log('   1. Check your database credentials', 'white');
        log('   2. Ensure MySQL server is running', 'white');
        log('   3. Verify the table exists', 'white');
        log('   4. Check database connection', 'white');
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            log('🔌 Database connection closed', 'yellow');
        }
    }
}

// Run the removal
removeSampleRecords().catch(error => {
    log(`❌ Fatal error: ${error.message}`, 'red');
    process.exit(1);
});
