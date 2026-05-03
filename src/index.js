require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const apiRoutes = require('./routes/api.routes');
const workflowRoutes = require('./routes/workflow.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.static('public'));

app.use('/api', apiRoutes);
app.use('/workflows', workflowRoutes);

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.listen(PORT, () => {
  console.log(`Post-Bot SaaS system running on port ${PORT}`);
});
