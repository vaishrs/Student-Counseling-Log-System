import React, { useEffect, useState } from 'react';

// Helper function to format the date as DD-MM-YYYY
const formatDate = (dateString) => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const FacultyHistory = ({ user }) => {
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [batchFilter, setBatchFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [batchOptions, setBatchOptions] = useState([]);

  useEffect(() => {
    if (user?.name) {
      // Fetch history data for the logged-in faculty (counselor)
      fetch(`http://localhost:3000/api/problems/counselor/${encodeURIComponent(user.name)}`)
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
        })
        .catch((err) => console.error('Error fetching faculty history:', err));
    } else {
      console.error('User name is undefined');
    }
  }, [user?.name]);
  
  // Handle Batch Filter Change
  const handleBatchFilter = (batch) => {
    setBatchFilter(batch);
    setStatusFilter('All'); // Reset the status filter when batch is selected
  
    if (batch === 'All') {
      setFilteredHistory(history); // Show all records
    } else {
      const filtered = history.filter(
        (record) => String(record.batch_year) === String(batch)
      );
      setFilteredHistory(filtered); // Show only selected batch
    }
  };

  // Handle Status Filter Change
  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    setBatchFilter('All'); // Reset the batch filter when status is selected

    if (status === 'All') {
      setFilteredHistory(history); // Show all records
    } else {
      const filtered = history.filter((record) => record.status === status);
      setFilteredHistory(filtered); // Show only selected status
    }
  };

  // Handle Mark as Solved
  const handleMarkAsSolved = async (problemId) => {
    try {
      // Optimistically update the local state
      setFilteredHistory((prevHistory) =>
        prevHistory.map((record) =>
          record.id === problemId ? { ...record, status: 'Solved' } : record
        )
      );

      // Send request to the backend to update the status
      const response = await fetch(`http://localhost:3000/api/problems/${problemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Solved' }),
      });

      if (!response.ok) {
        throw new Error('Failed to update problem status on the server');
      }

      // No further updates needed; optimistic update already reflects the change
    } catch (err) {
      console.error('Error updating problem status:', err);
      // Revert the state in case of an error
      setFilteredHistory((prevHistory) =>
        prevHistory.map((record) =>
          record.id === problemId ? { ...record, status: 'Pending' } : record
        )
      );
    }
  };

  return (
    <div>
      <h2>Past History</h2>

      {/* Filters */}
      <div className="filters">
        <label>
          Filter by Batch:
          <select
            value={batchFilter}
            onChange={(e) => handleBatchFilter(e.target.value)}
          >
            {batchOptions.map((batch, index) => (
              <option key={index} value={batch}>
                {batch === 'All' ? 'All Batches' : `${batch}`}
              </option>
            ))}
          </select>
        </label>

        <label>
            Filter by Status:
          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Solved">Solved</option>
          </select>
        </label>
      </div>

      {/* History Table */}
      <table className="table-container">
        <thead>
          <tr>
            <th>SI. No.</th> {/* Serial number */}
            <th>Date of Counseling</th>
            <th>Student Name</th>
            <th>USN</th>
            <th>Problem Category</th>
            <th>Grievance Title</th>
            <th>Counselor Feedback</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {filteredHistory.length > 0 ? (
            filteredHistory.map((record, index) => (
              <tr key={record.id}>
                <td>{index + 1}</td> {/* Serial number starts at 1 */}
                <td>{formatDate(record.date_of_counseling) || 'N/A'}</td>
                <td>{record.student_name || 'N/A'}</td>
                <td>{record.usn || 'N/A'}</td>  
                <td>{record.category || 'N/A'}</td>
                <td>{record.title || 'N/A'}</td>
                <td>{record.description || 'N/A'}</td>
                <td>
                  {record.status === 'Pending' ? (
                    <button onClick={() => handleMarkAsSolved(record.id)}>
                      Mark as Solved
                    </button>
                  ) : (
                    'Solved'
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8">No records found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default FacultyHistory;