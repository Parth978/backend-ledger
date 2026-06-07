const express = require('express');
const transactionController = require('../controller/transaction.controller');
const {authMiddleware, authSystemMiddleware} = require('../middleware/auth.middleware');
const transactionRouter = express.Router();

transactionRouter.post('/create', authMiddleware, transactionController.createTransaction);
transactionRouter.post('/add-funds', authSystemMiddleware, transactionController.addFunds);
transactionRouter.post('/balance/:id', authMiddleware, transactionController.getBalance);

module.exports = transactionRouter;