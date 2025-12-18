require('dotenv').config(); // Port 5001 Active
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const jobRoutes = require('./routes/jobRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.use('/api/user', userRoutes);

app.use('/api/auth', authRoutes);

app.use('/api/jobs', jobRoutes);
app.use('/api/ai', require('./routes/aiRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend listening on http://localhost:${PORT}/api/jobs`);
});
