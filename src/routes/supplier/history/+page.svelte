<script lang="ts">
    import type { PageProps } from './$types';
    import { goto } from '$app/navigation';
    import { page } from '$app/stores';

    let { data }: PageProps = $props();
    
    // State untuk filter
    let startDate = $state(data.filters.startDate);
    let endDate = $state(data.filters.endDate);
    let statusFilter = $state(data.filters.status);
    let currentPage = $state(data.pagination.currentPage);
    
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
        const d = new Date(date);
        return d.toLocaleDateString('en-SG', { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };
    
    // Format date untuk input
    const formatDateForInput = (date: Date) => {
        const d = new Date(date);
        return d.toISOString().split('T')[0];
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
    
    // Apply filters
    const applyFilters = () => {
        const params = new URLSearchParams();
        if (startDate) params.set('startDate', startDate);
        if (endDate) params.set('endDate', endDate);
        if (statusFilter !== 'ALL') params.set('status', statusFilter);
        params.set('page', '1');
        
        goto(`/supplier/history?${params.toString()}`);
    };
    
    // Reset filters
    const resetFilters = () => {
        startDate = '';
        endDate = '';
        statusFilter = 'ALL';
        goto('/supplier/history');
    };
    
    // Change page
    const goToPage = (page: number) => {
        const params = new URLSearchParams(window.location.search);
        params.set('page', page.toString());
        goto(`/supplier/history?${params.toString()}`);
    };
    
    // Today's date for max attribute
    const today = formatDateForInput(new Date());
    
    // Ambil inisial customer
    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    };
</script>

<svelte:head>
    <title>Order History | Supplier</title>
</svelte:head>

<div class="history-page">
    <!-- Header dengan Statistik -->
    <div class="header-section">
        <div>
            <h1 class="page-title">Order History</h1>
            <p class="page-subtitle">Track and manage all past orders</p>
        </div>
        
        <div class="summary-stats">
            <div class="summary-item">
                <span class="summary-label">Total Orders</span>
                <span class="summary-value">{data.stats.totalOrders}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Total Revenue</span>
                <span class="summary-value revenue">{formatCurrency(data.stats.totalAmount)}</span>
            </div>
        </div>
    </div>

    <!-- Filter Section yang Lebih Modern -->
    <div class="filter-card">
        <div class="filter-header">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                <path d="M4 5h12M4 10h8M4 15h4"/>
            </svg>
            <span>Filter Orders</span>
        </div>
        
        <div class="filter-grid">
            <div class="filter-group">
                <label for="startDate">Start Date</label>
                <div class="input-wrapper">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                        <rect x="2" y="3" width="12" height="11" rx="1"/>
                        <path d="M5 1v2M11 1v2M2 6h12"/>
                    </svg>
                    <input
                        type="date"
                        id="startDate"
                        class="filter-input"
                        bind:value={startDate}
                        max={today}
                    />
                </div>
            </div>
            
            <div class="filter-group">
                <label for="endDate">End Date</label>
                <div class="input-wrapper">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                        <rect x="2" y="3" width="12" height="11" rx="1"/>
                        <path d="M5 1v2M11 1v2M2 6h12"/>
                    </svg>
                    <input
                        type="date"
                        id="endDate"
                        class="filter-input"
                        bind:value={endDate}
                        max={today}
                    />
                </div>
            </div>
            
            <div class="filter-group">
                <label for="status">Order Status</label>
                <div class="input-wrapper">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                        <path d="M2 5l6 4 6-4M2 11l6-4 6 4"/>
                    </svg>
                    <select
                        id="status"
                        class="filter-select"
                        bind:value={statusFilter}
                    >
                        {#each data.statusOptions as option}
                            <option value={option.value}>{option.label}</option>
                        {/each}
                    </select>
                </div>
            </div>
            
            <div class="filter-actions">
                <button class="filter-btn primary" onclick={applyFilters}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                        <path d="M2 4h12M2 8h12M2 12h8"/>
                    </svg>
                    Apply Filters
                </button>
                <button class="filter-btn secondary" onclick={resetFilters}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                        <path d="M13 8L3 8M8 13L8 3"/>
                    </svg>
                    Reset
                </button>
            </div>
        </div>
        
        <!-- Active Filters -->
        {#if startDate || endDate || statusFilter !== 'ALL'}
            <div class="active-filters">
                <span class="active-filters-label">Active filters:</span>
                {#if startDate}
                    <span class="filter-tag">
                        From: {new Date(startDate).toLocaleDateString('en-SG')}
                        <button onclick={() => { startDate = ''; applyFilters(); }}>✕</button>
                    </span>
                {/if}
                {#if endDate}
                    <span class="filter-tag">
                        To: {new Date(endDate).toLocaleDateString('en-SG')}
                        <button onclick={() => { endDate = ''; applyFilters(); }}>✕</button>
                    </span>
                {/if}
                {#if statusFilter !== 'ALL'}
                    <span class="filter-tag">
                        Status: {data.statusOptions.find(opt => opt.value === statusFilter)?.label}
                        <button onclick={() => { statusFilter = 'ALL'; applyFilters(); }}>✕</button>
                    </span>
                {/if}
            </div>
        {/if}
    </div>

    <!-- Stats Cards Grid - 4 Kolom -->
    <div class="stats-grid">
        <div class="stat-card">
            <div class="stat-icon pending-bg">
                <span>⏳</span>
            </div>
            <div class="stat-content">
                <span class="stat-label">Pending</span>
                <span class="stat-value pending">{data.stats.pendingCount}</span>
            </div>
        </div>
        
        <div class="stat-card">
            <div class="stat-icon confirmed-bg">
                <span>✅</span>
            </div>
            <div class="stat-content">
                <span class="stat-label">Confirmed</span>
                <span class="stat-value confirmed">{data.stats.confirmedCount}</span>
            </div>
        </div>
        
        <div class="stat-card">
            <div class="stat-icon delivered-bg">
                <span>📦</span>
            </div>
            <div class="stat-content">
                <span class="stat-label">Delivered</span>
                <span class="stat-value delivered">{data.stats.deliveredCount}</span>
            </div>
        </div>
        
        <div class="stat-card">
            <div class="stat-icon cancelled-bg">
                <span>❌</span>
            </div>
            <div class="stat-content">
                <span class="stat-label">Cancelled</span>
                <span class="stat-value cancelled">{data.stats.cancelledCount}</span>
            </div>
        </div>
    </div>

    <!-- Results Info -->
    <div class="results-header">
        <div class="results-info">
            <span class="results-count">Showing <strong>{data.orders.length}</strong> of <strong>{data.stats.totalOrders}</strong> orders</span>
        </div>
        <div class="results-display">
            <span class="display-mode active">Grid View</span>
            <span class="display-mode">List View</span>
        </div>
    </div>

    <!-- Orders Grid - 4 Kolom untuk Desktop -->
    <div class="orders-grid">
        {#if data.orders.length === 0}
            <div class="empty-state">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.5">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 6v6l4 2"/>
                </svg>
                <h3>No orders found</h3>
                <p>Try adjusting your filters to see more results</p>
                <button class="empty-reset-btn" onclick={resetFilters}>
                    Reset Filters
                </button>
            </div>
        {:else}
            {#each data.orders as order (order.id)}
                <div class="order-card" onclick={() => goto(`/supplier/orders/${order.id}`)}>
                    <div class="card-header">
                        <div class="order-badge">{order.orderNumber.slice(-4)}</div>
                        <span class="status-badge {getStatusStyle(order.status)}">
                            {getStatusLabel(order.status)}
                        </span>
                    </div>
                    
                    <div class="card-body">
                        <div class="customer-avatar">
                            {getInitials(order.customer.name)}
                        </div>
                        
                        <div class="order-details">
                            <div class="detail-row">
                                <span class="detail-label">Customer</span>
                                <span class="detail-value">{order.customer.name}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Phone</span>
                                <span class="detail-value phone">{order.customer.phoneNumber}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Items</span>
                                <span class="detail-value">{order.itemCount} item{order.itemCount > 1 ? 's' : ''}</span>
                            </div>
                        </div>
                        
                        <div class="items-summary">
                            {#each order.items.slice(0, 2) as item}
                                <div class="summary-item">
                                    <span class="summary-name">{item.productName.length > 12 ? item.productName.slice(0, 10) + '...' : item.productName}</span>
                                    <span class="summary-qty">{item.quantity}</span>
                                </div>
                            {/each}
                            {#if order.items.length > 2}
                                <div class="summary-more">+{order.items.length - 2} more</div>
                            {/if}
                        </div>
                    </div>
                    
                    <div class="card-footer">
                        <div class="order-date">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor">
                                <circle cx="7" cy="7" r="6"/>
                                <path d="M7 4v3l2 2"/>
                            </svg>
                            <span>{formatDate(order.createdAt)}</span>
                        </div>
                        <div class="order-total">
                            <span class="total-amount">{formatCurrency(order.totalAmount)}</span>
                        </div>
                    </div>
                </div>
            {/each}
        {/if}
    </div>

    <!-- Pagination -->
    {#if data.pagination.totalPages > 1}
        <div class="pagination">
            <button 
                class="pagination-btn prev"
                disabled={currentPage === 1}
                onclick={() => goToPage(currentPage - 1)}
            >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path d="M12 16L6 10L12 4"/>
                </svg>
            </button>
            
            <div class="page-numbers">
                {#each { length: Math.min(5, data.pagination.totalPages) } as _, i (i)}
                    {@const pageNum = (() => {
                        if (data.pagination.totalPages <= 5) return i + 1;
                        if (currentPage <= 3) return i + 1;
                        if (currentPage >= data.pagination.totalPages - 2) 
                            return data.pagination.totalPages - 4 + i;
                        return currentPage - 2 + i;
                    })()}
                    
                    {#if pageNum >= 1 && pageNum <= data.pagination.totalPages}
                        <button 
                            class="page-number"
                            class:active={currentPage === pageNum}
                            onclick={() => goToPage(pageNum)}
                        >
                            {pageNum}
                        </button>
                    {/if}
                {/each}
            </div>
            
            <button 
                class="pagination-btn next"
                disabled={currentPage === data.pagination.totalPages}
                onclick={() => goToPage(currentPage + 1)}
            >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path d="M8 4L14 10L8 16"/>
                </svg>
            </button>
        </div>
    {/if}
</div>

<style>
    .history-page {
        max-width: 1400px;
        margin: 0 auto;
        padding: 24px;
        background: #f8fafc;
        min-height: 100vh;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Header Section */
    .header-section {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
        flex-wrap: wrap;
        gap: 16px;
    }

    .page-title {
        font-size: 2rem;
        font-weight: 700;
        color: #0f172a;
        margin-bottom: 4px;
        letter-spacing: -0.02em;
    }

    .page-subtitle {
        color: #64748b;
        font-size: 0.95rem;
    }

    .summary-stats {
        display: flex;
        gap: 24px;
        background: white;
        padding: 12px 24px;
        border-radius: 30px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        border: 1px solid #e2e8f0;
    }

    .summary-item {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
    }

    .summary-label {
        font-size: 0.7rem;
        text-transform: uppercase;
        color: #64748b;
        letter-spacing: 0.5px;
    }

    .summary-value {
        font-size: 1.2rem;
        font-weight: 700;
        color: #0f172a;
    }

    .summary-value.revenue {
        color: #4CAF50;
    }

    /* Filter Card */
    .filter-card {
        background: white;
        border-radius: 24px;
        padding: 24px;
        margin-bottom: 24px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.02);
        border: 1px solid #e2e8f0;
    }

    .filter-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 20px;
        color: #0f172a;
        font-weight: 600;
        font-size: 1rem;
    }

    .filter-grid {
        display: grid;
        grid-template-columns: 1fr 1fr 1.5fr auto;
        gap: 16px;
        align-items: end;
    }

    .filter-group {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    .filter-group label {
        font-size: 0.8rem;
        font-weight: 600;
        color: #475569;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .input-wrapper {
        position: relative;
    }

    .input-wrapper svg {
        position: absolute;
        left: 12px;
        top: 50%;
        transform: translateY(-50%);
        color: #94a3b8;
        width: 16px;
        height: 16px;
    }

    .filter-input, .filter-select {
        width: 100%;
        height: 44px;
        padding: 0 12px 0 36px;
        border: 2px solid #e2e8f0;
        border-radius: 16px;
        font-size: 0.95rem;
        background: white;
        transition: all 0.2s;
    }

    .filter-input:focus, .filter-select:focus {
        outline: none;
        border-color: #4CAF50;
        box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
    }

    .filter-actions {
        display: flex;
        gap: 8px;
    }

    .filter-btn {
        height: 44px;
        padding: 0 20px;
        border: none;
        border-radius: 16px;
        font-size: 0.9rem;
        font-weight: 500;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: all 0.2s;
        white-space: nowrap;
    }

    .filter-btn.primary {
        background: #4CAF50;
        color: white;
    }

    .filter-btn.primary:hover {
        background: #45a049;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(76, 175, 80, 0.2);
    }

    .filter-btn.secondary {
        background: #f1f5f9;
        color: #475569;
    }

    .filter-btn.secondary:hover {
        background: #e2e8f0;
    }

    .filter-btn svg {
        width: 16px;
        height: 16px;
    }

    /* Active Filters */
    .active-filters {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        margin-top: 20px;
        padding-top: 16px;
        border-top: 1px solid #e2e8f0;
    }

    .active-filters-label {
        font-size: 0.85rem;
        color: #64748b;
        font-weight: 500;
    }

    .filter-tag {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        background: #f1f5f9;
        border-radius: 30px;
        font-size: 0.8rem;
        color: #0f172a;
    }

    .filter-tag button {
        background: none;
        border: none;
        padding: 0 2px;
        cursor: pointer;
        color: #64748b;
        font-size: 1rem;
        line-height: 1;
        display: flex;
        align-items: center;
    }

    .filter-tag button:hover {
        color: #ef4444;
    }

    /* Stats Grid - 4 Kolom */
    .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
        margin-bottom: 24px;
    }

    .stat-card {
        background: white;
        border-radius: 20px;
        padding: 20px;
        display: flex;
        align-items: center;
        gap: 16px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        border: 1px solid #e2e8f0;
        transition: transform 0.2s;
    }

    .stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }

    .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
    }

    .stat-icon.pending-bg {
        background: #fff3e0;
        color: #FF9800;
    }

    .stat-icon.confirmed-bg {
        background: #e8f5e9;
        color: #4CAF50;
    }

    .stat-icon.delivered-bg {
        background: #e3f2fd;
        color: #1976d2;
    }

    .stat-icon.cancelled-bg {
        background: #ffebee;
        color: #ef4444;
    }

    .stat-content {
        flex: 1;
    }

    .stat-label {
        display: block;
        font-size: 0.75rem;
        color: #64748b;
        margin-bottom: 4px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .stat-value {
        display: block;
        font-size: 1.5rem;
        font-weight: 700;
    }

    .stat-value.pending {
        color: #FF9800;
    }

    .stat-value.confirmed {
        color: #4CAF50;
    }

    .stat-value.delivered {
        color: #1976d2;
    }

    .stat-value.cancelled {
        color: #ef4444;
    }

    /* Results Header */
    .results-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
    }

    .results-info {
        font-size: 0.95rem;
        color: #64748b;
    }

    .results-count strong {
        color: #0f172a;
        font-weight: 600;
    }

    .results-display {
        display: flex;
        gap: 8px;
        background: white;
        padding: 4px;
        border-radius: 30px;
        border: 1px solid #e2e8f0;
    }

    .display-mode {
        padding: 6px 16px;
        border-radius: 30px;
        font-size: 0.85rem;
        font-weight: 500;
        color: #64748b;
        cursor: pointer;
        transition: all 0.2s;
    }

    .display-mode.active {
        background: #4CAF50;
        color: white;
    }

    /* Orders Grid - 4 Kolom */
    .orders-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
        margin-bottom: 32px;
    }

    .order-card {
        background: white;
        border-radius: 24px;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0,0,0,0.02);
        border: 1px solid #e2e8f0;
        transition: all 0.3s;
        cursor: pointer;
        display: flex;
        flex-direction: column;
    }

    .order-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 24px rgba(0,0,0,0.08);
        border-color: #4CAF50;
    }

    .card-header {
        padding: 16px;
        background: linear-gradient(to right, #f8fafc, #ffffff);
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .order-badge {
        background: #4CAF50;
        color: white;
        font-weight: 700;
        font-size: 1rem;
        padding: 4px 12px;
        border-radius: 30px;
        letter-spacing: 0.5px;
    }

    .card-body {
        padding: 20px;
        flex: 1;
    }

    .customer-avatar {
        width: 56px;
        height: 56px;
        background: linear-gradient(135deg, #4CAF50, #2E7D32);
        border-radius: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 700;
        font-size: 1.2rem;
        margin-bottom: 16px;
        box-shadow: 0 4px 10px rgba(76, 175, 80, 0.2);
    }

    .order-details {
        margin-bottom: 16px;
    }

    .detail-row {
        display: flex;
        justify-content: space-between;
        padding: 4px 0;
        font-size: 0.9rem;
        border-bottom: 1px dashed #f1f5f9;
    }

    .detail-row:last-child {
        border-bottom: none;
    }

    .detail-label {
        color: #64748b;
        font-size: 0.8rem;
    }

    .detail-value {
        font-weight: 600;
        color: #0f172a;
    }

    .detail-value.phone {
        font-family: monospace;
        font-size: 0.85rem;
    }

    .items-summary {
        background: #f8fafc;
        border-radius: 16px;
        padding: 12px;
        margin-top: 12px;
    }

    .summary-item {
        display: flex;
        justify-content: space-between;
        padding: 4px 0;
        font-size: 0.8rem;
        border-bottom: 1px dashed #e2e8f0;
    }

    .summary-item:last-child {
        border-bottom: none;
    }

    .summary-name {
        color: #0f172a;
        font-weight: 500;
    }

    .summary-qty {
        color: #4CAF50;
        font-weight: 600;
        background: white;
        padding: 2px 8px;
        border-radius: 30px;
        font-size: 0.7rem;
    }

    .summary-more {
        text-align: center;
        font-size: 0.7rem;
        color: #94a3b8;
        padding-top: 6px;
    }

    .card-footer {
        padding: 16px;
        background: #f8fafc;
        border-top: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .order-date {
        display: flex;
        align-items: center;
        gap: 6px;
        color: #64748b;
        font-size: 0.75rem;
    }

    .order-date svg {
        color: #4CAF50;
    }

    .order-total {
        font-weight: 700;
        color: #4CAF50;
        font-size: 1rem;
    }

    .total-amount {
        font-size: 1rem;
    }

    /* Status Badges */
    .status-badge {
        padding: 4px 12px;
        border-radius: 30px;
        font-size: 0.7rem;
        font-weight: 600;
    }

    .status-pending { background: #fff3e0; color: #FF9800; }
    .status-supplier { background: #e3f2fd; color: #1976d2; }
    .status-admin { background: #e8f5e9; color: #4CAF50; }
    .status-invoice { background: #f3e5f5; color: #9c27b0; }
    .status-sent { background: #e1f5fe; color: #0288d1; }
    .status-processing { background: #fff8e1; color: #ffa000; }
    .status-ready { background: #e0f2f1; color: #00796b; }
    .status-shipped { background: #e8eaf6; color: #3f51b5; }
    .status-delivered { background: #e8f5e8; color: #2e7d32; }
    .status-cancelled { background: #ffebee; color: #c62828; }

    /* Empty State */
    .empty-state {
        grid-column: 1 / -1;
        text-align: center;
        padding: 60px 20px;
        background: white;
        border-radius: 24px;
        color: #94a3b8;
    }

    .empty-state svg {
        margin-bottom: 16px;
        stroke: #94a3b8;
    }

    .empty-state h3 {
        font-size: 1.2rem;
        color: #0f172a;
        margin-bottom: 8px;
        font-weight: 600;
    }

    .empty-state p {
        margin-bottom: 20px;
    }

    .empty-reset-btn {
        padding: 12px 32px;
        background: #4CAF50;
        color: white;
        border: none;
        border-radius: 30px;
        font-size: 0.95rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
    }

    .empty-reset-btn:hover {
        background: #45a049;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(76, 175, 80, 0.2);
    }

    /* Pagination */
    .pagination {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        margin-top: 32px;
    }

    .pagination-btn {
        width: 44px;
        height: 44px;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        background: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
        color: #64748b;
    }

    .pagination-btn:hover:not(:disabled) {
        background: #4CAF50;
        border-color: #4CAF50;
        color: white;
    }

    .pagination-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .pagination-btn.prev {
        border-radius: 30px 12px 12px 30px;
    }

    .pagination-btn.next {
        border-radius: 12px 30px 30px 12px;
    }

    .page-numbers {
        display: flex;
        gap: 8px;
    }

    .page-number {
        width: 44px;
        height: 44px;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        background: white;
        cursor: pointer;
        font-size: 0.95rem;
        font-weight: 500;
        transition: all 0.2s;
        color: #0f172a;
    }

    .page-number:hover:not(.active) {
        background: #f8fafc;
        border-color: #94a3b8;
    }

    .page-number.active {
        background: #4CAF50;
        color: white;
        border-color: #4CAF50;
    }

    /* Responsive */
    @media (max-width: 1200px) {
        .orders-grid {
            grid-template-columns: repeat(3, 1fr);
        }
    }

    @media (max-width: 992px) {
        .orders-grid {
            grid-template-columns: repeat(2, 1fr);
        }
        
        .filter-grid {
            grid-template-columns: 1fr 1fr;
        }
        
        .filter-actions {
            grid-column: span 2;
        }
    }

    @media (max-width: 768px) {
        .stats-grid {
            grid-template-columns: repeat(2, 1fr);
        }
        
        .orders-grid {
            grid-template-columns: 1fr;
        }
        
        .header-section {
            flex-direction: column;
            align-items: flex-start;
        }
        
        .summary-stats {
            width: 100%;
            justify-content: space-between;
        }
        
        .filter-grid {
            grid-template-columns: 1fr;
        }
        
        .filter-actions {
            grid-column: span 1;
        }
        
        .results-header {
            flex-direction: column;
            gap: 12px;
            align-items: flex-start;
        }
    }

    @media (max-width: 480px) {
        .stats-grid {
            grid-template-columns: 1fr;
        }
        
        .summary-stats {
            flex-direction: column;
            gap: 8px;
            padding: 16px;
        }
        
        .summary-item {
            align-items: flex-start;
        }
        
        .filter-actions {
            flex-direction: column;
        }
        
        .filter-btn {
            width: 100%;
            justify-content: center;
        }
    }
</style>