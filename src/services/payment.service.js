const Openpay = require('openpay');
require('dotenv').config();

const merchantId = process.env.OPENPAY_MERCHANT_ID;
const privateKey = process.env.OPENPAY_PRIVATE_KEY;


const openpay = new Openpay(merchantId, privateKey, false);

module.exports = openpay;