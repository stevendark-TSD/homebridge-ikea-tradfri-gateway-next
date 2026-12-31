"use strict";

// Runs the plugin's accessories against the HAP library used by Homebridge 2,
// with only the IKEA gateway simulated. Run with: npm test

const test = require('node:test');
const assert = require('node:assert');
const { EventEmitter } = require('node:events');

const Ikea = require('node-tradfri-client');
const Platform = require('../src/platform.js');

const T = Ikea.AccessoryTypes;

function info(battery) {
    return { manufacturer: 'IKEA of Sweden', modelNumber: 'Test', firmwareVersion: '1.0.0', battery };
}

function devices() {
    const list = [
        { instanceId: 1, name: 'Remote', type: T.remote, deviceInfo: info(60), switchList: [{}] },
        { instanceId: 2, name: 'No battery', type: T.remote, deviceInfo: info(undefined), switchList: [{}] },
        { instanceId: 3, name: 'Blind', type: T.blind, deviceInfo: info(55), blindList: [{ position: 40 }] },
        { instanceId: 4, name: 'White', type: T.lightbulb, deviceInfo: info(), lightList: [{ _spectrum: 'none', onOff: true, dimmer: 70 }] },
        { instanceId: 5, name: 'Warm', type: T.lightbulb, deviceInfo: info(), lightList: [{ _spectrum: 'white', onOff: true, dimmer: 70, colorTemperature: 30 }] },
        { instanceId: 6, name: 'Colour', type: T.lightbulb, deviceInfo: info(), lightList: [{ _spectrum: 'rgb', onOff: true, dimmer: 70, color: 'f1e0b5' }] },
        { instanceId: 7, name: 'Outlet', type: T.plug, deviceInfo: info(), plugList: [{ onOff: false }] },
        { instanceId: 8, name: 'Purifier', type: T.airPurifier, deviceInfo: info(), airPurifierList: [{ fanMode: 1, fanSpeed: 10, airQuality: 12, controlsLocked: false }] }
    ];
    return Object.fromEntries(list.map((device) => [device.instanceId, Object.assign({ alive: true }, device)]));
}

async function createPlatform(operate) {
    const hap = await import('@homebridge/hap-nodejs');
    const homebridge = Object.assign(new EventEmitter(), { hap: { Service: hap.Service, Characteristic: hap.Characteristic, uuid: hap.uuid } });
    const log = Object.assign(() => {}, { debug: () => {} });
    const platform = new Platform(log, { securityCode: 'x' }, homebridge);

    platform.gateway = { devices: devices() };
    for (const name of ['operateLight', 'operatePlug', 'operateBlind', 'operateAirPurifier'])
        platform.gateway[name] = operate || (() => Promise.resolve(true));

    await platform.setup();
    return { platform, hap };
}

function battery(platform, hap, id) {
    const service = platform.devices[id].getServices().find((item) => item.UUID === hap.Service.Battery.UUID);
    return {
        level: service.getCharacteristic(hap.Characteristic.BatteryLevel).value,
        low: service.getCharacteristic(hap.Characteristic.StatusLowBattery).value
    };
}

test('accepts both platform names used by the original plugin', () => {
    const names = [];
    process.env.HOME = process.env.HOME || '.';
    require('../index.js')({ registerPlatform: (plugin, name) => names.push(name) });
    assert.deepStrictEqual(names, ['Ikea Trådfri Gateway', 'Tradfri']);
});

test('creates an accessory for every device type', async () => {
    const { platform } = await createPlatform();
    assert.strictEqual(Object.keys(platform.devices).length, 8);
});

test('accessory identity stays tied to the gateway device id', async () => {
    const { platform, hap } = await createPlatform();
    for (const id in platform.devices)
        assert.strictEqual(platform.devices[id].uuid_base, hap.uuid.generate(id));
});

test('device updates reach the battery service', async () => {
    const { platform, hap } = await createPlatform();
    assert.deepStrictEqual(battery(platform, hap, 1), { level: 60, low: 0 });

    for (const id in platform.gateway.devices) {
        const device = platform.gateway.devices[id];
        if (device.deviceInfo.battery)
            device.deviceInfo.battery = 5;
        platform.deviceUpdated(device);
    }

    assert.deepStrictEqual(battery(platform, hap, 1), { level: 5, low: 1 });
    assert.deepStrictEqual(battery(platform, hap, 2), { level: 0, low: 0 });
    assert.deepStrictEqual(battery(platform, hap, 3), { level: 5, low: 1 });
});

test('failed gateway operations are reported, not thrown', async () => {
    const { platform } = await createPlatform(() => Promise.reject(new Error('offline')));
    const d = platform.devices;
    const operations = [
        (cb) => d[3].setTargetPosition(50, cb), (cb) => d[4].setPower(true, cb), (cb) => d[4].setBrightness(50, cb),
        (cb) => d[5].setColorTemperature(300, cb), (cb) => d[7].setPower(true, cb), (cb) => d[8].setPower(0, cb),
        (cb) => d[8].setSpeed(0, 50, cb), (cb) => d[8].setControlLock(1, cb)
    ];
    for (const operation of operations)
        assert.match((await new Promise(operation)).message, /offline/);
});
