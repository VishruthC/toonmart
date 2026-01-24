# ToonMart 🛒

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/firebase-%23039BE5.svg?style=for-the-badge&logo=firebase)

**ToonMart** is a modern, single-theme e-commerce web application built for speed and simplicity. It features a streamlined shopping experience with secure authentication, real-time data management, and a dedicated product rating system.

🔗 **[View Live Demo](https://VishruthC.github.io/toonmart)**

---

## ⚡ Features

* **Authentication & Security:** Secure user login, registration, and password reset flows powered by Firebase Auth.
* **Dynamic Product Catalog:** Real-time product listings with integrated rating systems.
* **Smart Cart Management:** seamless add-to-cart functionality and state management.
* **Single-Theme UI:** A cohesive, distraction-free design without complex theme toggles.
* **High Performance:** Optimized build using Vite for lightning-fast HMR and loading times.

## 🛠️ Tech Stack

* **Frontend:** React.js (Vite)
* **Backend / BaaS:** Firebase (Authentication, Firestore Database)
* **Routing:** React Router DOM
* **State Management:** React Context API / Hooks

## 🚀 Getting Started

Follow these steps to set up the project locally on your machine.

### Prerequisites

* Node.js (v16 or higher)
* npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/VishruthC/toonmart.git](https://github.com/VishruthC/toonmart.git)
    cd toonmart
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**
    Create a `.env` file in the root directory and add your Firebase credentials:
    ```env
    VITE_FIREBASE_API_KEY=your_api_key
    VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
    VITE_FIREBASE_PROJECT_ID=your_project_id
    VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
    VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
    VITE_FIREBASE_APP_ID=your_app_id
    ```

4.  **Run the development server**
    ```bash
    npm run dev
    ```

## 📂 Project Structure

```text
src/
├── components/       # Reusable UI components
├── pages/            # Page views (Home, Cart, Login, ResetPassword)
├── context/          # Global state (AuthContext, CartContext)
├── firebase/         # Firebase configuration and setup
└── assets/           # Static assets and styles