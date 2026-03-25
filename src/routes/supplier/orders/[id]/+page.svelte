<script lang="ts">
    import type { PageProps } from './$types';
    import { enhance } from '$app/forms';
    import { goto } from '$app/navigation';
    
    let { data, form }: PageProps = $props();
    let isLoading = $state(false);
    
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
    
    // Handle confirm
    const handleConfirm = () => {
        isLoading = true;
        return async ({ result, update }: any) => {
            await update();
            isLoading = false;
            if (result.type === 'success') {
                goto('/supplier/orders');
            }
        };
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
            {data.order.status.replace('_', ' ')}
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

    <!-- Order Items - Tampilkan supplier price -->
    <div class="section">
        <h2>Order Items</h2>
        <div class="items-list">
            {#each data.order.items as item}
                <div class="item-card">
                    <div class="item-header">
                        <span class="item-name">{item.product?.name || 'Unknown'}</span>
                        <span class="item-unit">{item.product?.unit || '-'}</span>
                    </div>
                    <div class="item-details">
                        <span class="item-qty">{item.quantity} ×</span>
                        <span class="item-price">{formatCurrency(item.product?.supplierPrice)}</span>
                        <span class="item-subtotal">{formatCurrency(item.product?.supplierPrice * item.quantity)}</span>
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

    <!-- Confirm Button -->
    {#if data.order.status === 'PENDING'}
        <form method="POST" action="?/confirm" use:enhance={handleConfirm}>
            <button type="submit" class="confirm-btn" disabled={isLoading}>
                {#if isLoading}
                    <span class="spinner"></span>
                    Processing...
                {:else}
                    ✓ Confirm Order
                {/if}
            </button>
        </form>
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
        gap: 8px;
    }

    .item-card {
        background: white;
        border-radius: 16px;
        padding: 14px;
        border: 1px solid #e2e8f0;
    }

    .item-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
    }

    .item-name {
        font-weight: 600;
        color: #1e293b;
        font-size: 0.95rem;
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
        justify-content: space-between;
        align-items: center;
        font-size: 0.9rem;
    }

    .item-qty {
        color: #64748b;
    }

    .item-price {
        color: #64748b;
    }

    .item-subtotal {
        font-weight: 600;
        color: #4CAF50;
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

    .confirm-btn {
        width: 100%;
        background: linear-gradient(135deg, #4CAF50, #2E7D32);
        color: white;
        border: none;
        padding: 16px;
        border-radius: 30px;
        font-size: 1rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(76, 175, 80, 0.4);
        margin-top: 20px;
    }

    .confirm-btn:active {
        transform: scale(0.97);
    }

    .confirm-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }

    .spinner {
        width: 20px;
        height: 20px;
        border: 3px solid rgba(255,255,255,0.3);
        border-top-color: white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    @media (max-width: 480px) {
        .item-header {
            flex-direction: column;
            gap: 4px;
        }
        
        .item-details {
            flex-wrap: wrap;
            gap: 8px;
        }
        
        .confirm-btn {
            padding: 14px;
            font-size: 0.9rem;
        }
    }
</style>