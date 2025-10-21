import React from 'react';
import { Link, useLocation } from 'react-router-dom';
const TopBar = () => {
  const location = useLocation();
  const onReports = location.pathname === '/reports';
  const onEclCalc = location.pathname === '/ecl-calculation' || location.pathname === '/ecl-results';
  const onDataConfig = ['/view-loaded-data','/loan-contracts-mapping','/product-configuration'].includes(location.pathname);
  const onStaging = ['/staging-config','/stage-reassignment'].includes(location.pathname);
  const onCashflows = ['/upload-cashflows','/cashflows','/cashflows-config'].includes(location.pathname);
  const onCreditRisk = ['/pd-config','/pd-methodology','/lgd-config'].includes(location.pathname);
  return (
    <header className="w-full h-14 flex items-center px-6 bg-white shadow-md border-b border-gray-200 z-30 fixed left-64 top-0 right-0">
      <div className="flex-1 flex items-center justify-center">

        {onReports ? (
          <nav className="flex items-center space-x-8 -ml-16">
            <Link to="/reports#ecl" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/reports' && location.hash === '#ecl' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>ECL Analysis Report</Link>
            <Link to="/reports#loss" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/reports' && location.hash === '#loss' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>Loss Allowance Report (IFRS 7)</Link>
            <Link to="/reports#ifrs735g" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/reports' && location.hash === '#ifrs735g' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>IFRS 7.35G Report</Link>
          </nav>
        ) : onEclCalc ? (
          <nav className="flex items-center space-x-8 -ml-12">
            <Link to="/ecl-calculation" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/ecl-calculation' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>ECL Calculation</Link>
            <Link to="/ecl-results" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/ecl-results' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>ECL Results</Link>
          </nav>
        ) : onDataConfig ? (
          <nav className="flex items-center space-x-8 -ml-14">
            <Link to="/view-loaded-data" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/view-loaded-data' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>Input Data</Link>
            <Link to="/loan-contracts-mapping" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/loan-contracts-mapping' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>Loan Contracts Mapping</Link>
            <Link to="/product-configuration" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/product-configuration' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>Product Configuration</Link>
          </nav>
        ) : onStaging ? (
          <nav className="flex items-center space-x-8 -ml-12">
            <Link to="/staging-config" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/staging-config' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>Staging Config</Link>
            <Link to="/stage-reassignment" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/stage-reassignment' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>Stage Reassignment</Link>
          </nav>
        ) : onCashflows ? (
          <nav className="flex items-center space-x-8 -ml-14">
            <Link to="/upload-cashflows" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/upload-cashflows' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>Upload Cashflows</Link>
            <Link to="/cashflows" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/cashflows' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>Generate Cashflows</Link>
            <Link to="/cashflows-config" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/cashflows-config' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>Cashflows Configuration</Link>
          </nav>
        ) : onCreditRisk ? (
          <nav className="flex items-center space-x-8 -ml-14">
            <Link to="/pd-config" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/pd-config' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>PD Configuration</Link>
            <Link to="/pd-methodology" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/pd-methodology' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>PD Methodology</Link>
            <Link to="/lgd-config" className={`text-sm px-3 py-1 rounded-md transition-colors ${location.pathname === '/lgd-config' ? 'bg-[#E95900] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>LGD Configuration</Link>
          </nav>
        ) : (
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 rounded-full bg-[#E95900] flex items-center justify-center text-white font-semibold text-lg">T</div>
          </div>
        )}
      </div>
    </header>
  );
};

export default TopBar;
