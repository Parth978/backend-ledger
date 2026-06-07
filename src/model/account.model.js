const mongoose = require('mongoose');
const ledgerModel = require('../model/ledger.model');

const accountSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: [true, "Account must be associated with a user"],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ["ACTIVE", "CLOSE", "FROZEN"],
        },
        default: ["ACTIVE"]
    },
    currency: {
        type: String,
        required: [true, "Valid type of currency is required"],
        default: "INR"
    }
}, {
    timestamps: true
})

accountSchema.index({ user: 1, status: 1 });

accountSchema.methods.getAccountBalance = async function (){
    const balance = await ledgerModel.aggregate([
        {
            $match: {
                account: this._id,
            }
        },
        {
            $group: {
                _id: null,
                totalDebit: {
                    $sum: {
                        $cond: {
                            if: { $eq: ["$type", "debit"] },
                            then: "$amount",
                            else: 0,
                        }
                    }
                },
                totalCredit: {
                    $sum: {
                        $cond: {
                            if: { $eq: ["$type", "credit"] },
                            then: "$amount",
                            else: 0,
                        }
                    }
                }
            }
        }, {
            $project: {
                _id: 0,
                balance: {
                    $subtract: ["$totalCredit", "$totalDebit"]
                }
            }
        }
    ]);
    return balance[0]?.balance || 0;
}
const accountModel = mongoose.model("account", accountSchema);

module.exports = accountModel;