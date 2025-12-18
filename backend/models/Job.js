const mongoose = require('mongoose');

// No schema definition; allows all fields from existing documents
const jobSchema = new mongoose.Schema({}, { strict: false });

module.exports = mongoose.model('Job', jobSchema, 'jobs');
// 3rd argument: 'jobs' is the actual collection name in MongoDB
