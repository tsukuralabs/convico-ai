# Convico AI — Interactive Story Reader

## VIDEOS ---> assets.

A React Native interactive storytelling app where users can explore stories, chat with characters, make decisions, and continue their playthroughs across sessions.

Built with **React Native 0.84.1, TypeScript, Redux Toolkit, OP-SQLite, and Express.js**.

## Features

### 1. Story Discovery
- Browse 6 interactive stories in a two-column poster grid.
- View story cover art.
- Pull to refresh the story list.
- Handle offline and empty states.
- Start a new playthrough or resume an existing session.

### 2. Interactive Story Reader
- Each story includes a narrator and 3 distinct characters.
- Responses stream live using Server-Sent Events (SSE).
- Display the currently active speaker with a pulsing indicator.
- Support custom actions and 1–3 branching choices per scene.
- Stop and safely retry interrupted responses.
- Preserve scroll position and handle keyboard interactions.
- Switch between 5 streaming modes to test different scenarios.

### 3. Session Library
- Create a unique `sessionId` for every playthrough.
- Save conversations, scenes, choices, and unsent drafts locally.
- Restore sessions after restarting the app.
- Delete sessions with confirmation.
- Keep data isolated between different playthroughs.

### 4. Performance Testing
- Dedicated screen with 500 test messages.
- Uses Shopify FlashList v2 for efficient rendering.
- Memoized message components for smoother scrolling.

---

## Tech Stack

| Area | Technologies |
|---|---|
| Mobile | React Native 0.84.1, TypeScript |
| State Management | Redux Toolkit, Listener Middleware |
| Navigation | React Navigation |
| Local Database | OP-SQLite |
| Lists | Shopify FlashList v2 |
| Animations | Reanimated 4 |
| Networking | Axios, Server-Sent Events |
| Backend | Node.js, Express.js |
| Testing | Jest, React Native Testing Library |

---

## Project Structure

```text
convico-ai/
├── README.md
│
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── screens/
│       │   └── hooks/
│       ├── components/
│       ├── services/
│       ├── store/
│       └── ...
│
└── backend/
    └── server.js
```

**Frontend responsibilities:**
- `app/` — Application screens and custom hooks.
- `components/` — Reusable UI components.
- `services/` — API communication and database operations.
- `store/` — Redux slices and persistence middleware.

**Backend:** Express mock server responsible for story data and simulated SSE responses.

---

## Architecture

The application separates UI, state management, networking, and local persistence.

```mermaid
flowchart TD
    UI["Screens & Components"]
    Hooks["Custom Hooks"]
    Redux["Redux Toolkit"]
    API["Axios / SSE Client"]
    Server["Express Mock Server"]
    Middleware["Listener Middleware"]
    DB["OP-SQLite"]

    UI --> Hooks
    UI <--> Redux
    Hooks --> API
    API <--> Server
    Redux --> Middleware
    Middleware --> DB
    DB --> Redux
```

---

## Important Engineering Decisions

### 1. Reliable SSE Streaming
- Validate `sessionId` and `turnId` to ignore stale events.
- Deduplicate events using `eventId`, with a maximum cache of 1,000 IDs.
- Add a 6-second watchdog for interrupted streams.
- Prevent accidental duplicate sends with a 450ms cooldown.
- Retry responses in place instead of creating duplicate turns.

### 2. Local Persistence & Recovery
- Use Redux Listener Middleware to handle database side effects.
- Debounce draft saves by 250ms.
- Persist scenes, choices, sessions, and drafts to OP-SQLite.
- Use SQLite `ON DELETE CASCADE` for related records.
- Restore interrupted streaming scenes as `stopped` after app relaunch.

### 3. Session Isolation
Every playthrough has its own `sessionId`.

Scenes, choices, drafts, errors, active speakers, and streaming states are maintained independently to prevent data from different sessions from mixing.

### 4. Background & Keyboard Handling
- Stop active streams when the app moves to the background.
- Flush pending drafts immediately.
- Measure keyboard-driven layout changes to prevent double padding and incorrect input positioning on Android.

### 5. Smooth Rendering
- Use FlashList v2 on both Reader and Performance screens.
- Memoize message row components.
- Avoid nested FlatLists.

### 6. Reanimated 4
Use `react-native-worklets/plugin` and Reanimated to animate the active speaker indicator.

---

## Mock Backend

The project includes a local Express server that simulates story responses and streaming failures.

**Base URL:** `http://localhost:4000`

### Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check server status |
| GET | `/api/stories` | Fetch available stories |
| POST | `/api/chat/stream` | Stream story responses using SSE |
| GET | `/api/debug/seed-messages?count=500` | Generate test messages |

### Streaming Test Modes

The Reader includes a Mode toggle to test different streaming behaviours.

| Mode | Behaviour |
|---|---|
| `normal` | Standard response streaming |
| `slow` | Delayed response chunks |
| `duplicate` | Simulates duplicate events |
| `drop` | Simulates interrupted streaming |
| `error` | Simulates server errors |

The stories endpoint also supports `?mode=error` and `?mode=empty`.

---

## Getting Started

### Prerequisites

- Node.js `>= 22.11.0`
- JDK 17
- Android SDK (compileSdk 36)
- Android Build Tools 36.0.0
- NDK 27.1.12297006
- Android Emulator or physical Android device

### 1. Start the Backend

```bash
cd backend
npm install
cp .env.example .env
node server.js
```

The server starts at `http://localhost:4000`.

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

Configure the API host in:

`frontend/src/services/endpoints.ts`

| Device | Configuration |
|---|---|
| Android Emulator | `PHYSICAL_DEVICE_HOST = null` |
| iOS Simulator | `PHYSICAL_DEVICE_HOST = null` |
| Physical Android Device | Set your Mac's LAN IP |

For a physical device, use:

```ts
PHYSICAL_DEVICE_HOST = 'http://<YOUR_MAC_IP>:4000'
```

### 3. Run the App

**Terminal 1 — Start Metro**

```bash
cd frontend
npx react-native start --reset-cache
```

**Terminal 2 — Run Android**

```bash
cd frontend
npm run android
```

---

## Running Tests

```bash
cd frontend
npm test
```

**Test results: 14 tests across 6 suites — all passing.**

| Test Suite | Coverage |
|---|---|
| `messageSlice.test.ts` | Streaming, retries, choices, drafts, session isolation |
| `sessionSlice.test.ts` | Session creation, updates, deletion, hydration |
| `persistenceMiddleware.test.ts` | Draft debounce, background flush, persistence |
| `databaseRecovery.test.ts` | JSON parsing and interrupted stream recovery |
| `networkSlice.test.ts` | Online and offline transitions |
| `App.test.tsx` | Application startup and native mocks |

---

## Building the Android APK

### Debug APK

```bash
cd frontend/android
./gradlew assembleDebug
```

Output:

```text
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

### Release APK

```bash
cd frontend/android
./gradlew assembleRelease
```

Output:

```text
frontend/android/app/build/outputs/apk/release/app-release.apk
```

### Install APK Using ADB

```bash
adb install -r frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

**Note:** The debug APK is approximately 190 MB and is not committed to GitHub because of its 100 MB file limit. Use GitHub Releases to share APK builds.

For release builds connecting to a local HTTP server, configure Android cleartext traffic or use HTTPS.

---

## Known Limitations

- Scene reporting currently displays an alert; no reporting API is connected.
- The physical device API host is manually configured.
- `MOCK_API_KEY` is present as a placeholder but is not enforced.
- Two original filenames contain typos: `comonComponents/` and `Rootavigation.tsx`.
- Some navigation hooks use `any` instead of a defined navigation parameter type.

---

## AI-Assisted Development

Google Antigravity (Gemini) assisted with:

- React Native version migration and native dependency configuration.
- Debugging Gradle, Watchman, Reanimated, and SSE issues.
- Implementing Redux state management and SQLite persistence.
- Building streaming safeguards, retry handling, and performance screens.
- Implementing Android keyboard handling.
- Writing and configuring Jest tests.
- Drafting and refining project documentation.

## Android APK Installation

### Download and Install

The Android application is available as an installable APK.

**APK location:**

`MyApp/android/app/build/outputs/apk/release/app-release.apk`

1. Download or copy the APK to your Android device.
2. Open the APK using the Files application.
3. Allow installation from unknown sources if prompted.
4. Tap **Install**.
5. Launch Convico AI after installation.

### Build the APK Locally

Navigate to the frontend directory:

```bash
cd MyApp
```

Build the release APK:

```bash
cd android
./gradlew assembleRelease
```

The generated APK will be available at:

```text
MyApp/android/app/build/outputs/apk/release/app-release.apk
```

### Mock Server Setup

Navigate to the mock server directory:

```bash
cd convico-mock-server
```

Install dependencies:

```bash
npm install
```

Start the mock server:

```bash
npm start
```

If no start script is configured:

```bash
node server.js
```

### API Configuration

Configure the frontend API base URL to point to the running mock server.

- **Android Emulator:** `http://10.0.2.2:3000`
- **Physical Android Device:** `http://YOUR_COMPUTER_IP:3000`

Ensure the mock server and Android device are connected to the same network when using a physical device.

## Automated Testing

The application uses **Jest** for automated testing.

### Run All Tests

Navigate to the frontend directory:

```bash
cd MyApp
```

Execute all test cases:

```bash
npm test -- --watchAll=false
```

### Run Tests with Coverage

```bash
npm test -- --coverage --watchAll=false
```

This generates a coverage report covering:

- Statements
- Branches
- Functions
- Lines

### View Coverage Report

After executing the coverage command, open:

```bash
open coverage/lcov-report/index.html
```

**Coverage report location:**

`MyApp/coverage/lcov-report/index.html`

### Run Lint Checks

```bash
npm run lint
```

### Available Test Commands

| Command | Description |
|---|---|
| `npm test` | Run Jest in watch mode |
| `npm test -- --watchAll=false` | Run all tests once |
| `npm test -- --coverage --watchAll=false` | Run tests and generate coverage |
| `npm run lint` | Run ESLint checks |