// backend/routes/jobs.js
const express = require('express');
const router = express.Router();
const Job = require('../models/Job');

// Utility: sanitize/transform a Job doc to JSON-friendly object
function transformJob(doc) {
  // Mongoose document: use .toObject() or rely on toJSON transform
  const obj = doc.toObject ? doc.toObject() : doc;
  // If your schema's toJSON transform already removes _id and __v and renames logo, skip this.
  // Here we explicitly pick fields we want to return:
  const {
    _id,
    title,
    company,
    location,
    experience,
    date_posted,
    description,
    apply_link,
    logo,      // ensure your schema has this field
    // ... any other fields you wish to include ...
  } = obj;

  return {
    id: _id.toString(),
    title,
    company,
    location,
    experience,
    date_posted,
    description,
    apply_link,
    logo: logo || '', // return empty string if undefined/null
  };
}

// GET /api/jobs/
// Returns paginated job listings, including the logo field
router.get('/', async (req, res) => {
  try {
    const { title, location, company, experience } = req.query;
    const page  = Math.max(parseInt(req.query.page)  || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip  = (page - 1) * limit;

    const filters = {};
    if (title)      filters.title      = { $regex: title,      $options: 'i' };
    if (location)   filters.location   = { $regex: location,   $options: 'i' };
    if (company)    filters.company    = { $regex: company,    $options: 'i' };
    if (experience) filters.experience = { $regex: experience, $options: 'i' };

    // Use .select(...) to explicitly include the logo field and other fields you want.
    // If you omit .select, Mongoose returns all fields in the schema, including logo, but
    // being explicit can be slightly more efficient.
    const docs = await Job.find(filters)
      .sort({ date_posted: -1 })
      .skip(skip)
      .limit(limit + 1)
      .select('title company location experience date_posted description apply_link logo');
      // if your field is named differently, e.g. company_logo, use '... company_logo' etc.

    const hasMore = docs.length > limit;
    const jobs    = hasMore ? docs.slice(0, limit) : docs;

    // Transform docs to plain objects
    const jobsTransformed = jobs.map(transformJob);

    res.json({ jobs: jobsTransformed, hasMore });
  } catch (err) {
    console.error('❌ Server error in GET /jobs:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


// GET /api/jobs/logos
// Returns a list of distinct companies with their logo URLs.
// Useful for frontend carousel: you get an array like [{ company: 'Alpha Corp', logo: 'https://...' }, ...].
router.get('/logos', async (req, res) => {
  try {
    // If you want to support filtering by existing query params (e.g., only logos for jobs matching some filter),
    // you can copy the filter-building logic from above. For now, we retrieve all unique companies.
    // Example: allow optional filter by title/location/etc for logos only relevant to current filter.
    const { title, location, company: companyQuery, experience } = req.query;
    const filters = {};
    if (title)      filters.title      = { $regex: title,      $options: 'i' };
    if (location)   filters.location   = { $regex: location,   $options: 'i' };
    if (companyQuery) filters.company  = { $regex: companyQuery, $options: 'i' };
    if (experience) filters.experience = { $regex: experience, $options: 'i' };

    // Use aggregation to group by company and pick one logo (e.g., first non-empty logo).
    // If some jobs for a company have logo set and others not, we pick the first non-empty.
    const pipeline = [
      { $match: filters },
      // Group by company name (case-sensitive grouping). If you want case-insensitive grouping,
      // more complex logic is needed (e.g., normalize to lowercase).
      {
        $group: {
          _id: '$company',
          // Collect all logo values into an array; we’ll pick first non-empty in a $project stage
          logos: { $push: '$logo' },
        }
      },
      {
        $project: {
          company: '$_id',
          // Find the first non-empty logo string in logos array:
          logo: {
            $reduce: {
              input: '$logos',
              initialValue: '',
              in: {
                $cond: [
                  { $and: [
                      { $eq: ['$$value', ''] },           // previous is empty
                      { $ne: ['$$this', null] },          // current not null
                      { $ne: ['$$this', ''] }             // current not empty string
                  ] },
                  '$$this',  // take current
                  '$$value'  // else keep previous
                ]
              }
            }
          }
        }
      },
      {
        // Optionally filter out companies where logo is empty:
        // keep only those where logo != ''
        // Comment out next stage if you want to include companies without logo:
        $match: { logo: { $ne: '' } }
      },
      {
        // Optionally sort alphabetically by company:
        $sort: { company: 1 }
      }
    ];

    const aggResult = await Job.aggregate(pipeline).exec();
    // aggResult is array of { company: 'Alpha Corp', logo: 'https://...' }
    res.json({ logos: aggResult });
  } catch (err) {
    console.error('❌ Server error in GET /jobs/logos:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


module.exports = router;
