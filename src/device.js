"use strict";

var Accessory  = require('./accessory.js');


module.exports = class Device extends Accessory {

    constructor(platform, device) {

        super(platform, device.name, device.instanceId);

        this.device = device;

        this.addAccessoryInformation();
    }

    deviceChanged() {
    }

    // Battery service shared by remotes and blinds.
    enableBattery() {
        // Homebridge 2 removed the old BatteryService alias. Both names refer to
        // the same HomeKit service type, so existing accessories are unaffected.
        var BatteryService = this.Service.Battery || this.Service.BatteryService;

        this.lowBatteryLimit = this.platform.config.lowBatteryLimit || 10;
        this.battery = new BatteryService(`${this.name} Battery`);
        this.addService('battery', this.battery);

        var batteryLevel = this.battery.getCharacteristic(this.Characteristic.BatteryLevel);
        batteryLevel.on('get', (callback) => {
            callback(null, this.batteryLevel);
        });

        var lowBatteryStatus = this.battery.getCharacteristic(this.Characteristic.StatusLowBattery);
        lowBatteryStatus.on('get', (callback) => {
            callback(null, this.getLowBatteryStatus());
        });

        // Until the gateway reports a level, use the HomeKit default
        this.batteryLevel = batteryLevel.value;
        this.updateBatteryLevel();
    }

    getLowBatteryStatus() {
        var known = typeof this.device.deviceInfo.battery === 'number';
        return known && this.batteryLevel <= this.lowBatteryLimit ? 1 : 0;
    }

    updateBatteryLevel() {
        var level = this.device.deviceInfo.battery;

        // Some devices never report a battery level
        if (typeof level !== 'number')
            return;

        this.batteryLevel = level;
        this.log('Updating battery level to %s on \'%s\'', this.batteryLevel, this.name);
        this.battery.updateCharacteristic(this.Characteristic.BatteryLevel, this.batteryLevel);
        this.battery.updateCharacteristic(this.Characteristic.StatusLowBattery, this.getLowBatteryStatus());
    }

    // Reports a failed gateway operation to HomeKit. Without this the request
    // hangs, or the unhandled rejection takes the whole Homebridge process down.
    operationFailed(error, callback) {
        this.log('Operation failed on \'%s\':', this.name, error);

        if (callback)
            callback(error instanceof Error ? error : new Error(String(error)));
    }

    getManufacturer() {
        return this.device.deviceInfo.manufacturer;
    }

    getModel() {
        return this.device.deviceInfo.modelNumber;
    }

    getFirmwareVersion() {
        return this.device.deviceInfo.firmwareVersion;
    }

};
