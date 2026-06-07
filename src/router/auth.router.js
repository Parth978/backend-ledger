const { Router } = require('express');
const authController = require('../controller/auth.controller');

const authRouter = Router();


authRouter.post('/register', authController.registerUser);
authRouter.post('/login', authController.login);

module.exports = authRouter;