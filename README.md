# QR Auth Fullstack Application

A modern, full-stack React Native / Node.js application demonstrating JWT Authentication, real-time QR code UUID updates via WebSockets, and functional email integrations for password resets.

This project was built to satisfy comprehensive Mobile App Development task requirements.

## 🚀 Features & Technical Specs

### Frontend (Expo & React Native)
- **Authentication System**: Secure login, registration, and "Forgot Password" flows protected by JWT.
- **Global State & Storage**: `zustand` for high-performance state management, and `expo-secure-store` to keep JWTs encrypted on device.
- **Auto Expiration**: Axios interceptors track token health and trigger automatic logout if the system returns a 401 Unauthorized status.
- **Global Toasts**: User interactions receive immediate, satisfying visual feedback via `react-native-toast-message`.
- **Dynamic QRCode**: The app generates and renders UUIDs to an interactive web URL to be readable by native device cameras without manual interpretation.

### Backend (Node.js & Express)
- **Secure Persistence**: Passwords are mathematically hashed with `bcrypt`, while data runs on a zero-config `SQLite` local instance.
- **Validation**: Routes are sanitized against junk input using `express-validator`.
- **WebSocket Rotation**: The server runs a concurrent WebSocket instance that rotates the QR pass UUID precisely every 60 seconds and broadcasts heavily to all subscribed clients.
- **Real SMTP Integration**: Nodemailer utilizes Environment Variables (`.env`) to connect to actual SMTP gateways (e.g. Gmail) to process password deliveries.

## 📦 Run Instructions

### 1. Configure Secrets
Navigate to `backend` and set up the Environment File:
```bash
cd backend
# Create or open .env
# Set EMAIL_APP_PASSWORD=YourGoogleAppPassword123
```

### 2. Start Backend
Install node-modules and sprint the development server:
```bash
cd backend
npm install
npm start
```
> The backend runs on `http://localhost:3000` by default.

### 3. Start Frontend
From a new terminal tab, run Expo:
```bash
cd frontend
npm install
npm start
```
> Press `i` to open the iOS Simulator or scan the console QR with Expo Go.

## 📚 API Endpoints
- **POST** `/auth/register` - Registers an account
- **POST** `/auth/login` - Exchanges credentials for a fresh JWT
- **POST** `/auth/forgot-password` - Dispatches SMTP restoration email
- **GET** `/auth/me` - Validates bearer JWT
- **GET** `/qr/current` - Fetches the initial active WebSocket UUID

## 🧩 Dependencies
- `express`, `jsonwebtoken`, `bcryptjs`, `ws`, `sqlite3`, `uuid`, `nodemailer`
- `expo`, `react-navigation`, `zustand`, `axios`, `react-native-toast-message`, `react-native-qrcode-svg`
