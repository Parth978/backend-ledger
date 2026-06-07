require('dotenv/config');

const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = require('./src/app');
const connectToDB = require('./src/config/database');
const port = 3000;

connectToDB();
app.listen(port, () => {
    console.log(`Server started on port : ${port}`);
})

