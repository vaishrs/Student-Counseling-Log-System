import React, { useEffect, useState } from 'react';

const Profile = ({ user }) => {
  const [userData, setUserData] = useState(null); // Generalized for any role
  const [loading, setLoading] = useState(true); // Loading state for all roles

  useEffect(() => {
    if (!user) return;

    let endpoint = '';

    // Determine the API endpoint based on the user's role
    if (user.role === 'Student') {
      endpoint = `http://localhost:3000/api/students/${user.usn}`;
    } else if (user.role === 'Faculty') {
      endpoint = `http://localhost:3000/api/faculty/${encodeURIComponent(user.name)}`;
    } else if (user.role === 'HoD') {
      endpoint = `http://localhost:3000/api/hod/${encodeURIComponent(user.name)}`;
    }
    

    // Fetch data from the determined endpoint
    if (endpoint) {
      fetch(endpoint)
        .then((response) => response.json())
        .then((data) => {
          setUserData(data);
          setLoading(false);
        })
        .catch((error) => {
          console.error('Error fetching profile data:', error);
          setLoading(false);
        });
    }
  }, [user]);

  if (!user) {
    return <p>No user data available.</p>;
  }

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <div style={{ padding: '20px', lineHeight: '1.8' }}>
      <h2>Profile</h2>
      {user.role === 'Student' ? (
        <>
          <p>
            <strong>Name:</strong> {userData?.student_name}
          </p>
          <p>
            <strong>USN:</strong> {userData?.usn}
          </p>
          <p>
            <strong>Batch Year:</strong> {userData?.batch_year}
          </p>
          <p>
            <strong>Email:</strong> {userData?.email}
          </p>
          <p>
            <strong>Phone:</strong> {userData?.phone_no}
          </p>
        </>
      ) : (
        <>
          <p>
            <strong>Name:</strong> {userData?.counselor}
          </p>
          <p>
            <strong>Employee ID:</strong> {userData?.E_id}
          </p>
          <p>
            <strong>Department:</strong> {userData?.Department}
          </p>
          <p>
            <strong>Role:</strong> {userData?.role}
          </p>
        </>
      )}
    </div>
  );
};

export default Profile;
