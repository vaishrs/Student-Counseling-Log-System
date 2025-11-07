import React, { useEffect, useState } from 'react';

// Helper function to format the date as DD-MM-YYYY
const formatDate = (dateString) => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const HoDHistory = ({ user }) => {
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [batchFilter, setBatchFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [counselorFilter, setCounselorFilter] = useState('All');
  const [batchOptions, setBatchOptions] = useState([]);
  const [counselorOptions, setCounselorOptions] = useState([]);

  useEffect(() => {
    if (user?.name) {
      // Fetch history data for the logged-in user
      fetch(`http://localhost:3000/api/problems/access/${encodeURIComponent(user.role)}`)
        .then((res) => {
          if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
          }
          return res.json();
        })
        .then((data) => {
          // Sort data by the latest date first
          const sortedData = data.sort(
            (a, b) => new Date(b.date_of_counseling) - new Date(a.date_of_counseling)
          );
          setHistory(sortedData);
          setFilteredHistory(sortedData);
  
          // Extract unique batch years for the dropdown
          const uniqueBatches = [...new Set(data.map((record) => record.batch_year))];
          setBatchOptions(['All', ...uniqueBatches]);
  
          // Extract unique counselor names for the dropdown
          const uniqueCounselors = [...new Set(data.map((record) => record.counselor))];
          setCounselorOptions(['All', ...uniqueCounselors]);
        })
        .catch((err) => console.error('Error fetching history:', err));
    } else {
      console.error('User name is undefined');
    }
  }, [user?.name]);
  

  // Handle Batch Filter Change
  const handleBatchFilter = (batch) => {
    setBatchFilter(batch);
    setStatusFilter('All'); // Reset other filters
    setCounselorFilter('All'); // Reset other filters

    filterRecords(batch, statusFilter, counselorFilter);
  };

  // Handle Status Filter Change
  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    setBatchFilter('All'); // Reset other filters
    setCounselorFilter('All'); // Reset other filters

    filterRecords(batchFilter, status, counselorFilter);
  };

  // Handle Counselor Filter Change
  const handleCounselorFilter = (counselor) => {
    setCounselorFilter(counselor);
    setBatchFilter('All'); // Reset other filters
    setStatusFilter('All'); // Reset other filters

    filterRecords(batchFilter, statusFilter, counselor);
  };

  // General Filtering Function
  const filterRecords = (batch, status, counselor) => {
    let filtered = history;

    if (batch !== 'All') {
      filtered = filtered.filter((record) => String(record.batch_year) === String(batch));
    }
    if (status !== 'All') {
      filtered = filtered.filter((record) => record.status === status);
    }
    if (counselor !== 'All') {
      filtered = filtered.filter((record) => record.counselor === counselor);
    }

    setFilteredHistory(filtered);
  };

  return (
    <div>
      <h2>HoD History</h2>

      {/* Filters */}
      <div className="filters">
        <label>
          Filter by Batch:
          <select value={batchFilter} onChange={(e) => handleBatchFilter(e.target.value)}>
            {batchOptions.map((batch, index) => (
              <option key={index} value={batch}>
                {batch === 'All' ? 'All Batches' : `${batch}`}
              </option>
            ))}
          </select>
        </label>

        <label>
          Filter by Status:
          <select value={statusFilter} onChange={(e) => handleStatusFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Solved">Solved</option>
          </select>
        </label>

        <label>
          Filter by Counselor:
          <select value={counselorFilter} onChange={(e) => handleCounselorFilter(e.target.value)}>
            {counselorOptions.map((counselor, index) => (
              <option key={index} value={counselor}>
                {counselor === 'All' ? 'All Counselors' : counselor}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* History Table */}
      <table className="table-container">
        <thead>
          <tr>
            <th>SI. No.</th>
            <th>Date of Counseling</th>
            <th>Student Name</th>
            <th>USN</th>
            <th>Problem Category</th>
            <th>Grievance Title</th>
            <th>Counselor Feedback</th>
            <th>Counselor</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {filteredHistory.length > 0 ? (
            filteredHistory.map((record, index) => (
              <tr key={index}>
                <td>{index + 1}</td> {/* Serial number starts at 1 */}
                <td>{formatDate(record.date_of_counseling) || 'N/A'}</td>
                <td>{record.student_name || 'N/A'}</td>
                <td>{record.usn || 'N/A'}</td>
                <td>{record.category || 'N/A'}</td>
                <td>{record.title || 'N/A'}</td>
                <td>{record.description || 'N/A'}</td>
                <td>{record.counselor || 'N/A'}</td>
                <td>{record.status || 'N/A'}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="10">No records found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default HoDHistory;