# Tapza Care – React Native Mobile Application

A patient-focused healthcare mobile application built using **React Native, Expo and TypeScript** as part of the Tapza Technologies Mobile Engineer assignment.

Tapza Care helps patients and their families explore healthcare services, book doctor appointments, view prescriptions and manage medicine reminders through a simple and accessible interface.

## Features

### 1. Config-Driven Home Screen
- Dynamic home screen driven by configuration data.
- Normal and Diwali festival configurations.
- Runtime theme switching.
- Reusable section renderer.
- Supported section types:
  - Hero Banner
  - Category Chips
  - Quick Actions
  - Service Grid
  - Doctor Carousel
  - Offer Strip
- Section entrance animations.

### 2. Doctor Booking
- Browse available doctors.
- View available appointment dates and time slots.
- Select an appointment slot.
- Gesture-driven booking bottom sheet.
- Booking confirmation and success animation.
- Optimistic slot updates.
- Handles unavailable slots and booking conflicts.

### 3. Prescriptions
- View prescription list.
- Open prescription details.
- View prescribed medicines.
- Medicine schedules organized into morning, afternoon and night.
- Mark medicine doses as taken.
- Persist dose tracking locally.

### 4. Medicine Reminders
- View medicine reminder schedules.
- Enable or disable reminder preferences.
- Save reminder preferences locally using AsyncStorage.

### 5. Family Care
- Add family member profiles.
- View saved family members.
- Remove family members.
- Persist family information locally.

## Tech Stack

| Technology | Purpose |
|---|---|
| React Native | Mobile application |
| Expo | Development environment |
| TypeScript | Type safety |
| React Hooks | Component state and lifecycle |
| AsyncStorage | Local data persistence |
| React Native Animated | UI animations |
| PanResponder | Gesture interactions |
| Expo Vector Icons | Icons |

## Project Architecture

The application follows a component-based structure with separate screens, configuration files, reusable components, types and services.

Example project structure:

```text
TapzaCare/
├── src/
│   ├── components/
│   │   └── SectionRenderer.tsx
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── BookingScreen.tsx
│   │   ├── PrescriptionsScreen.tsx
│   │   ├── RemindersScreen.tsx
│   │   └── FamilyCareScreen.tsx
│   ├── config/
│   │   ├── normalConfig.ts
│   │   └── festivalConfig.ts
│   ├── services/
│   │   └── mockApi.ts
│   └── types/
├── App.tsx
├── package.json
└── README.md
```

*The structure above is an overview. Actual folders and filenames may differ slightly.*

## Getting Started

### Prerequisites

- Node.js
- npm
- Android Studio or Expo Go
- Git

### Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd TapzaCare
```

Install dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npx expo start
```

Run on Android:

```bash
npx expo start --android
```

Alternatively, scan the QR code using a compatible Expo Go setup.

## Architecture Decisions

- **Configuration-driven UI:** Home screen sections are rendered using configuration data rather than being individually hardcoded into the home screen.
- **Reusable components:** A section renderer handles different home screen section types.
- **Separation of concerns:** Screens, configuration, types and API logic are kept in separate modules.
- **Local persistence:** AsyncStorage is used for user preferences and locally managed data.
- **Mock backend:** Mock services simulate backend responses for development and testing.
- **TypeScript:** Typed models help maintain consistency across application data.

## Mock Backend

The assignment uses mock services instead of a production backend.

The intended API contract includes:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/config` | Fetch home screen configuration |
| GET | `/doctors` | Fetch doctors |
| GET | `/slots` | Fetch available appointment slots |
| POST | `/bookings` | Create a booking |
| GET | `/prescriptions` | Fetch prescriptions |

Mock responses are used to demonstrate the application flow without requiring a live server.

## Limitations and Future Improvements

The following improvements are planned or require further implementation:

- Actual local push notifications for medicine reminders.
- Hindi and Telugu language support.
- Complete automated test coverage.
- Production backend integration.
- Full offline booking synchronization.
- Additional accessibility and performance refinements.
- Final Android release build.

Reminder preferences currently use local storage; they do not yet schedule operating-system notifications.

## Screenshots and Demo

Project screenshots and the application demonstration video will be available in the `/docs` directory.

```text
docs/
├── screenshots/
└── demo-video/
```

## AI Assistance

AI tools were used during development to assist with implementation, debugging, code explanations and UI improvements.

See [AI_LOG.md](AI_LOG.md) for development prompts, AI-assisted changes and implementation decisions.

## Author

**Naveen Nagam**

React Native | React.js Developer

Built as part of the Tapza Technologies Mobile Engineer assignment."# Tapza-Care" 
