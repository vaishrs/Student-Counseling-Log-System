//index
const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs'); // Import bcrypt for hashing passwords

const app = express();
const port = 3000;
const cors = require('cors');
app.use(cors());

// Middleware to parse JSON
app.use(bodyParser.json());

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',  // Default MySQL username
  password: '',  // Default MySQL password is empty for XAMPP
  database: 'student_records',
});
// API Endpoint to Update Problem Status
app.put('/api/problems/:problemId', (req, res) => {
  const problemId = req.params.problemId;
  const { status } = req.body;

  const query = 'UPDATE problems SET status = ? WHERE id = ?';
  db.query(query, [status, problemId], (err, result) => {
    if (err) {
      console.error('Error updating problem status:', err);
      res.status(500).send('Error updating problem status');
    } else if (result.affectedRows === 0) {
      res.status(404).send('Problem not found');
    } else {
      res.status(200).send('Problem status updated successfully');
    }
  });
});

db.connect(err => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  console.log('Connected to MySQL');
});

// API Endpoint to Add a Problem
app.post('/api/problems', (req, res) => {
  const { category, title, description, date_of_counseling, counselor, usn, student_name, batch_year, status, role } = req.body;
  
  const query = 
    `INSERT INTO problems (category, title, description, date_of_counseling, counselor, usn, student_name, batch_year, status, role)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ;

  db.query(
    query,
    [category, title, description, date_of_counseling, counselor, usn, student_name, batch_year, status, role],
    (err, result) => {
      if (err) {
        console.error('Error inserting problem:', err);
        res.status(500).send('Error inserting problem');
      } else {
        res.status(201).json(result);
      }
    }
  );
});

// API Endpoint to Fetch Problems by USN
app.get('/api/problems/:usn', (req, res) => {
  const usn = req.params.usn;
  const query = 'SELECT * FROM problems WHERE usn = ?';

  db.query(query, [usn], (err, results) => {
    if (err) {
      console.error('Error fetching problems:', err);
      res.status(500).send('Error fetching problems');
    } else {
      res.status(200).json(results);
    }
  });
});

// API Endpoint to Fetch Problems by Counselor Name
app.get('/api/problems/counselor/:name', (req, res) => {
  const counselorName = decodeURIComponent(req.params.name); // Decoding to handle special characters
  console.log('Fetching problems for counselor:', counselorName);

  const query = 'SELECT * FROM problems WHERE counselor = ?';
  db.query(query, [counselorName], (err, results) => {
    if (err) {
      console.error('Error fetching problems for counselor:', err);
      res.status(500).send('Error fetching problems for counselor');
    } else {
      console.log('Results fetched:', results);
      res.status(200).json(results);
    }
  });
});

// API Endpoint to Fetch Problems for HoD or Counselor
app.get('/api/problems/access/:role', (req, res) => {
  const role = decodeURIComponent(req.params.role); // Decoding to handle special characters
  console.log('Fetching problems for role:', role);

  let query = 'SELECT * FROM problems'; // Default query for HoD
  const queryParams = [];

  if (role !== 'HoD') {
    query += ' WHERE access = ?';
    queryParams.push(role);
  }

  db.query(query, queryParams, (err, results) => {
    if (err) {
      console.error(`Error fetching problems for role ${role}:`, err);
      res.status(500).send(`Error fetching problems for role ${role}`);
    } else {
      console.log('Results fetched:', results);
      res.status(200).json(results);
    }
  });
});

// API Endpoint to Fetch Profile Data by USN
// API Endpoint to Update Student Password with Current Password Verification
app.get('/api/faculty/:counselor', (req, res) => {
  const { counselor } = req.params; // Correct parameter destructuring
  db.query('SELECT * FROM faculty WHERE counselor = ?', [counselor], (err, results) => {
    if (err) {
      console.error('Error fetching faculty data:', err);
      return res.status(500).send('Error fetching faculty data');
    }
    if (results.length === 0) return res.status(404).send('Faculty member not found');
    res.json(results[0]);
  });
});
app.get('/api/hod/:counselor', (req, res) => {
  const { counselor } = req.params;
  db.query('SELECT * FROM hod WHERE counselor = ?', [counselor], (err, results) => {
    if (err) {
      console.error('Error fetching HoD data:', err);
      return res.status(500).send('Error fetching HoD data');
    }
    if (results.length === 0) return res.status(404).send('HoD not found');
    res.json(results[0]);
  });
});




// Middleware for parsing URL-encoded bodies (to support form submissions)
app.use(bodyParser.urlencoded({ extended: true }));

// API Endpoint for Login Verification
// API Endpoint to Handle Login
// API Endpoint for Login Verification
// API Endpoint for Login
app.post('/api/login', (req, res) => {
  const { role, name, usn, password } = req.body;

  let query = '';
  let queryParams = [];

  if (role === 'Student') {
    query = 'SELECT * FROM students WHERE usn = ? AND password = ?';
    queryParams = [usn, password];
  } else if (role === 'Faculty') {
    query = 'SELECT * FROM faculty WHERE counselor = ? AND password = ?';
    queryParams = [name, password];
  } else if (role === 'HoD') {
    query = 'SELECT * FROM hod WHERE counselor = ? AND password = ?';
    queryParams = [name, password];
  } else {
    return res.status(400).json({ message: 'Invalid role.' });
  }

  db.query(query, queryParams, (err, results) => {
    if (err) {
      console.error('Error during login:', err);
      return res.status(500).json({ message: 'An error occurred. Please try again.' });
    }

    if (results.length > 0) {
      res.status(200).json({ user: results[0] });
    } else {
      res.status(401).json({ message: 'Invalid credentials. Please try again.' });
    }
  });
});


// API Endpoint to Set/Update Password Based on Role
app.put('/api/password', (req, res) => {
  const { role, identifier, newPassword } = req.body;

  let table;
  let queryField;

  // Determine table and unique field based on role
  if (role === 'Student') {
    table = 'students';
    queryField = 'usn'; // Unique identifier for students
  } else if (role === 'Faculty') {
    table = 'faculty';
    queryField = 'name'; // Unique identifier for faculty
  } else if (role === 'HoD') {
    table = 'hod';
    queryField = 'name'; // Unique identifier for HoD
  } else {
    return res.status(400).send('Invalid role specified');
  }

  bcrypt.hash(newPassword, 10, (err, hashedPassword) => {
    if (err) {
      console.error('Error hashing new password:', err);
      return res.status(500).send('Error hashing new password');
    }

    const query = `UPDATE ${table} SET password = ? WHERE ${queryField} = ?`;
    db.query(query, [hashedPassword, identifier], (err, result) => {
      if (err) {
        console.error('Error updating password:', err);
        return res.status(500).send('Error updating password');
      }

      res.status(200).send('Password updated successfully');
    });
  });
});
// API Endpoint to Update Faculty Password
// API Endpoint to Update Faculty Password


// API Endpoint to Update HoD Password
// Update password for HoD
app.put('/api/hod/password/:counselor', (req, res) => {
  const { counselor } = req.params;
  const { password } = req.body;

  if (!password) {
    return res.status(400).send('Password is required.');
  }

  const query = 'UPDATE hod SET password = ? WHERE counselor = ?';
  db.query(query, [password, counselor], (err, result) => {
    if (err) {
      console.error('Error updating HoD password:', err);
      res.status(500).send('Error updating HoD password');
    } else if (result.affectedRows === 0) {
      res.status(404).send('HoD not found');
    } else {
      res.status(200).send('HoD password updated successfully');
    }
  });
});

// Update password for Students
app.put('/api/students/password/:usn', (req, res) => {
  const { usn } = req.params;
  const { password } = req.body;

  if (!password) {
    return res.status(400).send('Password is required.');
  }

  const query = 'UPDATE students SET password = ? WHERE usn = ?';
  db.query(query, [password, usn], (err, result) => {
    if (err) {
      console.error('Error updating Student password:', err);
      res.status(500).send('Error updating Student password');
    } else if (result.affectedRows === 0) {
      res.status(404).send('Student not found');
    } else {
      res.status(200).send('Student password updated successfully');
    }
  });
});

// Update password for Faculty
app.put('/api/faculty/password/:counselor', (req, res) => {
  const { counselor } = req.params;
  const { password } = req.body;

  if (!password) {
    return res.status(400).send('Password is required.');
  }

  const query = 'UPDATE faculty SET password = ? WHERE counselor = ?';
  db.query(query, [password,counselor], (err, result) => {
    if (err) {
      console.error('Error updating Faculty password:', err);
      res.status(500).send('Error updating Faculty password');
    } else if (result.affectedRows === 0) {
      res.status(404).send('Faculty not found');
    } else {
      res.status(200).send('Faculty password updated successfully');
    }
  });
});

// API Endpoint to Fetch Student Profile by USN
app.get('/api/students/:usn', (req, res) => {
  const { usn } = req.params;

  // Fetch student profile details
  const query = 'SELECT * FROM students WHERE usn = ?';
  db.query(query, [usn], (err, results) => {
    if (err) {
      console.error('Error fetching student profile:', err);
      return res.status(500).send('Error fetching student profile');
    }

    if (results.length === 0) {
      return res.status(404).send('Student not found');
    }

    res.status(200).json(results[0]); // Return the first result (expected to be unique)
  });
});

// Start Server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});