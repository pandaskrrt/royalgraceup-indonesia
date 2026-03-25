<script lang="ts">
    import type { PageProps } from './$types';
    import { goto } from '$app/navigation';

    let { data }: PageProps = $props();
    
    // State untuk tab aktif
    let activeTab = $state('pending');
    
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
    
    // Format date relative
    const formatRelativeTime = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - new Date(date).getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days === 1) return 'Yesterday';
        return `${days}d ago`;
    };
    
    // Format date full
    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('en-SG', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    };
    
    // Navigate to order detail
    const goToConfirmPage = (orderId: number) => {
        goto(`/supplier/orders/${orderId}`);
    };
</script>

<svelte:head>
    <title>Supplier Dashboard</title>
</svelte:head>

<div class="supplier-dashboard">
    <!-- Header -->
    <div class="header">
        <div class="welcome-section">
            <h1>Dashboard</h1>
            <p class="date">
                {new Date().toLocaleDateString('en-SG', { 
                    day: 'numeric', 
                    month: 'short' 
                })}
            </p>
        </div>
        <div class="profile-icon">
            <span>👤</span>
        </div>
    </div>

    <!-- Stats Cards -->
    <div class="stats-row">
        <div class="stat-card pending">
            <div class="stat-icon">⏳</div>
            <div class="stat-content">
                <span class="stat-label">Pending Orders</span>
                <span class="stat-value">{data.stats.totalPending}</span>
            </div>
        </div>

        <div class="stat-card confirmed">
            <div class="stat-icon">✅</div>
            <div class="stat-content">
                <span class="stat-label">Confirmed</span>
                <span class="stat-value">{data.stats.totalConfirmed}</span>
            </div>
        </div>
    </div>

    <!-- Tab Navigation -->
    <div class="section-header">
        <h2>Orders</h2>
        <div class="tab-switch">
            <button 
                class="tab-option"
                class:active={activeTab === 'pending'}
                onclick={() => activeTab = 'pending'}
            >
                Pending
                {#if data.stats.totalPending > 0}
                    <span class="pending-badge">{data.stats.totalPending}</span>
                {/if}
            </button>
            <button 
                class="tab-option"
                class:active={activeTab === 'recent'}
                onclick={() => activeTab = 'recent'}
            >
                Recent
            </button>
        </div>
    </div>

    <!-- Content based on tab -->
    <div class="content">
        {#if activeTab === 'pending'}
            <!-- Pending Orders -->
            {#if data.pendingOrders.length === 0}
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <p>No pending orders</p>
                </div>
            {:else}
                <div class="order-list">
                    {#each data.pendingOrders as order (order.id)}
                        <div class="order-card" onclick={() => goToConfirmPage(order.id)}>
                            <!-- Header -->
                            <div class="order-card-header">
                                <div class="order-info">
                                    <span class="order-number">{order.orderNumber.slice(-6)}</span>
                                    <span class="order-time">{formatRelativeTime(order.createdAt)}</span>
                                </div>
                                <span class="customer-badge">{order.customer.name.split(' ')[0]}</span>
                            </div>

                            <!-- Items Preview - Tampilkan supplier price -->
                            <div class="items-preview">
                                {#each order.items.slice(0, 2) as item}
                                    <div class="preview-item">
                                        <span class="item-name">
                                            {item.product.name.length > 15 ? item.product.name.slice(0, 12) + '...' : item.product.name}
                                        </span>
                                        <span class="item-qty">{item.quantity} {item.product.unit}</span>
                                        <span class="item-price">{formatCurrency(item.product.supplierPrice)}</span>
                                    </div>
                                {/each}
                                {#if order.items.length > 2}
                                    <div class="more-items">
                                        +{order.items.length - 2}
                                    </div>
                                {/if}
                            </div>

                            <!-- Footer -->
                            <div class="order-card-footer">
                                <div class="total-info">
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
        {:else}
            <!-- Recent Orders -->
            <div class="recent-list">
                {#each data.allOrders as order (order.id)}
                    <div class="recent-card" onclick={() => goToConfirmPage(order.id)}>
                        <div class="recent-card-header">
                            <span class="recent-number">{order.orderNumber.slice(-6)}</span>
                            <span class="status-badge status-{order.status.toLowerCase()}">
                                {order.status === 'SUPPLIER_CONFIRMED' ? '✓' : 
                                 order.status === 'PENDING' ? '⏳' :
                                 order.status === 'DELIVERED' ? '📦' : '📋'}
                            </span>
                        </div>
                        <div class="recent-card-body">
                            <span class="recent-customer">{order.customer.name.split(' ')[0]}</span>
                            <span class="recent-amount">{formatCurrency(order.totalAmount)}</span>
                        </div>
                        <div class="recent-time">{formatDate(order.createdAt)}</div>
                    </div>
                {/each}
            </div>
        {/if}
    </div>
</div>

<style>
    .supplier-dashboard {
        max-width: 100%;
        width: 100%;
        min-height: 100vh;
        background: #f5f7fa;
        padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        box-sizing: border-box;
        overflow-x: hidden;
    }

    /* Header */
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
    }

    .welcome-section h1 {
        font-size: 1.6rem;
        font-weight: 700;
        color: #1e293b;
        margin-bottom: 4px;
    }

    .date {
        color: #64748b;
        font-size: 0.85rem;
    }

    .profile-icon {
        width: 44px;
        height: 44px;
        background: linear-gradient(135deg, #FF9800, #F57C00);
        border-radius: 22px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        box-shadow: 0 4px 12px rgba(255, 152, 0, 0.2);
        color: white;
    }

    /* Stats Row */
    .stats-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-bottom: 24px;
    }

    .stat-card {
        background: white;
        border-radius: 20px;
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        border: 1px solid #e2e8f0;
    }

    .stat-card.pending {
        border-left: 4px solid #FF9800;
    }

    .stat-card.confirmed {
        border-left: 4px solid #4CAF50;
    }

    .stat-icon {
        font-size: 1.8rem;
        min-width: 44px;
        text-align: center;
    }

    .stat-content {
        flex: 1;
    }

    .stat-label {
        display: block;
        font-size: 0.75rem;
        color: #64748b;
        font-weight: 500;
        margin-bottom: 4px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .stat-value {
        display: block;
        font-size: 1.4rem;
        font-weight: 700;
        color: #1e293b;
        line-height: 1.2;
    }

    /* Section Header */
    .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
    }

    .section-header h2 {
        font-size: 1.1rem;
        font-weight: 600;
        color: #1e293b;
    }

    .tab-switch {
        display: flex;
        background: #f1f5f9;
        border-radius: 24px;
        padding: 4px;
    }

    .tab-option {
        padding: 6px 16px;
        border: none;
        background: transparent;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
        color: #64748b;
        cursor: pointer;
        position: relative;
        min-width: 80px;
        transition: all 0.2s;
    }

    .tab-option.active {
        background: white;
        color: #4CAF50;
        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }

    .pending-badge {
        position: absolute;
        top: -4px;
        right: -4px;
        background: #ef4444;
        color: white;
        font-size: 0.6rem;
        padding: 2px 6px;
        border-radius: 20px;
        font-weight: 600;
    }

    /* Order Cards */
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
        border: 1px solid #e2e8f0;
        cursor: pointer;
        transition: all 0.2s;
    }

    .order-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(0,0,0,0.08);
        border-color: #FF9800;
    }

    .order-card:active {
        transform: translateY(0);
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
        font-size: 0.7rem;
        color: #94a3b8;
    }

    .customer-badge {
        background: #f1f5f9;
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 500;
        color: #1e293b;
        max-width: 100px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* Items Preview */
    .items-preview {
        background: #f8fafc;
        border-radius: 14px;
        padding: 12px;
        margin-bottom: 12px;
    }

    .preview-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 0;
        font-size: 0.8rem;
    }

    .preview-item:not(:last-child) {
        border-bottom: 1px dashed #e2e8f0;
    }

    .item-name {
        font-weight: 500;
        color: #1e293b;
        flex: 1;
    }

    .item-qty {
        color: #64748b;
        margin: 0 12px;
    }

    .item-price {
        font-weight: 600;
        color: #4CAF50;
    }

    .more-items {
        text-align: center;
        font-size: 0.7rem;
        color: #94a3b8;
        padding-top: 8px;
    }

    /* Order Footer */
    .order-card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .total-info {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .total-label {
        font-size: 0.65rem;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .total-value {
        font-size: 1rem;
        font-weight: 700;
        color: #FF9800;
    }

    .action-hint {
        font-size: 0.7rem;
        color: #4CAF50;
        font-weight: 500;
    }

    /* Recent List */
    .recent-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .recent-card {
        background: white;
        border-radius: 16px;
        padding: 14px;
        border: 1px solid #e2e8f0;
        cursor: pointer;
        transition: all 0.2s;
    }

    .recent-card:hover {
        border-color: #4CAF50;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }

    .recent-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
    }

    .recent-number {
        font-weight: 600;
        color: #4CAF50;
        font-size: 0.85rem;
    }

    .status-badge {
        font-size: 0.7rem;
        padding: 4px 10px;
        border-radius: 20px;
        font-weight: 600;
    }

    .status-pending { background: #fff3e0; color: #FF9800; }
    .status-supplier_confirmed { background: #e8f5e9; color: #4CAF50; }

    .recent-card-body {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 6px;
    }

    .recent-customer {
        font-size: 0.85rem;
        font-weight: 500;
        color: #1e293b;
        max-width: 60%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .recent-amount {
        font-weight: 600;
        color: #4CAF50;
        font-size: 0.9rem;
    }

    .recent-time {
        font-size: 0.65rem;
        color: #94a3b8;
        text-align: right;
    }

    /* Empty State */
    .empty-state {
        text-align: center;
        padding: 60px 20px;
        background: white;
        border-radius: 20px;
    }

    .empty-icon {
        font-size: 3rem;
        margin-bottom: 12px;
        opacity: 0.5;
    }

    .empty-state p {
        font-size: 0.95rem;
        color: #64748b;
    }

    /* Touch-friendly */
    button, .order-card, .recent-card {
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
    }
</style>