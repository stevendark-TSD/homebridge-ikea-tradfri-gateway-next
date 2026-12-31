"use strict";
var Device   = require('./device.js');

module.exports = class Remote extends Device {

    constructor(platform, device) {
        super(platform, device);

        this.enableBattery();
    }

    deviceChanged(device) {
        super.deviceChanged();
        this.updateBatteryLevel();
    }
};
