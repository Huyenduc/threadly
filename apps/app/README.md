# Threadly Mobile App

Expo/React Native mobile application for Threadly.

## Requirements

- Node.js 18+
- pnpm 9
- Android Studio for Android development
- Xcode for iOS development (macOS only)
- Expo account for EAS builds

> Threadly uses native modules and does not support Expo Go. Use a development build or compile the app locally.

## Install

Run from the repository root:

```sh
corepack enable
pnpm install
```

## Start

Start the Expo development server:

```sh
pnpm --filter @threadly/app start
```

Start Metro for an installed development build:

```sh
pnpm --filter @threadly/app exec expo start --dev-client
```

Clear the Metro cache when necessary:

```sh
pnpm --filter @threadly/app exec expo start --clear
```

## Local Build

Compile and run on Android:

```sh
pnpm --filter @threadly/app run:android
```

Compile and run on iOS:

```sh
pnpm --filter @threadly/app run:ios
```

The Firebase configuration files must exist before building:

```text
credentials/dev/google-services.json
credentials/dev/GoogleService-Info.plist
```

## EAS Build

Log in to Expo:

```sh
pnpm --filter @threadly/app exec eas login
```

### Development

```sh
pnpm --filter @threadly/app exec eas build --platform android --profile development
pnpm --filter @threadly/app exec eas build --platform ios --profile development
```

iOS Simulator:

```sh
pnpm --filter @threadly/app exec eas build --platform ios --profile development-simulator
```

### Preview

```sh
pnpm --filter @threadly/app exec eas build --platform all --profile preview
```

### Production

```sh
pnpm --filter @threadly/app exec eas build --platform android --profile production
pnpm --filter @threadly/app exec eas build --platform ios --profile production
```
## Build an Android APK locally

From the app workspace, build a release APK with Gradle:

```bash
cd apps/app
cd android
./gradlew assembleRelease
```

The APK is written to
`apps/app/android/app/build/outputs/apk/release/app-release.apk`.