-- Create streamlined loan contracts table with only essential fields that contain data
-- This table replaces the complex Ldn_Financial_Instrument table with a simplified structure

USE ifrs9_db;

-- Drop the existing table if it exists (for development purposes)
DROP TABLE IF EXISTS Loan_Contracts_Streamlined;

-- Create the new streamlined loan contracts table
CREATE TABLE IF NOT EXISTS Loan_Contracts_Streamlined (
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Required fields (based on validation logic)
    fic_mis_date DATE NOT NULL,
    v_account_number VARCHAR(255) NOT NULL,
    
    -- Essential loan information
    v_cust_ref_code VARCHAR(50),
    v_prod_code VARCHAR(50),
    v_loan_type VARCHAR(50),
    v_ccy_code VARCHAR(10),
    
    -- Financial details
    n_curr_interest_rate DECIMAL(8,4),
    n_effective_interest_rate DECIMAL(8,4),
    n_eop_bal DECIMAL(15,2),
    n_collateral_amount DECIMAL(15,2),
    
    -- Dates
    d_start_date DATE,
    d_maturity_date DATE,
    d_last_payment_date DATE,
    d_next_payment_date DATE,
    
    -- Risk metrics
    n_pd_percent DECIMAL(8,4),
    n_lgd_percent DECIMAL(8,4),
    n_delinquent_days INT,
    
    -- Additional identifiers
    v_branch_code VARCHAR(50),
    v_credit_rating_code VARCHAR(50),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Constraints
    UNIQUE KEY unique_account_date (fic_mis_date, v_account_number)
);

-- Create indexes for better performance
CREATE INDEX idx_account_number ON Loan_Contracts_Streamlined(v_account_number);
CREATE INDEX idx_fic_mis_date ON Loan_Contracts_Streamlined(fic_mis_date);
CREATE INDEX idx_cust_ref ON Loan_Contracts_Streamlined(v_cust_ref_code);
CREATE INDEX idx_prod_code ON Loan_Contracts_Streamlined(v_prod_code);
CREATE INDEX idx_loan_type ON Loan_Contracts_Streamlined(v_loan_type);
CREATE INDEX idx_branch_code ON Loan_Contracts_Streamlined(v_branch_code);

-- Add comments for documentation
ALTER TABLE Loan_Contracts_Streamlined 
COMMENT = 'Streamlined loan contracts table containing only essential fields with actual data';

-- Insert sample data for testing
INSERT INTO Loan_Contracts_Streamlined (
    fic_mis_date, v_account_number, v_cust_ref_code, v_prod_code, 
    v_loan_type, v_ccy_code, n_curr_interest_rate, n_effective_interest_rate,
    n_eop_bal, n_collateral_amount, d_start_date, d_maturity_date,
    n_pd_percent, n_lgd_percent, v_branch_code, v_credit_rating_code
) VALUES 
('2024-01-31', 'ACC001', 'CUST001', 'PROD001', 'TERM_LOAN', 'USD', 5.25, 5.30, 100000.00, 50000.00, '2023-01-15', '2028-01-15', 2.5, 45.0, 'BR001', 'A'),
('2024-01-31', 'ACC002', 'CUST002', 'PROD002', 'OVERDRAFT', 'USD', 7.50, 7.55, 50000.00, 25000.00, '2023-06-01', '2024-06-01', 1.8, 40.0, 'BR002', 'B'),
('2024-01-31', 'ACC003', 'CUST003', 'PROD001', 'TERM_LOAN', 'EUR', 4.75, 4.80, 75000.00, 37500.00, '2023-03-10', '2026-03-10', 3.2, 50.0, 'BR001', 'C');

-- Verify the table structure
DESCRIBE Loan_Contracts_Streamlined;

-- Show sample data
SELECT * FROM Loan_Contracts_Streamlined LIMIT 5;
