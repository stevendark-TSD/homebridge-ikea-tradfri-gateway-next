"use strict";

var Path = require('path');

module.exports = function(homebridge) {

    if (typeof process.env.HOME !== 'string')
        throw new Error('The HOME environment variable must be defined.');

    // Load .env
    require('dotenv').config({path: Path.join(process.env.HOME, '.homebridge/.env')});

    homebridge.registerPlatform('homebridge-ikea-tradfri-gateway-next', 'Tradfri', require('./src/platform.js'));
};
