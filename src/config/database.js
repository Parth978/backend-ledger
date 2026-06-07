const mongoose = require('mongoose');

function connectToDB(){
    mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Server Connect to Database"))
    .catch((err) => {
        console.log(err);
        process.exit(1);
    })
}

module.exports = connectToDB;