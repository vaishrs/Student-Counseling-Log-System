import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = ({ setUser }) => {
  const [name, setName] = useState('');
  const [usn, setUsn] = useState('');
  const [batchYear, setBatchYear] = useState('');
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [view, setView] = useState('login'); // 'login' or 'updatePassword'
  const navigate = useNavigate();

  useEffect(() => {
    if (role === 'HoD') {
      setName('Dr.Manjuprasad B');
    }
  }, [role]);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (role && password) {
      if (role === 'Student' && !usn) {
        alert('USN is required for Students.');
        return;
      }
      if (role === 'Faculty' && !name) {
        alert('Name is required for Faculty.');
        return;
      }
      if (role === 'HoD' && !name) {
        alert('Name is required for HoD.');
        return;
      }

      try {
        const response = await fetch('http://localhost:3000/api/login', {
          method: 'POST',
          body: JSON.stringify({ role, name, usn, password }),
          headers: { 'Content-Type': 'application/json' },
        });

        const userData = await response.json();

        if (!response.ok) {
          alert(userData.message || 'Invalid credentials. Please try again.');
          return;
        }

        if (role === 'Student') {
          setUser({ ...userData.user, role });
        } else if (role === 'Faculty') {
          setUser({ name, role });
        } else if (role === 'HoD') {
          setUser({ name: 'Dr.Manjuprasad B', role });
        }

        navigate('/dashboard');
      } catch (error) {
        console.error('Error during login:', error);
        alert('An error occurred. Please try again.');
      }
    } else {
      alert('Please fill in all required fields.');
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
  
    let endpoint = '';
    let body = { password: newPassword };
  
    if (role === 'Student' && usn) {
      endpoint = `http://localhost:3000/api/students/password/${usn}`;
    } else if (role === 'Faculty' && name) {
      endpoint = `http://localhost:3000/api/faculty/password/${name}`;
    } else if (role === 'HoD' && name) {
      endpoint = `http://localhost:3000/api/hod/password/${name}`;
    } else {
      alert('Invalid role or missing information for password update.');
      return;
    }
  
    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      });
  
      if (response.ok) {
        alert('Password updated successfully!');
        setView('login');
      } else {
        alert('Error updating password. Please try again.');
      }
    } catch (error) {
      console.error('Error during password update:', error);
      alert('An error occurred. Please try again.');
    }
  };

  if (view === 'updatePassword') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0' }}>
        <div style={{ padding: '20px', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)', backgroundColor: '#fff', width: '300px' }}>
          <h4>Update Password</h4>
          <form onSubmit={handlePasswordUpdate}>
            <label>Current Password: </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
            />
            <label>New Password: </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
            />
            <button type="submit" style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
              Update Password
            </button>
          </form>
          <a
            href="#"
            onClick={() => setView('login')}
            style={{ marginTop: '10px', display: 'block', textAlign: 'center', color: '#007bff', textDecoration: 'underline' }}
          >
            Cancel
          </a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0' }}>
      <div style={{ padding: '20px', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)', backgroundColor: '#fff', width: '300px' }}>
        <form onSubmit={handleLogin}>
          <h3 style={{ textAlign: 'center' }}>Enter Details</h3>
          <label>Role: </label>
          <select value={role} onChange={(e) => setRole(e.target.value)} required style={{ width: '100%', padding: '8px', marginBottom: '10px' }}>
            <option value="">Select Role</option>
            <option value="Student">Student</option>
            <option value="Faculty">Faculty</option>
            <option value="HoD">HoD</option>
          </select>
          <br />
          {role === 'Student' && (
            <>
              <label>USN: </label>
              <input
                value={usn}
                onChange={(e) => setUsn(e.target.value)}
                required
                style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
              />
            </>
          )}
          {role === 'Faculty' && (
            <>
              <label>Name: </label>
              <select value={name} onChange={(e) => setName(e.target.value)} required style={{ width: '100%', padding: '8px', marginBottom: '10px' }}>
                <option value="">Select Counsellor</option>
                <option value="Dr.Manjuprasad B">Dr.Manjuprasad B</option>
                <option value="Ms.Arpitha Shankar">Ms.Arpitha Shankar</option>
                <option value="Ms. Bindushree">Ms.Bindushree</option>
                <option value="Ms.Geetha">Ms.Geetha</option>
                <option value="Ms.Jeevitha">Ms.Jeevitha</option>
              </select>
            </>
          )}
          {role === 'HoD' && (
            <>
              <label>Name:</label>
              <input value="Dr.Manjuprasad B" readOnly style={{ width: '100%', padding: '8px', marginBottom: '10px' }} />
            </>
          )}
          <br />
          {role && (
            <>
              <label>Password: </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
              />
            </>
          )}
          <button type="submit" style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
            Login
          </button>
          <div>
            <a
              href="#"
              onClick={() => setView('updatePassword')}
              style={{ marginTop: '10px', display: 'block', textAlign: 'center', color: '#007bff', textDecoration: 'underline' }}
            >
              Update Password
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;