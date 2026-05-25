# TermVault - TUI Password Manager

![TermVault](https://img.shields.io/badge/Security-AES--GCM-green.svg) ![React](https://img.shields.io/badge/Frontend-React-blue.svg) ![Vite](https://img.shields.io/badge/Build-Vite-yellow.svg)

TermVault is a TUI-style (Terminal User Interface) secure password manager that runs directly in your browser. It features robust cryptography, local-only encrypted storage, secure password generation, and built-in TOTP (Time-Based One-Time Password) support, all wrapped in a "High Density" terminal cyberpunk aesthetic.

## Features

- **Zero-Knowledge Architecture:** Master passwords are never stored. Keys are derived on the fly.
- **Client-Side Encryption:** All credentials are mathematically secured via the Web Crypto API using AES-GCM before being saved to local storage. 
- **PBKDF2 Key Derivation:** Salting and extensive iterations ensure resistance against brute-force attacks.
- **TOTP Authenticator:** Generate live 2FA codes directly within the vault for your accounts.
- **Password Generator & Entropy Analyzer:** Create strong passwords with a real-time entropy calculation.
- **Auto-Clearing Clipboard:** Passwords and tokens copied to the clipboard automatically clear after 30 seconds to prevent data leakage.

---

## System Architecture

TermVault is designed as an offline-first Single Page Application (SPA). No passwords or private data ever leave your machine.

### Data Flow & Cryptography

1. **Initialization:**
   - User inputs a strict Master Password.
   - A Cryptographically Secure Pseudo-Random Number Generator (CSPRNG) creates a 16-byte **Salt**.
   - The master password and salt are fed into **PBKDF2** (Password-Based Key Derivation Function 2) with 300,000 iterations using SHA-256 to derive a secure 256-bit **CryptoKey**.

2. **Storage:**
   - The credential payloads are stringified into JSON.
   - The AES-GCM algorithm encrypts the payload using the derived key and a unique 12-byte Initialization Vector (IV).
   - Only the Salt, IV, and Base64-encoded Ciphertext are saved locally (`localStorage`).

3. **Authentication (Unlocking):**
   - The user provides the Master Password.
   - The application retrieves the stored Salt and re-derives the CryptoKey.
   - Decryption is attempted on the Ciphertext. If the key is incorrect, the AES-GCM authentication tag validation will fail, rejecting the login.

---

## Local Development & Setup

Follow these instructions to run the application locally on your machine.

### Prerequisites
- [Node.js](https://nodejs.org/en/download/) (v18.x or higher)
- npm (comes with Node.js)

### Linux & macOS

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/termvault.git
   cd termvault
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Access the application:**
   Open your browser and navigate to `http://localhost:3000` (or the port specified by Vite in the terminal output).

### Windows

1. **Clone the repository:**
   Open PowerShell or Command Prompt.
   ```cmd
   git clone https://github.com/yourusername/termvault.git
   cd termvault
   ```

2. **Install dependencies:**
   ```cmd
   npm install
   ```

3. **Start the development server:**
   ```cmd
   npm run dev
   ```

4. **Access the application:**
   Open your web browser and navigate to `http://localhost:3000`. 

*(Note: TermVault works great in Windows Subsystem for Linux (WSL2). If you use WSL, you can simply follow the Linux instructions inside your Ubuntu/Debian terminal.)*

---

## Deployment (Production Build)

To build the application for deployment (e.g., GitHub Pages, Vercel, Netlify):

```bash
npm run build
```
This generates a `dist/` directory containing the optimized static HTML, CSS, and JS files. These can safely be served by any simple static web server since all cryptographic operations execute fully on the client-side.

## Security Disclaimer

While TermVault implements robust browser-based cryptography (WebCrypto API), storing the encrypted payload into `localStorage` means that physical access to your device (or cross-site scripting vulnerabilities in your environment) could compromise your vault. Always ensure you are running on a trusted system and keep your master password hidden.
