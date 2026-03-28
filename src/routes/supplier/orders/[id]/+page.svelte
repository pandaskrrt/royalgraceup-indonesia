<script lang="ts">
    import type { PageProps } from './$types';
    import { enhance } from '$app/forms';
    import { goto } from '$app/navigation';
    
    let { data, form }: PageProps = $props();
    let isLoading = $state(false);
    let isSubmitting = $state(false);
    let errorMessage = $state<string | null>(null);
    let successMessage = $state<string | null>(null);
    
    // State untuk partial quantity visibility
    let showPartialQty = $state<Record<number, boolean>>({});
    
    // Format currency
    const formatCurrency = (amount: number) => {
        if (!amount && amount !== 0) return 'SGD $0.00';
        return new Intl.NumberFormat('en-SG', {
            style: 'currency',
            currency: 'SGD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    };
    
    // Format date
    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('en-SG', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    };
    
    const isOrderConfirmed = $derived(data.order.status === 'SUPPLIER_CONFIRMED');
    
    // Handle show/hide quantity input
    const onStatusChange = (itemId: number, status: string) => {
        showPartialQty[itemId] = status === 'PARTIAL';
    };
    
    // Handle submit all confirmations
    const handleSubmit = () => {
        if (confirm('Submit all confirmations? This will mark the order as confirmed.')) {
            isSubmitting = true;
            return async ({ result, update }: any) => {
                await update();
                isSubmitting = false;
                if (result.type === 'success') {
                    successMessage = 'Order confirmed successfully! Redirecting...';
                    setTimeout(() => {
                        goto('/supplier/orders');
                    }, 1500);
                } else if (result.data?.error) {
                    errorMessage = result.data.error;
                }
            };
        }
    };
    
    // Handle confirm all as ready
    const handleConfirmAllReady = () => {
        if (confirm('Confirm ALL items as READY? This will mark all items as ready and confirm the order.')) {
            isLoading = true;
            return async ({ result, update }: any) => {
                await update();
                isLoading = false;
                if (result.type === 'success') {
                    successMessage = 'All items confirmed as ready! Redirecting...';
                    setTimeout(() => {
                        goto('/supplier/orders');
                    }, 1500);
                } else if (result.data?.error) {
                    errorMessage = result.data.error;
                }
            };
        }
    };
    
    const getStatusStyle = (status: string) => {
        const styles: Record<string, string> = {
            'PENDING': 'status-pending',
            'CONFIRMED_READY': 'status-ready',
            'CONFIRMED_NOT_READY': 'status-not-ready',
            'PARTIAL': 'status-partial'
        };
        return styles[status] || 'status-pending';
    };
    
    const getStatusLabel = (status: string, confirmedQty: number, totalQty: number) => {
        if (status === 'CONFIRMED_READY') return '✓ Ready';
        if (status === 'CONFIRMED_NOT_READY') return '✗ Not Ready';
        if (status === 'PARTIAL') return `◔ Partial (${confirmedQty}/${totalQty})`;
        return '⏳ Pending';
    };
</script>

<svelte:head>
    <title>Order Details | Supplier</title>
</svelte:head>

<div class="detail-page">
    <!-- Header -->
    <div class="header">
        <button class="back-btn" onclick={() => goto('/supplier/orders')}>
            ←
        </button>
        <h1>Order Details</h1>
    </div>

    <!-- Messages -->
    {#if errorMessage}
        <div class="message error">
            <span>❌</span>
            <span>{errorMessage}</span>
        </div>
    {/if}
    
    {#if successMessage}
        <div class="message success">
            <span>✅</span>
            <span>{successMessage}</span>
        </div>
    {/if}

    <!-- Order Info -->
    <div class="info-card">
        <div class="order-number">
            <span class="label">Order Number</span>
            <span class="number">{data.order.orderNumber}</span>
        </div>
        <div class="order-date">
            <span class="label">Order Date</span>
            <span class="date">{formatDate(data.order.createdAt)}</span>
        </div>
        <div class="status-badge status-{data.order.status.toLowerCase()}">
            {data.order.status === 'SUPPLIER_CONFIRMED' ? 'Confirmed' : data.order.status.replace('_', ' ')}
        </div>
    </div>

    <!-- Customer Info -->
    <div class="section">
        <h2>Customer Information</h2>
        <div class="customer-card">
            <div class="customer-avatar">
                {data.order.customer?.name?.charAt(0).toUpperCase() || '?'}
            </div>
            <div class="customer-details">
                <span class="customer-name">{data.order.customer?.name || '-'}</span>
                <span class="customer-phone">{data.order.customer?.phoneNumber || '-'}</span>
            </div>
        </div>
    </div>

    <!-- Order Items - Single Form -->
    {#if !isOrderConfirmed}
        <form method="POST" action="?/submitConfirmations" use:enhance={handleSubmit} class="main-form">
            <div class="section">
                <h2>Order Items</h2>
                <div class="items-list">
                    {#each data.order.items as item (item.id)}
                        <div class="item-card">
                            <div class="item-header">
                                <div>
                                    <span class="item-name">{item.product?.name || 'Unknown'}</span>
                                    {#if item.product?.description}
                                        <span class="item-desc">{item.product.description}</span>
                                    {/if}
                                </div>
                                <span class="item-unit">{item.product?.unit || '-'}</span>
                            </div>
                            
                            <div class="item-details">
                                <span class="item-qty">Qty: {item.quantity}</span>
                                <span class="item-price">Price: {formatCurrency(item.product?.supplierPrice)}</span>
                                <span class="item-subtotal">Total: {formatCurrency(item.product?.supplierPrice * item.quantity)}</span>
                            </div>
                            
                            <!-- Current Status (if already confirmed) -->
                            {#if item.confirmationStatus !== 'PENDING'}
                                <div class="current-status">
                                    <span class="status-badge-small {getStatusStyle(item.confirmationStatus)}">
                                        {getStatusLabel(item.confirmationStatus, item.confirmedQuantity || 0, item.quantity)}
                                    </span>
                                    {#if item.supplierNotes}
                                        <span class="item-note">📝 {item.supplierNotes}</span>
                                    {/if}
                                </div>
                            {:else}
                                <!-- Confirmation Options -->
                                <div class="confirmation-options">
                                    <div class="status-options">
                                        <label class="radio-label">
                                            <input 
                                                type="radio" 
                                                name="status_{item.id}" 
                                                value="CONFIRMED_READY"
                                                onchange={() => onStatusChange(item.id, 'CONFIRMED_READY')}
                                                required
                                            />
                                            <span class="status-badge-small ready">✓ Ready</span>
                                        </label>
                                        
                                        <label class="radio-label">
                                            <input 
                                                type="radio" 
                                                name="status_{item.id}" 
                                                value="CONFIRMED_NOT_READY"
                                                onchange={() => onStatusChange(item.id, 'CONFIRMED_NOT_READY')}
                                            />
                                            <span class="status-badge-small not-ready">✗ Not Ready</span>
                                        </label>
                                        
                                        {#if item.quantity > 1}
                                            <label class="radio-label">
                                                <input 
                                                    type="radio" 
                                                    name="status_{item.id}" 
                                                    value="PARTIAL"
                                                    onchange={() => onStatusChange(item.id, 'PARTIAL')}
                                                />
                                                <span class="status-badge-small partial">◔ Partial</span>
                                            </label>
                                        {/if}
                                    </div>
                                    
                                    <div class="quantity-group" style="display: {showPartialQty[item.id] ? 'flex' : 'none'}">
                                        <label>Confirmed Quantity:</label>
                                        <input 
                                            type="number" 
                                            name="quantity_{item.id}"
                                            min="1" 
                                            max={item.quantity}
                                            value={item.quantity}
                                            class="quantity-input"
                                        />
                                        <span>/ {item.quantity}</span>
                                    </div>
                                    
                                    <div class="notes-group">
                                        <label>Notes (optional):</label>
                                        <textarea 
                                            name="notes_{item.id}"
                                            rows="2" 
                                            placeholder="E.g., Will be restocked in 3 days..."
                                            class="notes-input"
                                        ></textarea>
                                    </div>
                                </div>
                            {/if}
                        </div>
                    {/each}
                </div>
            </div>
            
            <!-- Notes -->
            {#if data.order.notes}
                <div class="section">
                    <h2>Customer Notes</h2>
                    <div class="notes-card">
                        <span class="notes-icon">📝</span>
                        <span class="notes-text">{data.order.notes}</span>
                    </div>
                </div>
            {/if}
            
            <!-- Total -->
            <div class="total-card">
                <div class="total-row">
                    <span>Total Amount</span>
                    <span class="total-amount">{formatCurrency(data.order.totalAmount)}</span>
                </div>
            </div>
            
            <!-- Submit Button -->
            <button type="submit" class="submit-all-btn" disabled={isSubmitting}>
                {#if isSubmitting}
                    <span class="spinner"></span>
                    Submitting...
                {:else}
                    📤 Submit All Confirmations
                {/if}
            </button>
        </form>
        
        <!-- Quick Confirm All Button -->
        <form method="POST" action="?/confirmAllReady" use:enhance={handleConfirmAllReady}>
            <button type="submit" class="confirm-all-btn" disabled={isLoading}>
                {#if isLoading}
                    <span class="spinner"></span>
                    Confirming All...
                {:else}
                    ✓ Confirm All Items as Ready
                {/if}
            </button>
        </form>
        
    {:else}
        <!-- Order Already Confirmed -->
        <div class="section">
            <h2>Order Items</h2>
            <div class="items-list">
                {#each data.order.items as item (item.id)}
                    <div class="item-card confirmed">
                        <div class="item-header">
                            <div>
                                <span class="item-name">{item.product?.name || 'Unknown'}</span>
                                {#if item.product?.description}
                                    <span class="item-desc">{item.product.description}</span>
                                {/if}
                            </div>
                            <span class="item-unit">{item.product?.unit || '-'}</span>
                        </div>
                        
                        <div class="item-details">
                            <span class="item-qty">Qty: {item.quantity}</span>
                            <span class="item-price">Price: {formatCurrency(item.product?.supplierPrice)}</span>
                            <span class="item-subtotal">Total: {formatCurrency(item.product?.supplierPrice * item.quantity)}</span>
                        </div>
                        
                        <div class="current-status">
                            <span class="status-badge-small {getStatusStyle(item.confirmationStatus)}">
                                {getStatusLabel(item.confirmationStatus, item.confirmedQuantity || 0, item.quantity)}
                            </span>
                            {#if item.supplierNotes}
                                <span class="item-note">📝 {item.supplierNotes}</span>
                            {/if}
                        </div>
                    </div>
                {/each}
            </div>
        </div>
        
        <!-- Notes -->
        {#if data.order.notes}
            <div class="section">
                <h2>Customer Notes</h2>
                <div class="notes-card">
                    <span class="notes-icon">📝</span>
                    <span class="notes-text">{data.order.notes}</span>
                </div>
            </div>
        {/if}
        
        <!-- Total -->
        <div class="total-card">
            <div class="total-row">
                <span>Total Amount</span>
                <span class="total-amount">{formatCurrency(data.order.totalAmount)}</span>
            </div>
        </div>
        
        <div class="info-message confirmed">
            <p>✓ This order has been confirmed and is now waiting for admin approval.</p>
            <p class="small">Thank you for your confirmation!</p>
        </div>
    {/if}
</div>

<style>
    .detail-page {
        max-width: 100%;
        min-height: 100vh;
        background: #f5f7fa;
        padding: 16px;
        padding-bottom: 30px;
    }

    .header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;
    }

    .back-btn {
        width: 40px;
        height: 40px;
        background: white;
        border: none;
        border-radius: 30px;
        font-size: 1.2rem;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        cursor: pointer;
    }

    .header h1 {
        font-size: 1.3rem;
        font-weight: 600;
        color: #1e293b;
    }

    .message {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 16px;
        border-radius: 12px;
        margin-bottom: 16px;
        animation: slideIn 0.3s ease;
    }

    .message.error {
        background: #fee2e2;
        border: 1px solid #fecaca;
        color: #dc2626;
    }

    .message.success {
        background: #dcfce7;
        border: 1px solid #bbf7d0;
        color: #16a34a;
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

    .info-card {
        background: white;
        border-radius: 20px;
        padding: 20px;
        margin-bottom: 20px;
        position: relative;
        border: 1px solid #e2e8f0;
    }

    .order-number {
        margin-bottom: 12px;
    }

    .order-number .label, .order-date .label {
        display: block;
        font-size: 0.7rem;
        color: #64748b;
        margin-bottom: 2px;
    }

    .order-number .number {
        font-size: 1.2rem;
        font-weight: 700;
        color: #4CAF50;
        letter-spacing: 0.5px;
    }

    .order-date .date {
        font-size: 0.9rem;
        color: #1e293b;
    }

    .status-badge {
        position: absolute;
        top: 20px;
        right: 20px;
        padding: 6px 14px;
        border-radius: 30px;
        font-size: 0.75rem;
        font-weight: 600;
    }

    .status-pending {
        background: #fff3e0;
        color: #FF9800;
    }

    .status-supplier_confirmed {
        background: #e8f5e9;
        color: #4CAF50;
    }

    .section {
        margin-bottom: 20px;
    }

    .section h2 {
        font-size: 0.9rem;
        font-weight: 600;
        color: #64748b;
        margin-bottom: 8px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .customer-card {
        background: white;
        border-radius: 16px;
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 16px;
        border: 1px solid #e2e8f0;
    }

    .customer-avatar {
        width: 50px;
        height: 50px;
        background: linear-gradient(135deg, #FF9800, #F57C00);
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 1.4rem;
        font-weight: 600;
    }

    .customer-details {
        flex: 1;
    }

    .customer-name {
        display: block;
        font-weight: 600;
        color: #1e293b;
        font-size: 1rem;
        margin-bottom: 4px;
    }

    .customer-phone {
        display: block;
        font-size: 0.85rem;
        color: #64748b;
    }

    .items-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
    }

    .item-card {
        background: white;
        border-radius: 20px;
        padding: 16px;
        border: 1px solid #e2e8f0;
    }

    .item-card.confirmed {
        background: #f8fafc;
        border-left: 4px solid #4CAF50;
    }

    .item-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 12px;
    }

    .item-name {
        font-weight: 700;
        color: #1e293b;
        font-size: 1rem;
        display: block;
    }

    .item-desc {
        display: block;
        font-size: 0.7rem;
        color: #94a3b8;
        margin-top: 2px;
    }

    .item-unit {
        font-size: 0.7rem;
        color: #94a3b8;
        background: #f1f5f9;
        padding: 2px 8px;
        border-radius: 30px;
    }

    .item-details {
        display: flex;
        gap: 16px;
        margin-bottom: 12px;
        font-size: 0.85rem;
        flex-wrap: wrap;
    }

    .item-qty, .item-price, .item-subtotal {
        color: #64748b;
    }

    .item-subtotal {
        font-weight: 600;
        color: #4CAF50;
    }

    .current-status {
        margin-top: 12px;
        padding-top: 8px;
        border-top: 1px dashed #e2e8f0;
    }

    .status-badge-small {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 30px;
        font-size: 0.7rem;
        font-weight: 600;
    }

    .status-badge-small.ready {
        background: #e8f5e9;
        color: #2e7d32;
    }

    .status-badge-small.not-ready {
        background: #ffebee;
        color: #c62828;
    }

    .status-badge-small.partial {
        background: #fff3e0;
        color: #f57c00;
    }

    .status-badge-small.status-pending {
        background: #f1f5f9;
        color: #64748b;
    }

    .item-note {
        display: inline-block;
        margin-left: 12px;
        font-size: 0.7rem;
        color: #f57c00;
        font-style: italic;
    }

    .confirmation-options {
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid #e2e8f0;
    }

    .status-options {
        display: flex;
        gap: 16px;
        margin-bottom: 12px;
        flex-wrap: wrap;
    }

    .radio-label {
        display: flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
    }

    .radio-label input {
        cursor: pointer;
    }

    .quantity-group {
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .quantity-input {
        width: 80px;
        padding: 6px 10px;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        font-size: 0.85rem;
    }

    .notes-group {
        margin-bottom: 8px;
    }

    .notes-input {
        width: 100%;
        padding: 8px 12px;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        font-size: 0.8rem;
        font-family: inherit;
        resize: vertical;
        margin-top: 4px;
    }

    .notes-input:focus {
        outline: none;
        border-color: #4CAF50;
    }

    .submit-all-btn {
        width: 100%;
        background: linear-gradient(135deg, #4CAF50, #2E7D32);
        color: white;
        border: none;
        padding: 16px;
        border-radius: 30px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        margin-top: 20px;
        transition: all 0.2s;
    }

    .submit-all-btn:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(76, 175, 80, 0.4);
    }

    .submit-all-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }

    .confirm-all-btn {
        width: 100%;
        background: linear-gradient(135deg, #FF9800, #F57C00);
        color: white;
        border: none;
        padding: 16px;
        border-radius: 30px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        margin-top: 12px;
        transition: all 0.2s;
    }

    .confirm-all-btn:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(255, 152, 0, 0.4);
    }

    .confirm-all-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }

    .notes-card {
        background: #fff8e7;
        border-radius: 16px;
        padding: 16px;
        display: flex;
        gap: 12px;
        border: 1px solid #ffedd5;
    }

    .notes-icon {
        font-size: 1.2rem;
    }

    .notes-text {
        flex: 1;
        font-size: 0.9rem;
        color: #b45309;
        line-height: 1.4;
    }

    .total-card {
        background: white;
        border-radius: 20px;
        padding: 20px;
        margin-bottom: 20px;
        border: 1px solid #e2e8f0;
    }

    .total-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 1rem;
        color: #64748b;
    }

    .total-amount {
        font-size: 1.4rem;
        font-weight: 700;
        color: #4CAF50;
    }

    .info-message {
        border-radius: 16px;
        padding: 16px;
        text-align: center;
        font-size: 0.9rem;
        margin-top: 20px;
    }

    .info-message.confirmed {
        background: #e3f2fd;
        color: #1976d2;
    }

    .info-message .small {
        font-size: 0.75rem;
        margin-top: 8px;
        opacity: 0.8;
    }

    .spinner {
        width: 16px;
        height: 16px;
        border: 2px solid white;
        border-top-color: transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        display: inline-block;
        margin-right: 8px;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    @media (max-width: 480px) {
        .item-header {
            flex-direction: column;
            gap: 8px;
        }
        
        .item-details {
            flex-direction: column;
            gap: 4px;
        }
        
        .status-options {
            flex-direction: column;
            gap: 8px;
        }
    }
</style>