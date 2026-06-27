# LabhGhar
# 🏛️ LabhGhar (लाभगढ़) - Aapki Yojana, Aapka Haq

LabhGhar is a secure, premium mobile application designed to simplify the discovery, eligibility verification, and tracking of Indian government schemes. By catering to personalized user profiles (category, age, state, etc.), LabhGhar connects citizens directly to the benefits they deserve.

---

## 🚀 Key Features

*   **🔍 Personalised Scheme Filtering:** Advanced filter system targeting user attributes such as Category (General, OBC, SC, ST), Age, State/Region, Gender, Income, Education Level, Marital Status, and Occupation.
*   **🔒 Secure Document Tracker:** In-app encrypted vault for managing citizen documents (Aadhaar Card, PAN Card, Driving License, Domicile, etc.) protected by a secure **4-Digit Pin Pad Lock** with auto-lock timing.
*   **☁️ DigiLocker Integration:** A fully simulated, realistic DigiLocker OAuth interface. Allows users to link their account via Mobile/Aadhaar, input OTP and Security PIN, and import verified government certificates displaying a green **DigiLocker Verified Badge**.
*   **📢 Dual Language Interface:** Seamless translation support for both **English** and **Hindi (हिन्दी)**.
*   **🎨 Premium UI/UX:** Stunning glassmorphism design layouts, custom gradients, interactive card elements, and **Auto Theme Presets** (System Light/Dark mode).
*   **🛡️ Custom Cross-Platform Alerts:** Responsive, theme-aware error/success custom modals replacing default system popups for a consistent web and mobile experience.

---

## 🛠️ Architecture & Tech Stack

### Frontend (Mobile App)
*   **Framework:** React Native (Expo)
*   **Navigation:** React Navigation (Native Stack & Bottom Tabs)
*   **State & Storage:** React Context API & AsyncStorage
*   **Icons & Gradients:** Expo Vector Icons & Expo Linear Gradient

### Backend (REST API)
*   **Framework:** FastAPI (Python)
*   **Database:** Supabase (PostgreSQL Cloud DB)
*   **Server:** Uvicorn
*   **ORM / Query Builder:** Postgrest Sync Client

---

## 📂 Project Structure Map

```bash
LabhGhar/
├── labhghar_app/                    # Core React Native & FastAPI codebase
    ├── App.js                       # Root Navigation & Guard router
    │
    ├── 📂 src/                      # Mobile App codebase
    │   ├── 📂 api/
    │   │   └── client.js            # Network calls config (Automatic Local/Dev IP switcher)
    │   ├── 📂 components/
    │   │   └── CustomAlert.js       # Premium dark/light theme aware custom popup alerts
    │   ├── 📂 context/
    │   │   ├── AuthContext.js       # Manages user session state & persistence
    │   │   ├── LanguageContext.js   # Hindi/English translator context
    │   │   └── ThemeContext.js      # App dark mode manager
    │   ├── 📂 screens/
    │   │   ├── LoginScreen.js       # Login UI utilizing CustomAlerts
    │   │   ├── SignupScreen.js      # Register logic with custom form validation
    │   │   ├── DocumentTracker.js   # Secure Pin pad & DigiLocker document import flow
    │   │   └── ProfileScreen.js     # User personal metadata forms
    │   └── 📂 i18n/                 # Localization dictionaries
    │
    └── 📂 backend/                  # FastAPI Backend Server code
        ├── main.py                  # API routes & app startup router
        ├── database.py              # Supabase DB connection layer
        ├── 📂 routes/               # Modularized route handlers (auth, schemes, bookmarks)
        └── requirements.txt         # Backend Python packages list
```

---

## ⚙️ Installation & Setup

### 1. Backend Server Setup
To configure and spin up the Python server locally:

1.  Navigate into the backend directory:
    ```bash
    cd labhghar_app/backend
    ```
2.  Activate the python virtual environment (Windows):
    ```bash
    .\venv\Scripts\activate
    ```
3.  Install necessary requirements:
    ```bash
    pip install -r requirements.txt
    ```
4.  Start the FastAPI application on all network interfaces:
    ```bash
    python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
    ```

### 2. Frontend Mobile Setup
To configure the React Native Expo app:

1.  Navigate into the app directory:
    ```bash
    cd labhghar_app
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure active server IP:
    Open `src/api/client.js` and set the `DEV_IP` to your computer's local IP address (e.g. `10.51.223.78`) so that physical mobile devices on the same Wi-Fi can communicate with your backend.
4.  Launch Expo packager:
    ```bash
    npx expo start
    ```
5.  Scan the QR code in **Expo Go** app (Android/iOS) to test on a physical phone, or run in web browser!

---

## 🔒 Security & Verification Details
*   **Password Encryption:** All passwords stored in database are secured using **Bcrypt** hashing algorithms.
*   **Session Token Protection:** API routes are guarded with JWT Authorization headers (`Authorization: Bearer <token>`).
*   **DigiLocker Verification:** Imported certificates have a unique `isDigiLockerVerified` flag attached to avoid database duplicates and authenticate the integrity of user profile claims.
