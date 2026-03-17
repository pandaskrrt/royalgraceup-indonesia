<script lang="ts">
    import type { PageProps } from './$types';
    import { goto } from '$app/navigation';
    
    let { data }: PageProps = $props();
    
    // State
    let searchQuery = $state('');
    let statusFilter = $state('ALL');
    let dateFilter = $state('');
    let currentPage = $state(1);
    let itemsPerPage = $state(10);
    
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
    
    // Filter orders
    const filteredOrders = $derived(
        data.orders.filter(order => {
            // Search filter
            const matchesSearch = 
                order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                order.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                order.customer.phoneNumber.includes(searchQuery);
            
            // Status filter
            const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
            
            // Date filter
            let matchesDate = true;
            if (dateFilter) {
                const orderDate = new Date(order.createdAt).toISOString().split('T')[0];
                matchesDate = orderDate === dateFilter;
            }
            
            return matchesSearch && matchesStatus && matchesDate;
        })
    );
    
    // Pagination
    let totalPages = $derived(Math.ceil(filteredOrders.length / itemsPerPage));
    let paginatedOrders = $derived(
        filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    );
    
    // Status options for filter
    const statusOptions = [
        { value: 'ALL', label: 'All Status' },
        { value: 'PENDING', label: 'Pending' },
        { value: 'SUPPLIER_CONFIRMED', label: 'Supplier Confirmed' },
        { value: 'ADMIN_CONFIRMED', label: 'Admin Confirmed' },
        { value: 'INVOICE_CREATED', label: 'Invoice Created' },
        { value: 'INVOICE_SENT', label: 'Invoice Sent' },
        { value: 'PROCESSING', label: 'Processing' },
        { value: 'READY_FOR_SHIPPING', label: 'Ready to Ship' },
        { value: 'SHIPPED', label: 'Shipped' },
        { value: 'DELIVERED', label: 'Delivered' },
        { value: 'CANCELLED', label: 'Cancelled' }
    ];
    
    // Reset to first page when filters change
    $effect(() => {
        currentPage = 1;
    });
</script>

<svelte:head>
    <title>Orders | Admin</title>
</svelte:head>

<div class="orders-page">
    <!-- Header -->
    <div class="page-header">
        <div>
            <h1>Orders</h1>
            <p class="subtitle">Manage customer orders</p>
        </div>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
        <div class="stat-card total">
            <div class="stat-icon">📦</div>
            <div class="stat-content">
                <span class="stat-label">Total Orders</span>
                <span class="stat-value">{data.stats.totalOrders}</span>
            </div>
        </div>
        
        <div class="stat-card pending">
            <div class="stat-icon">⏳</div>
            <div class="stat-content">
                <span class="stat-label">Pending</span>
                <span class="stat-value">{data.stats.pendingOrders}</span>
            </div>
        </div>
        
        <div class="stat-card confirmed">
            <div class="stat-icon">✅</div>
            <div class="stat-content">
                <span class="stat-label">Confirmed</span>
                <span class="stat-value">{data.stats.confirmedOrders}</span>
            </div>
        </div>
        
        <div class="stat-card revenue">
            <div class="stat-icon">💰</div>
            <div class="stat-content">
                <span class="stat-label">Revenue (SGD)</span>
                <span class="stat-value">{formatCurrency(data.stats.totalRevenue)}</span>
            </div>
        </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar">
        <div class="search-wrapper">
            <svg class="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z" stroke="#718096" stroke-width="1.5"/>
                <path d="M19 19L15 15" stroke="#718096" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <input
                type="text"
                class="search-input"
                placeholder="Search by order number, customer name, phone..."
                bind:value={searchQuery}
            />
            {#if searchQuery}
                <button class="clear-search" onclick={() => searchQuery = ''}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M12 4L4 12M4 4L12 12" stroke="#718096" stroke-width="1.5"/>
                    </svg>
                </button>
            {/if}
        </div>

        <div class="filter-group">
            <select class="filter-select" bind:value={statusFilter}>
                {#each statusOptions as option}
                    <option value={option.value}>{option.label}</option>
                {/each}
            </select>

            <input
                type="date"
                class="date-input"
                bind:value={dateFilter}
                placeholder="Filter by date"
            />
            {#if dateFilter}
                <button class="clear-filter" onclick={() => dateFilter = ''} title="Clear date">
                    ✕
                </button>
            {/if}
        </div>
    </div>

    <!-- Results Info -->
    <div class="results-info">
        Showing {paginatedOrders.length} of {filteredOrders.length} orders
    </div>

    <!-- Orders Table (Desktop) -->
    <div class="table-container desktop-only">
        <table class="orders-table">
            <thead>
                <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total (SGD)</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                {#each paginatedOrders as order (order.id)}
                    <tr>
                        <td class="order-number">
                            <span class="number">{order.orderNumber}</span>
                        </td>
                        <td>
                            <div class="customer-info">
                                <span class="customer-name">{order.customer.name}</span>
                                <span class="customer-phone">{order.customer.phoneNumber}</span>
                            </div>
                        </td>
                        <td class="items-cell">
                            <div class="items-preview">
                                <span class="item-count">{order.itemCount} item{order.itemCount > 1 ? 's' : ''}</span>
                                <div class="items-tooltip">
                                    {#each order.items.slice(0, 3) as item}
                                        <div class="tooltip-item">
                                            <span>{item.productName}</span>
                                            <span>{item.quantity} × {formatCurrency(item.productPrice)}</span>
                                        </div>
                                    {/each}
                                    {#if order.items.length > 3}
                                        <div class="tooltip-more">
                                            +{order.items.length - 3} more items
                                        </div>
                                    {/if}
                                </div>
                            </div>
                        </td>
                        <td class="total">{formatCurrency(order.totalAmount)}</td>
                        <td>
                            <span class="status-badge {getStatusStyle(order.status)}">
                                {getStatusLabel(order.status)}
                            </span>
                        </td>
                        <td class="date-cell">
                            <span class="date">{formatDate(order.createdAt)}</span>
                        </td>
                        <td class="actions-cell">
                            <button 
                                class="action-btn view"
                                onclick={() => goto(`/admin/orders/${order.id}`)}
                                title="View Details"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="12" cy="12" r="3"/>
                                    <path d="M22 12c-2.667 4.667-6 7-10 7s-7.333-2.333-10-7c2.667-4.667 6-7 10-7s7.333 2.333 10 7z"/>
                                </svg>
                            </button>
                            {#if order.status === 'PENDING'}
                                <button 
                                    class="action-btn confirm"
                                    onclick={() => goto(`/admin/orders/${order.id}/confirm`)}
                                    title="Confirm Order"
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M20 6L9 17l-5-5"/>
                                    </svg>
                                </button>
                            {/if}
                        </td>
                    </tr>
                {:else}
                    <tr>
                        <td colspan="7" class="empty-state">
                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.5">
                                <circle cx="12" cy="12" r="10"/>
                                <path d="M12 6v6l4 2"/>
                            </svg>
                            <p>No orders found</p>
                            <span class="empty-sub">Try adjusting your filters</span>
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>
    </div>

    <!-- Orders Cards (Mobile) -->
    <div class="orders-grid mobile-only">
        {#each paginatedOrders as order (order.id)}
            <div class="order-card" onclick={() => goto(`/admin/orders/${order.id}`)}>
                <div class="order-card-header">
                    <div class="order-number">{order.orderNumber}</div>
                    <span class="status-badge {getStatusStyle(order.status)}">
                        {getStatusLabel(order.status)}
                    </span>
                </div>
                
                <div class="order-card-body">
                    <div class="customer-row">
                        <span class="label">Customer</span>
                        <span class="value">{order.customer.name}</span>
                    </div>
                    <div class="phone-row">
                        <span class="label">Phone</span>
                        <span class="value">{order.customer.phoneNumber}</span>
                    </div>
                    <div class="items-row">
                        <span class="label">Items</span>
                        <span class="value">{order.itemCount} item{order.itemCount > 1 ? 's' : ''}</span>
                    </div>
                    <div class="total-row">
                        <span class="label">Total (SGD)</span>
                        <span class="value total">{formatCurrency(order.totalAmount)}</span>
                    </div>
                </div>
                
                <div class="order-card-footer">
                    <span class="date">{formatDate(order.createdAt)}</span>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M6 12L10 8L6 4" stroke="#4CAF50" stroke-width="1.5"/>
                    </svg>
                </div>
            </div>
        {:else}
            <div class="empty-state-card">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 6v6l4 2"/>
                </svg>
                <p>No orders found</p>
                <span class="empty-sub">Try adjusting your filters</span>
            </div>
        {/each}
    </div>

    <!-- Pagination -->
    {#if totalPages > 1}
        <div class="pagination">
            <button 
                class="pagination-btn"
                disabled={currentPage === 1}
                onclick={() => currentPage--}
            >
                ←
            </button>
            
            <div class="page-numbers">
                {#each { length: totalPages } as _, i (i)}
                    <button 
                        class="page-number"
                        class:active={currentPage === i + 1}
                        onclick={() => currentPage = i + 1}
                    >
                        {i + 1}
                    </button>
                {/each}
            </div>
            
            <button 
                class="pagination-btn"
                disabled={currentPage === totalPages}
                onclick={() => currentPage++}
            >
                →
            </button>
        </div>
    {/if}
</div>

<style>
    .orders-page {
        max-width: 1400px;
        margin: 0 auto;
        padding: 24px;
        background: #f8fafc;
        min-height: 100vh;
    }

    /* Header */
    .page-header {
        margin-bottom: 24px;
    }

    .page-header h1 {
        font-size: 2rem;
        font-weight: 700;
        color: #1e293b;
        margin-bottom: 4px;
    }

    .subtitle {
        color: #64748b;
        font-size: 0.9rem;
    }

    /* Stats Grid */
    .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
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
        border: 1px solid #edf2f7;
    }

    .stat-card.total .stat-icon { background: #e3f2fd; color: #1976d2; }
    .stat-card.pending .stat-icon { background: #fff3e0; color: #f57c00; }
    .stat-card.confirmed .stat-icon { background: #e8f5e9; color: #4CAF50; }
    .stat-card.revenue .stat-icon { background: #f3e5f5; color: #7b1fa2; }

    .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
    }

    .stat-content {
        flex: 1;
    }

    .stat-label {
        display: block;
        font-size: 0.8rem;
        color: #64748b;
        margin-bottom: 4px;
    }

    .stat-value {
        display: block;
        font-size: 1.4rem;
        font-weight: 700;
        color: #1e293b;
    }

    /* Filters */
    .filters-bar {
        display: flex;
        gap: 16px;
        margin-bottom: 20px;
        flex-wrap: wrap;
    }

    .search-wrapper {
        position: relative;
        flex: 1;
        min-width: 300px;
    }

    .search-icon {
        position: absolute;
        left: 16px;
        top: 50%;
        transform: translateY(-50%);
        color: #94a3b8;
    }

    .search-input {
        width: 100%;
        height: 48px;
        padding: 0 16px 0 48px;
        border: 2px solid #e2e8f0;
        border-radius: 16px;
        font-size: 0.95rem;
        background: white;
    }

    .search-input:focus {
        outline: none;
        border-color: #4CAF50;
        box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
    }

    .clear-search {
        position: absolute;
        right: 12px;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
    }

    .clear-search:hover {
        background: #f1f5f9;
    }

    .filter-group {
        display: flex;
        gap: 8px;
        align-items: center;
        position: relative;
    }

    .filter-select, .date-input {
        height: 48px;
        padding: 0 16px;
        border: 2px solid #e2e8f0;
        border-radius: 16px;
        font-size: 0.95rem;
        background: white;
        min-width: 150px;
    }

    .filter-select:focus, .date-input:focus {
        outline: none;
        border-color: #4CAF50;
    }

    .clear-filter {
        position: absolute;
        right: 8px;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #64748b;
    }

    .clear-filter:hover {
        background: #f1f5f9;
    }

    /* Results Info */
    .results-info {
        margin-bottom: 16px;
        font-size: 0.9rem;
        color: #64748b;
    }

    /* Table */
    .table-container {
        background: white;
        border-radius: 24px;
        padding: 4px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.02);
        border: 1px solid #edf2f7;
        overflow-x: auto;
        margin-bottom: 24px;
    }

    .orders-table {
        width: 100%;
        border-collapse: collapse;
        min-width: 1000px;
    }

    .orders-table th {
        text-align: left;
        padding: 20px 16px;
        font-size: 0.8rem;
        font-weight: 600;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        border-bottom: 2px solid #e2e8f0;
        background: #fafafa;
    }

    .orders-table td {
        padding: 16px;
        border-bottom: 1px solid #f1f5f9;
        color: #1e293b;
    }

    .order-number .number {
        font-weight: 600;
        color: #4CAF50;
        font-size: 0.9rem;
    }

    .customer-info {
        display: flex;
        flex-direction: column;
    }

    .customer-name {
        font-weight: 500;
    }

    .customer-phone {
        font-size: 0.75rem;
        color: #64748b;
    }

    .items-cell {
        position: relative;
    }

    .items-preview {
        cursor: help;
    }

    .item-count {
        color: #475569;
    }

    .items-tooltip {
        position: absolute;
        bottom: 100%;
        left: 0;
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        display: none;
        min-width: 200px;
        z-index: 100;
    }

    .items-preview:hover .items-tooltip {
        display: block;
    }

    .tooltip-item {
        display: flex;
        justify-content: space-between;
        padding: 4px 0;
        font-size: 0.85rem;
        border-bottom: 1px dashed #e2e8f0;
    }

    .tooltip-item:last-child {
        border-bottom: none;
    }

    .tooltip-more {
        text-align: center;
        font-size: 0.75rem;
        color: #94a3b8;
        padding-top: 4px;
    }

    .total {
        font-weight: 700;
        color: #4CAF50;
    }

    .date-cell .date {
        font-size: 0.85rem;
        color: #64748b;
    }

    /* Status Badges */
    .status-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 30px;
        font-size: 0.7rem;
        font-weight: 600;
    }

    .status-pending { background: #fff3e0; color: #f57c00; }
    .status-supplier { background: #e3f2fd; color: #1976d2; }
    .status-admin { background: #e8f5e9; color: #4CAF50; }
    .status-invoice { background: #f3e5f5; color: #9c27b0; }
    .status-sent { background: #e1f5fe; color: #0288d1; }
    .status-processing { background: #fff8e1; color: #ffa000; }
    .status-ready { background: #e0f2f1; color: #00796b; }
    .status-shipped { background: #e8eaf6; color: #3f51b5; }
    .status-delivered { background: #e8f5e8; color: #2e7d32; }
    .status-cancelled { background: #ffebee; color: #c62828; }
    .status-default { background: #f1f5f9; color: #475569; }

    /* Actions */
    .actions-cell {
        display: flex;
        gap: 8px;
    }

    .action-btn {
        width: 36px;
        height: 36px;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        background: white;
        color: #64748b;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
    }

    .action-btn.view:hover {
        background: #e3f2fd;
        border-color: #1976d2;
        color: #1976d2;
    }

    .action-btn.confirm:hover {
        background: #e8f5e9;
        border-color: #4CAF50;
        color: #4CAF50;
    }

    /* Mobile Cards */
    .orders-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 16px;
        margin-bottom: 24px;
    }

    .order-card {
        background: white;
        border-radius: 20px;
        padding: 16px;
        border: 1px solid #edf2f7;
        cursor: pointer;
        transition: all 0.2s;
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
        padding-bottom: 8px;
        border-bottom: 1px solid #e2e8f0;
    }

    .order-number {
        font-weight: 600;
        color: #4CAF50;
        font-size: 0.9rem;
    }

    .order-card-body {
        margin-bottom: 12px;
    }

    .order-card-body > div {
        display: flex;
        justify-content: space-between;
        padding: 4px 0;
        font-size: 0.9rem;
    }

    .order-card-body .label {
        color: #64748b;
    }

    .order-card-body .value.total {
        font-weight: 700;
        color: #4CAF50;
    }

    .order-card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 8px;
        border-top: 1px solid #e2e8f0;
        color: #94a3b8;
        font-size: 0.8rem;
    }

    /* Empty State */
    .empty-state {
        text-align: center;
        padding: 60px 20px !important;
    }

    .empty-state svg {
        margin-bottom: 16px;
        stroke: #94a3b8;
    }

    .empty-state p {
        font-size: 1rem;
        color: #1e293b;
        margin-bottom: 4px;
    }

    .empty-sub {
        font-size: 0.85rem;
        color: #94a3b8;
    }

    .empty-state-card {
        text-align: center;
        padding: 48px 24px;
        background: white;
        border-radius: 20px;
        border: 2px dashed #e2e8f0;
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
        font-size: 1.2rem;
    }

    .pagination-btn:hover:not(:disabled) {
        background: #f8fafc;
        border-color: #4CAF50;
    }

    .pagination-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .page-numbers {
        display: flex;
        gap: 8px;
    }

    .page-number {
        width: 40px;
        height: 40px;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        background: white;
        cursor: pointer;
        font-size: 0.95rem;
    }

    .page-number.active {
        background: #4CAF50;
        color: white;
        border-color: #4CAF50;
    }

    .page-number:hover:not(.active) {
        background: #f8fafc;
    }

    /* Responsive */
    @media (max-width: 1024px) {
        .stats-grid {
            grid-template-columns: repeat(2, 1fr);
        }
    }

    @media (max-width: 768px) {
        .desktop-only { display: none; }
        .mobile-only { display: block; }

        .orders-page { padding: 16px; }

        .filters-bar {
            flex-direction: column;
        }

        .search-wrapper {
            min-width: 100%;
        }

        .filter-group {
            width: 100%;
        }

        .filter-select, .date-input {
            flex: 1;
        }
    }

    @media (max-width: 480px) {
        .stats-grid {
            grid-template-columns: 1fr;
        }
    }
</style>