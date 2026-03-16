<script lang="ts">
  import type { PageData } from './$types';
  
  let { data, form } = $props<{
    data: PageData;
    form: any;
  }>();
  
  let isLoading = false;
</script>

<svelte:head>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" />
  <!-- Kombinasi Font: Quicksand + DM Sans -->
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=Quicksand:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
</svelte:head>

<main>
  <div class="login-container">
    <div class="login-card">
      <div class="logo-section">
        <div class="logo-icon">
          <svg width="48" height="48" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Wortel -->
            <path d="M45 30 L55 30 L60 50 L50 70 L40 50 L45 30" fill="#FF9800" opacity="0.9"/>
            <!-- Daun wortel -->
            <path d="M45 25 Q40 15 45 10 Q50 15 45 25" fill="#4CAF50"/>
            <path d="M50 25 Q55 15 50 10 Q45 15 50 25" fill="#4CAF50"/>
            <!-- Bayam -->
            <path d="M30 40 Q20 30 25 20 Q30 10 40 15 Q35 25 30 40" fill="#10B981" opacity="0.8"/>
            <path d="M70 40 Q80 30 75 20 Q70 10 60 15 Q65 25 70 40" fill="#10B981" opacity="0.8"/>
          </svg>
        </div>
        <h1>Vegetables<span>Store</span></h1>
        <p class="tagline">Fresh from farm to your table</p>
      </div>

      <!-- Tampilkan pesan error global jika ada -->
      {#if form?.message}
        <div class="error-message">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="#ff4444"/>
          </svg>
          <span>{form.message}</span>
        </div>
      {/if}

      <form method="POST">
        <div class="input-group">
          <label for="username">Username</label>
          <div class="input-wrapper">
            <span class="input-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="#4CAF50"/>
              </svg>
            </span>
            <input
              type="text"
              id="username"
              name="username"
              placeholder="Enter your username"
              required
              class:error={form?.errors?.username}
            />
          </div>
          {#if form?.errors?.username}
            <span class="field-error">{form.errors.username[0]}</span>
          {/if}
        </div>

        <div class="input-group">
          <label for="password">Password</label>
          <div class="input-wrapper">
            <span class="input-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" fill="#4CAF50"/>
              </svg>
            </span>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              required
              class:error={form?.errors?.password}
            />
          </div>
          {#if form?.errors?.password}
            <span class="field-error">{form.errors.password[0]}</span>
          {/if}
          <span class="input-hint">Minimum 8 characters</span>
        </div>

        <button
          type="submit"
          class="login-btn"
          class:loading={isLoading}
          disabled={isLoading}
          onclick={() => isLoading = true}
        >
          {#if isLoading}
            <span class="loading-spinner"></span>
            Signing in...
          {:else}
            Sign In
          {/if}
        </button>
      </form>

      <div class="footer-note">
        <p>© 2026 VegetablesStore — Fresh Everyday</p>
      </div>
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
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    margin: 0;
    padding: 0;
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
  }

  .login-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: 32px;
    padding: 40px 32px;
    box-shadow: 
      0 20px 40px -15px rgba(0, 0, 0, 0.15),
      0 0 0 1px rgba(76, 175, 80, 0.15);
    border: 1px solid rgba(255, 255, 255, 0.5);
  }

  .logo-section {
    text-align: center;
    margin-bottom: 32px;
  }

  .logo-icon {
    margin-bottom: 16px;
    filter: drop-shadow(0 4px 8px rgba(76, 175, 80, 0.2));
  }

  .logo-section h1 {
    font-family: 'Quicksand', sans-serif;
    font-size: 36px;
    font-weight: 700;
    color: #1F2937;
    letter-spacing: -0.5px;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .logo-section h1 span {
    color: #4CAF50;
    font-weight: 700;
    position: relative;
    display: inline-block;
  }

  .logo-section h1 span::after {
    content: '';
    position: absolute;
    bottom: 4px;
    left: 0;
    width: 100%;
    height: 8px;
    background: rgba(76, 175, 80, 0.1);
    border-radius: 4px;
    z-index: -1;
  }

  .tagline {
    font-family: 'DM Sans', sans-serif;
    font-size: 16px;
    color: #6B7280;
    font-weight: 400;
    letter-spacing: 0.3px;
  }

  /* Error message styles */
  .error-message {
    background: #FEF2F2;
    border: 1px solid #FECACA;
    border-radius: 16px;
    padding: 14px 16px;
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    gap: 12px;
    color: #DC2626;
    font-size: 14px;
    font-weight: 500;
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

  .field-error {
    display: block;
    color: #DC2626;
    font-size: 13px;
    margin-top: 6px;
    margin-left: 16px;
    font-weight: 500;
  }

  input.error {
    border-color: #DC2626 !important;
    background: #FEF2F2 !important;
  }

  /* Input Groups */
  .input-group {
    margin-bottom: 24px;
  }

  .input-group label {
    display: block;
    font-family: 'Quicksand', sans-serif;
    font-size: 14px;
    font-weight: 600;
    color: #374151;
    margin-bottom: 8px;
    margin-left: 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .input-icon {
    position: absolute;
    left: 16px;
    color: #4CAF50;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1;
    opacity: 0.8;
  }

  .input-group input {
    width: 100%;
    padding: 16px 16px 16px 52px;
    font-family: 'DM Sans', sans-serif;
    font-size: 16px;
    border: 2px solid #E5E7EB;
    border-radius: 20px;
    background: #FFFFFF;
    color: #1F2937;
    transition: all 0.2s ease;
    height: 60px;
    font-weight: 400;
  }

  .input-group input:focus {
    outline: none;
    border-color: #4CAF50;
    box-shadow: 0 0 0 4px rgba(76, 175, 80, 0.1);
  }

  .input-group input::placeholder {
    color: #9CA3AF;
    font-size: 15px;
    font-weight: 300;
    font-family: 'DM Sans', sans-serif;
  }

  .input-hint {
    display: block;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    color: #6B7280;
    margin-top: 8px;
    margin-left: 16px;
    font-weight: 400;
  }

  /* Login Button */
  .login-btn {
    width: 100%;
    height: 60px;
    background: linear-gradient(135deg, #4CAF50, #2E7D32);
    border: none;
    border-radius: 20px;
    color: white;
    font-family: 'Quicksand', sans-serif;
    font-size: 18px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 8px 20px -5px rgba(76, 175, 80, 0.4);
    margin-top: 16px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  .login-btn:hover:not(:disabled) {
    transform: translateY(-3px);
    box-shadow: 0 15px 30px -8px rgba(76, 175, 80, 0.6);
    background: linear-gradient(135deg, #43A047, #2E7D32);
  }

  .login-btn:active:not(:disabled) {
    transform: translateY(0);
  }

  .login-btn:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    background: #9CA3AF;
    box-shadow: none;
  }

  .login-btn.loading {
    background: #9CA3AF;
  }

  .loading-spinner {
    display: inline-block;
    width: 20px;
    height: 20px;
    border: 3px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: white;
    animation: spin 1s linear infinite;
    margin-right: 8px;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .footer-note {
    text-align: center;
    margin-top: 32px;
    color: #9CA3AF;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 400;
    letter-spacing: 0.3px;
  }

  @media (max-width: 480px) {
    .login-card {
      padding: 32px 24px;
    }
    
    .logo-section h1 {
      font-size: 32px;
    }
    
    .login-btn {
      height: 56px;
      font-size: 16px;
    }
  }
</style>