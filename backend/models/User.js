const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  career: { type: String },
  education: { type: String },
  resume: { type: String }
});

module.exports = mongoose.model('User', userSchema);
