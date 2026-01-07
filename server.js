require('rootpath')();
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');

const errorHandler = require('_middleware/error-handler');
const chatRoutes = require('./routes/chat.routes');

const app = express();

/* =======================
   CORS (ONLY ONCE)
======================= */
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));

/* =======================
   BODY PARSERS
======================= */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());

/* =======================
   ROUTES
======================= */
app.use('/api', chatRoutes);
app.use('/accounts', require('./accounts/account.controller'));
app.use('/api-docs', require('./_helpers/swagger'));

/* =======================
   STATIC FILES
======================= */
app.use(express.static(path.join(__dirname, 'products')));

/* =======================
   ERROR HANDLER (LAST)
======================= */
app.use(errorHandler);

/* =======================
   SERVER
======================= */
const port = process.env.PORT || 4000;

app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
