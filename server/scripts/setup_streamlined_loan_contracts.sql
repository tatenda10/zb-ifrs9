-- =====================================================
-- Streamlined Loan Contracts Database Setup Script
-- =====================================================
-- This script creates the optimized loan contracts table
-- with only essential fields that contain actual data
-- =====================================================

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS ifrs9_db;
USE ifrs9_db;

-- Drop existing table if it exists (for development/testing)
DROP TABLE IF EXISTS Loan_Contracts_Streamlined;

-- =====================================================
-- Create Streamlined Loan Contracts Table
-- =====================================================
CREATE TABLE IF NOT EXISTS Loan_Contracts_Streamlined (
    -- Primary Key
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Required Fields (based on validation logic)
    fic_mis_date DATE NOT NULL COMMENT 'Management Information System Date',
    v_account_number VARCHAR(255) NOT NULL COMMENT 'Account Number - Unique identifier for loan',
    
    -- Essential Loan Information
    v_cust_ref_code VARCHAR(50) NULL COMMENT 'Customer Reference Code',
    v_prod_code VARCHAR(50) NULL COMMENT 'Product Code',
    v_loan_type VARCHAR(50) NULL COMMENT 'Type of loan (e.g., TERM_LOAN, OVERDRAFT)',
    v_ccy_code VARCHAR(10) NULL COMMENT 'Currency Code (e.g., USD, EUR)',
    
    -- Financial Details
    n_curr_interest_rate DECIMAL(8,4) NULL COMMENT 'Current Interest Rate (%)',
    n_effective_interest_rate DECIMAL(8,4) NULL COMMENT 'Effective Interest Rate (%)',
    n_eop_bal DECIMAL(15,2) NULL COMMENT 'End of Period Balance',
    n_collateral_amount DECIMAL(15,2) NULL COMMENT 'Collateral Amount',
    
    -- Important Dates
    d_start_date DATE NULL COMMENT 'Loan Start Date',
    d_maturity_date DATE NULL COMMENT 'Loan Maturity Date',
    d_last_payment_date DATE NULL COMMENT 'Last Payment Date',
    d_next_payment_date DATE NULL COMMENT 'Next Payment Date',
    
    -- Risk Metrics
    n_pd_percent DECIMAL(8,4) NULL COMMENT 'Probability of Default (%)',
    n_lgd_percent DECIMAL(8,4) NULL COMMENT 'Loss Given Default (%)',
    n_delinquent_days INT NULL COMMENT 'Number of Delinquent Days',
    
    -- Additional Identifiers
    v_branch_code VARCHAR(50) NULL COMMENT 'Branch Code',
    v_credit_rating_code VARCHAR(50) NULL COMMENT 'Credit Rating Code',
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record last update timestamp',
    
    -- Constraints
    UNIQUE KEY unique_account_date (fic_mis_date, v_account_number) COMMENT 'Prevent duplicate records for same account and date',
    
    -- Indexes for better performance
    INDEX idx_account_number (v_account_number),
    INDEX idx_fic_mis_date (fic_mis_date),
    INDEX idx_cust_ref (v_cust_ref_code),
    INDEX idx_prod_code (v_prod_code),
    INDEX idx_loan_type (v_loan_type),
    INDEX idx_branch_code (v_branch_code),
    INDEX idx_created_at (created_at),
    INDEX idx_updated_at (updated_at)
    
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Streamlined loan contracts table containing only essential fields with actual data';

-- =====================================================
-- Insert Sample Data for Testing
-- =====================================================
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

-- =====================================================
-- Verify Table Creation and Sample Data
-- =====================================================

-- Show table structure
DESCRIBE Loan_Contracts_Streamlined;

-- Show sample data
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
    v_credit_rating_code,
    created_at
FROM Loan_Contracts_Streamlined 
ORDER BY id;

-- Show table statistics
SELECT 
    COUNT(*) as total_records,
    COUNT(DISTINCT v_account_number) as unique_accounts,
    COUNT(DISTINCT v_cust_ref_code) as unique_customers,
    COUNT(DISTINCT v_loan_type) as loan_types,
    COUNT(DISTINCT v_ccy_code) as currencies,
    MIN(fic_mis_date) as earliest_date,
    MAX(fic_mis_date) as latest_date
FROM Loan_Contracts_Streamlined;

-- =====================================================
-- Performance Test Queries
-- =====================================================

-- Test query performance with indexes
EXPLAIN SELECT * FROM Loan_Contracts_Streamlined WHERE v_account_number = 'ACC001';

EXPLAIN SELECT * FROM Loan_Contracts_Streamlined WHERE fic_mis_date = '2024-01-31';

EXPLAIN SELECT * FROM Loan_Contracts_Streamlined WHERE v_loan_type = 'TERM_LOAN';

-- =====================================================
-- Cleanup Commands (for development/testing)
-- =====================================================

-- Uncomment the following lines if you need to clean up:
-- DROP TABLE IF EXISTS Loan_Contracts_Streamlined;

-- =====================================================
-- Script Completion Message
-- =====================================================
SELECT 'Streamlined Loan Contracts table created successfully!' as Status,
       'Table is ready for data upload and processing' as Message,
       NOW() as Created_At;
