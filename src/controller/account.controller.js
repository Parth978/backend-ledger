const accountModel = require('../model/account.model');

async function createAccount(req, res){
    const user = req.user;
    
    const account = await accountModel.create({
        user: user._id,
    })

    res.status(201).json({
        status: "SUCCESS",
        account,
    })
} 

module.exports = {
    createAccount
}