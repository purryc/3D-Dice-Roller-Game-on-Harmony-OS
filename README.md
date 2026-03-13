# 3D Dice Roller Game on HarmonyOS

A production-ready 3D dice roller built with React, Three.js, and Cannon physics, then wrapped as a HarmonyOS tablet app with ArkTS + Web.

## Preview

![HarmonyOS demo](./media/dice-roller-harmony-demo.gif)

![HarmonyOS screenshot](./media/dice-roller-harmony-screenshot.png)

## Stack

- React 19 + TypeScript
- Three.js with React Three Fiber
- `@react-three/cannon` physics
- Tailwind CSS
- HarmonyOS Stage model wrapper with ArkTS `Web`

## Features

- 1 to 6 dice with real-time reset
- 3D physics collision and shadow rendering
- Accurate top-face scoring
- Total score overlay
- Button-triggered rolling
- Native shake support on HarmonyOS tablet via accelerometer
- Offline local asset loading inside HarmonyOS `rawfile`

## Web Development

1. Install dependencies:
   `npm install`
2. Start dev server:
   `npm run dev`
3. Build web bundle:
   `npm run build`

## HarmonyOS Build

The repo includes a self-contained HarmonyOS project in [harmony](./harmony).

1. Build and sync the local web bundle into the Harmony wrapper:
   `npm run prepare:harmony`
2. Build the Harmony app directly:
   `npm run build:harmony-app`
3. Or open `harmony/` in DevEco Studio and run the `entry` module.

The default CLI build is unsigned. To install on a real device, configure a debug signature in DevEco Studio for the `harmony/` project.

By default, `npm run build:harmony-app` targets the in-repo `harmony/` project.
To build into another DevEco-generated project, override the target path:

`HARMONY_PROJECT_DIR=/absolute/path/to/your/project npm run build:harmony-app`

## Repo Notes

- The Harmony wrapper avoids `rawfile` CORS issues by inlining built CSS and JS into a single local `index.html` during sync.
- The Harmony tablet shell code lives under [harmony/entry/src/main/ets](./harmony/entry/src/main/ets).
- Media assets for the README live under [media](./media).
