# Kombin v2

Outfit combination and virtual try-on app built with React Native.

## Features

- Digital wardrobe management
- Outfit creation and saving
- AI-powered virtual try-on (IDM-VTON)
- Automatic background removal
- Weather-based outfit suggestions
- Nearby store finder

## Tech Stack

- Expo SDK 54
- React Native 0.81
- TypeScript 5.9
- Firebase (Auth, Firestore, Storage)

## Setup

```bash
npm install
cp .env.example .env
# Add your API keys to .env
npx expo start
```

## Project Structure

```
src/
├── components/     # UI components
├── config/         # Environment config
├── context/        # React Context
├── gateways/       # Firebase abstraction
├── hooks/          # Custom hooks
├── navigation/     # React Navigation
├── screens/        # Screen components
├── services/       # Business logic
└── types.ts        # Type definitions
```

## License

MIT
