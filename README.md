# homebridge-ikea-tradfri-gateway-next

Homebridge plugin for the IKEA Trådfri Gateway, for Homebridge 1.8+ and Homebridge 2.

This is a fork of [homebridge-ikea-tradfri-gateway](https://github.com/meg768/homebridge-ikea-tradfri-gateway)
by meg768, which is no longer supported by its author. Configuration and accessory
identities are unchanged, so existing HomeKit rooms, names and automations carry over.

There are several other npm modules that connect to the IKEA Trådfri Gateway.

-   [homebridge-tradfri-plugin](https://www.npmjs.com/package/homebridge-tradfri-plugin)
-   [homebridge-tradfri](https://www.npmjs.com/package/homebridge-tradfri)
-   [homebridge-ikea](https://www.npmjs.com/package/homebridge-ikea)

This plugin uses the npm module
[node-tradfri-client](https://www.npmjs.com/package/node-tradfri-client)
from
[alcalzone](https://www.npmjs.com/~alcalzone)
that does not require any other components to be installed and works on multiple
platforms.

## Installation

First, install Homebridge. See https://www.npmjs.com/package/homebridge
for more information.

Then install this plugin from GitHub. See "Moving from the original plugin" if you
already use homebridge-ikea-tradfri-gateway.

    $ npm install https://github.com/stevendark-TSD/homebridge-ikea-tradfri-gateway-next/archive/refs/heads/homebridge-2.tar.gz

Run it in your Homebridge storage folder, for example **/var/lib/homebridge**.

## Moving from the original plugin

1. Back up Homebridge.
2. Uninstall homebridge-ikea-tradfri-gateway, but **keep its configuration**. Both plugins
   register the same platform name, so they cannot be enabled together.
3. Install this plugin and restart Homebridge.

If **config.json** has a `plugins` list naming the old plugin, change that entry to
`homebridge-ikea-tradfri-gateway-next`. Do not add the new name to `disabledPlugins`; an old entry there is harmless.
Leave the `"platform"` value as it is, whether `Ikea Trådfri Gateway` or `Tradfri`: accessory identities depend on it.

## Configuration File

Configure your **~/.homebridge/config.json** with the following platform.

```json
{
    "bridge": {
        "name": "Trådfri",
        "username": "AA:22:3D:E3:CE:57",
        "port": 51826,
        "pin": "031-45-123"
    },

    "description": "This is an example configuration file",

    "platforms": [
        {
            "platform": "Ikea Trådfri Gateway",
            "name": "Ikea Trådfri Gateway",
            "securityCode" : "this-is-found-on-the-back-of-the-gateway",
            "expose": ["lightbulbs", "outlets", "blinds", "remotes", "airPurifiers", "shortcut-buttons"]
        }
    ]
}

```

> You can also only expose non-IKEA devices (which are not exposed to HomeKit with the native integration) with:  
> "expose: ["non-ikea-lightbulbs", "non-ikea-outlets", "non-ikea-blinds", "non-ikea-airPurifiers"]

This module auto detects the ip address of the IKEA gateway. If by
some reason you would like to access a specific gateway, merge the following into
**~/.homebridge/config.json**.

```javascript

{
    ...
    "platforms": [
        {
            ...
            "host": "ip-address-of-ikea-gateway"
        }
    ]
}

```

## What This Plugin Does

This plugin simply extracts all lightbulbs, outlets and blinds currently in use by the IKEA Trådfri
Gateway and exposes them to HomeKit and you have the ability to turn the
devices on or off. And, of course, you may change the device names and
group them into rooms on your iPhone or iPad.

The following IKEA devices are supported

- Standard white bulbs
- RGB bulbs
- Warm white bulbs with temperature control
- Outlets
- Blinds
- Remotes (including shortcut buttons)
- Air purifier (BETA)

After this, start **homebridge**, scan the presented code with your iPhone, and hopefully
you will se all you IKEA lightbulbs in your iPhone/iPad Home app.

## To Do

- Support motion sensors and remote controls if possible
- Handle reboot or connection break of gateway
- Refining purifier function

## Bugfixes/Updates

- 2026-12-31 - 1.3.1. Accepts both platform names used by the original plugin, `Ikea Trådfri Gateway` and `Tradfri`.
- 2026-12-31 - 1.3.0. Homebridge 2 support. Fixed crashes on battery updates from remotes and on failed gateway operations. Low battery status on blinds now updates the battery service. Removed the yow dependency.
- 2018-01-29 - Can now have accessories with the same name in the IKEA app
- 2018-02-04 - Updated to work with gateway version 1.3.14. The security code must now be present in **~/.homebrige/config.json**.
- 2019-01-19 - Added support for outlets.
- 2019-08-19 - Added support for blinds.
- 2019-08-25 - Added support for auto detecting the IKEA gateway. The **host** property in **~/.homebridge/config.json** is no longer required.
- 2019-11-27 - Added support for non IKEA devices. 
- 2021-05-30 - Updated dependencies in package.json
- 2022-11-13 - Added support for remotes and shortcut buttons for low battery notifications.
- 2022-11-24 - Added support for air purifiers.
- 2023-01-29 - Merge of conflicting pull requests.

## Useful Links

-   https://www.reddit.com/r/tradfri/
