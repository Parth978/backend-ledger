const transactionModel = require('../model/transaction.model');
const ledgerModel = require('../model/ledger.model');
const accountModel = require('../model/account.model');
const mongoose = require('mongoose');
const mailService = require('../service/email.service');
const crypto = require('node:crypto');


async function createTransaction(req, res) {
    const { fromAccount, toAccount, amount } = req.body;
    const idempotencyKey = crypto.randomUUID();

    // validate request body
    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            status: "Failed",
            message: "All fields are required"
        })
    }

    // Validate accounts
    const fromAccountDetails = await accountModel.findById(fromAccount);
    const toAccountDetails = await accountModel.findById(toAccount);

    console.log(fromAccountDetails + " " + toAccountDetails);
    if (!fromAccountDetails || !toAccountDetails) {
        return res.status(400).json({
            status: "Failed",
            message: "Account not found"
        })
    }

    // Validate idempotency key
    const isTransactionExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    });

    if (isTransactionExists) {
        if (isTransactionExists.status === "COMPLETED") {
            return res.status(200).json({
                status: "Success",
                message: "Transaction already completed"
            })
        }
        if (isTransactionExists.status === "FAILED") {
            return res.status(200).json({
                status: "Failed",
                message: "Transaction already failed"
            })
        }
        if (isTransactionExists.status === "PENDING") {
            return res.status(200).json({
                status: "Success",
                message: "Transaction already in progress"
            })
        }
    }

    //Validate Account Status
    if (fromAccountDetails.status !== "ACTIVE" || toAccountDetails.status !== "ACTIVE") {
        return res.status(400).json({
            status: "Failed",
            message: "Account is not active"
        })
    }

    //Validate Account Balance
    const fromAccountBalance = await fromAccountDetails.getAccountBalance();
    const toAccountBalance = await toAccountDetails.getAccountBalance();
    if (fromAccountBalance < amount) {
        return res.status(400).json({
            status: "Failed",
            message: "Insufficient balance"
        })
    }
    if (toAccountBalance + amount > 1000000000) {
        return res.status(400).json({
            status: "Failed",
            message: "Account balance limit exceeded"
        })
    }

    //create transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = new transactionModel({
            fromAccount: fromAccountDetails._id,
            toAccount: toAccountDetails._id,
            amount: amount,
            idempotencyKey: idempotencyKey
        });

    const ledger = await ledgerModel.create([
        {
            account: fromAccountDetails._id,
            amount: amount,
            type: "debit",
            transaction: transaction._id
        },
        {
            account: toAccountDetails._id,
            amount: amount,
            type: "credit",
            transaction: transaction._id
        }
    ], { session, ordered: true });

    transaction.status = "COMPLETED";
    await transaction.save({ session });

    await session.commitTransaction();
    await session.endSession();

    await mailService.sendTransactionMail(req.user.email, transaction._id, amount, "COMPLETED", "debit", fromAccountDetails._id);
    return res.status(200).json({
        status: "Success",
        message: "Transaction created successfully"
    })
}

async function addFunds(req, res) {
    const user = req.user;
    const { toAccount, amount } = req.body;
    const idempotencyKey = crypto.randomUUID();

    //Verify Account and Amount
    if (!toAccount || !amount) {
        return res.status(422).json({
            status: "Failed",
            message: "Please enter a valid Account and Amount",
        })
    }

    //Validate Idempotency Key
    const isTransactionExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    });

    if (isTransactionExists) {
        if (isTransactionExists.status === "COMPLETED") {
            return res.status(200).json({
                status: "Success",
                message: "Transaction already completed"
            })
        }
        if (isTransactionExists.status === "FAILED") {
            return res.status(200).json({
                status: "Failed",
                message: "Transaction already failed"
            })
        }
        if (isTransactionExists.status === "PENDING") {
            return res.status(200).json({
                status: "Success",
                message: "Transaction already in progress"
            })
        }
    }

    console.log(toAccount);
    const toAccountDetails = await accountModel.findById(toAccount);
    console.log(toAccountDetails);
    if (!toAccountDetails) {
        return res.status(400).json({
            status: "Failed",
            message: "Account not found"
        })
    }

    //Validate System Account
    console.log(user);
    const systemAccount = await accountModel.findOne({
        user: user._id,
    })
    console.log(systemAccount);

    if (!systemAccount) {
        return res.status(400).json({
            status: "Failed",
            message: "Account not found"
        })
    }

    //create transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = new transactionModel(
        {
            fromAccount: systemAccount._id,
            toAccount: toAccountDetails._id,
            amount: amount,
            idempotencyKey: idempotencyKey
        });

    const ledger = await ledgerModel.create([
        {
            account: systemAccount._id,
            amount: amount,
            type: "debit",
            transaction: transaction._id
        },
        {
            account: toAccountDetails._id,
            amount: amount,
            type: "credit",
            transaction: transaction._id
        }
    ], { session, ordered: true });

    transaction.status = "COMPLETED";
    await transaction.save({ session });

    await session.commitTransaction();
    await session.endSession();

    await mailService.sendTransactionMail(req.user.email, transaction._id, amount, "COMPLETED", "debit", systemAccount._id);
    return res.status(200).json({
        status: "Success",
        message: "Transaction created successfully"
    })
}

async function getBalance(req, res){
    const accountId = req.params.id ;
    
    if(!accountId){
        return res.status(422).json({
            status : "Failed",
            message: "Please enter a valid account id"
        })
    }

    const account = await accountModel.findOne({
        _id: accountId,
    });

    if(!account){
        return res.status(422).json({
            status : "Failed",
            message: "Account with id not found"
        })
    }

    const balance = await account.getAccountBalance();

    return res.status(200).json({
        status : "success",
        message : {
            balance,
        }
    })
}

module.exports = {
    createTransaction,
    addFunds,
    getBalance
}