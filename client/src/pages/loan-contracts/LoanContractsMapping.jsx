import React, { useState } from 'react';
import DataMappingChecklist from '../../components/loan-contracts/DataMappingChecklist';
import LoanContractsStreamlinedUpload from '../../components/loan-contracts/LoanContractsStreamlinedUpload';
import LoanContractsStreamlinedView from '../../components/loan-contracts/LoanContractsStreamlinedView';

function LoanContractsMapping() {
  const [activeTab, setActiveTab] = useState('checklist');

  const tabs = [
    { id: 'checklist', label: 'Mapping Checklist', icon: '📋' },
    { id: 'upload', label: 'Upload Contracts', icon: '📤' },
    { id: 'view', label: 'View Contracts', icon: '👁️' }
  ];

  return (
    <div className="min-h-screen bg-white">{/* remove gray background */}
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Loan Contracts</h1>
          <p className="mt-1 text-[13px] text-gray-600">Upload and view loan contract data</p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-4">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-6 text-[13px]">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium ${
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
        <div className="border border-gray-200">{/* removed rounded/shadow */}
          {activeTab === 'checklist' && <DataMappingChecklist />}
          {activeTab === 'upload' && <LoanContractsStreamlinedUpload />}
          {activeTab === 'view' && <LoanContractsStreamlinedView />}
        </div>
      </div>
    </div>
  );
}

export default LoanContractsMapping;
