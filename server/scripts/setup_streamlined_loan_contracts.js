/**
 * Database Setup Script for Streamlined Loan Contracts
 * 
 * This script creates the database table and sets up the necessary
 * indexes and sample data for the streamlined loan contracts system.
 * 
 * Usage:
 *   node setup_streamlined_loan_contracts.js
 * 
 * Environment Variables:
 *   DB_HOST - Database host (default: localhost)
 *   DB_PORT - Database port (default: 3306)
 *   DB_USER - Database username (default: root)
 *   DB_PASSWORD - Database password (default: empty)
 *   DB_NAME - Database name (default: ifrs9_db)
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

async function setupDatabase() {
    let connection;
    
    try {
        log('🚀 Starting Streamlined Loan Contracts Database Setup...', 'cyan');
        log('=' .repeat(60), 'blue');
        
        // Step 1: Connect to MySQL server (without database)
        log('📡 Connecting to MySQL server...', 'yellow');
        const serverConfig = { ...dbConfig };
        delete serverConfig.database;
        
        connection = await mysql.createConnection(serverConfig);
        log('✅ Connected to MySQL server', 'green');
        
        // Step 2: Create database if it doesn't exist
        log('🗄️  Creating database if it doesn\'t exist...', 'yellow');
        await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
        log(`✅ Database '${dbConfig.database}' is ready`, 'green');
        
        // Step 3: Connect to the specific database
        log('🔗 Connecting to database...', 'yellow');
        await connection.end();
        connection = await mysql.createConnection(dbConfig);
        log('✅ Connected to database', 'green');
        
        // Step 4: Drop existing table if it exists
        log('🗑️  Dropping existing table if it exists...', 'yellow');
        await connection.execute('DROP TABLE IF EXISTS Loan_Contracts_Streamlined');
        log('✅ Existing table dropped', 'green');
        
        // Step 5: Create the streamlined loan contracts table
        log('📄 Creating streamlined loan contracts table...', 'yellow');
        
        const createTableSQL = `
            CREATE TABLE Loan_Contracts_Streamlined (
                id INT AUTO_INCREMENT PRIMARY KEY,
                fic_mis_date DATE NOT NULL COMMENT 'Management Information System Date',
                v_account_number VARCHAR(255) NOT NULL COMMENT 'Account Number - Unique identifier for loan',
                v_cust_ref_code VARCHAR(50) NULL COMMENT 'Customer Reference Code',
                v_prod_code VARCHAR(50) NULL COMMENT 'Product Code',
                v_loan_type VARCHAR(50) NULL COMMENT 'Type of loan (e.g., TERM_LOAN, OVERDRAFT)',
                v_ccy_code VARCHAR(10) NULL COMMENT 'Currency Code (e.g., USD, EUR)',
                n_curr_interest_rate DECIMAL(8,4) NULL COMMENT 'Current Interest Rate (%)',
                n_effective_interest_rate DECIMAL(8,4) NULL COMMENT 'Effective Interest Rate (%)',
                n_eop_bal DECIMAL(15,2) NULL COMMENT 'End of Period Balance',
                n_collateral_amount DECIMAL(15,2) NULL COMMENT 'Collateral Amount',
                d_start_date DATE NULL COMMENT 'Loan Start Date',
                d_maturity_date DATE NULL COMMENT 'Loan Maturity Date',
                d_last_payment_date DATE NULL COMMENT 'Last Payment Date',
                d_next_payment_date DATE NULL COMMENT 'Next Payment Date',
                n_pd_percent DECIMAL(8,4) NULL COMMENT 'Probability of Default (%)',
                n_lgd_percent DECIMAL(8,4) NULL COMMENT 'Loss Given Default (%)',
                n_delinquent_days INT NULL COMMENT 'Number of Delinquent Days',
                v_branch_code VARCHAR(50) NULL COMMENT 'Branch Code',
                v_credit_rating_code VARCHAR(50) NULL COMMENT 'Credit Rating Code',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record last update timestamp',
                UNIQUE KEY unique_account_date (fic_mis_date, v_account_number),
                INDEX idx_account_number (v_account_number),
                INDEX idx_fic_mis_date (fic_mis_date),
                INDEX idx_cust_ref (v_cust_ref_code),
                INDEX idx_prod_code (v_prod_code),
                INDEX idx_loan_type (v_loan_type),
                INDEX idx_branch_code (v_branch_code),
                INDEX idx_created_at (created_at),
                INDEX idx_updated_at (updated_at)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Streamlined loan contracts table containing only essential fields with actual data'
        `;
        
        await connection.execute(createTableSQL);
        log('✅ Table created successfully', 'green');
        
        // Step 6: Insert sample data
        log('📊 Inserting sample data...', 'yellow');
        
        const insertSampleDataSQL = `
            INSERT INTO Loan_Contracts_Streamlined (
                fic_mis_date, 
                v_account_number, 
                v_cust_ref_code, 
                v_prod_code, 
                v_loan_type, 
                v_ccy_code, 
                n_curr_interest_rate, 
                n_effective_interest_rate,
                n_eop_bal, 
                n_collateral_amount, 
                d_start_date, 
                d_maturity_date,
                d_last_payment_date,
                d_next_payment_date,
                n_pd_percent, 
                n_lgd_percent, 
                n_delinquent_days,
                v_branch_code, 
                v_credit_rating_code
            ) VALUES 
            -- Sample Loan Contract 1
            ('2024-01-31', 'ACC001', 'CUST001', 'PROD001', 'TERM_LOAN', 'USD', 5.2500, 5.3000, 100000.00, 50000.00, '2023-01-15', '2028-01-15', '2024-01-15', '2024-02-15', 2.5000, 45.0000, 0, 'BR001', 'A'),
            
            -- Sample Loan Contract 2
            ('2024-01-31', 'ACC002', 'CUST002', 'PROD002', 'OVERDRAFT', 'USD', 7.5000, 7.5500, 50000.00, 25000.00, '2023-06-01', '2024-06-01', '2024-01-01', '2024-02-01', 1.8000, 40.0000, 0, 'BR002', 'B'),
            
            -- Sample Loan Contract 3
            ('2024-01-31', 'ACC003', 'CUST003', 'PROD001', 'TERM_LOAN', 'EUR', 4.7500, 4.8000, 75000.00, 37500.00, '2023-03-10', '2026-03-10', '2024-01-10', '2024-02-10', 3.2000, 50.0000, 0, 'BR001', 'C'),
            
            -- Sample Loan Contract 4 (with some missing optional fields)
            ('2024-01-31', 'ACC004', 'CUST004', 'PROD003', 'MORTGAGE', 'USD', 3.5000, 3.5500, 250000.00, 125000.00, '2023-08-01', '2053-08-01', '2024-01-01', '2024-02-01', 1.2000, 35.0000, 0, 'BR003', 'A'),
            
            -- Sample Loan Contract 5 (delinquent account)
            ('2024-01-31', 'ACC005', 'CUST005', 'PROD002', 'PERSONAL_LOAN', 'USD', 12.0000, 12.1000, 15000.00, 7500.00, '2023-12-01', '2025-12-01', '2023-12-01', '2024-01-01', 8.5000, 60.0000, 30, 'BR002', 'D');
        `;
        
        await connection.execute(insertSampleDataSQL);
        log('✅ Sample data inserted successfully', 'green');
        
        // Step 7: Verify table creation
        log('🔍 Verifying table creation...', 'yellow');
        const [tables] = await connection.execute(
            "SHOW TABLES LIKE 'Loan_Contracts_Streamlined'"
        );
        
        if (tables.length === 0) {
            throw new Error('Table was not created successfully');
        }
        log('✅ Table created successfully', 'green');
        
        // Step 7: Check sample data
        log('📊 Checking sample data...', 'yellow');
        const [rows] = await connection.execute(
            'SELECT COUNT(*) as count FROM Loan_Contracts_Streamlined'
        );
        
        const recordCount = rows[0].count;
        log(`✅ Sample data inserted: ${recordCount} records`, 'green');
        
        // Step 8: Show table structure
        log('📋 Table structure:', 'cyan');
        const [structure] = await connection.execute('DESCRIBE Loan_Contracts_Streamlined');
        
        console.table(structure.map(col => ({
            Field: col.Field,
            Type: col.Type,
            Null: col.Null,
            Key: col.Key,
            Default: col.Default,
            Extra: col.Extra
        })));
        
        // Step 9: Show sample records
        log('📝 Sample records:', 'cyan');
        const [sampleData] = await connection.execute(`
            SELECT 
                id,
                fic_mis_date,
                v_account_number,
                v_cust_ref_code,
                v_loan_type,
                v_ccy_code,
                n_curr_interest_rate,
                n_eop_bal,
                n_delinquent_days,
                v_credit_rating_code
            FROM Loan_Contracts_Streamlined 
            ORDER BY id 
            LIMIT 5
        `);
        
        console.table(sampleData);
        
        // Step 10: Performance test
        log('⚡ Testing query performance...', 'yellow');
        const startTime = Date.now();
        await connection.execute('SELECT * FROM Loan_Contracts_Streamlined WHERE v_account_number = ?', ['ACC001']);
        const queryTime = Date.now() - startTime;
        log(`✅ Query executed in ${queryTime}ms`, 'green');
        
        // Success message
        log('=' .repeat(60), 'green');
        log('🎉 DATABASE SETUP COMPLETED SUCCESSFULLY!', 'bright');
        log('=' .repeat(60), 'green');
        log('📋 Summary:', 'cyan');
        log(`   • Database: ${dbConfig.database}`, 'white');
        log(`   • Table: Loan_Contracts_Streamlined`, 'white');
        log(`   • Records: ${recordCount}`, 'white');
        log(`   • Columns: ${structure.length}`, 'white');
        log(`   • Query Time: ${queryTime}ms`, 'white');
        log('', 'white');
        log('🚀 Your streamlined loan contracts system is ready to use!', 'bright');
        log('   You can now upload CSV/Excel files with column mapping.', 'white');
        
    } catch (error) {
        log('❌ ERROR: Database setup failed!', 'red');
        log(`   ${error.message}`, 'red');
        log('', 'white');
        log('🔧 Troubleshooting:', 'yellow');
        log('   1. Check your database credentials', 'white');
        log('   2. Ensure MySQL server is running', 'white');
        log('   3. Verify database user has CREATE privileges', 'white');
        log('   4. Check if the SQL script file exists', 'white');
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            log('🔌 Database connection closed', 'yellow');
        }
    }
}

// Run the setup
setupDatabase().catch(error => {
    log(`❌ Fatal error: ${error.message}`, 'red');
    process.exit(1);
});
