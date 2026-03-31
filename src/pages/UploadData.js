import { useState } from 'react';

const DataUploadPortal = () => {
  const [activeTab, setActiveTab] = useState('student');
  const [studentRecords, setStudentRecords] = useState([]);
  const [staffRecords, setStaffRecords] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState('');

  // Generic handler for file uploads (Student or Staff)
  const handleFileUpload = (e, setDataFunction, collectionName) => {
    setMessage("File parsing functionality requires an external library (xlsx) not available in this single-file environment.");
    setDataFunction([]);
    return;
  };

  // Generic handler for bulk data submission
  const handleBulkUploadSubmit = (data, collectionName, setDataFunction) => {
    setIsProcessing(true);
    setMessage('');

    if (data.length === 0) {
      setMessage("No data to upload. Please select a file.");
      setIsProcessing(false);
      return;
    }
    
    // Simulate API call or data processing
    setTimeout(() => {
      setMessage(`Simulating upload of ${data.length} ${collectionName} records. Data would be sent to your backend here.`);
      setDataFunction([]);
      setIsProcessing(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 font-sans text-gray-800 flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-4xl">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-indigo-700">Data Upload Portal</h1>
          <p className="mt-2 text-gray-500">Upload student and staff data easily.</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('student')}
            className={`py-3 px-6 text-lg font-medium transition-all duration-300 ${
              activeTab === 'student'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-indigo-600'
            }`}
          >
            Student Data
          </button>
          <button
            onClick={() => setActiveTab('staff')}
            className={`py-3 px-6 text-lg font-medium transition-all duration-300 ${
              activeTab === 'staff'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-indigo-600'
            }`}
          >
            Staff Data
          </button>
        </div>

        {/* Dynamic Content based on active tab */}
        <div>
          {activeTab === 'student' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold mb-4 text-center text-indigo-700">Bulk Upload Student Data</h2>
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-indigo-500 transition-colors">
                <p className="mb-2 text-gray-500">Select a CSV or Excel file</p>
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, setStudentRecords, 'students')}
                  accept=".csv, .xlsx"
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>

              {studentRecords.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Data Preview ({studentRecords.length} rows)</h3>
                  <div className="overflow-x-auto bg-gray-50 rounded-lg p-2">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-100">
                        <tr>
                          {Object.keys(studentRecords[0]).map((key, index) => (
                            <th key={index} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {studentRecords.map((row, rowIndex) => (
                          <tr key={rowIndex}>
                            {Object.values(row).map((value, colIndex) => (
                              <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {value}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button
                    onClick={() => handleBulkUploadSubmit(studentRecords, 'students', setStudentRecords)}
                    disabled={isProcessing}
                    className="mt-4 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                  >
                    {isProcessing ? 'Submitting...' : 'Upload All Student Records'}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'staff' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold mb-4 text-center text-indigo-700">Bulk Upload Staff Data</h2>
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-indigo-500 transition-colors">
                <p className="mb-2 text-gray-500">Select a CSV or Excel file</p>
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, setStaffRecords, 'staff')}
                  accept=".csv, .xlsx"
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>

              {staffRecords.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Data Preview ({staffRecords.length} rows)</h3>
                  <div className="overflow-x-auto bg-gray-50 rounded-lg p-2">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-100">
                        <tr>
                          {Object.keys(staffRecords[0]).map((key, index) => (
                            <th key={index} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {staffRecords.map((row, rowIndex) => (
                          <tr key={rowIndex}>
                            {Object.values(row).map((value, colIndex) => (
                              <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {value}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button
                    onClick={() => handleBulkUploadSubmit(staffRecords, 'staff', setStaffRecords)}
                    disabled={isProcessing}
                    className="mt-4 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                  >
                    {isProcessing ? 'Submitting...' : 'Upload All Staff Records'}
                  </button>
                </div>
              )}
            </div>
          )}

          {message && (
            <div className="mt-6 p-4 rounded-md text-center bg-indigo-50 text-indigo-700 font-medium">
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataUploadPortal;
