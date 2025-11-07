import React, { useEffect, useState } from 'react';

// Helper function to format the date as DD-MM-YYYY
const formatDate = (dateString) => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const ProblemList = ({ usn }) => {
  const [problems, setProblems] = useState([]);

  useEffect(() => {
    // Fetch problems from the server based on the USN
    fetch(`http://localhost:3000/api/problems/${usn}`)
      .then((res) => res.json())
      .then((data) => {
        // Sort data by the latest date first
        const sortedData = data.sort(
          (a, b) => new Date(b.date_of_counseling) - new Date(a.date_of_counseling)
        );
        setProblems(sortedData);
      })
      .catch((err) => console.error('Error fetching problems:', err));
  }, [usn]);
  

  const handleMarkAsSolved = async (problemId) => {
    try {
      // Optimistically update the local state
      setProblems((prevProblems) =>
        prevProblems.map((problem) =>
          problem.id === problemId ? { ...problem, status: 'Solved' } : problem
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
      setProblems((prevProblems) =>
        prevProblems.map((problem) =>
          problem.id === problemId ? { ...problem, status: 'Pending' } : problem
        )
      );
    }
  };

  return (
    <div>
      <h3>Past History</h3>
      <table className="table-container">
        <thead>
          <tr>
            <th>SI. No.</th>
            <th>Date of Counseling</th>
            <th>Grievance Title</th>
            <th>Category</th>
            <th>Counselor Feedback</th>
            <th>Counselor</th>
            
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {problems
            // Filter to exclude invalid rows
            .filter((problem) => 
              problem.title && 
              problem.category && 
              problem.description && 
              problem.counselor && 
              problem.date_of_counseling && 
              problem.status
            )
            // Map filtered rows to table rows with sequential SI. No.
            .map((problem, index) => (
              <tr key={problem.id}>
                <td>{index + 1}</td>
                <td>{formatDate(problem.date_of_counseling)}</td>
                <td>{problem.title}</td>
                <td>{problem.category}</td>
                <td>{problem.description}</td>
                <td>{problem.counselor}</td>
                
                <td>
                  {problem.status === 'Pending' ? (
                    <button onClick={() => handleMarkAsSolved(problem.id)}>
                      Mark as Solved
                    </button>
                  ) : (
                    'Solved'
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProblemList;