const db = require('../../config/database');
const multer = require('multer');
const csvParser = require('csv-parser');
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

// Date format validation regex
const dateFormatRegex = /^\d{4}-\d{2}-\d{2}$/;

// Set up multer for large file uploads using disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads');
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (e) {}
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname) || '';
    cb(null, `${unique}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 * 1024 }
});

// Helper function to chunk array into smaller arrays
const chunkArray = (array, size) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

// Streaming XLSX processor using exceljs
async function processExcelStream(filePath, columnMapping, onBatch, options = {}) {
  const BATCH_SIZE = options.batchSize || 5000;
  const reader = new ExcelJS.stream.xlsx.WorkbookReader(filePath, {
    worksheets: 'emit',
    sharedStrings: 'cache',
    styles: 'cache',
    entries: 'emit'
  });

  let headers = [];
  let rowsBuffer = [];
  let processed = 0;

  for await (const worksheet of reader) {
    let isFirstRow = true;
    for await (const row of worksheet) {
      const values = row.values; // exceljs rows are 1-indexed
      const arr = Array.isArray(values) ? values : [];
      // Normalize to zero-index array excluding index 0
      const cells = arr.slice(1).map(v => (v == null ? '' : String(v)));

      if (isFirstRow) {
        headers = cells.map(h => (h ? h.toString().trim().toUpperCase() : '')).filter(h => h !== '');
        isFirstRow = false;
        continue;
      }

      // Build row object using headers
      const rowObj = {};
      headers.forEach((h, idx) => {
        rowObj[h] = cells[idx] || '';
      });

      // Apply mapping if provided
      const finalRow = columnMapping ? (() => {
        const m = {};
        Object.keys(columnMapping).forEach(tf => {
          const sf = columnMapping[tf];
          if (sf && rowObj[sf] !== undefined) m[tf] = rowObj[sf];
        });
        return m;
      })() : rowObj;

      rowsBuffer.push(finalRow);
      if (rowsBuffer.length >= BATCH_SIZE) {
        await onBatch(rowsBuffer);
        processed += rowsBuffer.length;
        rowsBuffer = [];
      }
    }
    // Only first worksheet is needed
    break;
  }

  if (rowsBuffer.length > 0) {
    await onBatch(rowsBuffer);
    processed += rowsBuffer.length;
    rowsBuffer = [];
  }

  return { processed };
}

// CSV helpers (streamed)
const parseCSVHeadersFromPath = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    const headersSet = new Set();
    let headers = [];
    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on('headers', (h) => {
        headers = h.map((k) => (k || '').toUpperCase());
        headers.forEach((h) => headersSet.add(h));
      })
      .on('data', (data) => {
        const upperCaseRow = {};
        Object.keys(data).forEach((key) => {
          upperCaseRow[key.toUpperCase()] = data[key];
        });
        results.push(upperCaseRow);
        if (results.length >= 50) this.destroy?.();
      })
      .on('end', () => resolve({ headers: Array.from(headersSet), data: results }))
      .on('error', reject);
  });
};

const parseCSVFromPath = (filePath, columnMapping = null) => {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on('data', (data) => {
        const upperCaseRow = {};
        Object.keys(data).forEach((key) => {
          upperCaseRow[key.toUpperCase()] = data[key];
        });
        if (columnMapping) {
          const mappedRow = {};
          Object.keys(columnMapping).forEach((targetField) => {
            const sourceField = columnMapping[targetField];
            if (sourceField && upperCaseRow[sourceField] !== undefined) {
              mappedRow[targetField] = upperCaseRow[sourceField];
            }
          });
          results.push(mappedRow);
        } else {
          results.push(upperCaseRow);
        }
      })
      .on('end', () => resolve(results))
      .on('error', reject);
  });
};

// Excel headers via xlsx (with graceful error)
const parseExcelHeadersFromPath = (filePath) => {
  try {
    const workbook = xlsx.readFile(filePath, { cellDates: false, dense: true });
    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
      throw new Error('No worksheets found in Excel file');
    }
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) {
      throw new Error('Unable to read worksheet');
    }
    const data = xlsx.utils.sheet_to_json(worksheet, { header: 1, defval: '', raw: false });
    const headers = data.length > 0 ? data[0].map((h) => (h ? h.toString().trim().toUpperCase() : '')).filter((h) => h !== '') : [];
    const preview = data.slice(1, 51).map((row) => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = row[i] || ''; });
      return obj;
    });
    return { headers, data: preview };
  } catch (err) {
    const msg = `${err.message || err}`;
    if (msg.includes('Bad uncompressed size') || msg.includes('Unable to read worksheet')) {
      throw new Error('Excel file could not be parsed. Please export/save as CSV and upload again.');
    }
    throw err;
  }
};

// Modified insert function (unchanged below)
const insertLoansIntoDB = async (loans, connection) => {
  const BATCH_SIZE = 5000;
  try {
    await connection.beginTransaction();
    for (const loan of loans) {
      await connection.query('DELETE FROM Loan_Contracts_Streamlined WHERE fic_mis_date = ? AND v_account_number = ?', [loan.FIC_MIS_DATE, loan.V_ACCOUNT_NUMBER]);
    }
    const insertQuery = `
            INSERT INTO Loan_Contracts_Streamlined (
                fic_mis_date, v_account_number, v_cust_ref_code, v_prod_code,
                v_loan_type, v_ccy_code, n_curr_interest_rate, n_effective_interest_rate,
                n_eop_bal, n_collateral_amount, d_start_date, d_maturity_date,
                d_last_payment_date, d_next_payment_date, n_pd_percent, n_lgd_percent,
                n_delinquent_days, v_branch_code, v_credit_rating_code
            ) VALUES ?
        `;
    const loanChunks = chunkArray(loans, BATCH_SIZE);
    for (const chunk of loanChunks) {
      const values = chunk.map((loan) => [
        loan.FIC_MIS_DATE,
        loan.V_ACCOUNT_NUMBER,
        loan.V_CUST_REF_CODE || null,
        loan.V_PROD_CODE || null,
        loan.V_LOAN_TYPE || null,
        loan.V_CCY_CODE || null,
        loan.N_CURR_INTEREST_RATE !== undefined && loan.N_CURR_INTEREST_RATE !== '' ? parseFloat(loan.N_CURR_INTEREST_RATE) : null,
        loan.N_EFFECTIVE_INTEREST_RATE !== undefined && loan.N_EFFECTIVE_INTEREST_RATE !== '' ? parseFloat(loan.N_EFFECTIVE_INTEREST_RATE) : null,
        loan.N_EOP_BAL !== undefined && loan.N_EOP_BAL !== '' ? parseFloat(loan.N_EOP_BAL) : null,
        loan.N_COLLATERAL_AMOUNT !== undefined && loan.N_COLLATERAL_AMOUNT !== '' ? parseFloat(loan.N_COLLATERAL_AMOUNT) : null,
        loan.D_START_DATE || null,
        loan.D_MATURITY_DATE || null,
        loan.D_LAST_PAYMENT_DATE || null,
        loan.D_NEXT_PAYMENT_DATE || null,
        loan.N_PD_PERCENT !== undefined && loan.N_PD_PERCENT !== '' ? parseFloat(loan.N_PD_PERCENT) : null,
        loan.N_LGD_PERCENT !== undefined && loan.N_LGD_PERCENT !== '' ? parseFloat(loan.N_LGD_PERCENT) : null,
        loan.N_DELINQUENT_DAYS !== undefined && loan.N_DELINQUENT_DAYS !== '' ? parseInt(loan.N_DELINQUENT_DAYS) : null,
        loan.V_BRANCH_CODE || null,
        loan.V_CREDIT_RATING_CODE || null
      ]);
      await connection.query(insertQuery, [values]);
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  }
};

const validateLoans = (loans) => {
  const validationErrors = [];
  loans.forEach((loan, index) => {
    const rowNum = index + 2;
    if (!loan.FIC_MIS_DATE || !loan.V_ACCOUNT_NUMBER) {
      validationErrors.push(`Row ${rowNum}: FIC_MIS_DATE and V_ACCOUNT_NUMBER are required`);
    }
  });
  return validationErrors;
};

const checkDuplicates = async (loans, connection) => {
    const duplicates = [];
    
    for (const loan of loans) {
        const [rows] = await connection.query(
            'SELECT v_account_number FROM Loan_Contracts_Streamlined WHERE fic_mis_date = ? AND v_account_number = ?',
            [loan.FIC_MIS_DATE, loan.V_ACCOUNT_NUMBER]
        );
        
        if (rows.length > 0) {
            duplicates.push({
                fic_mis_date: loan.FIC_MIS_DATE,
                v_account_number: loan.V_ACCOUNT_NUMBER
            });
        }
    }
    
    return duplicates;
};

const getFileHeaders = async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: 'No file uploaded' });
    const ext = (file.originalname.split('.').pop() || '').toLowerCase();
    let result;
    if (ext === 'csv') result = await parseCSVHeadersFromPath(file.path);
    else if (ext === 'xlsx' || ext === 'xls') result = parseExcelHeadersFromPath(file.path);
    else return res.status(400).json({ message: 'Unsupported file format. Please upload CSV, XLSX, or XLS files.' });
    try { fs.unlinkSync(file.path); } catch (e) {}
    res.status(200).json({ message: 'File headers retrieved successfully', headers: result.headers, sampleData: result.data.slice(0, 3) });
  } catch (error) {
    res.status(500).json({ message: 'Error analyzing file. Please check your file format.', error: error.message });
  }
};

const uploadLoansFile = async (req, res) => {
  let connection;
  let cleanupPath = null;
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: 'No file uploaded' });
    cleanupPath = file.path;
    const ext = (file.originalname.split('.').pop() || '').toLowerCase();
    const columnMapping = req.body.columnMapping ? JSON.parse(req.body.columnMapping) : null;

    connection = await db.getConnection();
    let totalProcessed = 0;

    if (ext === 'csv') {
      const loans = await parseCSVFromPath(file.path, columnMapping);
      const errors = validateLoans(loans);
      if (errors.length > 0) return res.status(400).json({ message: 'Validation failed', errors: errors.slice(0, 100) });
      await insertLoansIntoDB(loans, connection);
      totalProcessed = loans.length;
    } else if (ext === 'xlsx' || ext === 'xls') {
      // Stream rows and insert in batches
      const batchHandler = async (batch) => {
        const errors = validateLoans(batch);
        if (errors.length > 0) {
          const err = new Error(errors[0]);
          err.validation = errors;
          throw err;
        }
        await insertLoansIntoDB(batch, connection);
      };
      await processExcelStream(file.path, columnMapping, batchHandler, { batchSize: 5000 });
      // Since processExcelStream doesn’t return count per batch currently, skip exact count
    } else {
      return res.status(400).json({ message: 'Unsupported file format' });
    }

    res.status(200).json({ message: 'Loan contracts uploaded successfully', count: totalProcessed || undefined });
  } catch (error) {
    if (error.validation) {
      return res.status(400).json({ message: 'Validation failed', errors: error.validation.slice(0, 100) });
    }
    res.status(500).json({ message: 'Error processing file', error: error.message });
  } finally {
    if (cleanupPath) { try { fs.unlinkSync(cleanupPath); } catch (e) {} }
    if (connection) { connection.release(); }
  }
};

// Get all loan contracts with pagination
const getAllLoans = async (req, res) => {
    let connection;
    try {
        const { fic_mis_date, v_account_number } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 100;
        const offset = (page - 1) * limit;

        if (!fic_mis_date) {
            return res.status(400).json({
                status: 'error',
                message: 'fic_mis_date is required'
            });
        }

        connection = await db.getConnection();
        
        let queryParams = [fic_mis_date];
        let whereClause = 'WHERE fic_mis_date = ?';
        
        if (v_account_number) {
            whereClause += ' AND v_account_number LIKE ?';
            queryParams.push(`%${v_account_number}%`);
        }

        // Get total count
        const [countResult] = await connection.query(
            `SELECT COUNT(1) as total 
             FROM Loan_Contracts_Streamlined
             ${whereClause}`,
            queryParams
        );

        const totalRecords = countResult[0].total;
        const totalPages = Math.ceil(totalRecords / limit);

        // Get paginated results
        const [rows] = await connection.query(
            `SELECT * 
             FROM Loan_Contracts_Streamlined
             ${whereClause}
             ORDER BY v_account_number 
             LIMIT ? OFFSET ?`,
            [...queryParams, limit, offset]
        );

        res.status(200).json({
            status: 'success',
            data: rows,
            pagination: {
                currentPage: page,
                totalPages: totalPages,
                totalRecords: totalRecords,
                recordsPerPage: limit,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            }
        });
    } catch (error) {
        console.error('Error fetching loans:', error);
        res.status(500).json({
            status: 'error',
            message: 'Error fetching loan contracts',
            error: error.message
        });
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

// Get distinct dates
const getDistinctDates = async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        
        const [rows] = await connection.query(
            'SELECT DISTINCT fic_mis_date FROM Loan_Contracts_Streamlined ORDER BY fic_mis_date DESC'
        );

        const dates = rows.map(row => row.fic_mis_date);

        res.status(200).json({
            status: 'success',
            data: dates
        });
    } catch (error) {
        console.error('Error fetching dates:', error);
        res.status(500).json({
            status: 'error',
            message: 'Error fetching dates',
            error: error.message
        });
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

module.exports = { uploadLoansFile, getAllLoans, getDistinctDates, getFileHeaders, upload };
