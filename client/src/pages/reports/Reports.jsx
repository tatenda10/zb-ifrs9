import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ECLAnalsyisReport from '../../components/reports/ECLAnalsyisReport';
import LossAllowanceReport from '../../components/reports/LossAllowanceReport';
import IFRS735G from '../../components/reports/IFRS735G';

function Reports() {
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedSection, setSelectedSection] = useState('ecl');

  // keep selected tab in sync with URL hash
  useEffect(() => {
    const hash = location.hash?.replace('#', '');
    if (hash && ['ecl', 'loss', 'ifrs735g'].includes(hash)) {
      setSelectedSection(hash);
    }
  }, [location.hash]);

  const selectTab = (key) => {
    setSelectedSection(key);
    navigate({ pathname: location.pathname, hash: `#${key}` }, { replace: true });
  };

  return (
    <div className="p-4">
      {/* Page heading below the nav bar, on gray background */}
      <div className="mb-3">
        <h1 className="text-xl font-bold text-gray-800">
          {selectedSection === 'ecl' && 'ECL Analysis Report'}
          {selectedSection === 'loss' && 'Loss Allowance Report (IFRS 7)'}
          {selectedSection === 'ifrs735g' && 'IFRS 7.35G Report'}
        </h1>
      </div>
      <div>
        {selectedSection === 'ecl' && (
          <div className="bg-white p-4">
            <ECLAnalsyisReport/>
          </div>
        )}
        {selectedSection === 'loss' && (
          <div className="bg-white">
            <LossAllowanceReport/>
          </div>
        )}
        {selectedSection === 'ifrs735g' && (
          <div className="bg-white">
            <IFRS735G/>
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;
