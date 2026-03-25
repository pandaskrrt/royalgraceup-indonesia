<script lang="ts">
    import type { PageProps } from './$types';
    import { enhance } from '$app/forms';
    import { goto } from '$app/navigation';
    
    let { data, form }: PageProps = $props();
    let isLoading = $state(false);
    let isSending = $state(false);
    let selectedStatus = $state('');
    
    // Format currency to SGD
    const formatCurrency = (amount: number) => {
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
    
    // Status badge style
    const getStatusStyle = (status: string) => {
        const styles: Record<string, string> = {
            'PENDING': 'status-pending',
            'SUPPLIER_CONFIRMED': 'status-supplier',
            'ADMIN_CONFIRMED': 'status-admin',
            'INVOICE_CREATED': 'status-invoice',
            'INVOICE_SENT': 'status-sent',
            'PROCESSING': 'status-processing',
            'READY_FOR_SHIPPING': 'status-ready',
            'SHIPPED': 'status-shipped',
            'DELIVERED': 'status-delivered',
            'CANCELLED': 'status-cancelled'
        };
        return styles[status] || 'status-default';
    };
    
    const getStatusLabel = (status: string) => {
        const labels: Record<string, string> = {
            'PENDING': 'Pending',
            'SUPPLIER_CONFIRMED': 'Supplier Confirmed',
            'ADMIN_CONFIRMED': 'Admin Confirmed',
            'INVOICE_CREATED': 'Invoice Created',
            'INVOICE_SENT': 'Invoice Sent',
            'PROCESSING': 'Processing',
            'READY_FOR_SHIPPING': 'Ready to Ship',
            'SHIPPED': 'Shipped',
            'DELIVERED': 'Delivered',
            'CANCELLED': 'Cancelled'
        };
        return labels[status] || status;
    };
    
    // Shipping status options
    const shippingStatuses = [
        { value: 'PROCESSING', label: 'Processing' },
        { value: 'READY_FOR_SHIPPING', label: 'Ready to Ship' },
        { value: 'SHIPPED', label: 'Shipped' },
        { value: 'DELIVERED', label: 'Delivered' }
    ];
    
    // Handle admin confirm
    const handleAdminConfirm = () => {
        isLoading = true;
        return async ({ result, update }: any) => {
            await update();
            isLoading = false;
            if (result.type === 'success') {
                window.location.reload();
            }
        };
    };
    
    // Handle create invoice
    const handleCreateInvoice = () => {
        isLoading = true;
        return async ({ result, update }: any) => {
            await update();
            isLoading = false;
            if (result.type === 'success') {
                window.location.reload();
            }
        };
    };
    
    // NEW: Handle send invoice via WhatsApp
    const handleSendInvoice = () => {
        isSending = true;
        return async ({ result, update }: any) => {
            await update();
            isSending = false;
            if (result.type === 'success' && result.data?.whatsappLink) {
                // Open WhatsApp in new tab
                window.open(result.data.whatsappLink, '_blank');
                // Reload page to show updated status
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            } else if (result.data?.error) {
                alert(result.data.error);
            }
        };
    };
    
    // Handle status update
    const handleStatusUpdate = () => {
        isLoading = true;
        return async ({ result, update }: any) => {
            await update();
            isLoading = false;
            if (result.type === 'success') {
                window.location.reload();
            }
        };
    };
    
    // Handle cancel order
    const handleCancelOrder = () => {
        if (confirm('Are you sure you want to cancel this order?')) {
            isLoading = true;
            return async ({ result, update }: any) => {
                await update();
                isLoading = false;
                if (result.type === 'success') {
                    window.location.reload();
                }
            };
        }
    };
</script>

<svelte:head>
    <title>Order Details | Admin</title>
</svelte:head>

<div class="detail-page">
    <!-- Header -->
    <div class="header">
        <button class="back-btn" onclick={() => goto('/admin/orders')}>
            ←
        </button>
        <h1>Order Details</h1>
    </div>

    <!-- Order Info Card -->
    <div class="info-card">
        <div class="order-number-badge">
            <span class="label">Order Number</span>
            <span class="number">{data.order.orderNumber}</span>
        </div>
        <div class="order-date">
            <span class="label">Order Date</span>
            <span class="date">{formatDate(data.order.createdAt)}</span>
        </div>
        <div class="status-badge {getStatusStyle(data.order.status)}">
            {getStatusLabel(data.order.status)}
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

    <!-- Order Items -->
    <div class="section">
        <h2>Order Items</h2>
        <div class="items-list">
            {#each data.order.items as item}
                <div class="item-card">
                    <div class="item-info">
                        <span class="item-name">{item.product?.name || 'Unknown'}</span>
                        <span class="item-unit">{item.product?.unit || '-'}</span>
                    </div>
                    <div class="item-details">
                        <span class="item-qty">{item.quantity} ×</span>
                        <span class="item-price">{formatCurrency(item.price)}</span>
                        <span class="item-subtotal">{formatCurrency(item.subtotal)}</span>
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

    <!-- Action Buttons based on Status -->
    <div class="action-buttons">
        <!-- Status: PENDING -->
        {#if data.order.status === 'PENDING'}
            <div class="info-message">
                <p>⏳ Waiting for supplier confirmation...</p>
            </div>
            <form method="POST" action="?/updateStatus" use:enhance={handleCancelOrder}>
                <input type="hidden" name="status" value="CANCELLED" />
                <button type="submit" class="action-btn cancel" disabled={isLoading}>
                    {#if isLoading}
                        <span class="spinner"></span>
                        Cancelling...
                    {:else}
                        ❌ Cancel Order
                    {/if}
                </button>
            </form>
        {/if}

        <!-- Status: SUPPLIER_CONFIRMED -->
        {#if data.order.status === 'SUPPLIER_CONFIRMED'}
            <div class="info-message success">
                <p>✅ Supplier has confirmed this order</p>
            </div>
            <form method="POST" action="?/adminConfirm" use:enhance={handleAdminConfirm}>
                <button type="submit" class="action-btn admin-confirm" disabled={isLoading}>
                    {#if isLoading}
                        <span class="spinner"></span>
                        Processing...
                    {:else}
                        ✓ Confirm Order
                    {/if}
                </button>
            </form>
            <form method="POST" action="?/updateStatus" use:enhance={handleCancelOrder}>
                <input type="hidden" name="status" value="CANCELLED" />
                <button type="submit" class="action-btn cancel secondary" disabled={isLoading}>
                    ❌ Cancel Order
                </button>
            </form>
        {/if}

        <!-- Status: ADMIN_CONFIRMED -->
        {#if data.order.status === 'ADMIN_CONFIRMED'}
            <div class="info-message success">
                <p>✅ Order confirmed by admin. Ready to create invoice.</p>
            </div>
            <form method="POST" action="?/createInvoice" use:enhance={handleCreateInvoice}>
                <button type="submit" class="action-btn create-invoice" disabled={isLoading}>
                    {#if isLoading}
                        <span class="spinner"></span>
                        Creating...
                    {:else}
                        📄 Create Invoice
                    {/if}
                </button>
            </form>
        {/if}

        <!-- NEW: Status: INVOICE_CREATED - Show Send Invoice Button -->
        {#if data.order.status === 'INVOICE_CREATED' && !data.order.invoiceSent}
            <div class="info-message invoice-ready">
                <p>📄 Invoice has been created. Ready to send to customer.</p>
            </div>
            <form method="POST" action="?/sendInvoice" use:enhance={handleSendInvoice}>
                <button type="submit" class="action-btn send-invoice" disabled={isSending}>
                    {#if isSending}
                        <span class="spinner"></span>
                        Preparing...
                    {:else}
                        💬 Send via WhatsApp
                    {/if}
                </button>
            </form>
            <div class="info-tip">
                💡 Tip: WhatsApp will open with auto-filled message. Just send it!
            </div>
        {/if}

        <!-- Status: INVOICE_SENT, PROCESSING, READY_FOR_SHIPPING, SHIPPED -->
        {#if ['INVOICE_SENT', 'PROCESSING', 'READY_FOR_SHIPPING', 'SHIPPED'].includes(data.order.status)}
            <div class="status-update">
                <h3>Update Shipping Status</h3>
                <form method="POST" action="?/updateStatus" use:enhance={handleStatusUpdate}>
                    <select name="status" bind:value={selectedStatus} class="status-select">
                        <option value="" disabled>Select status</option>
                        {#each shippingStatuses as s}
                            <option value={s.value} selected={data.order.status === s.value}>
                                {s.label}
                            </option>
                        {/each}
                    </select>
                    <button type="submit" class="action-btn update-status" disabled={isLoading || !selectedStatus}>
                        {#if isLoading}
                            <span class="spinner"></span>
                            Updating...
                        {:else}
                            Update Status
                        {/if}
                    </button>
                </form>
            </div>
        {/if}

        <!-- Status: DELIVERED -->
        {#if data.order.status === 'DELIVERED'}
            <div class="info-message completed">
                <p>✅ Order has been delivered successfully!</p>
            </div>
        {/if}

        <!-- Status: CANCELLED -->
        {#if data.order.status === 'CANCELLED'}
            <div class="info-message cancelled">
                <p>❌ This order has been cancelled</p>
            </div>
        {/if}
    </div>
</div>

<style>
    /* Keep all existing styles and add these new ones */
    
    .action-btn.send-invoice {
        background: linear-gradient(135deg, #25D366, #128C7E);
        color: white;
        box-shadow: 0 8px 20px rgba(37, 211, 102, 0.3);
    }
    
    .info-message.invoice-ready {
        background: #f3e5f5;
        border-left-color: #9c27b0;
        color: #6a1b9a;
    }
    
    .info-tip {
        background: #fff8e1;
        border-radius: 12px;
        padding: 10px 16px;
        font-size: 0.8rem;
        color: #f57c00;
        text-align: center;
    }
    
    /* Rest of existing styles remain the same */
    .detail-page {
        max-width: 100%;
        min-height: 100vh;
        background: #f5f7fa;
        padding: 16px;
        padding-bottom: 30px;
    }

    /* ... (keep all other existing styles) ... */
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
        border: 1px solid #edf2f7;
    }

    .order-number-badge {
        margin-bottom: 12px;
    }

    .order-number-badge .label {
        display: block;
        font-size: 0.7rem;
        color: #64748b;
        margin-bottom: 2px;
    }

    .order-number-badge .number {
        font-size: 1.2rem;
        font-weight: 700;
        color: #4CAF50;
        letter-spacing: 0.5px;
    }

    .order-date .label {
        font-size: 0.7rem;
        color: #64748b;
        display: block;
        margin-bottom: 2px;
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

    .status-pending { background: #fff3e0; color: #f57c00; }
    .status-supplier { background: #e8f5e9; color: #4CAF50; }
    .status-admin { background: #e3f2fd; color: #1976d2; }
    .status-invoice { background: #f3e5f5; color: #9c27b0; }
    .status-sent { background: #e1f5fe; color: #0288d1; }
    .status-processing { background: #fff8e1; color: #ffa000; }
    .status-ready { background: #e0f2f1; color: #00796b; }
    .status-shipped { background: #e8eaf6; color: #3f51b5; }
    .status-delivered { background: #e8f5e8; color: #2e7d32; }
    .status-cancelled { background: #ffebee; color: #c62828; }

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
        border: 1px solid #edf2f7;
    }

    .customer-avatar {
        width: 50px;
        height: 50px;
        background: linear-gradient(135deg, #4CAF50, #2E7D32);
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
        border: 1px solid #edf2f7;
    }

    .item-info {
        display: flex;
        justify-content: space-between;
        margin-bottom: 6px;
    }

    .item-name {
        font-weight: 500;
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
        border: 1px solid #edf2f7;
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

    .action-buttons {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-top: 20px;
    }

    .info-message {
        background: #f1f5f9;
        border-radius: 16px;
        padding: 16px;
        text-align: center;
        font-size: 0.9rem;
        color: #475569;
        border-left: 4px solid #94a3b8;
    }

    .info-message.success {
        background: #f0fdf4;
        border-left-color: #4CAF50;
        color: #166534;
    }

    .info-message.completed {
        background: #f0fdf4;
        border-left-color: #4CAF50;
        color: #166534;
    }

    .info-message.cancelled {
        background: #fef2f2;
        border-left-color: #ef4444;
        color: #991b1b;
    }

    .action-btn {
        width: 100%;
        padding: 14px;
        border: none;
        border-radius: 30px;
        font-size: 1rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        cursor: pointer;
        transition: all 0.2s;
    }

    .action-btn.admin-confirm {
        background: linear-gradient(135deg, #4CAF50, #2E7D32);
        color: white;
        box-shadow: 0 8px 20px rgba(76, 175, 80, 0.4);
    }

    .action-btn.create-invoice {
        background: linear-gradient(135deg, #FF9800, #F57C00);
        color: white;
        box-shadow: 0 8px 20px rgba(255, 152, 0, 0.3);
    }

    .action-btn.update-status {
        background: linear-gradient(135deg, #2196F3, #1976D2);
        color: white;
    }

    .action-btn.cancel {
        background: #ef4444;
        color: white;
    }

    .action-btn.cancel.secondary {
        background: #f1f5f9;
        color: #ef4444;
        border: 1px solid #ef4444;
    }

    .action-btn:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 12px 24px rgba(0,0,0,0.2);
    }

    .action-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
        transform: none;
    }

    .status-update {
        background: white;
        border-radius: 20px;
        padding: 20px;
        border: 1px solid #edf2f7;
    }

    .status-update h3 {
        font-size: 1rem;
        font-weight: 600;
        color: #1e293b;
        margin-bottom: 12px;
    }

    .status-select {
        width: 100%;
        height: 48px;
        padding: 0 16px;
        border: 2px solid #e2e8f0;
        border-radius: 16px;
        font-size: 0.95rem;
        margin-bottom: 12px;
        background: white;
    }

    .status-select:focus {
        outline: none;
        border-color: #4CAF50;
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

    @media (max-width: 480px) {
        .action-btn {
            padding: 12px;
            font-size: 0.9rem;
        }
    }
</style>