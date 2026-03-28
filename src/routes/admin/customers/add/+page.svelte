<script lang="ts">
    import type { PageProps } from './$types';
    import { enhance } from '$app/forms';
    import { goto } from '$app/navigation';
    
    let { data, form }: PageProps = $props();
    let isLoading = $state(false);
    let showLastOrders = $state(false);
    
    // State untuk form fields
    let name = $state(form?.name || '');
    let username = $state(form?.username || '');
    let address = $state(form?.address || '');
    
    // Auto-generate username dari nama (lowercase, tanpa spasi)
    $effect(() => {
        if (name && !form?.username) {
            username = name
                .toLowerCase()
                .replace(/\s+/g, '_')
                .replace(/[^a-z0-9_]/g, '')
                .substring(0, 20);
        }
    });
    
    // Interface untuk product item
    interface ProductItem {
        id: number;
        productId: string;
        quantity: number | '';
    }
    
    // Array untuk multiple products
    let lastOrderItems = $state<ProductItem[]>([{ 
        id: Date.now(), 
        productId: '', 
        quantity: '' 
    }]);
    
    // Format currency dengan aman
    const formatCurrency = (amount: number | null | undefined) => {
        if (!amount || isNaN(amount)) return 'SGD $0.00';
        return new Intl.NumberFormat('en-SG', {
            style: 'currency',
            currency: 'SGD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    };
    
    // Get product details by ID
    const getProductById = (productId: string) => {
        return data.products.find((p: any) => p.id.toString() === productId);
    };
    
    // Calculate total dengan aman
    const calculateTotal = (price: number, quantity: number | '') => {
        const qty = typeof quantity === 'number' ? quantity : parseInt(quantity) || 0;
        return price * qty;
    };
    
    // Add new product row
    const addProductRow = () => {
        const newId = Date.now();
        lastOrderItems = [...lastOrderItems, { 
            id: newId, 
            productId: '', 
            quantity: '' 
        }];
        
        setTimeout(() => {
            const newRow = document.getElementById(`product-row-${newId}`);
            if (newRow) {
                newRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 100);
    };
    
    // Remove product row
    const removeProductRow = (id: number) => {
        if (lastOrderItems.length > 1) {
            const row = document.getElementById(`product-row-${id}`);
            if (row) {
                row.style.transition = 'all 0.2s ease';
                row.style.opacity = '0';
                row.style.transform = 'translateX(20px)';
            }
            
            setTimeout(() => {
                lastOrderItems = lastOrderItems.filter(item => item.id !== id);
            }, 150);
        }
    };
    
    // Duplicate product row
    const duplicateProductRow = (item: ProductItem) => {
        if (item.productId && item.quantity) {
            const newId = Date.now() + 1;
            lastOrderItems = [...lastOrderItems, { 
                id: newId, 
                productId: item.productId, 
                quantity: item.quantity 
            }];
        }
    };
    
    // Handle form submit
    const handleEnhance = () => {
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
    
    // Calculate total items
    const totalItems = $derived(
        lastOrderItems.filter(item => item.productId && item.quantity).length
    );
</script>

<div class="add-customer-page">
    <!-- Header -->
    <div class="header">
        <button class="back-btn" onclick={() => goto('/admin/customers')} aria-label="Back">
            ←
        </button>
        <div class="header-title">
            <h1>Add Customer</h1>
            {#if showLastOrders && totalItems > 0}
                <span class="product-badge">{totalItems} product{totalItems > 1 ? 's' : ''}</span>
            {/if}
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
                <span class="success-title">{form.message}</span>
                <span class="success-note">Redirecting to customers list...</span>
            </div>
        </div>
    {/if}

    <!-- Form -->
    <form method="POST" use:enhance={handleEnhance} class="customer-form">
        <!-- Basic Info Card -->
        <div class="form-card">
            <div class="card-header">
                <div class="header-icon">👤</div>
                <div class="header-text">
                    <h2>Basic Information</h2>
                    <p>Customer personal details</p>
                </div>
                <span class="required-chip">Required</span>
            </div>
            
            <div class="card-content">
                <!-- Name Field -->
                <div class="input-group">
                    <label for="name">
                        Full Name <span class="required-star">*</span>
                    </label>
                    <div class="input-wrapper">
                        <span class="input-icon">📝</span>
                        <input 
                            type="text" 
                            id="name"
                            name="name"
                            bind:value={name}
                            placeholder="Enter customer full name"
                            required
                            disabled={isLoading || form?.success}
                            class="form-input with-icon"
                        />
                    </div>
                </div>

                <!-- Phone & Password Row -->
                <div class="input-row">
                    <div class="input-group">
                        <label for="phoneNumber">
                            Phone <span class="required-star">*</span>
                        </label>
                        <div class="input-wrapper">
                            <span class="input-icon">📱</span>
                            <input 
                                type="tel" 
                                id="phoneNumber"
                                name="phoneNumber"
                                value={form?.phoneNumber || ''}
                                placeholder="08123456789"
                                required
                                disabled={isLoading || form?.success}
                                class="form-input with-icon"
                            />
                        </div>
                    </div>

                    <div class="input-group">
                        <label for="password">
                            Password <span class="required-star">*</span>
                        </label>
                        <div class="input-wrapper">
                            <span class="input-icon">🔒</span>
                            <input 
                                type="password" 
                                id="password"
                                name="password"
                                placeholder="Min. 6 characters"
                                required
                                disabled={isLoading || form?.success}
                                class="form-input with-icon"
                            />
                        </div>
                    </div>
                </div>

                <!-- Username Field -->
                <div class="input-group">
                    <label for="username">
                        Username <span class="required-star">*</span>
                    </label>
                    <div class="input-wrapper">
                        <span class="input-icon">@</span>
                        <input 
                            type="text" 
                            id="username"
                            name="username"
                            bind:value={username}
                            placeholder="Username for login"
                            required
                            disabled={isLoading || form?.success}
                            class="form-input with-icon"
                        />
                    </div>
                    <span class="input-hint">
                        {#if name && !username}
                            Suggested: <strong>{name.toLowerCase().replace(/\s+/g, '_')}</strong>
                        {:else}
                            Will be used for login
                        {/if}
                    </span>
                </div>

                <!-- Address Field -->
                <div class="input-group">
                    <label for="address">
                        Address <span class="optional-star">(Optional)</span>
                    </label>
                    <div class="input-wrapper">
                        <span class="input-icon">📍</span>
                        <textarea 
                            id="address"
                            name="address"
                            bind:value={address}
                            placeholder="Enter customer address for delivery"
                            rows="3"
                            disabled={isLoading || form?.success}
                            class="form-input with-icon textarea"
                        ></textarea>
                    </div>
                    <span class="input-hint">
                        Used for shipping and invoice purposes
                    </span>
                </div>
            </div>
        </div>

        <!-- Purchase History Card -->
        <div class="form-card">
            <div class="card-header">
                <div class="header-icon">📦</div>
                <div class="header-text">
                    <h2>Purchase History</h2>
                    <p>Add customer's previous orders</p>
                </div>
                <label class="toggle-switch">
                    <input 
                        type="checkbox" 
                        name="hasLastOrders"
                        bind:checked={showLastOrders}
                        disabled={isLoading || form?.success}
                    />
                    <span class="toggle-slider"></span>
                </label>
            </div>

            {#if showLastOrders}
                <div class="card-content no-padding">
                    <div class="products-header">
                        <div class="products-title">
                            <span class="products-icon">🛒</span>
                            <span>Products History</span>
                        </div>
                        <button 
                            type="button" 
                            class="add-product-btn"
                            onclick={addProductRow}
                            disabled={isLoading || form?.success}
                        >
                            <span class="btn-icon">+</span>
                            <span>Add Product</span>
                        </button>
                    </div>

                    <div class="products-list">
                        {#each lastOrderItems as item, index (item.id)}
                            <div 
                                id={`product-row-${item.id}`}
                                class="product-item"
                                class:first={index === 0}
                                style="animation: slideIn 0.3s ease {index * 0.05}s both;"
                            >
                                <div class="product-header">
                                    <span class="product-number">#{index + 1}</span>
                                    {#if item.productId && getProductById(item.productId)}
                                        {@const product = getProductById(item.productId)}
                                        <span class="product-price-badge">
                                            {formatCurrency(product?.sellingPrice ?? 0)}
                                        </span>
                                    {/if}
                                </div>
                                
                                <div class="product-fields">
                                    <div class="field-group product-select-group">
                                        <label for={`product-${item.id}`} class="field-label">
                                            Product
                                        </label>
                                        <select 
                                            id={`product-${item.id}`}
                                            name="productId[]"
                                            required={showLastOrders}
                                            disabled={isLoading || form?.success}
                                            class="product-select"
                                            bind:value={item.productId}
                                        >
                                            <option value="" disabled selected>Choose product</option>
                                            {#each data.products as product (product.id)}
                                                <option value={product.id}>
                                                    {product.name} • {product.unit} ({formatCurrency(product.sellingPrice)})
                                                </option>
                                            {/each}
                                        </select>
                                    </div>
                                    
                                    <div class="field-group quantity-group">
                                        <label for={`quantity-${item.id}`} class="field-label">
                                            Qty
                                        </label>
                                        <input 
                                            type="number" 
                                            id={`quantity-${item.id}`}
                                            name="quantity[]"
                                            placeholder="0"
                                            min="1"
                                            step="1"
                                            required={showLastOrders}
                                            disabled={isLoading || form?.success}
                                            class="quantity-input"
                                            bind:value={item.quantity}
                                        />
                                    </div>
                                </div>

                                {#if item.productId && item.quantity}
                                    {@const product = getProductById(item.productId)}
                                    {#if product}
                                        <div class="product-preview">
                                            <span class="preview-text">
                                                {item.quantity} × {product.name} = 
                                                <strong>{formatCurrency(calculateTotal(product.sellingPrice, item.quantity))}</strong>
                                            </span>
                                        </div>
                                    {/if}
                                {/if}

                                <div class="product-actions">
                                    {#if item.productId && item.quantity}
                                        <button 
                                            type="button"
                                            class="action-btn duplicate"
                                            onclick={() => duplicateProductRow(item)}
                                            disabled={isLoading || form?.success}
                                            title="Duplicate"
                                        >
                                            <span class="action-icon">📋</span>
                                        </button>
                                    {/if}
                                    
                                    {#if lastOrderItems.length > 1}
                                        <button 
                                            type="button"
                                            class="action-btn remove"
                                            onclick={() => removeProductRow(item.id)}
                                            disabled={isLoading || form?.success}
                                            title="Remove"
                                        >
                                            <span class="action-icon">🗑️</span>
                                        </button>
                                    {/if}
                                </div>
                            </div>
                        {/each}
                    </div>

                    {#if totalItems === 0 && showLastOrders}
                        <div class="empty-products">
                            <span class="empty-icon">📭</span>
                            <p>No products added yet</p>
                            <button 
                                type="button" 
                                class="empty-add-btn"
                                onclick={addProductRow}
                                disabled={isLoading || form?.success}
                            >
                                + Add your first product
                            </button>
                        </div>
                    {/if}

                    {#if totalItems > 0}
                        <div class="products-summary">
                            <span>Total items: <strong>{totalItems}</strong></span>
                            <span class="summary-hint">These will appear as purchase history</span>
                        </div>
                    {/if}
                </div>
            {/if}
        </div>

        <!-- Form Actions -->
        <div class="form-actions">
            <button 
                type="button" 
                class="secondary-btn"
                onclick={() => goto('/admin/customers')}
                disabled={isLoading}
            >
                Cancel
            </button>
            <button 
                type="submit" 
                class="primary-btn"
                disabled={isLoading || form?.success}
            >
                {#if isLoading}
                    <span class="spinner"></span>
                    Saving...
                {:else}
                    <span class="btn-text">Save Customer</span>
                    <span class="btn-icon">→</span>
                {/if}
            </button>
        </div>
    </form>
</div>

<style>
    * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
    }

    .add-customer-page {
        max-width: 100%;
        min-height: 100vh;
        background: #f8fafc;
        padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Header */
    .header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;
    }

    .back-btn {
        width: 44px;
        height: 44px;
        background: white;
        border: none;
        border-radius: 16px;
        font-size: 1.4rem;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        color: #4CAF50;
        transition: all 0.2s;
        -webkit-tap-highlight-color: transparent;
    }

    .back-btn:active {
        background: #f1f5f9;
        transform: scale(0.95);
    }

    .header-title {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
    }

    .header-title h1 {
        font-size: 1.5rem;
        font-weight: 700;
        color: #1e293b;
    }

    .product-badge {
        background: #4CAF50;
        color: white;
        padding: 4px 12px;
        border-radius: 30px;
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 0.3px;
    }

    /* Messages */
    .message {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        border-radius: 20px;
        margin-bottom: 20px;
        font-size: 0.95rem;
        animation: slideDown 0.3s ease;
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

    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    /* Form Cards */
    .customer-form {
        display: flex;
        flex-direction: column;
        gap: 20px;
    }

    .form-card {
        background: white;
        border-radius: 28px;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0,0,0,0.02);
        border: 1px solid #edf2f7;
    }

    .card-header {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 18px 20px;
        background: linear-gradient(to right, #fafcfc, #ffffff);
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

    .header-text {
        flex: 1;
    }

    .header-text h2 {
        font-size: 1rem;
        font-weight: 600;
        color: #1e293b;
        margin-bottom: 2px;
    }

    .header-text p {
        font-size: 0.75rem;
        color: #64748b;
    }

    .required-chip {
        background: #dc2626;
        color: white;
        padding: 4px 12px;
        border-radius: 30px;
        font-size: 0.65rem;
        font-weight: 600;
        letter-spacing: 0.3px;
    }

    .card-content {
        padding: 20px;
    }

    .card-content.no-padding {
        padding: 0;
    }

    /* Input Groups */
    .input-group {
        margin-bottom: 16px;
    }

    .input-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-bottom: 16px;
    }

    label {
        display: block;
        font-size: 0.8rem;
        font-weight: 500;
        color: #475569;
        margin-bottom: 6px;
        margin-left: 4px;
    }

    .required-star {
        color: #dc2626;
        margin-left: 2px;
    }

    .optional-star {
        color: #94a3b8;
        font-size: 0.7rem;
        font-weight: normal;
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
        height: 50px;
        padding: 0 16px;
        border: 1.5px solid #e2e8f0;
        border-radius: 16px;
        font-size: 0.95rem;
        transition: all 0.2s;
        background: white;
    }

    .form-input.with-icon {
        padding-left: 44px;
    }

    .form-input.textarea {
        height: auto;
        line-height: 1.4;
        font-family: inherit;
        padding-top: 12px;
        padding-bottom: 12px;
        resize: vertical;
        min-height: 80px;
    }

    .form-input:focus {
        outline: none;
        border-color: #4CAF50;
        box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
    }

    .form-input:disabled {
        background: #f8fafc;
        cursor: not-allowed;
        opacity: 0.6;
    }

    .input-hint {
        display: block;
        font-size: 0.7rem;
        color: #94a3b8;
        margin-top: 6px;
        margin-left: 4px;
    }

    /* Toggle Switch */
    .toggle-switch {
        position: relative;
        display: inline-block;
        width: 52px;
        height: 28px;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
    }

    .toggle-switch input {
        opacity: 0;
        width: 0;
        height: 0;
    }

    .toggle-slider {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: #e2e8f0;
        transition: 0.3s;
        border-radius: 34px;
    }

    .toggle-slider:before {
        position: absolute;
        content: "";
        height: 22px;
        width: 22px;
        left: 3px;
        bottom: 3px;
        background-color: white;
        transition: 0.3s;
        border-radius: 50%;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .toggle-switch input:checked + .toggle-slider {
        background-color: #4CAF50;
    }

    .toggle-switch input:checked + .toggle-slider:before {
        transform: translateX(24px);
    }

    /* Products Section */
    .products-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 20px;
        background: #f8fafc;
        border-bottom: 1px solid #edf2f7;
    }

    .products-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 500;
        color: #1e293b;
    }

    .products-icon {
        font-size: 1.1rem;
    }

    .add-product-btn {
        background: #4CAF50;
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 30px;
        font-size: 0.8rem;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
        transition: all 0.2s;
        -webkit-tap-highlight-color: transparent;
    }

    .add-product-btn:active {
        background: #45a049;
        transform: scale(0.96);
    }

    .add-product-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .products-list {
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 16px;
    }

    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(20px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    .product-item {
        background: #ffffff;
        border: 1px solid #edf2f7;
        border-radius: 24px;
        padding: 16px;
        position: relative;
        transition: all 0.2s;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
    }

    .product-item.first {
        border-color: #4CAF50;
        background: linear-gradient(to right, #ffffff, #fafdfa);
    }

    .product-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
    }

    .product-number {
        font-size: 0.7rem;
        font-weight: 600;
        color: #64748b;
        background: #f1f5f9;
        padding: 4px 10px;
        border-radius: 30px;
    }

    .product-price-badge {
        background: #4CAF50;
        color: white;
        padding: 4px 10px;
        border-radius: 30px;
        font-size: 0.7rem;
        font-weight: 600;
    }

    .product-fields {
        display: flex;
        gap: 12px;
        margin-bottom: 12px;
    }

    .field-group {
        flex: 1;
    }

    .field-label {
        font-size: 0.7rem;
        color: #64748b;
        margin-bottom: 4px;
        margin-left: 2px;
    }

    .product-select {
        width: 100%;
        height: 44px;
        padding: 0 12px;
        border: 1.5px solid #e2e8f0;
        border-radius: 14px;
        font-size: 0.9rem;
        background: white;
        cursor: pointer;
        -webkit-appearance: none;
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 10px center;
    }

    .quantity-input {
        width: 100%;
        height: 44px;
        padding: 0 12px;
        border: 1.5px solid #e2e8f0;
        border-radius: 14px;
        font-size: 0.9rem;
        text-align: center;
    }

    .product-select:focus, .quantity-input:focus {
        outline: none;
        border-color: #4CAF50;
        box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
    }

    .product-preview {
        background: #f8fafc;
        border-radius: 14px;
        padding: 10px 12px;
        margin-bottom: 12px;
        font-size: 0.85rem;
        color: #1e293b;
        border: 1px dashed #cbd5e1;
    }

    .preview-text strong {
        color: #4CAF50;
        margin-left: 4px;
    }

    .product-actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
    }

    .action-btn {
        width: 36px;
        height: 36px;
        border: none;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s;
        -webkit-tap-highlight-color: transparent;
    }

    .action-btn.duplicate {
        background: #e8f5e9;
        color: #4CAF50;
    }

    .action-btn.remove {
        background: #fee2e2;
        color: #ef4444;
    }

    .action-btn:active {
        transform: scale(0.9);
    }

    .action-btn:disabled {
        opacity: 0.3;
        cursor: not-allowed;
    }

    .action-icon {
        font-size: 1rem;
    }

    .empty-products {
        text-align: center;
        padding: 40px 20px;
        background: #f8fafc;
        border-radius: 24px;
        margin: 16px;
    }

    .empty-icon {
        font-size: 2.5rem;
        margin-bottom: 12px;
        opacity: 0.5;
    }

    .empty-products p {
        color: #64748b;
        margin-bottom: 16px;
    }

    .empty-add-btn {
        background: #4CAF50;
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 30px;
        font-size: 0.9rem;
        font-weight: 500;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(76, 175, 80, 0.2);
    }

    .products-summary {
        padding: 16px 20px;
        background: #f8fafc;
        border-top: 1px solid #edf2f7;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.85rem;
        color: #1e293b;
    }

    .summary-hint {
        font-size: 0.7rem;
        color: #64748b;
    }

    /* Form Actions */
    .form-actions {
        display: flex;
        gap: 12px;
        margin-top: 8px;
        padding: 0 4px;
    }

    .primary-btn, .secondary-btn {
        flex: 1;
        height: 54px;
        border: none;
        border-radius: 27px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        -webkit-tap-highlight-color: transparent;
    }

    .secondary-btn {
        background: white;
        color: #475569;
        border: 1.5px solid #e2e8f0;
    }

    .primary-btn {
        background: #4CAF50;
        color: white;
        box-shadow: 0 8px 20px -5px rgba(76, 175, 80, 0.5);
    }

    .secondary-btn:active:not(:disabled) {
        background: #f8fafc;
        transform: scale(0.97);
    }

    .primary-btn:active:not(:disabled) {
        background: #45a049;
        transform: scale(0.97);
        box-shadow: 0 4px 12px rgba(76, 175, 80, 0.4);
    }

    .primary-btn:disabled, .secondary-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .primary-btn .btn-icon {
        font-size: 1.2rem;
        transition: transform 0.2s;
    }

    .primary-btn:active:not(:disabled) .btn-icon {
        transform: translateX(4px);
    }

    .spinner {
        width: 18px;
        height: 18px;
        border: 2px solid #ffffff;
        border-top-color: transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    /* Responsive */
    @media (max-width: 480px) {
        .input-row {
            grid-template-columns: 1fr;
            gap: 0;
        }
        
        .product-fields {
            flex-direction: column;
            gap: 8px;
        }
        
        .form-actions {
            flex-direction: column;
        }
        
        .primary-btn, .secondary-btn {
            width: 100%;
        }
        
        .header-title {
            flex-direction: column;
            align-items: flex-start;
            gap: 6px;
        }
    }
</style>