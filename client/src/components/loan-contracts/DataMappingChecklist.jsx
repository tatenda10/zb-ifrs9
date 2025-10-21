import React, { useState } from 'react';
import axios from 'axios';
import API_URL from '../../utils/Api';

function DataMappingChecklist() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Please select a file first.');
      return;
    }

    try {
      setIsUploading(true);

      const formData = new FormData();
      formData.append('file', selectedFile);

      await axios.post(`${API_URL}/loan-contracts-streamlined/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 600000,
      });

      alert('Upload successful!');
      setSelectedFile(null);
      const input = document.getElementById('file-input');
      if (input) input.value = '';
    } catch (error) {
      if (error.code === 'ECONNABORTED') {
        alert('Upload timed out. Large files may take longer to process. Please try again.');
      } else {
        alert(`Upload failed: ${error.response?.data?.message || error.message}`);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    const input = document.getElementById('file-input');
    if (input) input.value = '';
  };

  return (
    <div className="w-full rounded-lg bg-white p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Upload Loan Contracts</h2>
          <p className="text-sm text-gray-600 mt-1">Upload CSV/Excel files. Backend will handle validation and mapping.</p>
        </div>
      </div>

      <hr className="my-4 border-gray-200" />

      <div className="mb-8">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 text-gray-400">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>

            <div>
              <p className="text-lg font-medium text-gray-900">
                {selectedFile ? selectedFile.name : 'Choose a file to upload'}
              </p>
              <p className="text-sm text-gray-500 mt-1">Supports CSV and Excel files (.csv, .xlsx, .xls)</p>
              {selectedFile && (
                <p className="text-sm text-blue-600 mt-1">
                  File size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              )}
            </div>

            <input
              id="file-input"
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => document.getElementById('file-input')?.click()}
                disabled={isUploading}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isUploading ? 'Please wait…' : 'Choose File'}
              </button>

              <button
                onClick={handleUpload}
                disabled={!selectedFile || isUploading}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? 'Uploading…' : 'Upload'}
              </button>

              <button
                onClick={clearFile}
                disabled={!selectedFile || isUploading}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DataMappingChecklist;
