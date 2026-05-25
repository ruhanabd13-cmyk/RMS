const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');               // <-- added jwt

const app = express();
const PORT = 5000;

// JWT secret – in production store in environment variable!
const JWT_SECRET = 'your_super_secret_key_change_me';

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/registration_demo')
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('Could not connect to MongoDB', err));

// Define User schema and model
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true, enum: ['teacher', 'student','admin'] }
});

const User = mongoose.model('User', userSchema);

// Registration endpoint (unchanged, uses bcrypt)
app.post('/register', async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (!['student', 'teacher', 'admin'].includes(role)) {
  return res.status(400).json({ message: 'Role must be teacher, student, or admin' });
}

  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({ message: 'Username already taken' });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = new User({ username, password: hashedPassword, role });
    await newUser.save();

    console.log('Registered user:', newUser);
    res.status(201).json({ message: 'Registration successful' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Login endpoint – now returns a JWT token
app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    // Create a JWT token
    const token = jwt.sign(
      { 
        userId: user._id, 
        username: user.username, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '1h' } // token expires in 1 hour
    );

    console.log('Login successful for:', username);
    res.status(200).json({
      message: 'Login successful',
      token,                    // send the token to the client
      user: { username: user.username, role: user.role }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  // Get token from Authorization header (format: "Bearer <token>")
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1]; // remove "Bearer"
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // attach decoded user info to request
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// Protected route example – requires valid token
app.get('/profile', verifyToken, (req, res) => {
  // req.user contains the payload from the token
  res.json({
    message: 'This is your profile',
    user: req.user
  });
});

// Another protected route – role-based example (only teachers)
app.get('/teacher-only', verifyToken, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied: teachers only' });
  }
  res.json({ message: 'Welcome, teacher!' });
});


app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});



//RESULT:


// ---------- Mongoose Model (defined inside this file) ----------
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  grade: { type: String, required: true },
  subjects: [{
    subject: { type: String, required: true },
    marks: { type: Number, min: 0, max: 100 }  // adjust min/max as needed
  }]
}, { timestamps: true });

const Student = mongoose.model('Student', studentSchema);



// GET all students
// In your backend, modify the GET /api/students route:
app.get('/api/students', async (req, res) => {
  try {
    const { email } = req.query;
    const query = email ? { email } : {};
    const students = await Student.find(query).sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET a single student by id
app.get('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST a new student
app.post('/api/students', async (req, res) => {
  try {
    const { name, email, grade, subjects } = req.body;
    if (!name || !email || !grade) {
      return res.status(400).json({ message: 'Name, email, and grade are required' });
    }
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    const newStudent = new Student({ name, email, grade, subjects });
    await newStudent.save();
    res.status(201).json(newStudent);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT (update) a student
app.put('/api/students/:id', async (req, res) => {
  try {
    const { name, email, grade, subjects } = req.body;
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    if (name) student.name = name;
    if (email) student.email = email;
    if (grade) student.grade = grade;
    if (subjects) student.subjects = subjects;  // replace the whole array

    await student.save();
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// DELETE a student
app.delete('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



