import React, { useState } from 'react';
import AddProblemForm from '../components/AddProblemForm';
import ProblemList from '../components/ProblemList';
import Profile from './Profile';
import FacultyHistory from '../components/FacultyHistory';
import HoDHistory from '../components/HoDHistory';
import FacultyProblemForm from '../components/FacultyProblemForm';
import HoDCharts from '../components/HoDCharts'; // Import the chart component

const Dashboard = ({ user }) => {
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [facultyProblem, setFacultyProblem] = useState({ name: '', usn: '', batchYear: '' }); // Faculty form data

  if (!user) {
    window.location = '/';
    return null;
  }

  // Define the roles' specific details
  const student = {
    name: user.student_name,
    usn: user.usn,
    batch_year: user.batch_year,
  };

  const faculty = {
    name: user.name,
    role: user.role,
  };

  const hod = {
    name: user.name,
    role: user.role,
  };

  // Function to add a problem
  const addProblem = (problem) => {
    let problemWithUserDetails;

    if (user.role === 'Student') {
      problemWithUserDetails = {
        ...problem,
        student_name: student.name,
        usn: student.usn,
        batch_year: student.batch_year,
        role: user.role,
      };
    } else if (user.role === 'Faculty') {
      problemWithUserDetails = {
        ...problem,
        student_name: problem.name, // Faculty input
        usn: problem.usn,
        batch_year: problem.batchYear,
        role: user.role,
        counselor: faculty.name, // Faculty's name as counselor
      };
    }

    setProblems([...problems, problemWithUserDetails]);

    // Simulating the POST request
    fetch('http://localhost:3000/api/problems', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(problemWithUserDetails),
    })
      .then((response) => response.json())
      .then((data) => console.log('Problem submitted:', data))
      .catch((error) => console.error('Error:', error));
  };

  // Handle faculty problem form changes
  const handleFacultyProblemChange = (field, value) => {
    setFacultyProblem((prev) => ({ ...prev, [field]: value }));
  }; 

  // Handle view navigation
  const handleNavigation = (view) => {
    setCurrentView(view);
  };

  return (
    <div>
      {/* Navigation Menu */}
      <nav>
        <button onClick={() => handleNavigation('dashboard')}>Dashboard</button>
        <button onClick={() => handleNavigation('history')}>History</button>
        <button onClick={() => handleNavigation('profile')}>Profile</button>
      </nav>

      {/* Dashboard View */}
      {currentView === 'dashboard' && (
        <div>
          {/* Remove the HoD Dashboard heading */}
          {user.role === 'Student' ? (
            null
          ) : user.role === 'Faculty' ? (
            null
          ) : null /* No heading for HoD Dashboard */}
          
          {/* Render role-specific form */}
          {user.role === 'Student' ? (
            <AddProblemForm addProblem={addProblem} user={user} />
          ) : user.role === 'Faculty' ? (
            <FacultyProblemForm addProblem={addProblem} />
          ) : (
              <HoDCharts /> 
          )}
        </div>
      )}

      {/* Profile View */}
      {currentView === 'profile' && <Profile user={user} />}

      {/* History View */}
      {currentView === 'history' && (
        user.role === 'Student' ? (
          <ProblemList usn={student.usn} />
        ) : user.role === 'Faculty' ? (
          <FacultyHistory user={user} />
        ) : (
          <HoDHistory user={user} />
        )
      )}
    </div>
  );
};

export default Dashboard;
