<script lang="ts">
    import type { PageProps } from './$types';
    import { goto } from '$app/navigation';

    let { data }: PageProps = $props();
    
    // State untuk tab aktif
    let activeTab = $state('pending');
    
    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };
    
    // Format date relative
    const formatRelativeTime = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - new Date(date).getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (minutes < 1) return 'Baru saja';
        if (minutes < 60) return `${minutes}m lalu`;
        if (hours < 24) return `${hours}j lalu`;
        if (days === 1) return 'Kemarin';
        return `${days}h lalu`;
    };
    
    // Fungsi untuk redirect ke halaman konfirmasi
    const goToConfirmPage = (orderId: number) => {
        goto(`/supplier/orders/${orderId}`);
    };
</script>

<div class="mobile-dashboard">
    <!-- Header dengan Welcome -->
    <div class="header">
        <div class="welcome-section">
            <h1>Dashboard</h1>
            <p class="date">
                {new Date().toLocaleDateString('id-ID', { 
                    day: 'numeric', 
                    month: 'short' 
                })}
            </p>
        </div>
        <div class="profile-icon">
            <span>👤</span>
        </div>
    </div>

    <!-- Stats Cards Horizontal - 2 Kolom (Diperkecil) -->
    <div class="stats-row">
        <div class="stat-card pending">
            <div class="stat-icon">⏳</div>
            <div class="stat-content">
                <span class="stat-label">Pending</span>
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

    <!-- Section Title with Tab -->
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

    <!-- Content berdasarkan tab -->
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
                    {#each data.pendingOrders as order}
                        <div class="order-card">
                            <!-- Header Order -->
                            <div class="order-card-header">
                                <div class="order-info">
                                    <span class="order-number">{order.orderNumber.slice(-6)}</span>
                                    <span class="order-time">{formatRelativeTime(order.createdAt)}</span>
                                </div>
                                <span class="customer-badge">{order.customer.name.split(' ')[0]}</span>
                            </div>

                            <!-- Items Preview -->
                            <div class="items-preview">
                                {#each order.items.slice(0, 2) as item}
                                    <div class="preview-item">
                                        <span>{item.product.name.length > 15 ? item.product.name.slice(0, 12) + '...' : item.product.name}</span>
                                        <span>{item.quantity} {item.product.unit}</span>
                                        <span class="preview-price">{formatCurrency(item.price)}</span>
                                    </div>
                                {/each}
                                {#if order.items.length > 2}
                                    <div class="more-items">
                                        +{order.items.length - 2}
                                    </div>
                                {/if}
                            </div>

                            <!-- Footer dengan Total & Action -->
                            <div class="order-card-footer">
                                <div class="total-info">
                                    <span class="total-label">Total</span>
                                    <span class="total-value">{formatCurrency(order.totalAmount)}</span>
                                </div>
                                <button 
                                    class="confirm-btn"
                                    onclick={() => goToConfirmPage(order.id)}
                                    title="Konfirmasi Order"
                                >
                                    ✓
                                </button>
                            </div>
                        </div>
                    {/each}
                </div>
            {/if}
        {:else}
            <!-- Recent Orders -->
            <div class="recent-list">
                {#each data.allOrders as order}
                    <div class="recent-card">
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
                        <div class="recent-time">{formatRelativeTime(order.createdAt)}</div>
                    </div>
                {/each}
            </div>
        {/if}
    </div>
</div>

<style>
    .mobile-dashboard {
        max-width: 100%;
        width: 100%;
        min-height: 100vh;
        background: #f5f7fa;
        padding: 12px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        box-sizing: border-box;
        overflow-x: hidden;
    }

    /* Header - Lebih kecil */
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
    }

    .welcome-section h1 {
        font-size: 1.4rem;
        font-weight: 600;
        color: #1e293b;
        margin-bottom: 2px;
    }

    .date {
        color: #64748b;
        font-size: 0.75rem;
    }

    .profile-icon {
        width: 36px;
        height: 36px;
        background: #4CAF50;
        border-radius: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        box-shadow: 0 2px 8px rgba(76, 175, 80, 0.2);
    }

    /* Stats Row - Lebih kecil */
    .stats-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 20px;
    }

    .stat-card {
        background: white;
        border-radius: 16px;
        padding: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 1px 4px rgba(0,0,0,0.02);
        border: 1px solid #edf2f7;
    }

    .stat-card.pending {
        border-left: 3px solid #FF9800;
    }

    .stat-card.confirmed {
        border-left: 3px solid #4CAF50;
    }

    .stat-icon {
        font-size: 1.4rem;
        min-width: 32px;
        text-align: center;
    }

    .stat-content {
        flex: 1;
    }

    .stat-label {
        display: block;
        font-size: 0.65rem;
        color: #64748b;
        font-weight: 500;
        margin-bottom: 2px;
    }

    .stat-value {
        display: block;
        font-size: 1.2rem;
        font-weight: 600;
        color: #1e293b;
        line-height: 1;
    }

    /* Section Header - Lebih kecil */
    .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
    }

    .section-header h2 {
        font-size: 1rem;
        font-weight: 600;
        color: #1e293b;
    }

    .tab-switch {
        display: flex;
        background: #f1f5f9;
        border-radius: 20px;
        padding: 2px;
    }

    .tab-option {
        padding: 6px 14px;
        border: none;
        background: transparent;
        border-radius: 18px;
        font-size: 0.75rem;
        font-weight: 500;
        color: #64748b;
        cursor: pointer;
        position: relative;
        min-width: 70px;
    }

    .tab-option.active {
        background: white;
        color: #4CAF50;
        box-shadow: 0 1px 4px rgba(0,0,0,0.05);
    }

    .pending-badge {
        position: absolute;
        top: -2px;
        right: -2px;
        background: #ff4444;
        color: white;
        font-size: 0.55rem;
        padding: 2px 5px;
        border-radius: 20px;
        font-weight: 600;
    }

    /* Order Cards - Lebih compact */
    .order-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .order-card {
        background: white;
        border-radius: 20px;
        padding: 14px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        border: 1px solid #edf2f7;
        cursor: pointer;
        transition: all 0.2s;
    }

    .order-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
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
        color: #4CAF50;
        font-size: 0.85rem;
    }

    .order-time {
        font-size: 0.6rem;
        color: #94a3b8;
    }

    .customer-badge {
        background: #f1f5f9;
        padding: 4px 10px;
        border-radius: 20px;
        font-size: 0.7rem;
        font-weight: 500;
        color: #1e293b;
        max-width: 80px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .items-preview {
        background: #f8fafc;
        border-radius: 14px;
        padding: 10px;
        margin-bottom: 12px;
    }

    .preview-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 4px 0;
        font-size: 0.75rem;
    }

    .preview-item:not(:last-child) {
        border-bottom: 1px dashed #e2e8f0;
    }

    .preview-price {
        font-weight: 500;
        color: #1e293b;
        font-size: 0.75rem;
    }

    .more-items {
        text-align: center;
        font-size: 0.65rem;
        color: #94a3b8;
        padding-top: 6px;
    }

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
        font-size: 0.6rem;
        color: #64748b;
    }

    .total-value {
        font-size: 1rem;
        font-weight: 600;
        color: #4CAF50;
    }

    .confirm-btn {
        background: #4CAF50;
        color: white;
        border: none;
        width: 44px;
        height: 44px;
        border-radius: 30px;
        font-size: 1.2rem;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 10px rgba(76, 175, 80, 0.3);
        transition: all 0.2s;
    }

    .confirm-btn:hover {
        background: #45a049;
        transform: scale(1.05);
        box-shadow: 0 6px 15px rgba(76, 175, 80, 0.4);
    }

    .confirm-btn:active {
        transform: scale(0.95);
    }

    /* Recent List - Lebih compact */
    .recent-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .recent-card {
        background: white;
        border-radius: 16px;
        padding: 12px;
        border: 1px solid #edf2f7;
    }

    .recent-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 6px;
    }

    .recent-number {
        font-weight: 600;
        color: #4CAF50;
        font-size: 0.8rem;
    }

    .status-badge {
        font-size: 0.7rem;
        padding: 3px 8px;
        border-radius: 20px;
    }

    .status-pending { background: #fff3e0; color: #FF9800; }
    .status-supplier_confirmed { background: #e8f5e9; color: #4CAF50; }

    .recent-card-body {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 4px;
    }

    .recent-customer {
        font-size: 0.8rem;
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
        font-size: 0.85rem;
    }

    .recent-card .recent-time {
        font-size: 0.6rem;
        color: #94a3b8;
        text-align: right;
    }

    /* Empty State */
    .empty-state {
        text-align: center;
        padding: 40px 20px;
    }

    .empty-icon {
        font-size: 2.5rem;
        margin-bottom: 8px;
        opacity: 0.5;
    }

    .empty-state p {
        font-size: 0.9rem;
        color: #94a3b8;
    }

    /* Touch-friendly */
    button {
        min-height: 44px;
        touch-action: manipulation;
    }
</style>