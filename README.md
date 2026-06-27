# 🏛️ LabhGhar - Smart Government Scheme Discovery Platform

LabhGhar is a secure and user-friendly mobile application that helps Indian citizens discover, verify, and track government welfare schemes based on their personal profile. By analyzing factors such as age, category, income, education, occupation, gender, and state, LabhGhar provides personalized scheme recommendations and simplifies access to government benefits.

---

# 🚀 Features

## 🔍 Personalized Scheme Discovery

Find government schemes that match your eligibility using advanced filters based on:

* Category (General, OBC, SC, ST)
* Age
* Gender
* State
* Annual Income
* Education Level
* Marital Status
* Occupation

---

## 🔒 Secure Document Tracker

Store and manage important government documents securely within the app.

Supported documents include:

* Aadhaar Card
* PAN Card
* Driving License
* Domicile Certificate
* Income Certificate
* Caste Certificate
* Other Government Documents

Features:

* Secure 4-digit PIN protection
* Automatic session locking
* Easy document management

---

## ☁️ DigiLocker Integration (Simulated)

Experience a realistic DigiLocker authentication flow.

Features include:

* Login using Mobile Number or Aadhaar
* OTP Verification
* Security PIN Authentication
* Import verified government documents
* DigiLocker Verified badge for imported certificates

---

## 🌐 Multi-language Support

The application supports:

* English
* Hindi (हिन्दी)

More regional languages will be added in future releases.

---

## 🎨 Modern User Interface

* Premium Glassmorphism Design
* Responsive Layouts
* Beautiful Gradient Components
* Dark & Light Theme Support
* Smooth User Experience
* Theme-aware Custom Components

---

## 🛡️ Custom Alert System

Instead of using default system popups, LabhGhar provides custom-designed alerts that offer:

* Better user experience
* Consistent design
* Light/Dark theme compatibility
* Success, Warning, Error, and Confirmation dialogs

---

# 🛠️ Tech Stack

## Frontend

* React Native (Expo)
* React Navigation
* React Context API
* AsyncStorage
* Expo Vector Icons
* Expo Linear Gradient

---

## Backend

* FastAPI (Python)
* Supabase (PostgreSQL)
* Uvicorn
* PostgREST Client

---

# 📂 Project Structure

```text
LabhGhar/
│
├── labhghar_app/
│   ├── App.js
│   │
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── screens/
│   │   ├── navigation/
│   │   ├── i18n/
│   │   └── assets/
│   │
│   └── backend/
│       ├── main.py
│       ├── database.py
│       ├── routes/
│       ├── models/
│       └── requirements.txt
│
└── README.md
```

---

# ⚙️ Installation

## Backend Setup

Navigate to the backend directory:

```bash
cd labhghar_app/backend
```

Activate the virtual environment (Windows):

```bash
.\venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

---

## Frontend Setup

Navigate to the project folder:

```bash
cd labhghar_app
```

Install project dependencies:

```bash
npm install
```

Update your local backend IP address inside:

```text
src/api/client.js
```

Example:

```javascript
const DEV_IP = "YOUR_LOCAL_IP";
```

Start the Expo development server:

```bash
npx expo start
```

Scan the QR code using the Expo Go app or run the application in a web browser.

---

# 🔒 Security

* Passwords are securely hashed before storage.
* Protected API routes use JWT authentication.
* User sessions are securely managed.
* DigiLocker imported documents include an `isDigiLockerVerified` flag to prevent duplicate imports.
* Sensitive user data is handled securely throughout the application.

---

# 🚀 Future Enhancements

* Real DigiLocker API Integration
* AI-based Scheme Recommendation
* Push Notifications
* Voice Assistant Support
* Offline Access
* Bookmark & Share Schemes
* Admin Dashboard
* Support for Additional Indian Languages

---

# 🤝 Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Developer

**Madhav Pandit**

B.Tech Computer Science & Engineering (AI & ML)

Passionate about building impactful technology that makes government services more accessible and transparent for every citizen.
