require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const mongoUrl = process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/aixcyber';
mongoose.connect(mongoUrl, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/assets', require('./routes/assets'));
app.use('/api/transfers', require('./routes/transfers'));
app.use('/api/risk', require('./routes/risk'));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server listening on ${port}`));
