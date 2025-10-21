import React, { useState } from 'react';
import LoanContractsStreamlinedUpload from '../../components/loan-contracts/LoanContractsStreamlinedUpload';
import LoanContractsStreamlinedView from '../../components/loan-contracts/LoanContractsStreamlinedView';

function LoanContractsStreamlined() {
  const [activeTab, setActiveTab] = useState('upload');

  const tabs = [
    { id: 'upload', label: 'Upload Contracts', icon: '📤' },
    { id: 'view', label: 'View Contracts', icon: '👁️' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Streamlined Loan Contracts</h1>
          <p className="mt-2 text-gray-600">
            Manage loan contract data with a simplified structure containing only essential fields
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow">
          {activeTab === 'upload' && <LoanContractsStreamlinedUpload />}
          {activeTab === 'view' && <LoanContractsStreamlinedView />}
        </div>

        {/* Information Panel */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-blue-900 mb-4">About Streamlined Loan Contracts</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Benefits</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Simplified data structure with only essential fields</li>
                <li>• Faster upload and processing times</li>
                <li>• Reduced storage requirements</li>
                <li>• Easier data validation and management</li>
                <li>• Better performance for queries and reports</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Key Features</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Required fields: MIS Date, Account Number</li>
                <li>• Optional fields: Customer, Product, Financial data</li>
                <li>• Built-in validation and error handling</li>
                <li>• Duplicate detection and prevention</li>
                <li>• Real-time statistics and analytics</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoanContractsStreamlined;
