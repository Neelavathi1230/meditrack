require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { User, Medicine } = require('./models');

const app = express();

// ===============================
// MIDDLEWARE
// ===============================

app.use(cors({
  origin: process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map(url => url.trim())
    : true
}));

app.use(express.json());

// ===============================
// ROOT ROUTE
// ===============================

app.get('/', (req, res) => {
  res.status(200).send(
    'Medicine Reminder Backend is Running Successfully!'
  );
});

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend is healthy',
    database: mongoose.connection.readyState === 1
      ? 'Connected'
      : 'Disconnected'
  });
});

// ===============================
// HELPER FUNCTIONS
// ===============================

const fail = (res, code, message) => {
  return res.status(code).json({ message });
};

const session = (user) => ({
  token: jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  ),
  name: user.name
});

// ===============================
// AUTHENTICATION MIDDLEWARE
// ===============================

function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];

    if (!token) {
      return fail(res, 401, 'Authentication token required');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.userId = decoded.id;

    next();

  } catch (error) {
    return fail(res, 401, 'Please log in again');
  }
}

// ===============================
// REGISTER API
// ===============================

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password || password.length < 6) {
      return fail(
        res,
        400,
        'Name, email and a password of 6+ characters are required'
      );
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return fail(res, 400, 'This email is already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword
    });

    return res.status(201).json(session(user));

  } catch (error) {
    next(error);
  }
});

// ===============================
// LOGIN API
// ===============================

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    const user = await User.findOne({
      email: String(email || '').toLowerCase().trim()
    });

    if (
      !user ||
      !(await bcrypt.compare(
        String(password || ''),
        user.password
      ))
    ) {
      return fail(res, 401, 'Wrong email or password');
    }

    return res.json(session(user));

  } catch (error) {
    next(error);
  }
});

// ===============================
// MEDICINE HELPER FUNCTIONS
// ===============================

const pick = (body = {}) => {
  return Object.fromEntries(
    ['name', 'dosage', 'date', 'time', 'notes', 'status']
      .filter(key => body[key] !== undefined)
      .map(key => [key, body[key]])
  );
};

const own = (req) => ({
  _id: req.params.id,
  user: req.userId
});

const send = (res, medicine) => {
  return medicine
    ? res.json(medicine)
    : fail(res, 404, 'Medicine not found');
};

// ===============================
// GET ALL MEDICINES
// ===============================

app.get('/api/medicines', auth, async (req, res, next) => {
  try {
    const medicines = await Medicine.find({
      user: req.userId
    }).sort({
      date: 1,
      time: 1
    });

    res.json(medicines);

  } catch (error) {
    next(error);
  }
});

// ===============================
// ADD MEDICINE
// ===============================

app.post('/api/medicines', auth, async (req, res, next) => {
  try {
    const medicine = await Medicine.create({
      ...pick(req.body),
      user: req.userId
    });

    res.status(201).json(medicine);

  } catch (error) {
    next(error);
  }
});

// ===============================
// GET SINGLE MEDICINE
// ===============================

app.get('/api/medicines/:id', auth, async (req, res, next) => {
  try {
    const medicine = await Medicine.findOne(own(req));

    send(res, medicine);

  } catch (error) {
    next(error);
  }
});

// ===============================
// UPDATE MEDICINE
// ===============================

app.put('/api/medicines/:id', auth, async (req, res, next) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      own(req),
      pick(req.body),
      {
        new: true,
        runValidators: true
      }
    );

    send(res, medicine);

  } catch (error) {
    next(error);
  }
});

// ===============================
// DELETE MEDICINE
// ===============================

app.delete('/api/medicines/:id', auth, async (req, res, next) => {
  try {
    const medicine = await Medicine.findOneAndDelete(
      own(req)
    );

    send(res, medicine);

  } catch (error) {
    next(error);
  }
});

// ===============================
// INVALID ROUTE HANDLER
// ===============================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found'
  });
});

// ===============================
// ERROR HANDLER
// ===============================

app.use((err, req, res, next) => {
  console.error('Server Error:', err);

  if (err.code === 11000) {
    return fail(res, 400, 'This email is already registered');
  }

  if (
    err.name === 'ValidationError' ||
    err.name === 'CastError'
  ) {
    return fail(res, 400, err.message);
  }

  return fail(res, 500, 'Server error');
});

// ===============================
// DATABASE CONNECTION & SERVER
// ===============================

const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is missing');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing');
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });