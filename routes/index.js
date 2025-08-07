const express = require('express');
const router = express.Router();
const ReqlineParser = require('../lib/reqline-parser');

router.post('/', async function(req, res, next) {
  const { reqline } = req.body;
  
  if (!reqline) {
    return res.status(400).json({
      error: true,
      message: 'Missing reqline parameter'
    });
  }

  const parser = new ReqlineParser();
  
  try {
    console.log('Received reqline request:', reqline);
    
    const parsed = parser.parse(reqline);
    const result = await parser.execute(parsed);
    
    console.log('Request successful, returning response');
    res.json(result);
  } catch (error) {
    console.log('Request failed with error:', error.message);
    
    res.status(400).json({
      error: true,
      message: error.message
    });
  }
});

module.exports = router;
