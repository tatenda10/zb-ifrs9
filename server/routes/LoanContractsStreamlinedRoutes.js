const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { hasRoles } = require('../middleware/auth');
const { uploadLoansFile, getAllLoans, getDistinctDates, getFileHeaders, upload } = require('../controllers/financial element/LoanContractsStreamlined');

/**
 * @swagger
 * /api/loan-contracts-streamlined:
 *   post:
 *     summary: Upload streamlined loan contracts file (CSV or Excel)
 *     tags: [Loan Contracts Streamlined]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV or Excel file containing streamlined loan contract data
 *     responses:
 *       200:
 *         description: File uploaded and processed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Loan contracts uploaded successfully
 *                 count:
 *                   type: integer
 *                   example: 100
 *       400:
 *         description: Invalid file format or validation errors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Validation failed
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Insufficient permissions
 *       500:
 *         description: Server error
 */
/**
 * @swagger
 * /api/loan-contracts-streamlined/headers:
 *   post:
 *     summary: Get file headers for column mapping
 *     tags: [Loan Contracts Streamlined]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV or Excel file to analyze headers
 *     responses:
 *       200:
 *         description: File headers retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 headers:
 *                   type: array
 *                   items:
 *                     type: string
 *                 targetFields:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       key:
 *                         type: string
 *                       label:
 *                         type: string
 *                       required:
 *                         type: boolean
 *                 sampleData:
 *                   type: array
 *       400:
 *         description: Invalid file format
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/headers', 
    authenticate, 
    hasRoles(['ADMIN']),
    upload.single('file'),
    getFileHeaders
);

router.post('/', 
    authenticate, 
    hasRoles(['ADMIN']),
    upload.single('file'),
    uploadLoansFile
);

/**
 * @swagger
 * /api/loan-contracts-streamlined:
 *   get:
 *     summary: Get all streamlined loan contracts with pagination
 *     tags: [Loan Contracts Streamlined]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fic_mis_date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: MIS date to filter by
 *       - in: query
 *         name: v_account_number
 *         schema:
 *           type: string
 *         description: Account number to filter by (partial match)
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *         description: Number of records per page
 *     responses:
 *       200:
 *         description: Successfully retrieved loan contracts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       fic_mis_date:
 *                         type: string
 *                         format: date
 *                       v_account_number:
 *                         type: string
 *                       v_cust_ref_code:
 *                         type: string
 *                       v_prod_code:
 *                         type: string
 *                       v_loan_type:
 *                         type: string
 *                       v_ccy_code:
 *                         type: string
 *                       n_curr_interest_rate:
 *                         type: number
 *                         format: decimal
 *                       n_effective_interest_rate:
 *                         type: number
 *                         format: decimal
 *                       n_eop_bal:
 *                         type: number
 *                         format: decimal
 *                       n_collateral_amount:
 *                         type: number
 *                         format: decimal
 *                       d_start_date:
 *                         type: string
 *                         format: date
 *                       d_maturity_date:
 *                         type: string
 *                         format: date
 *                       n_pd_percent:
 *                         type: number
 *                         format: decimal
 *                       n_lgd_percent:
 *                         type: number
 *                         format: decimal
 *                       n_delinquent_days:
 *                         type: integer
 *                       v_branch_code:
 *                         type: string
 *                       v_credit_rating_code:
 *                         type: string
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     totalRecords:
 *                       type: integer
 *                     recordsPerPage:
 *                       type: integer
 *                     hasNextPage:
 *                       type: boolean
 *                     hasPreviousPage:
 *                       type: boolean
 *       400:
 *         description: Bad request - missing required parameters
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Insufficient permissions
 *       500:
 *         description: Server error
 */
router.get('/', 
    authenticate, 
    hasRoles(['ADMIN', 'USER']), 
    getAllLoans
);

/**
 * @swagger
 * /api/loan-contracts-streamlined/dates:
 *   get:
 *     summary: Get all distinct MIS dates from streamlined loan contracts
 *     tags: [Loan Contracts Streamlined]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of distinct dates
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: array
 *                   items:
 *                     type: string
 *                     format: date
 *                     example: "2024-01-31"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
/**
 * @swagger
 * /api/loan-contracts-streamlined/target-fields:
 *   get:
 *     summary: Get target fields for column mapping
 *     tags: [Loan Contracts Streamlined]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Target fields retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 targetFields:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       key:
 *                         type: string
 *                       label:
 *                         type: string
 *                       required:
 *                         type: boolean
 *                       description:
 *                         type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/target-fields', 
    authenticate, 
    hasRoles(['ADMIN', 'USER']), 
    (req, res) => {
        const targetFields = [
            { key: 'FIC_MIS_DATE', label: 'MIS Date', required: true, description: 'Management Information System Date' },
            { key: 'V_ACCOUNT_NUMBER', label: 'Account Number', required: true, description: 'Unique identifier for loan' },
            { key: 'V_CUST_REF_CODE', label: 'Customer Reference Code', required: false, description: 'Customer Reference Code' },
            { key: 'V_PROD_CODE', label: 'Product Code', required: false, description: 'Product Code' },
            { key: 'V_LOAN_TYPE', label: 'Loan Type', required: false, description: 'Type of loan (e.g., TERM_LOAN, OVERDRAFT)' },
            { key: 'V_CCY_CODE', label: 'Currency Code', required: false, description: 'Currency Code (e.g., USD, EUR)' },
            { key: 'N_CURR_INTEREST_RATE', label: 'Current Interest Rate', required: false, description: 'Current Interest Rate (%)' },
            { key: 'N_EFFECTIVE_INTEREST_RATE', label: 'Effective Interest Rate', required: false, description: 'Effective Interest Rate (%)' },
            { key: 'N_EOP_BAL', label: 'End of Period Balance', required: false, description: 'End of Period Balance' },
            { key: 'N_COLLATERAL_AMOUNT', label: 'Collateral Amount', required: false, description: 'Collateral Amount' },
            { key: 'D_START_DATE', label: 'Start Date', required: false, description: 'Loan Start Date' },
            { key: 'D_MATURITY_DATE', label: 'Maturity Date', required: false, description: 'Loan Maturity Date' },
            { key: 'D_LAST_PAYMENT_DATE', label: 'Last Payment Date', required: false, description: 'Last Payment Date' },
            { key: 'D_NEXT_PAYMENT_DATE', label: 'Next Payment Date', required: false, description: 'Next Payment Date' },
            { key: 'N_PD_PERCENT', label: 'PD Percentage', required: false, description: 'Probability of Default (%)' },
            { key: 'N_LGD_PERCENT', label: 'LGD Percentage', required: false, description: 'Loss Given Default (%)' },
            { key: 'N_DELINQUENT_DAYS', label: 'Delinquent Days', required: false, description: 'Number of Delinquent Days' },
            { key: 'V_BRANCH_CODE', label: 'Branch Code', required: false, description: 'Branch Code' },
            { key: 'V_CREDIT_RATING_CODE', label: 'Credit Rating Code', required: false, description: 'Credit Rating Code' }
        ];

        res.status(200).json({
            status: 'success',
            targetFields: targetFields
        });
    }
);

router.get('/dates', 
    authenticate, 
    hasRoles(['ADMIN', 'USER']), 
    getDistinctDates
);

/**
 * @swagger
 * /api/loan-contracts-streamlined/stats:
 *   get:
 *     summary: Get statistics for streamlined loan contracts
 *     tags: [Loan Contracts Streamlined]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fic_mis_date
 *         schema:
 *           type: string
 *           format: date
 *         description: MIS date to filter by (optional)
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalContracts:
 *                       type: integer
 *                     totalBalance:
 *                       type: number
 *                       format: decimal
 *                     averageInterestRate:
 *                       type: number
 *                       format: decimal
 *                     contractsByType:
 *                       type: object
 *                     contractsByBranch:
 *                       type: object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/stats', 
    authenticate, 
    hasRoles(['ADMIN', 'USER']), 
    async (req, res) => {
        let connection;
        try {
            const { fic_mis_date } = req.query;
            connection = await require('../config/database').getConnection();
            
            let whereClause = '';
            let queryParams = [];
            
            if (fic_mis_date) {
                whereClause = 'WHERE fic_mis_date = ?';
                queryParams = [fic_mis_date];
            }

            // Get total contracts and balance
            const [totalStats] = await connection.query(`
                SELECT 
                    COUNT(*) as totalContracts,
                    COALESCE(SUM(n_eop_bal), 0) as totalBalance,
                    COALESCE(AVG(n_curr_interest_rate), 0) as averageInterestRate
                FROM Loan_Contracts_Streamlined 
                ${whereClause}
            `, queryParams);

            // Get contracts by type
            const [contractsByType] = await connection.query(`
                SELECT 
                    v_loan_type,
                    COUNT(*) as count,
                    COALESCE(SUM(n_eop_bal), 0) as totalBalance
                FROM Loan_Contracts_Streamlined 
                ${whereClause}
                GROUP BY v_loan_type
                ORDER BY count DESC
            `, queryParams);

            // Get contracts by branch
            const [contractsByBranch] = await connection.query(`
                SELECT 
                    v_branch_code,
                    COUNT(*) as count,
                    COALESCE(SUM(n_eop_bal), 0) as totalBalance
                FROM Loan_Contracts_Streamlined 
                ${whereClause}
                GROUP BY v_branch_code
                ORDER BY count DESC
            `, queryParams);

            res.status(200).json({
                status: 'success',
                data: {
                    ...totalStats[0],
                    contractsByType,
                    contractsByBranch
                }
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
            res.status(500).json({
                status: 'error',
                message: 'Error fetching statistics',
                error: error.message
            });
        } finally {
            if (connection) {
                connection.release();
            }
        }
    }
);

module.exports = router;
