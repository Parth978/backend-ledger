const express = require('express');
const {authMiddleware} = require('../middleware/auth.middleware');
const accountController = require('../controller/account.controller');

const accountRouter = express.Router();


accountRouter.post('/createAccount', authMiddleware, accountController.createAccount);
module.exports = accountRouter;