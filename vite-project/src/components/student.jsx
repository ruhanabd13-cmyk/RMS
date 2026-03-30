import React, { useState } from 'react';

const API_BASE = 'http://localhost:5000/api';

const StudentDashboard = () => {
  const [email, setEmail] = useState('');
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter an email address');
      return;
    }

    setLoading(true);
    setError('');
    setStudent(null);
    setSearched(true);

    try {
      const res = await fetch(`${API_BASE}/students?email=${encodeURIComponent(email)}`);
      if (!res.ok) {
        throw new Error('Failed to fetch student data');
      }

      const data = await res.json();
      if (data.length === 0) {
        setError('No student found with that email address');
      } else {
        setStudent(data[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setEmail('');
    setStudent(null);
    setError('');
    setSearched(false);
  };

  // Inline styles (consistent with previous dashboards)
  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)', // blue gradient for student
      padding: '40px 20px',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '10px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
      padding: '30px',
      maxWidth: '700px',
      margin: '0 auto',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '30px',
      borderBottom: '1px solid #eaeaea',
      paddingBottom: '20px',
    },
    title: {
      color: '#333',
      fontSize: '28px',
      fontWeight: '600',
      margin: 0,
    },
    errorMessage: {
      backgroundColor: '#fff5f5',
      color: '#c53030',
      padding: '12px 15px',
      borderRadius: '5px',
      border: '1px solid #feb2b2',
      marginBottom: '20px',
    },
    sectionTitle: {
      color: '#555',
      fontSize: '20px',
      fontWeight: '500',
      marginBottom: '20px',
    },
    form: {
      backgroundColor: '#f9f9f9',
      borderRadius: '8px',
      padding: '25px',
      marginBottom: '20px',
    },
    formRow: {
      display: 'flex',
      gap: '10px',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
    },
    inputGroup: {
      flex: '1 1 250px',
    },
    label: {
      display: 'block',
      marginBottom: '8px',
      color: '#555',
      fontSize: '14px',
      fontWeight: '500',
    },
    input: {
      width: '100%',
      padding: '12px 15px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '16px',
      transition: 'border-color 0.3s, box-shadow 0.3s',
      outline: 'none',
      boxSizing: 'border-box',
    },
    inputFocus: {
      borderColor: '#4299e1', // blue focus to match theme
      boxShadow: '0 0 0 3px rgba(66,153,225,0.1)',
    },
    searchBtn: {
      padding: '12px 25px',
      backgroundColor: '#4299e1',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.3s',
      minWidth: '120px',
    },
    resetBtn: {
      padding: '10px 20px',
      backgroundColor: '#a0aec0',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.3s',
      marginTop: '15px',
    },
    resultCard: {
      backgroundColor: '#f9f9f9',
      borderRadius: '8px',
      padding: '25px',
      marginTop: '20px',
    },
    detailRow: {
      marginBottom: '10px',
      fontSize: '16px',
    },
    label1: {
      fontWeight: '600',
      color: '#4a5568',
      minWidth: '80px',
      display: 'inline-block',
    },
    tableWrapper: {
      overflowX: 'auto',
      marginTop: '15px',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      backgroundColor: '#fff',
      borderRadius: '8px',
      overflow: 'hidden',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
    },
    th: {
      backgroundColor: '#edf2f7',
      color: '#4a5568',
      fontWeight: '600',
      fontSize: '14px',
      padding: '12px 10px',
      textAlign: 'left',
      borderBottom: '2px solid #e2e8f0',
    },
    td: {
      padding: '12px 10px',
      borderBottom: '1px solid #e2e8f0',
      color: '#2d3748',
      fontSize: '14px',
    },
    loadingText: {
      textAlign: 'center',
      color: '#4a5568',
      margin: '20px 0',
    },
    emptyMessage: {
      textAlign: 'center',
      padding: '20px',
      color: '#718096',
      fontStyle: 'italic',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Student Dashboard</h1>
          {/* No logout button here, but could be added */}
        </div>

        {!student && (
          <div style={styles.form}>
            <h2 style={styles.sectionTitle}>View Your Result</h2>
            <form onSubmit={handleSubmit}>
              <div style={styles.formRow}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Email Address</label>
                  <input
                    type="email"
                    placeholder="student@example.com"
                    value={email}
                    onChange={handleEmailChange}
                    required
                    style={styles.input}
                    onFocus={(e) => (e.target.style.borderColor = styles.inputFocus.borderColor)}
                    onBlur={(e) => (e.target.style.borderColor = '#ddd')}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    ...styles.searchBtn,
                    opacity: loading ? 0.6 : 1,
                    cursor: loading ? 'not-allowed' : 'pointer',
                  }}
                  onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#3182ce')}
                  onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#4299e1')}
                >
                  {loading ? 'Searching...' : 'View Result'}
                </button>
              </div>
              {error && <div style={styles.errorMessage}>{error}</div>}
            </form>
          </div>
        )}

        {loading && <p style={styles.loadingText}>Loading student data...</p>}

        {student && (
          <div style={styles.resultCard}>
            <h2 style={styles.sectionTitle}>Student Details</h2>
            <div style={styles.detailRow}>
              <span style={styles.label1}>Name:</span> {student.name}
            </div>
            <div style={styles.detailRow}>
              <span style={styles.label1}>Email:</span> {student.email}
            </div>
            <div style={styles.detailRow}>
              <span style={styles.label1}>Grade:</span> {student.grade}
            </div>

            {student.subjects && student.subjects.length > 0 ? (
              <div>
                <h3 style={{ margin: '20px 0 10px', color: '#4a5568' }}>Subjects & Marks</h3>
                <div style={styles.tableWrapper}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Subject</th>
                        <th style={styles.th}>Marks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {student.subjects.map((subj, idx) => (
                        <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                          <td style={styles.td}>{subj.subject}</td>
                          <td style={styles.td}>{subj.marks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p style={styles.emptyMessage}>No subjects recorded.</p>
            )}

            <button
              onClick={handleReset}
              style={styles.resetBtn}
              onMouseEnter={(e) => (e.target.style.backgroundColor = '#718096')}
              onMouseLeave={(e) => (e.target.style.backgroundColor = '#a0aec0')}
            >
              Check Another Result
            </button>
          </div>
        )}

        {searched && !student && !loading && !error && (
          <p style={styles.emptyMessage}>No result found. Please check your email and try again.</p>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;