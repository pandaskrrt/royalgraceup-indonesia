<script lang="ts">
    import type { PageProps } from './$types';
    import { goto } from '$app/navigation';
    
    let { data }: PageProps = $props();
    
    // State
    let searchQuery = $state('');
    let statusFilter = $state('ALL');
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
    
    // Filter orders
    const filteredOrders = $derived(
        data.orders.filter(order => {
            const matchesSearch = 
                order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                order.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                order.customer?.phoneNumber?.includes(searchQuery);
            
            const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
            
            return matchesSearch && matchesStatus;
        })
    );
    
    // Pagination
    let totalPages = $derived(Math.ceil(filteredOrders.length / itemsPerPage));
    let paginatedOrders = $derived(
        filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    );
    
    // Reset to first page when filters change
    $effect(() => {
        currentPage = 1;
    });
    
    // Navigate to order detail
    const viewOrderDetail = (orderId: number) => {
        goto(`/admin/orders/${orderId}`);
    };
    
    // Create invoice
    const createInvoice = (orderId: number) => {
        goto(`/admin/orders/${orderId}/invoice/create`);
    };
    
    // Send invoice via WhatsApp
    const sendInvoice = (orderId: number) => {
        goto(`/admin/orders/${orderId}/invoice/send`);
    };
</script>

<svelte:head>
    <title>Orders | Admin</title>
</svelte:head>

<div class="orders-page">
    <!-- Header -->
    <div class="page-header">
        <h1>Orders Management</h1>
        <p class="subtitle">Manage customer orders, create invoices, and track deliveries</p>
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
        
        <div class="stat-card supplier">
            <div class="stat-icon">✅</div>
            <div class="stat-content">
                <span class="stat-label">Supplier Confirmed</span>
                <span class="stat-value">{data.stats.supplierConfirmed}</span>
            </div>
        </div>
        
        <div class="stat-card invoice">
            <div class="stat-icon">📄</div>
            <div class="stat-content">
                <span class="stat-label">Invoice Created</span>
                <span class="stat-value">{data.stats.invoiceCreated}</span>
            </div>
        </div>
        
        <div class="stat-card sent">
            <div class="stat-icon">📱</div>
            <div class="stat-content">
                <span class="stat-label">Invoice Sent</span>
                <span class="stat-value">{data.stats.invoiceSent}</span>
            </div>
        </div>
        
        <div class="stat-card processing">
            <div class="stat-icon">⚙️</div>
            <div class="stat-content">
                <span class="stat-label">Processing</span>
                <span class="stat-value">{data.stats.processing}</span>
            </div>
        </div>
        
        <div class="stat-card delivered">
            <div class="stat-icon">✅</div>
            <div class="stat-content">
                <span class="stat-label">Delivered</span>
                <span class="stat-value">{data.stats.delivered}</span>
            </div>
        </div>
        
        <div class="stat-card cancelled">
            <div class="stat-icon">❌</div>
            <div class="stat-content">
                <span class="stat-label">Cancelled</span>
                <span class="stat-value">{data.stats.cancelled}</span>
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
        </div>
    </div>

    <!-- Results Info -->
    <div class="results-info">
        Showing {paginatedOrders.length} of {filteredOrders.length} orders
    </div>

    <!-- Orders Table -->
    <div class="table-container">
        <table class="orders-table">
            <thead>
                <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Invoice</th>
                    <th>Date</th>
                    <th>Actions</th>
                </thead>
            <tbody>
                {#each paginatedOrders as order (order.id)}
                    <tr>
                        <td class="order-number">
                            <span class="number">{order.orderNumber}</span>
                        </td>
                        <td>
                            <div class="customer-info">
                                <span class="customer-name">{order.customer?.name || 'Unknown'}</span>
                                <span class="customer-phone">{order.customer?.phoneNumber || '-'}</span>
                            </div>
                        </td>
                        <td class="items-cell">
                            <div class="items-preview">
                                <span class="item-count">{order.itemCount} item{order.itemCount !== 1 ? 's' : ''}</span>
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
                        <td>
                            {#if order.invoiceNumber}
                                <span class="invoice-badge">
                                    {order.invoiceNumber}
                                    {#if order.invoiceSent}
                                        <span class="invoice-sent">✓</span>
                                    {/if}
                                </span>
                            {:else}
                                <span class="no-invoice">-</span>
                            {/if}
                        </td>
                        <td class="date-cell">
                            <span class="date">{formatDate(order.createdAt)}</span>
                        </td>
                        <td class="actions-cell">
                            <button 
                                class="action-btn view"
                                onclick={() => viewOrderDetail(order.id)}
                                title="View Details"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="12" cy="12" r="3"/>
                                    <path d="M22 12c-2.667 4.667-6 7-10 7s-7.333-2.333-10-7c2.667-4.667 6-7 10-7s7.333 2.333 10 7z"/>
                                </svg>
                            </button>
                            
                            {#if order.status === 'SUPPLIER_CONFIRMED'}
                                <button 
                                    class="action-btn invoice"
                                    onclick={() => createInvoice(order.id)}
                                    title="Create Invoice"
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"/>
                                        <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
                                    </svg>
                                </button>
                            {/if}
                            
                            {#if order.status === 'INVOICE_CREATED' && !order.invoiceSent}
                                <button 
                                    class="action-btn send"
                                    onclick={() => sendInvoice(order.id)}
                                    title="Send Invoice via WhatsApp"
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                                    </svg>
                                </button>
                            {/if}
                        </td>
                    </tr>
                {:else}
                    <tr>
                        <td colspan="8" class="empty-state">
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
        gap: 16px;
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

    .stat-card.total .stat-icon { background: #e3f2fd; color: #1976d2; }
    .stat-card.pending .stat-icon { background: #fff3e0; color: #f57c00; }
    .stat-card.supplier .stat-icon { background: #e8f5e9; color: #4CAF50; }
    .stat-card.invoice .stat-icon { background: #f3e5f5; color: #9c27b0; }
    .stat-card.sent .stat-icon { background: #e1f5fe; color: #0288d1; }
    .stat-card.processing .stat-icon { background: #fff8e1; color: #ffa000; }
    .stat-card.delivered .stat-icon { background: #e8f5e8; color: #2e7d32; }
    .stat-card.cancelled .stat-icon { background: #ffebee; color: #c62828; }

    .stat-icon {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
    }

    .stat-content {
        flex: 1;
    }

    .stat-label {
        display: block;
        font-size: 0.7rem;
        color: #64748b;
        margin-bottom: 2px;
    }

    .stat-value {
        display: block;
        font-size: 1.2rem;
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
        height: 44px;
        padding: 0 16px 0 44px;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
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
        right: 8px;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        width: 28px;
        height: 28px;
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
    }

    .filter-select {
        height: 44px;
        padding: 0 12px;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        font-size: 0.95rem;
        background: white;
        min-width: 160px;
    }

    .filter-select:focus {
        outline: none;
        border-color: #4CAF50;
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
        border-radius: 20px;
        padding: 4px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.02);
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
        padding: 16px;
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
        font-size: 0.95rem;
    }

    .orders-table tr:last-child td {
        border-bottom: none;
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
        border-radius: 8px;
        padding: 8px;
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

    .status-badge {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 30px;
        font-size: 0.7rem;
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

    .invoice-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: #f1f5f9;
        padding: 2px 8px;
        border-radius: 30px;
        font-size: 0.7rem;
        color: #475569;
    }

    .invoice-sent {
        color: #4CAF50;
        font-weight: 700;
    }

    .no-invoice {
        color: #94a3b8;
        font-size: 0.8rem;
    }

    .date-cell .date {
        font-size: 0.8rem;
        color: #64748b;
    }

    /* Actions */
    .actions-cell {
        display: flex;
        gap: 6px;
    }

    .action-btn {
        width: 34px;
        height: 34px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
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

    .action-btn.invoice:hover {
        background: #f3e5f5;
        border-color: #9c27b0;
        color: #9c27b0;
    }

    .action-btn.send:hover {
        background: #e1f5fe;
        border-color: #0288d1;
        color: #0288d1;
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
        font-weight: 500;
    }

    .empty-sub {
        font-size: 0.85rem;
        color: #94a3b8;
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
        width: 40px;
        height: 40px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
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
        gap: 4px;
    }

    .page-number {
        width: 36px;
        height: 36px;
        border: 1px solid #e2e8f0;
        border-radius: 6px;
        background: white;
        cursor: pointer;
        font-size: 0.9rem;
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
        .filters-bar {
            flex-direction: column;
        }

        .stats-grid {
            grid-template-columns: 1fr;
        }
    }
</style>