const express = require('express');
const cookieParser = require('cookie-parser');

const app = express();
app.use(express.json());
app.use(cookieParser());

const authRouter = require('./router/auth.router');
const accountRouter = require('./router/account.router');
const transactionRouter = require('./router/transaction.router');


app.use('/api/auth', authRouter);
app.use('/api/account', accountRouter);
app.use('/api/transaction', transactionRouter);

module.exports = app;