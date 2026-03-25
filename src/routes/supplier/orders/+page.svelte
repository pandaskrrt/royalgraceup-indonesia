<script lang="ts">
    import type { PageProps } from './$types';
    import { goto } from '$app/navigation';

    let { data }: PageProps = $props();
    
    // Format currency to SGD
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
        const d = new Date(date);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (d.toDateString() === today.toDateString()) {
            return `Today, ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
        } else if (d.toDateString() === yesterday.toDateString()) {
            return `Yesterday, ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
        } else {
            return d.toLocaleDateString('en-SG', { 
                day: 'numeric', 
                month: 'short', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    };
    
    // Navigate to order detail
    const viewOrderDetail = (orderId: number) => {
        goto(`/supplier/orders/${orderId}`);
    };
</script>

<svelte:head>
    <title>Supplier Orders</title>
</svelte:head>

<div class="orders-page">
    <!-- Header dengan Info Hari Ini -->
    <div class="header">
        <div>
            <h1>Orders</h1>
            <p class="date-info">{data.stats.date}</p>
        </div>
        <div class="header-stats">
            <span class="stat-badge pending">{data.pendingOrders.length} Pending Today</span>
        </div>
    </div>

    <!-- Stats Cards untuk Hari Ini -->
    <div class="stats-row">
        <div class="stat-card pending">
            <div class="stat-icon">⏳</div>
            <div class="stat-content">
                <span class="stat-label">Pending Today</span>
                <span class="stat-value">{data.stats.totalPendingToday}</span>
            </div>
        </div>

        <div class="stat-card confirmed">
            <div class="stat-icon">✅</div>
            <div class="stat-content">
                <span class="stat-label">Confirmed Today</span>
                <span class="stat-value">{data.stats.totalConfirmedToday}</span>
            </div>
        </div>

        <div class="stat-card total">
            <div class="stat-icon">📦</div>
            <div class="stat-content">
                <span class="stat-label">Total Today</span>
                <span class="stat-value">{data.stats.totalOrdersToday}</span>
            </div>
        </div>
    </div>

    <!-- Pending Orders Section - Hari Ini -->
    <div class="section">
        <div class="section-header">
            <h2>Need Confirmation (Today)</h2>
            <span class="section-badge">{data.pendingOrders.length}</span>
        </div>

        {#if data.pendingOrders.length === 0}
            <div class="empty-state">
                <div class="empty-icon">✅</div>
                <p>All orders confirmed for today</p>
                <span class="empty-sub">No pending orders</span>
            </div>
        {:else}
            <div class="order-list">
                {#each data.pendingOrders as order (order.id)}
                    <div class="order-card pending" onclick={() => viewOrderDetail(order.id)}>
                        <div class="order-card-header">
                            <div class="order-info">
                                <span class="order-number">{order.orderNumber}</span>
                                <span class="order-time">{formatDate(order.createdAt)}</span>
                            </div>
                            <span class="customer-name">{order.customer.name}</span>
                        </div>

                        <!-- Items Preview - Tampilkan supplier price -->
                        <div class="order-items-preview">
                            {#each order.items.slice(0, 2) as item}
                                <div class="preview-item">
                                    <span>{item.product.name}</span>
                                    <span>{item.quantity} {item.product.unit}</span>
                                    <span class="preview-price">{formatCurrency(item.product.supplierPrice)}</span>
                                </div>
                            {/each}
                            {#if order.items.length > 2}
                                <div class="more-items">+{order.items.length - 2} more items</div>
                            {/if}
                        </div>

                        <div class="order-card-footer">
                            <div class="total-amount">
                                <span class="total-label">Total</span>
                                <span class="total-value">{formatCurrency(order.totalAmount)}</span>
                            </div>
                            <div class="action-hint">
                                <span>Click to confirm →</span>
                            </div>
                        </div>
                    </div>
                {/each}
            </div>
        {/if}
    </div>

    <!-- Confirmed Orders Section - Hari Ini -->
    {#if data.confirmedOrders.length > 0}
        <div class="section">
            <div class="section-header">
                <h2>Confirmed Today</h2>
            </div>

            <div class="confirmed-list">
                {#each data.confirmedOrders as order (order.id)}
                    <div class="confirmed-card">
                        <div class="confirmed-header">
                            <span class="confirmed-number">{order.orderNumber}</span>
                            <span class="confirmed-badge">✓ Confirmed</span>
                        </div>
                        <div class="confirmed-body">
                            <span class="confirmed-customer">{order.customer.name}</span>
                            <span class="confirmed-amount">{formatCurrency(order.totalAmount)}</span>
                        </div>
                        <div class="confirmed-time">{formatDate(order.createdAt)}</div>
                    </div>
                {/each}
            </div>
        </div>
    {/if}
</div>

<style>
    .orders-page {
        max-width: 100%;
        padding: 16px;
        background: #f5f7fa;
        min-height: 100vh;
    }

    /* Header */
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
    }

    .header h1 {
        font-size: 1.6rem;
        font-weight: 700;
        color: #1e293b;
        margin-bottom: 4px;
    }

    .date-info {
        font-size: 0.85rem;
        color: #64748b;
    }

    .header-stats {
        display: flex;
        gap: 8px;
    }

    .stat-badge {
        padding: 4px 12px;
        border-radius: 30px;
        font-size: 0.8rem;
        font-weight: 600;
    }

    .stat-badge.pending {
        background: #FF9800;
        color: white;
    }

    /* Stats Row */
    .stats-row {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
        margin-bottom: 24px;
    }

    .stat-card {
        background: white;
        border-radius: 16px;
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        border: 1px solid #edf2f7;
    }

    .stat-card.pending {
        border-left: 4px solid #FF9800;
    }

    .stat-card.confirmed {
        border-left: 4px solid #4CAF50;
    }

    .stat-card.total {
        border-left: 4px solid #2196F3;
    }

    .stat-icon {
        font-size: 1.8rem;
        min-width: 40px;
        text-align: center;
    }

    .stat-content {
        flex: 1;
    }

    .stat-label {
        display: block;
        font-size: 0.7rem;
        color: #64748b;
        font-weight: 500;
        margin-bottom: 4px;
        text-transform: uppercase;
        letter-spacing: 0.3px;
    }

    .stat-value {
        display: block;
        font-size: 1.4rem;
        font-weight: 700;
        color: #1e293b;
        line-height: 1.2;
    }

    /* Section */
    .section {
        margin-bottom: 24px;
    }

    .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
    }

    .section-header h2 {
        font-size: 1rem;
        font-weight: 600;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .section-badge {
        background: #f1f5f9;
        color: #64748b;
        padding: 2px 8px;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 600;
    }

    /* Order List */
    .order-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .order-card {
        background: white;
        border-radius: 20px;
        padding: 16px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        border: 1px solid #edf2f7;
        cursor: pointer;
        transition: all 0.2s;
        position: relative;
        border-left: 4px solid #FF9800;
    }

    .order-card:active {
        transform: scale(0.98);
        background: #f8fafc;
    }

    .order-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
    }

    .order-info {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .order-number {
        font-weight: 600;
        color: #FF9800;
        font-size: 0.9rem;
    }

    .order-time {
        font-size: 0.65rem;
        color: #94a3b8;
    }

    .customer-name {
        font-weight: 500;
        color: #1e293b;
        font-size: 0.85rem;
        background: #f1f5f9;
        padding: 4px 10px;
        border-radius: 20px;
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .order-items-preview {
        background: #f8fafc;
        border-radius: 14px;
        padding: 12px;
        margin-bottom: 12px;
    }

    .preview-item {
        display: flex;
        justify-content: space-between;
        font-size: 0.8rem;
        padding: 4px 0;
        color: #475569;
    }

    .preview-item:not(:last-child) {
        border-bottom: 1px dashed #e2e8f0;
    }

    .preview-price {
        font-weight: 500;
        color: #4CAF50;
    }

    .more-items {
        text-align: center;
        font-size: 0.7rem;
        color: #94a3b8;
        padding-top: 8px;
    }

    .order-card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .total-amount {
        display: flex;
        flex-direction: column;
    }

    .total-label {
        font-size: 0.6rem;
        color: #64748b;
        text-transform: uppercase;
    }

    .total-value {
        font-size: 1.1rem;
        font-weight: 700;
        color: #FF9800;
    }

    .action-hint {
        font-size: 0.7rem;
        color: #4CAF50;
        font-weight: 500;
    }

    /* Confirmed List */
    .confirmed-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .confirmed-card {
        background: white;
        border-radius: 16px;
        padding: 14px;
        border: 1px solid #edf2f7;
        border-left: 4px solid #4CAF50;
    }

    .confirmed-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 6px;
    }

    .confirmed-number {
        font-weight: 600;
        color: #4CAF50;
        font-size: 0.85rem;
    }

    .confirmed-badge {
        background: #e8f5e9;
        color: #4CAF50;
        padding: 2px 8px;
        border-radius: 20px;
        font-size: 0.65rem;
        font-weight: 600;
    }

    .confirmed-body {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 4px;
    }

    .confirmed-customer {
        font-size: 0.85rem;
        font-weight: 500;
        color: #1e293b;
    }

    .confirmed-amount {
        font-weight: 600;
        color: #4CAF50;
        font-size: 0.9rem;
    }

    .confirmed-time {
        font-size: 0.6rem;
        color: #94a3b8;
        text-align: right;
    }

    /* Empty State */
    .empty-state {
        text-align: center;
        padding: 40px 20px;
        background: white;
        border-radius: 20px;
    }

    .empty-icon {
        font-size: 2.5rem;
        margin-bottom: 8px;
        opacity: 0.5;
    }

    .empty-state p {
        font-size: 0.95rem;
        color: #1e293b;
        font-weight: 500;
        margin-bottom: 4px;
    }

    .empty-sub {
        font-size: 0.8rem;
        color: #94a3b8;
    }

    /* Touch-friendly */
    .order-card, .confirmed-card {
        touch-action: manipulation;
    }

    /* Responsive */
    @media (max-width: 640px) {
        .stats-row {
            grid-template-columns: 1fr;
        }
    }
</style>