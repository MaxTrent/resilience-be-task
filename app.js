var express = require('express');
var indexRouter = require('./routes/index');

var app = express();

app.use(express.json());
app.use('/', indexRouter);

app.use(function(req, res) {
  res.status(404).json({ error: true, message: 'Not found' });
});

app.use(function(err, req, res, next) {
  res.status(500).json({ error: true, message: 'Internal server error' });
});

module.exports = app;
