# 🛡️ SENTINEL // Advanced Password Strength Checker & Cryptographic Entropy Analyzer

**SENTINEL** is an enterprise-grade, zero-knowledge credential scanner and cryptographic entropy analyzer. Built with client-side execution at its core, SENTINEL evaluates password resilience in real time using advanced heuristics, Shannon entropy mathematics, dictionary collision checks, and simulated offline brute-force attack vectors.

The project features a sleek, premium, cyberpunk-inspired glassmorphic interface designed with state-of-the-art visual aesthetics, interactive micro-animations, and dynamic visual feedback.

---

## ✨ Key Features

### 🔍 1. Real-Time Credential Scanner
* **Interactive Security Heuristics Checklist:** Instantly monitors length requirements, uppercase/lowercase distribution, digits, and special characters.
* **Security Index (0-100%):** A custom scoring algorithm that factors in character variety, length bonuses, and penalizes repeating or sequential characters (e.g., `abc`, `123`, `aaa`).
* **Common Dictionary Blacklist:** Caps security scores if passwords collide with a curated list of compromised or popular breached phrases (e.g., `password`, `qwerty`, `admin`).

### 🧮 2. Advanced Cryptographic Metrics
* **Shannon Entropy Calculation:** Computes password entropy in **bits** based on character pool size ($H = L \log_2(R)$).
* **Pool Size Tracker:** Displays the active character space dimensions (lowercase, uppercase, digits, ASCII symbols) in real time.
* **Supercomputer Brute-force Time Estimator:** Predicts the estimated time to crack using an offline guessing rate of 10 billion guesses/second.

### 🎲 3. Sentinel Entropy Generator
* **Cryptographically Secure RNG:** Uses the browser's native `window.crypto.getRandomValues()` Web Crypto API to generate high-entropy passwords.
* **Configurable Length & Pools:** Generate passwords from 8 to 64 characters with toggleable character sets.
* **Auto-Fill & Copy:** Instantly audits the generated password and copies it securely to the clipboard with visual feedback.

### 🌌 4. Cyberpunk Glassmorphism UI
* Curated dark mode color scheme using CSS variables.
* Glowing background radial orbs and a digital matrix grid overlay.
* Interactive transition states, kinetic check buttons, and custom scrollbars.
* Simulated local security audit loading modal showing progressive scanner steps.

---

## 🛠️ Technology Stack

* **Structure:** Semantic HTML5
* **Styling:** Vanilla CSS3 (Custom properties, keyframe animations, glassmorphism, responsive grid layout)
* **Logic & Security:** Vanilla JavaScript (ES6+, Web Crypto API)
* **Typography:** `Plus Jakarta Sans` (UI text), `JetBrains Mono` (Cryptographic details)

---

## 🚀 Local Setup & Installation

Follow these steps to run the application locally on your machine:

1. **Clone or Download the Repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/sentinel-password-checker.git
   cd sentinel-password-checker
   ```

2. **Open index.html:**
   Simply double-click `index.html` to run the application directly in any modern web browser.

   *Alternatively, serve it locally using a development server (e.g., VS Code Live Server or Python):*
   ```bash
   # Python 3
   python -m http.server 8000
   ```
   Navigate to `http://localhost:8000` in your browser.

---

## 📂 Code Structure

```
├── index.html          # Application structure, modal overlays, and accessibility tags
├── style.css           # Glassmorphism, animations, layouts, and theme properties
├── script.js           # Password scoring engine, generators, and UI state animations
└── README.md           # Project documentation and specifications
```

---

## 🔒 Security Statement

**Zero Network Requests:** SENTINEL runs 100% locally in the browser sandbox. No input is ever transmitted over the network, ensuring complete user privacy and zero-knowledge assessment.
