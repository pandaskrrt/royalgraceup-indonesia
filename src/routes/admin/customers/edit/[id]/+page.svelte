<script lang="ts">
    import type { PageProps } from './$types';
    import { enhance } from '$app/forms';
    import { goto } from '$app/navigation';
    
    let { data, form }: PageProps = $props();
    let isLoading = $state(false);
    
    // State untuk form
    let name = $state(data.customer.name);
    let phoneNumber = $state(data.customer.phoneNumber);
    let username = $state(data.customer.username);
    let password = $state('');
    
    // Format currency (opsional, untuk display)
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-SG', {
            style: 'currency',
            currency: 'SGD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    };
    
    // Handle form submit
    const handleSubmit = () => {
        isLoading = true;
        return async ({ result, update }: any) => {
            await update();
            isLoading = false;
            
            if (result.type === 'success') {
                setTimeout(() => {
                    goto('/admin/customers');
                }, 2000);
            }
        };
    };
</script>

<svelte:head>
    <title>Edit Customer | Admin</title>
</svelte:head>

<div class="edit-page">
    <!-- Header -->
    <div class="header">
        <button class="back-btn" onclick={() => goto('/admin/customers')}>
            ←
        </button>
        <h1>Edit Customer</h1>
        <div class="header-actions">
            <button class="save-btn" form="edit-form" type="submit" disabled={isLoading}>
                {#if isLoading}
                    <span class="spinner"></span>
                {:else}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 6L9 17l-5-5"/>
                    </svg>
                    Save
                {/if}
            </button>
        </div>
    </div>

    <!-- Messages -->
    {#if form?.error}
        <div class="message error">
            <span class="message-icon">⚠️</span>
            <span>{form.error}</span>
        </div>
    {/if}

    {#if form?.success}
        <div class="message success">
            <span class="message-icon">✅</span>
            <div class="success-content">
                <span>{form.message}</span>
                <span class="success-note">Redirecting to customers list...</span>
            </div>
        </div>
    {/if}

    <!-- Edit Form -->
    <div class="form-container">
        <div class="card">
            <div class="card-header">
                <div class="header-icon">👤</div>
                <h2>Customer Information</h2>
            </div>
            
            <form id="edit-form" method="POST" use:enhance={handleSubmit} class="edit-form">
                <div class="form-group">
                    <label for="name">
                        Full Name <span class="required">*</span>
                    </label>
                    <div class="input-wrapper">
                        <span class="input-icon">📝</span>
                        <input 
                            type="text" 
                            id="name"
                            name="name"
                            bind:value={name}
                            placeholder="Enter full name"
                            required
                            class="form-input"
                        />
                    </div>
                </div>

                <div class="form-group">
                    <label for="phoneNumber">
                        Phone Number <span class="required">*</span>
                    </label>
                    <div class="input-wrapper">
                        <span class="input-icon">📱</span>
                        <input 
                            type="tel" 
                            id="phoneNumber"
                            name="phoneNumber"
                            bind:value={phoneNumber}
                            placeholder="08123456789"
                            required
                            class="form-input"
                        />
                    </div>
                </div>

                <div class="form-group">
                    <label for="username">
                        Username <span class="required">*</span>
                    </label>
                    <div class="input-wrapper">
                        <span class="input-icon">@</span>
                        <input 
                            type="text" 
                            id="username"
                            name="username"
                            bind:value={username}
                            placeholder="Username"
                            required
                            class="form-input"
                        />
                    </div>
                </div>

                <div class="form-group">
                    <label for="password">
                        Password <span class="optional">(Optional)</span>
                    </label>
                    <div class="input-wrapper">
                        <span class="input-icon">🔒</span>
                        <input 
                            type="password" 
                            id="password"
                            name="password"
                            bind:value={password}
                            placeholder="Leave empty to keep current password"
                            class="form-input"
                        />
                    </div>
                    <span class="input-hint">Min. 6 characters if changing</span>
                </div>
            </form>
        </div>
    </div>
</div>

<style>
    .edit-page {
        max-width: 800px;
        margin: 0 auto;
        padding: 24px;
        background: #f8fafc;
        min-height: 100vh;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Header */
    .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 24px;
    }

    .back-btn {
        width: 44px;
        height: 44px;
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        font-size: 1.4rem;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #4CAF50;
        transition: all 0.2s;
    }

    .back-btn:hover {
        background: #f8fafc;
        transform: scale(0.95);
    }

    .header h1 {
        font-size: 1.8rem;
        font-weight: 700;
        color: #1e293b;
        flex: 1;
        margin-left: 16px;
    }

    .header-actions {
        display: flex;
        gap: 12px;
    }

    .save-btn {
        background: #4CAF50;
        color: white;
        border: none;
        padding: 12px 28px;
        border-radius: 40px;
        font-size: 0.95rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(76, 175, 80, 0.25);
        transition: all 0.2s;
    }

    .save-btn:hover:not(:disabled) {
        background: #43a047;
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(76, 175, 80, 0.35);
    }

    .save-btn:active {
        transform: translateY(0);
    }

    .save-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    /* Messages */
    .message {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px 20px;
        border-radius: 20px;
        margin-bottom: 24px;
        animation: slideIn 0.3s ease;
    }

    .message.error {
        background: #fef2f2;
        border: 1px solid #fee2e2;
        color: #dc2626;
    }

    .message.success {
        background: #f0fdf4;
        border: 1px solid #dcfce7;
        color: #16a34a;
    }

    .success-content {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .success-note {
        font-size: 0.8rem;
        color: #64748b;
    }

    .message-icon {
        font-size: 1.2rem;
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

    /* Form Container */
    .form-container {
        max-width: 600px;
        margin: 0 auto;
    }

    .card {
        background: white;
        border-radius: 28px;
        overflow: hidden;
        box-shadow: 0 4px 20px rgba(0,0,0,0.02);
        border: 1px solid #edf2f7;
    }

    .card-header {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 20px 24px;
        background: linear-gradient(to right, #fafafa, #ffffff);
        border-bottom: 1px solid #edf2f7;
    }

    .header-icon {
        width: 40px;
        height: 40px;
        background: #e8f5e9;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        color: #4CAF50;
    }

    .card-header h2 {
        flex: 1;
        font-size: 1.1rem;
        font-weight: 600;
        color: #1e293b;
    }

    /* Form */
    .edit-form {
        padding: 24px;
    }

    .form-group {
        margin-bottom: 20px;
    }

    label {
        display: block;
        font-size: 0.85rem;
        font-weight: 500;
        color: #475569;
        margin-bottom: 6px;
        margin-left: 4px;
    }

    .required {
        color: #dc2626;
        margin-left: 2px;
    }

    .optional {
        color: #94a3b8;
        font-size: 0.7rem;
        font-weight: 400;
        margin-left: 4px;
    }

    .input-wrapper {
        position: relative;
    }

    .input-icon {
        position: absolute;
        left: 14px;
        top: 50%;
        transform: translateY(-50%);
        color: #94a3b8;
        font-size: 1rem;
        z-index: 1;
    }

    .form-input {
        width: 100%;
        padding: 12px 16px 12px 44px;
        border: 1.5px solid #e2e8f0;
        border-radius: 16px;
        font-size: 0.95rem;
        transition: all 0.2s;
        background: white;
    }

    .form-input:focus {
        outline: none;
        border-color: #4CAF50;
        box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
    }

    .input-hint {
        display: block;
        font-size: 0.7rem;
        color: #94a3b8;
        margin-top: 6px;
        margin-left: 4px;
    }

    .spinner {
        width: 18px;
        height: 18px;
        border: 2px solid white;
        border-top-color: transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    /* Responsive */
    @media (max-width: 640px) {
        .edit-page {
            padding: 16px;
        }

        .header {
            flex-wrap: wrap;
        }

        .header h1 {
            font-size: 1.4rem;
            order: 3;
            width: 100%;
            margin-left: 0;
            margin-top: 8px;
        }

        .form-container {
            max-width: 100%;
        }
    }
</style>