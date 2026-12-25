# Boot animation Zircon

Three boot animations for DeadZone GamingPlus, as KernelSU Next modules.

Looking for the Redmi K20 Pro one? It's in [Boot-animation-K20-Pro](https://github.com/insaf0902/Boot-animation-K20-Pro).

> **Made for the Redmi Note 13 Pro+ 5G (zircon) on DeadZone GamingPlus (HyperOS 3, Android 16).**
> They are drawn for its 1220×2712 screen. On another phone or ROM they may show at the wrong size or not at all.

<table align="center">
<tr>
<th align="center">Three Monster (v1.2)</th>
<th align="center">⭐ RR style DeadZone (v2.1) ⭐<br>Recommended</th>
<th align="center">Ninja Spider (v1.3.1)</th>
</tr>
<tr>
<td align="center" valign="middle"><img src="screenshots/three-monster.jpg" width="200" alt="Red, green and purple cartoon monsters side by side on black"></td>
<td align="center" valign="middle"><img src="screenshots/rr-style-deadzone.jpg" width="320" alt="Purple phone on a dark red background, with a heartbeat line behind it and the DeadZone logo below"></td>
<td align="center" valign="middle"><img src="screenshots/ninja-spider.jpg" width="200" alt="Cartoon spider with an orange scarf in front of a purple moon, with webs on the screen"></td>
</tr>
<tr>
<td align="center" valign="top">Three little monsters pop up, jump and sneeze. With funny sounds.</td>
<td align="center" valign="top">The phone comes back to life: a flatline gets a heartbeat, then it opens up, powers on part by part and slams back together. With heartbeat and power-up sounds.</td>
<td align="center" valign="top">A ninja spider swings in and covers the screen in webs. Silent.</td>
</tr>
</table>

All three have been tested on a real Redmi Note 13 Pro+ 5G.

## Install

1. Download one zip from the [v2.1 release](../../releases/tag/v2.1).
2. Install it in KernelSU Next and reboot.
3. If the old animation still shows, reboot once more.

All three install as the same module, so installing one replaces the last.

- The sound plays once. HyperOS skips it on silent or Do Not Disturb.
- If your theme has its own boot animation, Android plays that one instead.

## Safety

- System files aren't changed. The module only covers the ROM's boot animation and startup sound while the phone is running.
- If a startup doesn't finish, the next one uses the original animation. If the phone gets stuck for more than 5 minutes, hold the power button for 10 to 15 seconds to restart it. This fallback has only been tested in simulation.
- Back up your phone before installing any module.

## Remove

Disable or remove the module and reboot. The original animation and sound come back.

## Build

Each folder in `source` has the code that draws the frames (`tools/render.js`, needs Playwright) and packs the module (`tools/build.py`). The DeadZone logo file isn't included, so `rr-style-deadzone` needs your own `tools/logo.png`.

## Credits

- The DeadZone name and logo belong to the DeadZone team. This is a fan-made project, not an official one.
- "RR style" means the red heartbeat mood was inspired by Resurrected Remix. It isn't connected to that project.
- Fonts: Orbitron and Chakra Petch, under the SIL Open Font License.
