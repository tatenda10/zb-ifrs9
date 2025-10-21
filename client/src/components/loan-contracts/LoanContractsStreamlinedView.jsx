import React, { useState, useEffect } from "react";
import axios from "axios";
import API_URL from "../../utils/Api";
import LoadingSpinner from "../shared/LoadingSpinner";

function LoanContractsStreamlinedView() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Derive columns dynamically from first row
  const columns = React.useMemo(() => {
    if (!data || data.length === 0) return [];
    return Object.keys(data[0]);
  }, [data]);

  useEffect(() => {
    // no auto-load until user searches
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ fic_mis_date: selectedDate, page: currentPage, limit: 50, _ts: String(Date.now()) });
      if (accountNumber) params.append('v_account_number', accountNumber);
      const response = await axios.get(`${API_URL}/loan-contracts-streamlined?${params}`, {
        headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
        validateStatus: (s) => s === 200 || s === 304
      });
      if (response.status === 304) return;
      const raw = response.data ?? {};
      let rows = [];
      if (Array.isArray(raw.data)) rows = raw.data;
      else if (Array.isArray(raw.rows)) rows = raw.rows;
      else if (Array.isArray(raw)) rows = raw;
      setData(rows);
      const pg = raw.pagination || {};
      setTotalPages(pg.totalPages || 1);
      setTotalRecords(pg.totalRecords || rows.length || 0);
    } catch (err) {
      setError('Error fetching loan contracts data');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!selectedDate) {
      setError('Please enter MIS date');
      return;
    }
    setCurrentPage(1);
    fetchData();
  };

  const handlePageChange = (newPage) => setCurrentPage(newPage);

  const handleRowSelect = (rowId) => {
    setSelectedRows((prev) => (prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId]));
  };

  const handleSelectAll = () => {
    if (selectedRows.length === data.length) setSelectedRows([]);
    else setSelectedRows(data.map((row) => row.id));
  };

  return (
    <div className="w-full p-4">{/* flat look */}
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-3 gap-2">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Streamlined Loan Contracts</h2>
          <p className="text-[12px] text-gray-600 mt-0.5">Enterprise view of loaded loan contract data</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2 mb-3 items-end">
        <div className="flex-1">
          <label className="block text-[12px] font-medium text-gray-700 mb-1">MIS Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full border border-gray-300 px-2 py-2 text-[13px] focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div className="flex-1">
          <label className="block text-[12px] font-medium text-gray-700 mb-1">Account Number</label>
          <input
            type="text"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder="Search by account number..."
            className="w-full border border-gray-300 px-2 py-2 text-[13px] focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <button onClick={handleSearch} className="px-3 py-2 bg-blue-600 text-white text-[13px] hover:bg-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-500">
          Search
        </button>
      </div>

      {/* Data Table */}
      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="text-center py-6">
          <p className="text-red-600 text-[13px]">{error}</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-2 py-2 text-left text-[11px] font-medium text-gray-600 uppercase">
                  <input
                    type="checkbox"
                    checked={selectedRows.length === data.length && data.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                {columns.map((col) => (
                  <th key={col} className="px-2 py-2 text-left text-[11px] font-medium text-gray-600 uppercase">
                    {col.replace(/_/g, ' ')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id || JSON.stringify(row)} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-2 py-2 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={row.id ? selectedRows.includes(row.id) : false}
                      onChange={() => row.id && handleRowSelect(row.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  {columns.map((col) => (
                    <td key={col} className="px-2 py-2 whitespace-nowrap text-[12px] text-gray-900">
                      {row[col] === null || row[col] === undefined || row[col] === '' ? '-' : String(row[col])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3">
          <div className="text-[12px] text-gray-700">
            Showing {((currentPage - 1) * 50) + 1} to {Math.min(currentPage * 50, totalRecords)} of {totalRecords} results
          </div>
          <div className="flex space-x-2">
            <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="px-2 py-1 border border-gray-300 text-[12px] disabled:opacity-50 hover:bg-gray-50">Previous</button>
            <span className="px-2 py-1 text-[12px]">Page {currentPage} of {totalPages}</span>
            <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="px-2 py-1 border border-gray-300 text-[12px] disabled:opacity-50 hover:bg-gray-50">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoanContractsStreamlinedView;
