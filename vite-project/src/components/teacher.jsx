import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

const TeacherDashboard = () => {
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    grade: '',
    subjects: []
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Helper to get the JWT token from localStorage
  const getToken = () => localStorage.getItem('token');

  // Helper to create fetch headers with Authorization
  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`
  });

  // Check if token exists on mount
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setError('No authentication token found. Please log in again.');
    }
  }, []);

  // Fetch all students on mount
  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/students`, {
        headers: getAuthHeaders()
      });

      if (res.status === 401 || res.status === 403) {
        throw new Error('Authentication failed. Please log in again.');
      }
      if (!res.ok) throw new Error('Failed to fetch students');

      const data = await res.json();
      setStudents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Subject management
  const addSubject = () => {
    setFormData({
      ...formData,
      subjects: [...formData.subjects, { subject: '', marks: '' }]
    });
  };

  const removeSubject = (index) => {
    const updated = formData.subjects.filter((_, i) => i !== index);
    setFormData({ ...formData, subjects: updated });
  };

  const handleSubjectChange = (index, field, value) => {
    const updated = formData.subjects.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    setFormData({ ...formData, subjects: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const url = editingId
        ? `${API_BASE}/students/${editingId}`
        : `${API_BASE}/students`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(formData)
      });

      if (res.status === 401 || res.status === 403) {
        throw new Error('Authentication failed. Please log in again.');
      }
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Operation failed');
      }

      await fetchStudents();
      setFormData({ name: '', email: '', grade: '', subjects: [] });
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (student) => {
    setFormData({
      name: student.name,
      email: student.email,
      grade: student.grade,
      subjects: student.subjects || []
    });
    setEditingId(student._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE}/students/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (res.status === 401 || res.status === 403) {
        throw new Error('Authentication failed. Please log in again.');
      }
      if (!res.ok) throw new Error('Failed to delete');

      await fetchStudents();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({ name: '', email: '', grade: '', subjects: [] });
    setEditingId(null);
  };

  // Inline styles (similar to AdminDashboard, but with a different accent color – green/teal for teacher)
  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #38a169 0%, #2c7a4d 100%)', // green gradient for teacher
      padding: '40px 20px',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '10px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
      padding: '30px',
      maxWidth: '1200px',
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
      marginBottom: '30px',
    },
    formRow: {
      display: 'flex',
      gap: '15px',
      flexWrap: 'wrap',
      marginBottom: '20px',
    },
    inputGroup: {
      flex: '1 1 200px',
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
      borderColor: '#38a169', // green focus to match theme
      boxShadow: '0 0 0 3px rgba(56,161,105,0.1)',
    },
    subjectsSection: {
      marginTop: '20px',
      padding: '15px',
      backgroundColor: '#fff',
      borderRadius: '5px',
      border: '1px solid #eaeaea',
    },
    subjectRow: {
      display: 'flex',
      gap: '10px',
      marginBottom: '10px',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    subjectInput: {
      flex: '2',
      padding: '10px 12px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '14px',
    },
    marksInput: {
      flex: '1',
      minWidth: '80px',
      padding: '10px 12px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '14px',
    },
    removeBtn: {
      padding: '8px 12px',
      backgroundColor: '#e53e3e',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
      transition: 'background-color 0.2s',
    },
    removeBtnHover: {
      backgroundColor: '#c53030',
    },
    addSubjectBtn: {
      padding: '10px 15px',
      backgroundColor: '#48bb78',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
      marginTop: '10px',
      transition: 'background-color 0.2s',
    },
    formActions: {
      display: 'flex',
      gap: '10px',
      marginTop: '25px',
    },
    submitBtn: {
      padding: '12px 25px',
      backgroundColor: '#38a169', // green primary button
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.3s',
    },
    cancelBtn: {
      padding: '12px 25px',
      backgroundColor: '#a0aec0',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.3s',
    },
    tableWrapper: {
      overflowX: 'auto',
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
      backgroundColor: '#f7fafc',
      color: '#4a5568',
      fontWeight: '600',
      fontSize: '14px',
      padding: '15px 10px',
      textAlign: 'left',
      borderBottom: '2px solid #e2e8f0',
    },
    td: {
      padding: '15px 10px',
      borderBottom: '1px solid #e2e8f0',
      color: '#2d3748',
      fontSize: '14px',
    },
    trHover: {
      backgroundColor: '#f7fafc',
    },
    actionBtn: {
      padding: '6px 12px',
      marginRight: '5px',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '13px',
      transition: 'background-color 0.2s',
    },
    editBtn: {
      backgroundColor: '#4299e1',
      color: '#fff',
    },
    deleteBtn: {
      backgroundColor: '#e53e3e',
      color: '#fff',
    },
    loadingText: {
      textAlign: 'center',
      color: '#4a5568',
      margin: '20px 0',
    },
    emptyMessage: {
      textAlign: 'center',
      padding: '30px',
      color: '#718096',
      fontStyle: 'italic',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Teacher Dashboard</h1>
          {/* Optional logout button could go here */}
        </div>

        {error && <div style={styles.errorMessage}>{error}</div>}

        {/* Student Form */}
        <div style={styles.form}>
          <h2 style={styles.sectionTitle}>
            {editingId ? 'Edit Student' : 'Add New Student'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div style={styles.formRow}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                  onFocus={(e) => (e.target.style.borderColor = styles.inputFocus.borderColor)}
                  onBlur={(e) => (e.target.style.borderColor = '#ddd')}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                  onFocus={(e) => (e.target.style.borderColor = styles.inputFocus.borderColor)}
                  onBlur={(e) => (e.target.style.borderColor = '#ddd')}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Grade</label>
                <input
                  type="text"
                  name="grade"
                  value={formData.grade}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                  onFocus={(e) => (e.target.style.borderColor = styles.inputFocus.borderColor)}
                  onBlur={(e) => (e.target.style.borderColor = '#ddd')}
                />
              </div>
            </div>

            {/* Subjects Section */}
            <div style={styles.subjectsSection}>
              <h3 style={{ margin: '0 0 15px 0', color: '#4a5568' }}>Subjects & Marks</h3>
              {formData.subjects.map((subj, idx) => (
                <div key={idx} style={styles.subjectRow}>
                  <input
                    type="text"
                    placeholder="Subject"
                    value={subj.subject}
                    onChange={(e) => handleSubjectChange(idx, 'subject', e.target.value)}
                    required
                    style={styles.subjectInput}
                  />
                  <input
                    type="number"
                    placeholder="Marks"
                    value={subj.marks}
                    onChange={(e) => handleSubjectChange(idx, 'marks', e.target.value)}
                    required
                    min="0"
                    max="100"
                    style={styles.marksInput}
                  />
                  <button
                    type="button"
                    onClick={() => removeSubject(idx)}
                    style={styles.removeBtn}
                    onMouseEnter={(e) => (e.target.style.backgroundColor = styles.removeBtnHover.backgroundColor)}
                    onMouseLeave={(e) => (e.target.style.backgroundColor = styles.removeBtn.backgroundColor)}
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addSubject}
                style={styles.addSubjectBtn}
                onMouseEnter={(e) => (e.target.style.backgroundColor = '#38a169')}
                onMouseLeave={(e) => (e.target.style.backgroundColor = '#48bb78')}
              >
                + Add Subject
              </button>
            </div>

            <div style={styles.formActions}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  ...styles.submitBtn,
                  opacity: loading ? 0.6 : 1,
                  cursor: loading ? 'not-allowed' : 'pointer',
                }}
                onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#2f855a')}
                onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#38a169')}
              >
                {editingId ? 'Update Student' : 'Add Student'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
                  style={styles.cancelBtn}
                  onMouseEnter={(e) => (e.target.style.backgroundColor = '#718096')}
                  onMouseLeave={(e) => (e.target.style.backgroundColor = '#a0aec0')}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Student List */}
        <h2 style={styles.sectionTitle}>Student List</h2>
        {loading && !students.length && <p style={styles.loadingText}>Loading students...</p>}
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Grade</th>
                <th style={styles.th}>Subjects & Marks</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr
                  key={student._id}
                  style={{ backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f0f4f8')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#fff' : '#fafafa')}
                >
                  <td style={styles.td}>{student.name}</td>
                  <td style={styles.td}>{student.email}</td>
                  <td style={styles.td}>{student.grade}</td>
                  <td style={styles.td}>
                    {student.subjects && student.subjects.length > 0 ? (
                      <ul style={{ margin: 0, paddingLeft: '20px' }}>
                        {student.subjects.map((s, i) => (
                          <li key={i} style={{ fontSize: '13px' }}>
                            {s.subject}: {s.marks}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td style={styles.td}>
                    <button
                      onClick={() => handleEdit(student)}
                      style={{ ...styles.actionBtn, ...styles.editBtn }}
                      onMouseEnter={(e) => (e.target.style.backgroundColor = '#3182ce')}
                      onMouseLeave={(e) => (e.target.style.backgroundColor = '#4299e1')}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(student._id)}
                      style={{ ...styles.actionBtn, ...styles.deleteBtn }}
                      onMouseEnter={(e) => (e.target.style.backgroundColor = '#c53030')}
                      onMouseLeave={(e) => (e.target.style.backgroundColor = '#e53e3e')}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {students.length === 0 && !loading && (
                <tr>
                  <td colSpan="5" style={styles.emptyMessage}>No students found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;