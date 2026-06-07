const userModel = require('../model/user.model');
const jwt = require('jsonwebtoken');

const authMiddleware = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization.split(" ")[1];
    const decoded = jwt.decode(token);

    console.log(decoded);

    const user = await userModel.findById(decoded.id);
    if(!user){
        return res.status(401).json({
            status: "Failed",
            message: "User not found"
        })
    }

    req.user = user;
    next();
}

const authSystemMiddleware = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization.split(" ")[1];
    if(!token){
        return res.status(401).json({
            status: "Failed",
            message: "Unauthorized Access"
        })
    }

    const decoded = jwt.decode(token);

    const user = await userModel.findById(decoded.id).select({ role : 1});
    console.log(user);
    if(!user || user.role != 'admin'){
        return res.status(401).json({
            status: "Failed",
            message: "User do not have admin access"
        })
    }

    req.user = user;
    next();
}

module.exports = {
    authMiddleware,
    authSystemMiddleware
}