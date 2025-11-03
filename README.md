# RepackDemoApp - Code Splitting Demo with Re.Pack

This is a demo application showcasing the **Code Splitting** feature of [Re.Pack](https://re-pack.dev) (React Native + Rspack bundler). This application demonstrates how to manually separate **local chunks** and **remote chunks**, with remote chunks being loaded on the **Native thread**.

## 📋 Table of Contents

- [Introduction](#introduction)
- [Features](#features)
- [Architecture](#architecture)
- [Configuration](#configuration)
- [Installation](#installation)
- [Usage](#usage)
- [Project Structure](#project-structure)

## 🎯 Introduction

### What is Code Splitting?

**Code Splitting** is a technique that allows you to split your application bundle into smaller chunks that can be loaded on-demand. Instead of downloading the entire application code upfront, you can load only the necessary code when it's actually needed. This approach offers:

- **Reduced Initial Bundle Size**: Faster app startup times
- **Better Performance**: Load code only when needed, reducing memory footprint
- **Independent Deployment**: Update parts of your app without redeploying the entire bundle

### What is Re.Pack?

**Re.Pack** is a powerful bundler for React Native that brings the full power of **Webpack** and **Rspack** to React Native development. Unlike Metro (the default React Native bundler), Re.Pack provides advanced features that enable sophisticated code splitting and microfrontend architectures.

**Re.Pack** supports both:
- **Webpack**: The battle-tested, feature-rich bundler with extensive plugin ecosystem
- **Rspack**: A fast Rust-based bundler that provides Webpack-compatible APIs with significantly better performance

### Problems Re.Pack Solves

1. **Large Bundle Sizes**: Traditional React Native apps bundle all code into a single file. Re.Pack enables code splitting to reduce initial bundle size dramatically.

2. **Slow App Updates**: Re.Pack enables **remote chunks** that can be updated instantly, offering more granular control than traditional OTA (Over-The-Air) update systems.

3. **Limited Modularity**: Re.Pack enables a **microfrontend architecture** where different teams can work on different features independently. Learn more about [Microfrontends with Re.Pack](https://re-pack.dev/docs/getting-started/microfrontends).

4. **Performance Issues**: Code splitting allows loading features on-demand, improving overall app performance.

### Microfrontend Architecture & OTA Replacement

Re.Pack enables a **microfrontend architecture** for React Native applications, allowing:
- Independent teams to develop and deploy features separately
- Granular updates without replacing the entire bundle (unlike traditional OTA solutions)
- Zero-downtime deployments with flexible rollback capabilities
- Native thread loading for optimal performance (especially Android)

For detailed information about microfrontends, use cases, Module Federation, limitations, and challenges, see the [official Re.Pack Microfrontends documentation](https://re-pack.dev/docs/getting-started/microfrontends).

### What This Demo Shows

This application demonstrates:

- **Manual Code Splitting**: Manually separating chunks into local and remote
- **Remote Chunk Loading**: Loading remote chunks from a server when needed
- **Native Thread Loading**: Remote chunks are loaded on the Native thread (Android) for optimal performance

## ✨ Features

### 1. Local Chunks vs Remote Chunks

The application demonstrates how to split code into two categories:

- **Local Chunks**: Bundled within the app, loaded from the filesystem
  - `src_ScreenA_tsx`: Screen A is loaded from local storage
  
- **Remote Chunks**: Hosted on a server, loaded dynamically when needed
  - `src_ScreenB_tsx`: Screen B is loaded from a remote server
  - `src_shared_ScreenD_tsx`: Screen D (shared component) is loaded from a remote server

### 2. Dynamic Imports with React.lazy()

The application uses `React.lazy()` to lazy load screens:

```typescript
const ScreenA = React.lazy(() => import('./src/ScreenA'));
const ScreenB = React.lazy(() => import('./src/ScreenB'));
```

### 3. Remote Chunk Loading on Native Thread

Re.Pack automatically handles loading remote chunks on the Native thread (especially for Android), providing:
- No JavaScript thread blocking
- Better performance
- Caching and offline support

## 🏗️ Architecture

### Build Process

1. **Rspack Configuration** (`rspack.config.mjs`):
   - Uses `RepackPlugin` with `extraChunks` to define local and remote chunks
   - Local chunks are built to `build/generated/{platform}/`
   - Remote chunks are built to `build/outputs/{platform}/remote/`

2. **Chunk Resolution** (`index.js`):
   - `ScriptManager` manages chunk resolution and loading
   - Local chunks: uses `Script.getFileSystemURL()`
   - Remote chunks: uses `Script.getRemoteURL()` (loads on native thread)

3. **Remote Server** (`remote-server.js`):
   - Simple HTTP server to serve remote chunks
   - Supports CORS and simulates network delay for testing

### Flow

```
App Start
    ↓
User clicks "Open Screen A" → Load local chunk (instant)
User clicks "Open Screen B" → Load remote chunk (from server, on native thread)
```

## ⚙️ Configuration

### `app.json`

This file contains the configuration for local and remote chunks:

```json
{
  "localChunks": [
    "src_ScreenA_tsx"
  ],
  "remoteChunks": [
    "src_ScreenB_tsx",
    "src_shared_ScreenD_tsx"
  ],
  "remoteChunkPort": 9000,
  "remoteChunkUrl": "http://192.168.150.240"
}
```

### `rspack.config.mjs`

Rspack configuration with RepackPlugin:

```javascript
extraChunks: [
  {
    include: appJson.localChunks,
    type: 'local',
  },
  {
    include: appJson.remoteChunks,
    type: 'remote',
    outputPath: path.join('build/outputs', platform, 'remote'),
  },
]
```

## 🚀 Installation

### Requirements

- Node.js >= 18
- React Native CLI
- iOS: Xcode and CocoaPods
- Android: Android Studio and JDK

### Step 1: Clone and install dependencies

```bash
cd host
yarn install
```

### Step 2: Install iOS dependencies (if building for iOS)

```bash
cd ios
pod install
cd ..
```

### Step 3: Build bundles

Build all bundles for production:

```bash
yarn bundle:all
```

Or build separately for each platform:

```bash
# iOS
yarn bundle:ios

# Android
yarn bundle:android
```

## 📱 Usage

### Development Mode

1. **Start Metro bundler**:
   ```bash
   yarn start
   ```

2. **Start remote server** (in another terminal):
   ```bash
   yarn serve
   ```
   This command will:
   - Automatically update the IP address in `app.json`
   - Start an HTTP server on port 9000 to serve remote chunks

3. **Run app**:
   ```bash
   # iOS
   yarn ios
   
   # Android
   yarn android
   ```

### Production Mode

1. **Build bundles**:
   ```bash
   yarn bundle:all
   ```

2. **Update IP and start server**:
   ```bash
   yarn serve
   ```

3. **Build and run app**:
   ```bash
   # iOS
   yarn ios
   
   # Android
   yarn android
   ```

### Testing Remote Chunks

1. Open the app
2. Click "Open Screen A" → Screen A loads instantly (local chunk)
3. Click "Open Screen B" → Screen B loads from server (remote chunk, with 2s delay for demo)
4. In the console, you'll see logs about resolving and loading chunks

## 📁 Project Structure

```
host/
├── src/
│   ├── ScreenA.tsx          # Local chunk
│   ├── ScreenB.tsx          # Remote chunk (lazy loads ScreenD)
│   └── shared/
│       ├── ScreenC.tsx      # Shared component (local)
│       └── ScreenD.tsx      # Remote chunk
├── build/
│   ├── generated/           # Local chunks (build output)
│   └── outputs/             # Remote chunks (server files)
│       ├── ios/
│       │   ├── index.bundle
│       │   └── remote/      # Remote chunks for iOS
│       └── android/
│           ├── index.bundle
│           └── remote/      # Remote chunks for Android
├── rspack.config.mjs        # Rspack configuration
├── index.js                 # Entry point with ScriptManager setup
├── remote-server.js         # HTTP server for remote chunks
├── update-ip.js             # Script to automatically update IP
└── app.json                 # Chunk configuration
```

## 🔍 Technical Details

### ScriptManager Resolution

In `index.js`, ScriptManager is configured to resolve chunks:

- **Development**: All chunks load from Metro dev server
- **Production Local**: Load from filesystem (`Script.getFileSystemURL()`)
- **Production Remote**: Load from HTTP server (`Script.getRemoteURL()`)

### Native Thread Loading

When using `Script.getRemoteURL()`, Re.Pack will:
- **Android**: Load chunk on Native thread (background thread), doesn't block JS thread
- **iOS**: Load chunk on background thread
- Automatically cache chunks to avoid reloading

### Chunk Naming

Rspack automatically generates chunk names based on file paths:
- `src/ScreenA.tsx` → `src_ScreenA_tsx.chunk.bundle`
- `src/ScreenB.tsx` → `src_ScreenB_tsx.chunk.bundle`

## 📝 Notes

- Remote chunks must be hosted on a server with CORS enabled
- In production, consider using a CDN or cloud storage for remote chunks
- The IP address in `app.json` will be automatically updated when running `yarn serve`
- Network delay is simulated in `remote-server.js` (2 seconds) to demonstrate loading state

## 🔗 References

- [Re.Pack Documentation](https://re-pack.dev)
- [Re.Pack Code Splitting Guide](https://re-pack.dev/docs/guides/code-splitting)
- [React.lazy() Documentation](https://react.dev/reference/react/lazy)

## 📄 License

MIT
