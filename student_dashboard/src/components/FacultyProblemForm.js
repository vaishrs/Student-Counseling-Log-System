import React, { useState } from 'react';

const FacultyProblemForm = ({ addProblem }) => {
  const [facultyProblem, setFacultyProblem] = useState({
    name: '',
    usn: '',
    batchYear: '',
    category: '',
    title: '',
    description: '',
    status: '',
  });
  const [date, setDate] = useState('');

  const handleFieldChange = (field, value) => {
    setFacultyProblem((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Ensure all fields, including the date, are filled
    if (
      !facultyProblem.name ||
      !facultyProblem.usn ||
      !facultyProblem.batchYear ||
      !facultyProblem.category ||
      !facultyProblem.title ||
      !facultyProblem.description ||
      !date || // Ensure the date is provided
      !facultyProblem.status
    ) {
      alert('Please fill in all required fields.');
      return;
    }

    // Create the final problem object with the date included
    const problemWithDate = {
      ...facultyProblem,
      date_of_counseling: date, // Add date of counseling
    };

    // Submit the problem
    addProblem(problemWithDate);

    // Reset form fields after submission
    setFacultyProblem({
      name: '',
      usn: '',
      batchYear: '',
      category: '',
      title: '',
      description: '',
      status: '',
    });
    setDate(''); // Reset date as well
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Log a Counseling Session</h3>
      <div>
        <label>Student Name:</label>
        <input
          type="text"
          value={facultyProblem.name}
          onChange={(e) => handleFieldChange('name', e.target.value)}
          required
        />
      </div>
      <div>
        <label>USN:</label>
        <input
          type="text"
          value={facultyProblem.usn}
          onChange={(e) => handleFieldChange('usn', e.target.value)}
          required
        />
      </div>
      <div>
        <label>Batch Year:</label>
        
          {['2021', '2022', '2023', '2024'].map((year) => (
            <label key={year}>
              <input
                type="radio"
                name="batchYear"
                value={year}
                checked={facultyProblem.batchYear === year}
                onChange={(e) => handleFieldChange('batchYear', e.target.value)}
              />{' '}
              {year}
            </label>
          ))}
        
      </div>
      <div>
        <label>Category:</label>
        
          {['Academic', 'Extracurricular', 'Personal'].map((category) => (
            <label key={category}>
              <input
                type="radio"
                name="category"
                value={category}
                checked={facultyProblem.category === category}
                onChange={(e) => handleFieldChange('category', e.target.value)}
              />{' '}
              {category}
            </label>
          ))}
        
      </div>
      <div>
        <label>Grievance Title:</label>
        <input
          type="text"
          value={facultyProblem.title}
          onChange={(e) => handleFieldChange('title', e.target.value)}
          required
        />
      </div>
      <div>
        <label>Counselor Feedback:</label>
        <textarea
          value={facultyProblem.description}
          onChange={(e) => handleFieldChange('description', e.target.value)}
          required
        ></textarea>
      </div>
      <div>
      <label>Date of Counseling:</label>
      <select
        value={date}
        onChange={(e) => setDate(e.target.value)} // Update the date state
        required
      >
        <option value="" disabled>
          Select a date
        </option>
        {[...Array(4)].map((_, index) => {
          const validDate = new Date();
          validDate.setDate(validDate.getDate() - index); // Generate dates from today to 3 days prior
          const formattedDate = validDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
          return (
            <option key={formattedDate} value={formattedDate}>
              {formattedDate}
            </option>
          );
        })}
      </select>
    </div>



      <div>
        <label>Status:</label>
        
          {['Pending', 'Solved'].map((status) => (
            <label key={status}>
              <input
                type="radio"
                name="status"
                value={status}
                checked={facultyProblem.status === status}
                onChange={(e) => handleFieldChange('status', e.target.value)}
              />{' '}
              {status}
            </label>
          ))}
        
      </div>
      <div>
        <button type="submit">Submit</button>
      </div>
    </form>
  );
};

export default FacultyProblemForm;
