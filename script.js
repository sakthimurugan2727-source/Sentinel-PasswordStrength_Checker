/* ==========================================================================
   Sentinel - Interactive Security Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const passwordInput = document.getElementById('password-input');
  const togglePassword = document.getElementById('toggle-password');
  const eyeShow = document.getElementById('eye-show');
  const eyeHide = document.getElementById('eye-hide');
  const checkBtn = document.getElementById('check-btn');
  const scoreValue = document.getElementById('score-value');
  const meterFill = document.getElementById('meter-fill');
  const strengthBadge = document.getElementById('strength-badge');
  const segmentIndicators = document.querySelectorAll('.segment-indicator');

  // Checklist Items
  const chkLength = document.getElementById('chk-length');
  const chkUpper = document.getElementById('chk-upper');
  const chkLower = document.getElementById('chk-lower');
  const chkNumber = document.getElementById('chk-number');
  const chkSpecial = document.getElementById('chk-special');

  // Cryptographic Metrics
  const metricEntropy = document.getElementById('metric-entropy');
  const metricPool = document.getElementById('metric-pool');
  const metricCrackTime = document.getElementById('metric-crack-time');

  // Suggestions Panel
  const suggestionsList = document.getElementById('suggestions-list');
  const suggestionsCountBadge = document.getElementById('suggestions-count-badge');

  // Password Generator Elements
  const lengthSlider = document.getElementById('length-slider');
  const lengthDisplayVal = document.getElementById('length-display-val');
  const genUpper = document.getElementById('gen-upper');
  const genLower = document.getElementById('gen-lower');
  const genNums = document.getElementById('gen-nums');
  const genSymbols = document.getElementById('gen-symbols');
  const generateBtn = document.getElementById('generate-btn');
  const generatedPasswordDisplay = document.getElementById('generated-password-display');
  const copyPasswordBtn = document.getElementById('copy-password-btn');
  const copyTooltip = document.getElementById('copy-tooltip');

  // Scanning Modal
  const scanModal = document.getElementById('scan-modal');
  const scanStep1 = document.getElementById('scan-step-1');
  const scanStep2 = document.getElementById('scan-step-2');
  const scanStep3 = document.getElementById('scan-step-3');

  // Common dictionary blacklist
  const blacklist = [
    'password', '123456', '123456789', '12345678', '12345', 'qwerty', 
    'admin', 'welcome', 'letmein', 'password123', 'admin123', 'monkey',
    'football', 'iloveyou', 'security', 'cyber', 'sentinel', 'login'
  ];

  /* ==========================================================================
     Password Visibility Toggle
     ========================================================================== */
  togglePassword.addEventListener('click', () => {
    const isPassword = passwordInput.getAttribute('type') === 'password';
    passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
    
    if (isPassword) {
      eyeShow.classList.add('hidden');
      eyeHide.classList.remove('hidden');
      togglePassword.setAttribute('title', 'Hide password');
    } else {
      eyeShow.classList.remove('hidden');
      eyeHide.classList.add('hidden');
      togglePassword.setAttribute('title', 'Show password');
    }
  });

  /* ==========================================================================
     Strength Evaluation Engine
     ========================================================================== */
  
  // Real-time evaluation triggers
  passwordInput.addEventListener('input', () => {
    evaluatePassword(passwordInput.value);
  });

  function evaluatePassword(password) {
    if (!password) {
      resetUI();
      return;
    }

    // 1. Check requirements
    const hasLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    // Update Checklist States
    toggleChecklistItem(chkLength, hasLength);
    toggleChecklistItem(chkUpper, hasUpper);
    toggleChecklistItem(chkLower, hasLower);
    toggleChecklistItem(chkNumber, hasNumber);
    toggleChecklistItem(chkSpecial, hasSpecial);

    // 2. Character Pool Size (R) & Entropy Calculation
    let poolSize = 0;
    if (hasLower) poolSize += 26;
    if (hasUpper) poolSize += 26;
    if (hasNumber) poolSize += 10;
    if (hasSpecial) poolSize += 32; // Standard ASCII symbols pool

    // If typing characters not in normal lists, default pool expansion
    if (poolSize === 0 && password.length > 0) {
      poolSize = 94; // fallback standard ASCII pool
    }

    const entropy = password.length * Math.log2(poolSize || 1);
    
    // 3. Score Calculation (0-100 scale)
    let score = 0;

    // Length contribution
    if (password.length >= 12) {
      score += 40;
    } else if (password.length >= 8) {
      score += 25;
    } else {
      score += password.length * 2.5; // Up to 17.5 for short passwords
    }

    // Variety contribution
    if (hasUpper) score += 15;
    if (hasLower) score += 15;
    if (hasNumber) score += 15;
    if (hasSpecial) score += 15;

    // Penalty check: Sequential structures (abc, 123)
    const sequentialRegex = /(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789)/i;
    if (sequentialRegex.test(password)) {
      score -= 15;
    }

    // Penalty check: Repeating characters (e.g. aaa, 111)
    const repeatingRegex = /(.)\1\1/;
    if (repeatingRegex.test(password)) {
      score -= 10;
    }

    // Blacklist check
    const normalizedPass = password.toLowerCase();
    const isBlacklisted = blacklist.some(blacklistItem => normalizedPass.includes(blacklistItem));
    if (isBlacklisted && password.length < 15) {
      score = Math.min(score, 15); // Cap score significantly
    }

    // Bind scores to boundaries
    score = Math.max(0, Math.min(100, Math.round(score)));

    // 4. Update UI Metrics
    updateMeterUI(score);
    updateMetricsUI(entropy, poolSize, password.length);
    updateSuggestionsUI(password, hasLength, hasUpper, hasLower, hasNumber, hasSpecial, isBlacklisted);
  }

  function toggleChecklistItem(item, satisfies) {
    if (satisfies) {
      item.classList.add('satisfied');
    } else {
      item.classList.remove('satisfied');
    }
  }

  function updateMeterUI(score) {
    // Count-up/down animation for score percentage
    animateScoreDisplay(parseInt(scoreValue.innerText) || 0, score);

    // Progress bar fill width
    meterFill.style.width = `${score}%`;

    // Dynamic coloring based on strength class
    let badgeText = 'Weak';
    let badgeClass = 'badge-weak';
    let statusColor = 'var(--status-weak)';
    let activeSegments = 1;

    if (score >= 80) {
      badgeText = 'Strong';
      badgeClass = 'badge-strong';
      statusColor = 'var(--status-strong)';
      activeSegments = 4;
    } else if (score >= 50) {
      badgeText = 'Medium';
      badgeClass = 'badge-medium';
      statusColor = 'var(--status-medium)';
      activeSegments = 3;
    } else if (score >= 25) {
      badgeText = 'Weak';
      badgeClass = 'badge-weak';
      statusColor = 'var(--status-weak)';
      activeSegments = 2;
    } else {
      badgeText = 'Very Weak';
      badgeClass = 'badge-weak';
      statusColor = 'var(--status-weak)';
      activeSegments = 1;
    }

    // Update segment indicators
    segmentIndicators.forEach((seg, idx) => {
      if (idx < activeSegments) {
        seg.classList.add('active');
        seg.setAttribute('data-segment', activeSegments);
      } else {
        seg.classList.remove('active');
      }
    });

    meterFill.style.backgroundColor = statusColor;
    
    // Update Badge text and class
    strengthBadge.innerText = badgeText;
    strengthBadge.className = `badge ${badgeClass}`;
  }

  function animateScoreDisplay(start, end) {
    if (start === end) {
      scoreValue.innerText = `${end}%`;
      return;
    }

    const duration = 300; // ms
    const startTime = performance.now();

    function updateScore(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out quad
      const ease = progress * (2 - progress);
      const current = Math.round(start + (end - start) * ease);
      
      scoreValue.innerText = `${current}%`;

      if (progress < 1) {
        requestAnimationFrame(updateScore);
      } else {
        scoreValue.innerText = `${end}%`;
      }
    }
    requestAnimationFrame(updateScore);
  }

  function updateMetricsUI(entropy, poolSize, length) {
    metricEntropy.innerHTML = `${entropy.toFixed(1)} <span class="metric-unit">bits</span>`;
    metricPool.innerHTML = `${poolSize} <span class="metric-unit">chars</span>`;

    // Time to crack calculations
    let timeText = 'Instant';
    let labelColor = 'var(--status-weak)';

    if (entropy > 0 && length > 0) {
      // Calculate search space possibilities
      const possibilities = Math.pow(2, entropy);
      // Assume offline guess rate of 10 billion keys per second (1e10)
      // T = possibilities / (2 * 1e10) seconds to test half the keyspace on average
      const secondsToCrack = possibilities / (2 * 10000000000);

      const mins = secondsToCrack / 60;
      const hours = mins / 60;
      const days = hours / 24;
      const years = days / 365;

      if (secondsToCrack < 1) {
        timeText = 'Instant';
        labelColor = 'var(--status-weak)';
      } else if (secondsToCrack < 60) {
        timeText = `~${Math.round(secondsToCrack)} Seconds`;
        labelColor = 'var(--status-weak)';
      } else if (mins < 60) {
        timeText = `~${Math.round(mins)} Minutes`;
        labelColor = 'var(--status-weak)';
      } else if (hours < 24) {
        timeText = `~${Math.round(hours)} Hours`;
        labelColor = 'var(--status-medium)';
      } else if (days < 365) {
        timeText = `~${Math.round(days)} Days`;
        labelColor = 'var(--status-medium)';
      } else if (years < 1000) {
        timeText = `~${Math.round(years)} Years`;
        labelColor = 'var(--status-strong)';
      } else if (years < 1000000) {
        timeText = `~${Math.round(years / 1000)}k Years`;
        labelColor = 'var(--status-excellent)';
      } else if (years < 1000000000) {
        timeText = `~${Math.round(years / 1000000)}M Years`;
        labelColor = 'var(--status-excellent)';
      } else {
        timeText = 'Trillions of Years';
        labelColor = 'var(--status-excellent)';
      }
    }

    metricCrackTime.innerText = timeText;
    metricCrackTime.style.color = labelColor;
  }

  function updateSuggestionsUI(password, hasLength, hasUpper, hasLower, hasNumber, hasSpecial, isBlacklisted) {
    suggestionsList.innerHTML = '';
    const suggestions = [];

    if (!hasLength) {
      suggestions.push('Increase password length to at least 8 characters (12+ recommended for corporate accounts).');
    } else if (password.length < 12) {
      suggestions.push('Aim for 12+ characters to block modern brute force algorithms.');
    }

    if (!hasUpper) {
      suggestions.push('Add uppercase letters (A-Z) to widen the potential entropy pool.');
    }

    if (!hasLower) {
      suggestions.push('Add lowercase letters (a-z) to complicate character sets.');
    }

    if (!hasNumber) {
      suggestions.push('Integrate digits (0-9) to secure against brute-force dictionary attempts.');
    }

    if (!hasSpecial) {
      suggestions.push('Incorporate special characters (!, @, #, etc.) to significantly boost math complexity.');
    }

    // Sequence Warning
    const sequentialRegex = /(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789)/i;
    if (sequentialRegex.test(password)) {
      suggestions.push('Avoid predictable combinations like "123" or "abc".');
    }

    // Repeating Warning
    const repeatingRegex = /(.)\1\1/;
    if (repeatingRegex.test(password)) {
      suggestions.push('Avoid repeating identical characters (like "aaa").');
    }

    // Common password list
    if (isBlacklisted) {
      suggestions.push('Warning: This matches popular breached lists. Choose a unique phrase.');
    }

    // Display list
    if (suggestions.length === 0) {
      suggestionsCountBadge.innerText = 'No issues';
      suggestionsCountBadge.style.color = 'var(--status-strong)';
      
      const okDiv = document.createElement('div');
      okDiv.className = 'suggestion-placeholder';
      okDiv.innerHTML = `
        <svg class="placeholder-icon" style="color: var(--status-strong);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
        <p style="color: var(--text-primary);">Optimal Security. No vulnerabilities identified.</p>
      `;
      suggestionsList.appendChild(okDiv);
    } else {
      suggestionsCountBadge.innerText = `${suggestions.length} suggestion${suggestions.length > 1 ? 's' : ''}`;
      suggestionsCountBadge.style.color = 'var(--status-weak)';

      suggestions.forEach(tip => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.innerHTML = `
          <svg class="suggestion-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span class="suggestion-text">${tip}</span>
        `;
        suggestionsList.appendChild(item);
      });
    }
  }

  function resetUI() {
    scoreValue.innerText = '0%';
    meterFill.style.width = '0%';
    meterFill.style.backgroundColor = 'var(--status-neutral)';
    strengthBadge.innerText = 'No Data';
    strengthBadge.className = 'badge badge-neutral';

    segmentIndicators.forEach(seg => {
      seg.classList.remove('active');
    });

    // Reset Checklist
    const items = [chkLength, chkUpper, chkLower, chkNumber, chkSpecial];
    items.forEach(item => item.classList.remove('satisfied'));

    // Reset Crypto details
    metricEntropy.innerHTML = `0.0 <span class="metric-unit">bits</span>`;
    metricPool.innerHTML = `0 <span class="metric-unit">chars</span>`;
    metricCrackTime.innerText = 'Instant';
    metricCrackTime.style.color = 'var(--status-weak)';

    // Reset recommendations
    suggestionsCountBadge.innerText = 'No issues';
    suggestionsCountBadge.style.color = 'var(--text-secondary)';
    suggestionsList.innerHTML = `
      <div class="suggestion-placeholder">
        <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
        <p>Type a password above to begin your structural audit.</p>
      </div>
    `;
  }

  /* ==========================================================================
     Simulated Security Scanner Animation (Audit Mode)
     ========================================================================== */
  checkBtn.addEventListener('click', () => {
    const val = passwordInput.value;
    if (!val) {
      // Shake input if empty
      passwordInput.classList.add('shake-animation');
      setTimeout(() => {
        passwordInput.classList.remove('shake-animation');
      }, 400);
      return;
    }

    // Launch scan modal
    scanModal.classList.add('active');
    scanModal.setAttribute('aria-hidden', 'false');
    
    // Reset steps
    resetScanSteps();

    // Sequence scanning actions
    setTimeout(() => {
      activateScanStep(scanStep1);
    }, 200);

    setTimeout(() => {
      completeScanStep(scanStep1);
      activateScanStep(scanStep2);
    }, 700);

    setTimeout(() => {
      completeScanStep(scanStep2);
      activateScanStep(scanStep3);
    }, 1200);

    setTimeout(() => {
      completeScanStep(scanStep3);
    }, 1700);

    setTimeout(() => {
      scanModal.classList.remove('active');
      scanModal.setAttribute('aria-hidden', 'true');
      
      // Perform assessment evaluation update
      evaluatePassword(passwordInput.value);

      // Flash success animation on checker card
      const checkerCard = document.querySelector('.checker-card');
      checkerCard.style.boxShadow = '0 0 25px rgba(6, 182, 212, 0.4)';
      checkerCard.style.borderColor = 'var(--accent-cyan)';
      
      setTimeout(() => {
        checkerCard.style.boxShadow = '';
        checkerCard.style.borderColor = '';
      }, 800);
    }, 2100);
  });

  function resetScanSteps() {
    const steps = [scanStep1, scanStep2, scanStep3];
    steps.forEach(step => {
      step.className = 'scan-step';
    });
  }

  function activateScanStep(step) {
    step.classList.add('scanning');
  }

  function completeScanStep(step) {
    step.classList.remove('scanning');
    step.classList.add('completed');
  }

  /* ==========================================================================
     Cryptographic Password Generator
     ========================================================================== */
  
  // Update length indicator on slider change
  lengthSlider.addEventListener('input', () => {
    lengthDisplayVal.innerText = lengthSlider.value;
  });

  generateBtn.addEventListener('click', () => {
    const len = parseInt(lengthSlider.value);
    const useUpper = genUpper.checked;
    const useLower = genLower.checked;
    const useNums = genNums.checked;
    const useSymbols = genSymbols.checked;

    // Safety fallback: if nothing checked, check lowercase
    if (!useUpper && !useLower && !useNums && !useSymbols) {
      genLower.checked = true;
      alert('Generating with lowercase letters to prevent empty credentials.');
      return;
    }

    const pass = generateSecurePassword(len, useUpper, useLower, useNums, useSymbols);
    
    // Display Password
    generatedPasswordDisplay.innerText = pass;
    generatedPasswordDisplay.style.fontFamily = 'var(--font-mono)';
    generatedPasswordDisplay.style.color = 'var(--text-primary)';
    
    // Enable copy button
    copyPasswordBtn.removeAttribute('disabled');
    
    // Auto-fill scanner field instantly to trigger audit
    passwordInput.value = pass;
    evaluatePassword(pass);
  });

  function generateSecurePassword(length, upper, lower, nums, symbols) {
    const uppercasePool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercasePool = 'abcdefghijklmnopqrstuvwxyz';
    const numbersPool = '0123456789';
    const symbolsPool = '!@#$%^&*()_+-=[]{}|;:\',./<>?';

    let overallPool = '';
    const guaranteedChars = [];

    // Ensure generated password has at least one of each checked pool
    if (upper) {
      overallPool += uppercasePool;
      guaranteedChars.push(getRandomChar(uppercasePool));
    }
    if (lower) {
      overallPool += lowercasePool;
      guaranteedChars.push(getRandomChar(lowercasePool));
    }
    if (nums) {
      overallPool += numbersPool;
      guaranteedChars.push(getRandomChar(numbersPool));
    }
    if (symbols) {
      overallPool += symbolsPool;
      guaranteedChars.push(getRandomChar(symbolsPool));
    }

    // Fill the rest of the length with random selections from the unified pool
    const remainingLength = length - guaranteedChars.length;
    for (let i = 0; i < remainingLength; i++) {
      guaranteedChars.push(getRandomChar(overallPool));
    }

    // Shuffle the array to distribute the guaranteed characters randomly
    const shuffledArray = shuffleArray(guaranteedChars);
    return shuffledArray.join('');
  }

  function getRandomChar(str) {
    // Cryptographically secure RNG where possible
    if (window.crypto && window.crypto.getRandomValues) {
      const buffer = new Uint32Array(1);
      window.crypto.getRandomValues(buffer);
      const randIdx = buffer[0] % str.length;
      return str.charAt(randIdx);
    } else {
      // Fallback
      return str.charAt(Math.floor(Math.random() * str.length));
    }
  }

  function shuffleArray(array) {
    // Fisher-Yates shuffle
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      let j;
      if (window.crypto && window.crypto.getRandomValues) {
        const buffer = new Uint32Array(1);
        window.crypto.getRandomValues(buffer);
        j = buffer[0] % (i + 1);
      } else {
        j = Math.floor(Math.random() * (i + 1));
      }
      // swap
      const temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
    return arr;
  }

  /* ==========================================================================
     Clipboard Copy Functionality
     ========================================================================== */
  copyPasswordBtn.addEventListener('click', () => {
    const textToCopy = generatedPasswordDisplay.innerText;
    if (!textToCopy || textToCopy === '••••••••••••••••') return;

    // Clipboard API
    navigator.clipboard.writeText(textToCopy).then(() => {
      showCopyFeedback('Copied!');
    }).catch(err => {
      // Fallback if permission rejected
      console.error('Clipboard copy failed:', err);
      showCopyFeedback('Failed');
    });
  });

  function showCopyFeedback(msg) {
    copyTooltip.innerText = msg;
    copyTooltip.style.visibility = 'visible';
    copyTooltip.style.opacity = '1';

    setTimeout(() => {
      copyTooltip.style.opacity = '0';
      copyTooltip.style.visibility = 'hidden';
      // Reset back to original text after transition ends
      setTimeout(() => {
        copyTooltip.innerText = 'Copy';
      }, 200);
    }, 1500);
  }
});
