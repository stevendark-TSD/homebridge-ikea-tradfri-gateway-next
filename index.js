"use strict";

var Path = require('path');

module.exports = function(homebridge) {

    if (typeof process.env.HOME !== 'string')
        throw new Error('The HOME environment variable must be defined.');

    // Load .env
    require('dotenv').config({path: Path.join(process.env.HOME, '.homebridge/.env')});

    // The original plugin used 'Ikea Trådfri Gateway' on npm (up to 1.2.39) and 'Tradfri' in
    // later, unpublished source. Homebridge derives accessory identities from the name used
    // in config.json, so accept both and never require an existing config to change.
    ['Ikea Trådfri Gateway', 'Tradfri'].forEach((name) => {
        homebridge.registerPlatform('homebridge-ikea-tradfri-gateway-next', name, require('./src/platform.js'));
    });
};
