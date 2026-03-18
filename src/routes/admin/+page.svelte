<script lang="ts">
    import type { PageProps } from './$types';
    import { goto } from '$app/navigation';
    
    let { data }: PageProps = $props();
    
    // Data dari server
    let dashboardData = $state(data.dashboardData);
    let todayStats = $state(data.todayStats);
    let recentOrders = $state(data.recentOrders);

    // Fungsi untuk format currency ke IDR
    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    // Fungsi untuk format number dengan separator
    const formatNumber = (num: number): string => {
        return new Intl.NumberFormat('id-ID').format(num);
    };

    // Fungsi untuk mendapatkan status badge class
    const getStatusClass = (status: string): string => {
        const statusMap: Record<string, string> = {
            pending: 'status-pending',
            supplier_confirmed: 'status-processing',
            admin_confirmed: 'status-processing',
            invoice_created: 'status-processing',
            invoice_sent: 'status-processing',
            processing: 'status-processing',
            ready_for_shipping: 'status-processing',
            shipped: 'status-processing',
            delivered: 'status-completed',
            cancelled: 'status-cancelled'
        };
        return statusMap[status] || 'status-pending';
    };

    // Fungsi untuk mendapatkan label status dalam Bahasa Indonesia
    const getStatusLabel = (status: string): string => {
        const statusMap: Record<string, string> = {
            pending: 'Menunggu',
            supplier_confirmed: 'Diproses',
            admin_confirmed: 'Diproses',
            invoice_created: 'Diproses',
            invoice_sent: 'Diproses',
            processing: 'Diproses',
            ready_for_shipping: 'Diproses',
            shipped: 'Dikirim',
            delivered: 'Selesai',
            cancelled: 'Dibatalkan'
        };
        return statusMap[status] || status;
    };
</script>

<svelte:head>
    <title>Dashboard | Admin</title>
</svelte:head>

<div class="dashboard">
    <!-- Header Dashboard -->
    <div class="dashboard-header">
        <div>
            <h1 class="dashboard-title">Dashboard</h1>
            <p class="dashboard-subtitle">Welcome back, Admin! Here's a summary of today's activities.</p>
        </div>
        <div class="date-badge">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M6 1V4M14 1V4M3 7H17M5 3H15C16.1046 3 17 3.89543 17 5V15C17 16.1046 16.1046 17 15 17H5C3.89543 17 3 16.1046 3 15V5C3 3.89543 3.89543 3 5 3Z" stroke="#4CAF50" stroke-width="1.5" stroke-linecap="round"/>
                <circle cx="10" cy="11" r="1" fill="#4CAF50"/>
                <circle cx="13.5" cy="11" r="1" fill="#4CAF50"/>
                <circle cx="6.5" cy="11" r="1" fill="#4CAF50"/>
            </svg>
            <span>{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
    </div>

    <!-- Stats Cards Grid -->
    <div class="stats-grid">
        <!-- Total Customer Card -->
        <div class="stat-card">
            <div class="stat-icon customer">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
            </div>
            <div class="stat-content">
                <span class="stat-label">Total Customers</span>
                <div class="stat-value-wrapper">
                    <span class="stat-value">{formatNumber(dashboardData.customers.total)}</span>
                    <span class="stat-badge positive">+{dashboardData.customers.growth}%</span>
                </div>
                <div class="stat-detail">
                    <span class="stat-detail-item">
                        <span class="dot new"></span>
                        New: {dashboardData.customers.new}
                    </span>
                    <span class="stat-detail-item">
                        <span class="dot active"></span>
                        Active: {formatNumber(dashboardData.customers.active)}
                    </span>
                </div>
            </div>
        </div>

        <!-- Total Pemesanan Card -->
        <div class="stat-card">
            <div class="stat-icon orders">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
                    <circle cx="9" cy="14" r="1" fill="white"/>
                    <circle cx="15" cy="14" r="1" fill="white"/>
                </svg>
            </div>
            <div class="stat-content">
                <span class="stat-label">Total Orders</span>
                <div class="stat-value-wrapper">
                    <span class="stat-value">{formatNumber(dashboardData.orders.total)}</span>
                    <span class="stat-badge positive">+{dashboardData.orders.growth}%</span>
                </div>
                <div class="stat-detail">
                    <span class="stat-detail-item">
                        <span class="dot pending"></span>
                        Waiting: {dashboardData.orders.pending}
                    </span>
                    <span class="stat-detail-item">
                        <span class="dot processing"></span>
                        Processed: {dashboardData.orders.processing}
                    </span>
                </div>
            </div>
        </div>

        <!-- Total Selesai Card -->
        <div class="stat-card">
            <div class="stat-icon completed">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
            </div>
            <div class="stat-content">
                <span class="stat-label">Total Completed</span>
                <div class="stat-value-wrapper">
                    <span class="stat-value">{formatNumber(dashboardData.completed.total)}</span>
                    <span class="stat-badge positive">+{dashboardData.completed.growth}%</span>
                </div>
                <div class="stat-detail">
                    <span class="stat-detail-item">
                        <span class="dot today"></span>
                        Today: {dashboardData.completed.today}
                    </span>
                    <span class="stat-detail-item">
                        <span class="dot revenue"></span>
                        {formatCurrency(dashboardData.completed.revenue)}
                    </span>
                </div>
            </div>
        </div>
    </div>

    <!-- Today's Summary -->
    <div class="summary-section">
        <h2 class="section-title">Ringkasan Hari Ini</h2>
        <div class="summary-grid">
            <div class="summary-item">
                <div class="summary-icon orange">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" stroke="white" stroke-width="1.5"/>
                    </svg>
                </div>
                <div class="summary-content">
                    <span class="summary-label">Incoming Order</span>
                    <span class="summary-value">{todayStats.orders}</span>
                </div>
            </div>
            <div class="summary-item">
                <div class="summary-icon green">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1z" stroke="white" stroke-width="1.5"/>
                    </svg>
                </div>
                <div class="summary-content">
                    <span class="summary-label">New Customer</span>
                    <span class="summary-value">{todayStats.customers}</span>
                </div>
            </div>
            <div class="summary-item">
                <div class="summary-icon blue">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" stroke="white" stroke-width="1.5"/>
                    </svg>
                </div>
                <div class="summary-content">
                    <span class="summary-label">Revenue</span>
                    <span class="summary-value">{formatCurrency(todayStats.revenue)}</span>
                </div>
            </div>
            <div class="summary-item">
                <div class="summary-icon purple">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="white" stroke-width="1.5"/>
                    </svg>
                </div>
                <div class="summary-content">
                    <span class="summary-label">Order Complete</span>
                    <span class="summary-value">{todayStats.completedOrders}</span>
                </div>
            </div>
        </div>
    </div>

    <!-- Recent Orders Table -->
    <div class="recent-orders-section">
        <div class="section-header">
            <h2 class="section-title">Latest Orders</h2>
            <a href="/admin/orders" class="view-all-link">
                See All
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M4.16667 10H15.8333M15.8333 10L11.6667 5.83333M15.8333 10L11.6667 14.1667" stroke="#4CAF50" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
            </a>
        </div>

        <div class="orders-table-container">
            <table class="orders-table">
                <thead>
                    <tr>
                        <th>ID Order</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Waktu</th>
                    </tr>
                </thead>
                <tbody>
                    {#each recentOrders as order (order.id)}
                        <tr>
                            <td class="order-id">#{order.id}</td>
                            <td class="customer-name">{order.customer}</td>
                            <td class="order-items">{order.items}</td>
                            <td class="order-total">{formatCurrency(order.total)}</td>
                            <td>
                                <span class="status-badge {getStatusClass(order.status)}">
                                    {getStatusLabel(order.status)}
                                </span>
                            </td>
                            <td class="order-time">{order.time}</td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions">
        <a href="/admin/products" class="action-button">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 4V20M20 12H4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <span>Add Product</span>
        </a>
        <a href="/admin/orders" class="action-button">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M5 9h14l1 12H4L5 9zM9 9V5a3 3 0 016 0v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <span>Process Order</span>
        </a>
        <a href="/admin/customers/add" class="action-button">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <span>Add Customer</span>
        </a>
    </div>
</div>

<style>
    .dashboard {
        padding: 24px;
        max-width: 1200px;
        margin: 0 auto;
    }

    /* Dashboard Header */
    .dashboard-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 32px;
        flex-wrap: wrap;
        gap: 16px;
    }

    .dashboard-title {
        font-size: 28px;
        font-weight: 700;
        color: #2D3748;
        margin-bottom: 4px;
        letter-spacing: -0.5px;
    }

    .dashboard-subtitle {
        font-size: 15px;
        color: #718096;
    }

    .date-badge {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        background: white;
        border-radius: 30px;
        border: 1px solid #E2E8F0;
        color: #2D3748;
        font-size: 14px;
        font-weight: 500;
        box-shadow: 0 2px 4px rgba(0,0,0,0.02);
    }

    /* Stats Grid */
    .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 20px;
        margin-bottom: 32px;
    }

    .stat-card {
        background: white;
        border-radius: 24px;
        padding: 24px;
        display: flex;
        gap: 20px;
        border: 1px solid #E2E8F0;
        box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        transition: all 0.2s ease;
    }

    .stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 15px rgba(0,0,0,0.1);
    }

    .stat-icon {
        width: 60px;
        height: 60px;
        border-radius: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .stat-icon.customer {
        background: linear-gradient(135deg, #4CAF50, #45a049);
    }

    .stat-icon.orders {
        background: linear-gradient(135deg, #FF9800, #F57C00);
    }

    .stat-icon.completed {
        background: linear-gradient(135deg, #2196F3, #1976D2);
    }

    .stat-content {
        flex: 1;
    }

    .stat-label {
        font-size: 14px;
        font-weight: 500;
        color: #718096;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 8px;
        display: block;
    }

    .stat-value-wrapper {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
    }

    .stat-value {
        font-size: 32px;
        font-weight: 700;
        color: #2D3748;
        line-height: 1;
    }

    .stat-badge {
        padding: 4px 8px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 600;
    }

    .stat-badge.positive {
        background: #F1F8F4;
        color: #4CAF50;
    }

    .stat-detail {
        display: flex;
        gap: 16px;
        font-size: 13px;
    }

    .stat-detail-item {
        display: flex;
        align-items: center;
        gap: 6px;
        color: #718096;
    }

    .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
    }

    .dot.new, .dot.today {
        background: #4CAF50;
    }

    .dot.active {
        background: #2196F3;
    }

    .dot.pending {
        background: #FF9800;
    }

    .dot.processing {
        background: #9C27B0;
    }

    .dot.revenue {
        background: #F44336;
    }

    /* Summary Section */
    .summary-section {
        margin-bottom: 32px;
    }

    .section-title {
        font-size: 18px;
        font-weight: 600;
        color: #2D3748;
        margin-bottom: 16px;
    }

    .summary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 16px;
    }

    .summary-item {
        background: white;
        border-radius: 20px;
        padding: 20px;
        display: flex;
        align-items: center;
        gap: 16px;
        border: 1px solid #E2E8F0;
        transition: all 0.2s ease;
    }

    .summary-item:hover {
        background: #F9FAFB;
    }

    .summary-icon {
        width: 48px;
        height: 48px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .summary-icon.orange {
        background: linear-gradient(135deg, #FF9800, #F57C00);
    }

    .summary-icon.green {
        background: linear-gradient(135deg, #4CAF50, #45a049);
    }

    .summary-icon.blue {
        background: linear-gradient(135deg, #2196F3, #1976D2);
    }

    .summary-icon.purple {
        background: linear-gradient(135deg, #9C27B0, #7B1FA2);
    }

    .summary-content {
        flex: 1;
    }

    .summary-label {
        font-size: 13px;
        color: #718096;
        margin-bottom: 4px;
        display: block;
    }

    .summary-value {
        font-size: 20px;
        font-weight: 700;
        color: #2D3748;
    }

    /* Recent Orders Section */
    .recent-orders-section {
        background: white;
        border-radius: 24px;
        padding: 24px;
        border: 1px solid #E2E8F0;
        box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        margin-bottom: 32px;
    }

    .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
    }

    .view-all-link {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #4CAF50;
        text-decoration: none;
        font-size: 14px;
        font-weight: 500;
        padding: 8px 12px;
        border-radius: 30px;
        transition: all 0.2s;
    }

    .view-all-link:hover {
        background: #F1F8F4;
    }

    .orders-table-container {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
    }

    .orders-table {
        width: 100%;
        border-collapse: collapse;
        min-width: 600px;
    }

    .orders-table th {
        text-align: left;
        padding: 12px 16px;
        font-size: 13px;
        font-weight: 600;
        color: #718096;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        border-bottom: 1px solid #E2E8F0;
    }

    .orders-table td {
        padding: 16px;
        font-size: 14px;
        color: #2D3748;
        border-bottom: 1px solid #E2E8F0;
    }

    .orders-table tr:last-child td {
        border-bottom: none;
    }

    .order-id {
        font-weight: 600;
        color: #4CAF50;
    }

    .customer-name {
        font-weight: 500;
    }

    .order-items {
        color: #718096;
    }

    .order-total {
        font-weight: 600;
        color: #2D3748;
    }

    .status-badge {
        display: inline-block;
        padding: 6px 12px;
        border-radius: 30px;
        font-size: 12px;
        font-weight: 600;
        text-align: center;
        min-width: 80px;
    }

    .status-badge.status-completed {
        background: #F1F8F4;
        color: #4CAF50;
    }

    .status-badge.status-processing {
        background: #F3E5F5;
        color: #9C27B0;
    }

    .status-badge.status-pending {
        background: #FFF3E0;
        color: #FF9800;
    }

    .status-badge.status-cancelled {
        background: #FFEBEE;
        color: #EF4444;
    }

    .order-time {
        color: #718096;
        font-size: 13px;
    }

    /* Quick Actions */
    .quick-actions {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 16px;
    }

    .action-button {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 16px 20px;
        background: white;
        border: 2px solid #E2E8F0;
        border-radius: 20px;
        color: #2D3748;
        text-decoration: none;
        font-size: 15px;
        font-weight: 500;
        transition: all 0.2s ease;
    }

    .action-button:hover {
        border-color: #4CAF50;
        background: #F1F8F4;
        color: #4CAF50;
        transform: translateY(-2px);
        box-shadow: 0 4px 6px rgba(0,0,0,0.05);
    }

    .action-button svg {
        transition: transform 0.2s;
    }

    .action-button:hover svg {
        transform: scale(1.1);
    }

    /* Mobile Responsive */
    @media (max-width: 768px) {
        .dashboard {
            padding: 16px;
        }

        .dashboard-header {
            flex-direction: column;
            align-items: flex-start;
        }

        .dashboard-title {
            font-size: 24px;
        }

        .stats-grid {
            grid-template-columns: 1fr;
        }

        .stat-card {
            padding: 20px;
        }

        .stat-value {
            font-size: 28px;
        }

        .summary-grid {
            grid-template-columns: 1fr 1fr;
        }

        .quick-actions {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 480px) {
        .summary-grid {
            grid-template-columns: 1fr;
        }

        .stat-detail {
            flex-direction: column;
            gap: 8px;
        }
    }
</style>