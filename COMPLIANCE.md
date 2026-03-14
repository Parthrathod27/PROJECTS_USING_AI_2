# Fintech Compliance Checklist (India)

## 1. KYC/AML Requirements
- **Documents**: PAN Card (Mandatory), Aadhaar (for e-KYC), Address Proof, Bank Account details.
- **Digital Verification**: 
  - **e-KYC**: Aadhaar-based OTP verification.
  - **IPV (In-Person Verification)**: Short video of the user holding their ID.
  - **Penny Drop**: Depositing ₹1 into the user's bank account to verify ownership.

## 2. Security Implementation
- **2FA (Two-Factor Authentication)**: Mandatory for Indian stockbroking. Implement via SMS/Email OTP or Time-based One-Time Password (TOTP).
- **Biometric Login**: Use Fingerprint/FaceID APIs on mobile devices for secure, quick access.
- **Session Management**: Automatic logout after inactivity and concurrent session prevention.

## 3. Data Privacy & Encryption
- **AES-256 Encryption**: Encrypt sensitive data like Bank Account numbers and PAN at rest.
- **TLS 1.3**: Ensure all data in transit is encrypted.
- **Data Residency**: Financial data of Indian citizens must be stored on servers located within India (RBI guidelines).

## 4. Regulatory Licenses (SEBI)
- **Stock Broker License**: Required to execute trades on behalf of clients.
- **Investment Advisor (RIA)**: Required if providing specific stock recommendations.
- **Depository Participant (DP)**: To hold securities in demat form (usually tied with NSDL/CDSL).
- **PMLA Compliance**: Anti-Money Laundering policy implementation and reporting to FIU-IND.
