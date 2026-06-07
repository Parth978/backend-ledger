const { default: mongoose } = require("mongoose");

const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        required: [true, "From Account is Required"],
        index: true,
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        required: [true, "To Account is Required"],
        index: true,
    },
    status: {
        type: String,
        enum: {
            values: ["PENDING", "COMPLETED", "FAILED"],
            required: [true, "Status is required"],
            default: "PENDING",
        }
    },
    amount: {
        type: Number,
        required: [true, "Please enter a valid transaction amount"],
    },
    idempotencyKey: {
        type: String,
        required: [true, "Idempotency Key is Required"],
        index: true,
        unique: true,
    }
}, {
    timestamps: true,
})

const transactionModel = mongoose.model('transaction', transactionSchema);

module.exports = transactionModel;