const { default: mongoose } = require("mongoose");

const ledgerSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        required: [true, "Account is required"],
        index: true,
        immutable: true,
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "transaction",
        required: [true, "Transaction is required"],
        index: true,
        immutable: true,
    },
    amount: {
        type: Number,
        required: [true, "Amount is required"],
        min: [0, "Amount must be greater than 0"],
        max: [1000000000, "Amount must be less than 1000000000"],
        validate: {
            validator: function (value) {
                return value > 0;
            },
        }
    },
    type: {
        type: String,
        enum: {
            values: ["credit", "debit"],
            message: "Type must be either credit or debit"
        },
        required: [true, "Type is required"],
        index: true,
        immutable: true,
    }
}, {
    timestamps: true
})

function preventLedgerModification(){
    throw new Error("Cannot modify ledger");
}

ledgerSchema.pre("findOneAndUpdate", preventLedgerModification);
ledgerSchema.pre("updateMany", preventLedgerModification);
ledgerSchema.pre("updateOne", preventLedgerModification);
ledgerSchema.pre("update", preventLedgerModification);
ledgerSchema.pre("deleteOne", preventLedgerModification);
ledgerSchema.pre("deleteMany", preventLedgerModification);
ledgerSchema.pre("delete", preventLedgerModification);
ledgerSchema.pre("remove", preventLedgerModification);


const ledgerModel = mongoose.model("ledger", ledgerSchema);
module.exports = ledgerModel;