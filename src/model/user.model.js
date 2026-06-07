const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema({
    email : {
        type: String,
        required: [true, "Email is required"],
        trim: true,
        lowercase: true,
        match : [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Please Enter a valid Email"],
        unique : [true, "Email is already in use"]
    },
    name : {
        type: String,
        required: [true, "Name is required"],
    },
    password : {
        type: String, 
        required: [true, "Password is required"],
        minLength: [8, "Password is too short"],
        select: false
    },
    role: {
        type: String,
        enum: {
            values: ["admin", "user"],
            message: "Role must be either admin or user"
        },
        default: "user",
        immutable: true,
        select: false,
    }
},{
    timestamps: true
}
)

userSchema.pre('save', async function(){
    if(!this.isModified("password")){
        return;
    }

    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;
    
    return;
})

userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password, this.password)
}

const userModel = mongoose.model("users", userSchema);

module.exports = userModel;