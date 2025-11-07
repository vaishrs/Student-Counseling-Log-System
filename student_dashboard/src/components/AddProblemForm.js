import React, { useState } from 'react';

const AddProblemForm = ({ addProblem, user }) => {
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [selectedCounselor, setSelectedCounselor] = useState('');

  // Directly fetching student name from user data, no need for local state
  const studentName = user?.student_name || '';
  const studentUsn = user?.usn;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!category || !title || !description || !date || !studentName) {
      alert('Please fill in all required fields.');
      return;
    }

    const problem = {
      category,
      title,
      description,
      date_of_counseling: date,
      status,
      counselor: selectedCounselor,
      student_name: studentName, // Directly using student name from user data
      usn: studentUsn, // Still read-only
      batch_year: user.batch_year,
      role: user.role,
    };

    addProblem(problem);

    // Clear form fields after submission
    setCategory('');
    setTitle('');
    setDescription('');
    setDate('');
    setStatus('');
    setSelectedCounselor('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Submit a Problem</h3>

      {/* Editable Student Name (fetched directly from user data) */}
      

      {/* Category Radio Buttons */}
      <div>
        <label>Category:</label>
        <label>
          <input
            type="radio"
            name="category"
            value="Academic"
            checked={category === 'Academic'}
            onChange={(e) => setCategory(e.target.value)}
          />{' '}
          Academic
        </label>
        <label>
          <input
            type="radio"
            name="category"
            value="Extracurricular"
            checked={category === 'Extracurricular'}
            onChange={(e) => setCategory(e.target.value)}
          />{' '}
          Extracurricular
        </label>
        <label>
          <input
            type="radio"
            name="category"
            value="Personal"
            checked={category === 'Personal'}
            onChange={(e) => setCategory(e.target.value)}
          />{' '}
          Personal
        </label>
      </div>

      {/* Title Input */}
      <div>
        <label>Grievance Title:</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      {/* Description Input */}
      <div>
        <label>Counselor Feedback:</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        ></textarea>
      </div>

      {/* Date Selection */}
      <div>
        <label>Date of Counseling:</label>
        <select
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        >
          <option value="" disabled>
            Select a date
          </option>
          {[...Array(4)].map((_, index) => {
            const validDate = new Date();
            validDate.setDate(validDate.getDate() - index);
            const formattedDate = validDate.toISOString().split('T')[0];
            return (
              <option key={formattedDate} value={formattedDate}>
                {formattedDate}
              </option>
            );
          })}
        </select>
      </div>

      {/* Counselor Selection */}
      <div>
        <label>Counselor:</label>
        <label>
          <input
            type="radio"
            name="counselor"
            value="Dr.Manjuprasad B"
            checked={selectedCounselor === 'Dr.Manjuprasad B'}
            onChange={(e) => setSelectedCounselor(e.target.value)}
          />{' '}
          Dr.Manjuprasad B
        </label>
        <label>
          <input
            type="radio"
            name="counselor"
            value="Ms.Arpitha Shankar"
            checked={selectedCounselor === 'Ms.Arpitha Shankar'}
            onChange={(e) => setSelectedCounselor(e.target.value)}
          />{' '}
          Ms.Arpitha Shankar
        </label>
        <label>
          <input
            type="radio"
            name="counselor"
            value="Ms. Bindushree"
            checked={selectedCounselor === 'Ms. Bindushree'}
            onChange={(e) => setSelectedCounselor(e.target.value)}
          />{' '}
          Ms.Bindushree
        </label>
        <label>
          <input
            type="radio"
            name="counselor"
            value="Ms.Geetha"
            checked={selectedCounselor === 'Ms.Geetha'}
            onChange={(e) => setSelectedCounselor(e.target.value)}
          />{' '}
          Ms.Geetha
        </label>
        <label>
          <input
            type="radio"
            name="counselor"
            value="Ms.Jeevitha"
            checked={selectedCounselor === 'Ms.Jeevitha'}
            onChange={(e) => setSelectedCounselor(e.target.value)}
          />{' '}
          Ms.Jeevitha
        </label>
      </div>

      {/* Status Selection */}
      <div>
        <label>Status:</label>
        <label>
          <input
            type="radio"
            name="status"
            value="Pending"
            checked={status === 'Pending'}
            onChange={(e) => setStatus(e.target.value)}
          />{' '}
          Pending
        </label>
        <label>
          <input
            type="radio"
            name="status"
            value="Solved"
            checked={status === 'Solved'}
            onChange={(e) => setStatus(e.target.value)}
          />{' '}
          Solved
        </label>
      </div>

      <div>
        <button type="submit">Submit</button>
      </div>
    </form>
  );
};

export default AddProblemForm;
