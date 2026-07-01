# SENTINEL.SECURE

SENTINEL.SECURE is a client-side Password Strength Checker and Cryptographic Entropy Analyzer designed to evaluate password security entirely within the browser. No passwords are transmitted or stored, ensuring complete privacy.

## Features

* Calculates password entropy using Shannon's formula (`H = L × log₂(R)`).
* Estimates offline brute-force attack time based on password complexity.
* Detects common dictionary and breached-password patterns.
* Generates cryptographically secure passwords using the Web Crypto API (`window.crypto.getRandomValues()`).
* Performs all processing locally with zero network requests or data collection.

## Tech Stack

* HTML5
* CSS3
* JavaScript (ES6+)
* Web Crypto API
