import React, { useState, useRef } from 'react';
import axios from 'axios';
import API_URL from '../../utils/Api';

function LoanContractsStreamlinedUpload() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [currentStep, setCurrentStep] = useState('upload'); // 'upload', 'mapping', 'processing'
  const [fileHeaders, setFileHeaders] = useState([]);
  const [targetFields, setTargetFields] = useState([]);
  const [columnMapping, setColumnMapping] = useState({});
  const [sampleData, setSampleData] = useState([]);
  const fileInputRef = useRef(null);
  
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setUploadStatus(null);
      setCurrentStep('upload');
      // Reset mapping state
      setFileHeaders([]);
      setTargetFields([]);
      setColumnMapping({});
      setSampleData([]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setSelectedFile(files[0]);
      setUploadStatus(null);
      setCurrentStep('upload');
      // Reset mapping state
      setFileHeaders([]);
      setTargetFields([]);
      setColumnMapping({});
      setSampleData([]);
    }
  };

  // Get file headers for column mapping
  const getFileHeaders = async () => {
    if (!selectedFile) {
      alert('Please select a file first');
      return;
    }

    setIsLoading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post(`${API_URL}/loan-contracts-streamlined/headers`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setFileHeaders(response.data.headers);
      setTargetFields(response.data.targetFields);
      setSampleData(response.data.sampleData);
      setCurrentStep('mapping');
      
      // Auto-map common field names
      const autoMapping = {};
      response.data.targetFields.forEach(targetField => {
        const matchingHeader = response.data.headers.find(header => 
          header.toLowerCase().includes(targetField.key.toLowerCase().replace('_', '')) ||
          header.toLowerCase().includes(targetField.label.toLowerCase().replace(/\s+/g, ''))
        );
        if (matchingHeader) {
          autoMapping[targetField.key] = matchingHeader;
        }
      });
      setColumnMapping(autoMapping);

    } catch (error) {
      console.error('Error getting file headers:', error);
      setUploadStatus({
        type: 'error',
        message: 'Error analyzing file headers. Please check your file format.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMappingChange = (targetField, sourceField) => {
    setColumnMapping(prev => ({
      ...prev,
      [targetField]: sourceField || null
    }));
  };

  const validateMapping = () => {
    const requiredFields = targetFields.filter(field => field.required);
    const missingRequired = requiredFields.filter(field => !columnMapping[field.key]);
    
    if (missingRequired.length > 0) {
      setUploadStatus({
        type: 'error',
        message: `Please map the following required fields: ${missingRequired.map(f => f.label).join(', ')}`
      });
      return false;
    }
    return true;
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Please select a file');
      return;
    }

    if (currentStep === 'upload') {
      await getFileHeaders();
      return;
    }

    if (currentStep === 'mapping') {
      if (!validateMapping()) {
        return;
      }
      setCurrentStep('processing');
    }

    setIsLoading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('columnMapping', JSON.stringify(columnMapping));

    try {
      const response = await axios.post(`${API_URL}/loan-contracts-streamlined`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log('Upload Progress:', percentCompleted);
        },
      });

      setUploadStatus({
        type: 'success',
        message: `Successfully uploaded ${response.data.count} loan contracts${response.data.processingTime ? ` in ${response.data.processingTime}` : ''}`,
      });
      
      // Reset form
      setSelectedFile(null);
      setCurrentStep('upload');
      setFileHeaders([]);
      setTargetFields([]);
      setColumnMapping({});
      setSampleData([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
    } catch (error) {
      let errorMessage = 'Error uploading file';
      
      if (error.response) {
        if (error.response.data.duplicates) {
          errorMessage = `Found ${error.response.data.duplicates.length} duplicate records. Please check the data and try again.`;
        } else if (error.response.data.errors) {
          if (Array.isArray(error.response.data.errors)) {
            errorMessage = `Validation errors found:\n${error.response.data.errors.slice(0, 10).join('\n')}${error.response.data.errors.length > 10 ? '\n... and more' : ''}`;
          } else {
            errorMessage = error.response.data.message || errorMessage;
          }
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      }

      setUploadStatus({
        type: 'error',
        message: errorMessage,
      });
      setCurrentStep('mapping'); // Go back to mapping step on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const clearFile = () => {
    setSelectedFile(null);
    setUploadStatus(null);
    setCurrentStep('upload');
    setFileHeaders([]);
    setTargetFields([]);
    setColumnMapping({});
    setSampleData([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const goBackToUpload = () => {
    setCurrentStep('upload');
    setFileHeaders([]);
    setTargetFields([]);
    setColumnMapping({});
    setSampleData([]);
  };

  return (
    <div className="w-full rounded-lg bg-white p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Upload Streamlined Loan Contracts</h2>
          <p className="text-sm text-gray-600 mt-1">
            Upload CSV or Excel files containing loan contract data with essential fields only
          </p>
        </div>
      </div>

      <hr className="my-4 border-gray-200" />

      {/* Step Indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-center space-x-4">
          <div className={`flex items-center ${currentStep === 'upload' ? 'text-blue-600' : currentStep === 'mapping' || currentStep === 'processing' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'upload' ? 'bg-blue-600 text-white' : currentStep === 'mapping' || currentStep === 'processing' ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
              1
            </div>
            <span className="ml-2 text-sm font-medium">Upload File</span>
          </div>
          <div className={`w-8 h-1 ${currentStep === 'mapping' || currentStep === 'processing' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
          <div className={`flex items-center ${currentStep === 'mapping' ? 'text-blue-600' : currentStep === 'processing' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'mapping' ? 'bg-blue-600 text-white' : currentStep === 'processing' ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
              2
            </div>
            <span className="ml-2 text-sm font-medium">Map Columns</span>
          </div>
          <div className={`w-8 h-1 ${currentStep === 'processing' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
          <div className={`flex items-center ${currentStep === 'processing' ? 'text-blue-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'processing' ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
              3
            </div>
            <span className="ml-2 text-sm font-medium">Process</span>
          </div>
        </div>
      </div>

      {/* Step 1: File Upload */}
      {currentStep === 'upload' && (
        <div className="mb-6">
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 text-gray-400">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              
              <div>
                <p className="text-lg font-medium text-gray-900">
                  {selectedFile ? selectedFile.name : 'Drop your file here, or click to browse'}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Supports CSV and Excel files (.csv, .xlsx, .xls) with any number of columns
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Choose File
              </button>
            </div>
          </div>

          {/* Selected File Info */}
          {selectedFile && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                    <p className="text-sm text-gray-500">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  onClick={clearFile}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Column Mapping */}
      {currentStep === 'mapping' && (
        <div className="mb-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <h3 className="text-lg font-medium text-blue-900 mb-2">Column Mapping</h3>
            <p className="text-sm text-blue-700">
              Map your file columns to the required database fields. Required fields are marked with a red asterisk (*).
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Target Fields */}
            <div>
              <h4 className="text-md font-medium text-gray-900 mb-3">Target Fields</h4>
              <div className="space-y-3">
                {targetFields.map((field) => (
                  <div key={field.key} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900">
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </span>
                    </div>
                    <select
                      value={columnMapping[field.key] || ''}
                      onChange={(e) => handleMappingChange(field.key, e.target.value)}
                      className="ml-3 px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select column...</option>
                      {fileHeaders.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Sample Data Preview */}
            <div>
              <h4 className="text-md font-medium text-gray-900 mb-3">Sample Data Preview</h4>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                  <p className="text-sm text-gray-600">First 3 rows of your data</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {fileHeaders.slice(0, 5).map((header) => (
                          <th key={header} className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            {header}
                          </th>
                        ))}
                        {fileHeaders.length > 5 && (
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            ...
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {sampleData.slice(0, 3).map((row, index) => (
                        <tr key={index}>
                          {fileHeaders.slice(0, 5).map((header) => (
                            <td key={header} className="px-3 py-2 text-sm text-gray-900">
                              {row[header] || '-'}
                            </td>
                          ))}
                          {fileHeaders.length > 5 && (
                            <td className="px-3 py-2 text-sm text-gray-500">...</td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Processing */}
      {currentStep === 'processing' && (
        <div className="mb-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
            <div className="mx-auto w-12 h-12 text-green-500 mb-4">
              <svg className="animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <h3 className="text-lg font-medium text-green-900 mb-2">Processing Your Data</h3>
            <p className="text-sm text-green-700">
              Please wait while we validate and upload your loan contracts data...
            </p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <div>
          {currentStep === 'mapping' && (
            <button
              onClick={goBackToUpload}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              ← Back to Upload
            </button>
          )}
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={clearFile}
            disabled={isLoading}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear
          </button>
          
          {currentStep === 'upload' && (
            <button
              onClick={handleUpload}
              disabled={!selectedFile || isLoading}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </div>
              ) : (
                'Analyze File →'
              )}
            </button>
          )}
          
          {currentStep === 'mapping' && (
            <button
              onClick={handleUpload}
              disabled={isLoading}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </div>
              ) : (
                'Upload Data →'
              )}
            </button>
          )}
        </div>
      </div>

      {/* Status Messages */}
      {uploadStatus && (
        <div className={`mt-6 p-4 rounded-lg ${
          uploadStatus.type === 'success' 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex">
            <div className="flex-shrink-0">
              {uploadStatus.type === 'success' ? (
                <svg className="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div className="ml-3">
              <p className={`text-sm font-medium ${
                uploadStatus.type === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {uploadStatus.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Information Panel */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-sm font-medium text-blue-800 mb-2">How It Works</h3>
        <div className="text-sm text-blue-700">
          <p className="mb-2">This system can handle files with any number of columns:</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <strong>Step 1:</strong> Upload your CSV or Excel file
            </div>
            <div>
              <strong>Step 2:</strong> Map your columns to our fields
            </div>
            <div>
              <strong>Step 3:</strong> Process thousands of records efficiently
            </div>
          </div>
          <div className="mt-3 p-3 bg-blue-100 rounded">
            <p><strong>Required Fields:</strong> MIS Date, Account Number</p>
            <p><strong>Optional Fields:</strong> All other fields can be mapped or left empty</p>
            <p><strong>Performance:</strong> Optimized for large datasets with batch processing</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoanContractsStreamlinedUpload;
