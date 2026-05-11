const dotenv = require('dotenv');
dotenv.config();
console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Defined (Starts with ' + process.env.DATABASE_URL.substring(0, 10) + '...)' : 'Undefined');
