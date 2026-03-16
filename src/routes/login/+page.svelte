<!-- Login.svelte -->
<script>
  import { onMount } from 'svelte';

  let email = '';
  let password = '';
  let showPassword = false;
  let isLoading = false;
  let errorMessage = '';

  // Toggle password visibility
  const togglePassword = () => {
    showPassword = !showPassword;
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    isLoading = true;
    errorMessage = '';

    // Simulasi API call
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      // Validasi sederhana
      if (!email || !password) {
        throw new Error('Email dan password harus diisi');
      }
      if (password.length < 8) {
        throw new Error('Password minimal 8 karakter');
      }
      console.log('Login successful', { email, password });
      // Redirect ke dashboard
    } catch (error) {
      errorMessage = error.message || 'Login gagal. Silakan coba lagi.';
    } finally {
      isLoading = false;
    }
  };

  // Set focus pada input email saat komponen dimuat
  onMount(() => {
    const emailInput = document.getElementById('email');
    if (emailInput) {
      emailInput.focus();
    }
  });
</script>

<main>
  <div class="login-container">
    <!-- Header Section dengan Ilustrasi -->
    <div class="header-section">
      <div class="logo-wrapper">
        <svg class="vegetable-icon" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Wortel -->
          <path d="M45 30 L55 30 L60 50 L50 70 L40 50 L45 30" fill="#FF9800" opacity="0.9"/>
          <!-- Daun wortel -->
          <path d="M45 25 Q40 15 45 10 Q50 15 45 25" fill="#4CAF50"/>
          <path d="M50 25 Q55 15 50 10 Q45 15 50 25" fill="#4CAF50"/>
          <!-- Bayam -->
          <path d="M30 40 Q20 30 25 20 Q30 10 40 15 Q35 25 30 40" fill="#10B981" opacity="0.8"/>
          <path d="M70 40 Q80 30 75 20 Q70 10 60 15 Q65 25 70 40" fill="#10B981" opacity="0.8"/>
        </svg>
        <h1 class="app-name">Vegetables<span>Store</span></h1>
      </div>
      <p class="tagline">Welcome to the website</p>
    </div>

    <!-- Background Vegetables Illustration (Decorative) -->
    <div class="bg-vegetables">
      <svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="40" cy="150" r="25" fill="#F1F8F4" stroke="#4CAF50" stroke-width="1" stroke-opacity="0.3"/>
        <circle cx="160" cy="40" r="30" fill="#F1F8F4" stroke="#FF9800" stroke-width="1" stroke-opacity="0.3"/>
        <path d="M80 170 L90 150 L110 150 L120 170 L100 190 L80 170" fill="#F1F8F4" stroke="#10B981" stroke-width="1" stroke-opacity="0.3"/>
      </svg>
    </div>

    <!-- Form Login Card -->
    <div class="login-card">
      <form onsubmit={handleSubmit}>
        <!-- Error Message -->
        {#if errorMessage}
          <div class="error-message" role="alert">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="8" stroke="#EF4444" stroke-width="1.5"/>
              <path d="M10 6V10M10 14H10.01" stroke="#EF4444" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <span>{errorMessage}</span>
          </div>
        {/if}

        <!-- Email Input -->
        <div class="input-group">
          <label for="email" class="input-label">Email / No. Handphone</label>
          <div class="input-wrapper">
            <svg class="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M2.5 6.66667L10 11.6667L17.5 6.66667" stroke="#4CAF50" stroke-width="1.5"/>
              <rect x="2.5" y="4.16667" width="15" height="11.6667" rx="2" stroke="#4CAF50" stroke-width="1.5"/>
            </svg>
            <input
              type="email"
              id="email"
              class="form-input"
              placeholder="example@email.com / 08123456789"
              bind:value={email}
              autocomplete="email"
              inputmode="email"
              required
              disabled={isLoading}
            />
          </div>
        </div>

        <!-- Password Input with Working Eye Toggle -->
        <div class="input-group">
          <label for="password" class="input-label">Password</label>
          <div class="input-wrapper">
            <svg class="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="3.33333" y="8.33333" width="13.3333" height="8.33333" rx="2" stroke="#4CAF50" stroke-width="1.5"/>
              <path d="M6.66667 8.33333V5.83333C6.66667 4 8.33333 2.5 10 2.5C11.6667 2.5 13.3333 4 13.3333 5.83333V8.33333" stroke="#4CAF50" stroke-width="1.5"/>
            </svg>
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              class="form-input"
              placeholder="At least 8 characters"
              bind:value={password}
              autocomplete="current-password"
              required
              disabled={isLoading}
              minlength="8"
            />
            <!-- Eye Toggle Button - Fixed untuk Svelte 5 -->
            <button
              type="button"
              class="toggle-password"
              onclick={togglePassword} 
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            >
              {#if showPassword}
                <!-- Eye open icon -->
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 5C7 5 2.73 8.11 1 12.5C2.73 16.89 7 20 12 20C17 20 21.27 16.89 23 12.5C21.27 8.11 17 5 12 5ZM12 17.5C9.24 17.5 7 15.26 7 12.5C7 9.74 9.24 7.5 12 7.5C14.76 7.5 17 9.74 17 12.5C17 15.26 14.76 17.5 12 17.5ZM12 9.5C10.34 9.5 9 10.84 9 12.5C9 14.16 10.34 15.5 12 15.5C13.66 15.5 15 14.16 15 12.5C15 10.84 13.66 9.5 12 9.5Z" fill="#4CAF50"/>
                </svg>
              {:else}
                <!-- Eye closed icon -->
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"></svg>
                  <path d="M12 7C14.76 7 17 9.24 17 12C17 12.65 16.87 13.26 16.64 13.83L19.56 16.75C21.07 15.49 22.26 13.86 22.99 12C21.26 7.61 16.99 4 11.99 4C10.59 4 9.25 4.25 8.01 4.7L10.17 6.86C10.74 6.63 11.35 6.5 12 6.5V7ZM2.01 3.87L4.69 6.55C3.06 7.83 1.77 9.53 1 11.5C2.73 15.89 7 19.5 12 19.5C13.52 19.5 14.98 19.18 16.32 18.57L19.74 22L21.15 20.59L3.42 2.86L2.01 3.87ZM9.01 10.87L11.69 13.55C11.56 13.66 11.41 13.75 11.24 13.83C10.84 14.04 10.37 14.16 9.88 14.16C8.33 14.16 7.06 12.89 7.06 11.34C7.06 10.85 7.18 10.38 7.39 9.98C7.47 9.81 7.56 9.66 7.67 9.53L8.23 10.09L9.01 10.87ZM12.04 7.93L15.1 10.99C15.15 10.84 15.18 10.68 15.18 10.51C15.18 8.75 13.76 7.33 12 7.33C11.83 7.33 11.67 7.36 11.52 7.41L12.04 7.93Z" fill="#4CAF50"/>
                </svg>
              {/if}
            </button>
          </div>
          <!-- Password hint -->
          <span class="input-hint">At least 8 characters</span>
        </div>

        <!-- Login Button -->
        <button
          type="submit"
          class="login-button"
          disabled={isLoading}
        >
          {#if isLoading}
            <span class="loading-spinner"></span>
            <span>Processing...</span>
          {:else}
            Login
          {/if}
        </button>
      </form>
    </div>
  </div>
</main>

<style>
  /* Reset dan variabel CSS */
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  :global(body) {
    background: linear-gradient(135deg, #F1F8F4 0%, #FFFFFF 100%);
    min-height: 100vh;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  main {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    padding: 16px;
  }

  .login-container {
    width: 100%;
    max-width: 400px;
    position: relative;
  }

  /* Background Vegetables */
  .bg-vegetables {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 0;
    opacity: 0.3;
    pointer-events: none;
    overflow: hidden;
  }

  .bg-vegetables svg {
    position: absolute;
    top: 10%;
    right: -20px;
    transform: rotate(15deg);
  }

  /* Header Section */
  .header-section {
    text-align: center;
    margin-bottom: 32px;
    position: relative;
    z-index: 1;
  }

  .logo-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 8px;
  }

  .vegetable-icon {
    width: 48px;
    height: 48px;
    filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.05));
  }

  .app-name {
    font-size: 32px;
    font-weight: 600;
    color: #2D3748;
    letter-spacing: -0.5px;
  }

  .app-name span {
    color: #4CAF50;
    font-weight: 700;
  }

  .tagline {
    font-size: 16px;
    color: #718096;
    line-height: 1.5;
  }

  /* Login Card */
  .login-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: 24px;
    padding: 32px 24px;
    box-shadow: 
      0 10px 40px -10px rgba(0, 0, 0, 0.1),
      0 0 0 1px rgba(76, 175, 80, 0.1);
    position: relative;
    z-index: 1;
    border: 1px solid rgba(76, 175, 80, 0.1);
  }

  /* Error Message */
  .error-message {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #FEF2F2;
    border: 1px solid #FECACA;
    border-radius: 12px;
    padding: 12px 16px;
    margin-bottom: 24px;
    color: #DC2626;
    font-size: 14px;
    animation: slideIn 0.3s ease;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* Input Groups */
  .input-group {
    margin-bottom: 24px;
  }

  .input-label {
    display: block;
    font-size: 14px;
    font-weight: 500;
    color: #2D3748;
    margin-bottom: 6px;
    margin-left: 4px;
  }

  .input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .input-icon {
    position: absolute;
    left: 16px;
    top: 50%;
    transform: translateY(-50%);
    width: 20px;
    height: 20px;
    color: #4CAF50;
    z-index: 1;
  }

  .form-input {
    width: 100%;
    height: 56px;
    padding: 16px 56px 16px 48px;
    font-size: 16px;
    border: 2px solid #E2E8F0;
    border-radius: 16px;
    background: #FFFFFF;
    color: #2D3748;
    transition: all 0.2s ease;
    -webkit-appearance: none;
  }

  .form-input:focus {
    outline: none;
    border-color: #4CAF50;
    box-shadow: 0 0 0 4px rgba(76, 175, 80, 0.1);
  }

  .form-input::placeholder {
    color: #A0AEC0;
    font-size: 15px;
  }

  .form-input:disabled {
    background: #F7FAFC;
    opacity: 0.7;
    cursor: not-allowed;
  }

  .input-hint {
    display: block;
    font-size: 12px;
    color: #718096;
    margin-top: 6px;
    margin-left: 4px;
  }

  /* Toggle Password Button - Fixed untuk Svelte 5 */
  .toggle-password {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    padding: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: background 0.2s;
    min-width: 44px;
    min-height: 44px;
    z-index: 2;
  }

  .toggle-password:hover {
    background: #F7FAFC;
  }

  .toggle-password:active {
    background: #EDF2F7;
  }

  .toggle-password svg {
    width: 24px;
    height: 24px;
    display: block;
  }

  /* Login Button */
  .login-button {
    width: 100%;
    height: 56px;
    background: linear-gradient(135deg, #FF9800, #F57C00);
    border: none;
    border-radius: 16px;
    color: white;
    font-size: 18px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    cursor: pointer;
    transition: all 0.2s ease;
    box-shadow: 0 8px 20px -5px rgba(255, 152, 0, 0.4);
    margin-bottom: 24px;
    min-height: 56px;
  }

  .login-button:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 12px 25px -5px rgba(255, 152, 0, 0.5);
  }

  .login-button:active:not(:disabled) {
    transform: translateY(0);
  }

  .login-button:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    background: #CBD5E0;
    box-shadow: none;
  }

  /* Loading Spinner */
  .loading-spinner {
    width: 20px;
    height: 20px;
    border: 3px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: white;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  /* Register Section */
  .register-section {
    text-align: center;
    padding: 8px 0;
  }

  .register-text {
    font-size: 15px;
    color: #718096;
  }

  .register-link {
    font-size: 15px;
    color: #4CAF50;
    text-decoration: none;
    font-weight: 600;
    padding: 8px;
    min-height: 44px;
    display: inline-flex;
    align-items: center;
  }

  .register-link:hover {
    text-decoration: underline;
  }

  /* Touch target improvements */
  button, 
  a,
  .toggle-password {
    touch-action: manipulation;
  }

  /* Responsive adjustments */
  @media (max-width: 380px) {
    .login-card {
      padding: 24px 20px;
    }

    .app-name {
      font-size: 28px;
    }
  }

  /* Accessibility focus states */
  button:focus-visible,
  a:focus-visible,
  input:focus-visible {
    outline: 2px solid #4CAF50;
    outline-offset: 2px;
  }

  /* Prevent zoom on input focus for iOS */
  @media screen and (-webkit-min-device-pixel-ratio: 0) { 
    select,
    textarea,
    input {
      font-size: 16px;
    }
  }
</style>