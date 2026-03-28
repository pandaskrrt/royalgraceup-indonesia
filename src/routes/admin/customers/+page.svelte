<script lang="ts">
    import type { PageProps } from './$types';
    import { goto } from '$app/navigation';
    import { enhance } from '$app/forms';
    import { invalidateAll } from '$app/navigation';
    
    let { data, form }: PageProps = $props();
    
    // State for search
    let searchQuery = $state('');
    
    // State for modal
    let showModal = $state(false);
    let showDeleteModal = $state(false);
    let selectedCustomer = $state<any>(null);
    let customerToDelete = $state<any>(null);
    let isDeleting = $state(false);
    
    // Format date
    const formatDate = (date: Date | null) => {
        if (!date) return '-';
        const d = new Date(date);
        return d.toLocaleDateString('en-SG', { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };
    
    // Format currency (SGD)
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-SG', {
            style: 'currency',
            currency: 'SGD',
            minimumFractionDigits: 2
        }).format(amount);
    };
    
    // Filter customers based on search
    const filteredCustomers = $derived(
        data.customers.filter(c => 
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.phoneNumber.includes(searchQuery) ||
            (c.username && c.username.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (c.address && c.address.toLowerCase().includes(searchQuery.toLowerCase()))
        )
    );
    
    // Open modal with customer details
    const viewCustomerHistory = (customer: typeof data.customers[0]) => {
        selectedCustomer = customer;
        showModal = true;
    };
    
    // Close modal
    const closeModal = () => {
        showModal = false;
        selectedCustomer = null;
    };
    
    // Open delete confirmation modal
    const confirmDelete = (customer: typeof data.customers[0]) => {
        customerToDelete = customer;
        showDeleteModal = true;
    };
    
    // Close delete modal
    const closeDeleteModal = () => {
        showDeleteModal = false;
        customerToDelete = null;
    };
    
    // Handle delete submit
    const handleDeleteSubmit = () => {
        isDeleting = true;
        return async ({ result, update }: any) => {
            await update();
            isDeleting = false;
            
            if (result.type === 'success' && result.data?.success) {
                closeDeleteModal();
                await invalidateAll();
            }
        };
    };
</script>

<div class="customers-page">
    <!-- Header with Total Customer -->
    <div class="header">
        <div>
            <h1>Customers</h1>
            <div class="total-badge">
                Total Customers: <strong>{data.totalCustomers}</strong>
            </div>
        </div>
        <button class="add-btn" onclick={() => goto('/admin/customers/add')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 5v14M5 12h14"/>
            </svg>
            Add Customer
        </button>
    </div>

    <!-- Messages -->
    {#if form?.error}
        <div class="message error">
            <span>⚠️</span>
            <span>{form.error}</span>
        </div>
    {/if}

    {#if form?.success}
        <div class="message success">
            <span>✅</span>
            <span>{form.message}</span>
        </div>
    {/if}

    <!-- Search Bar -->
    <div class="search-bar">
        <div class="search-input-wrapper">
            <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="M21 21l-4.35-4.35"/>
            </svg>
            <input 
                type="text" 
                class="search-input"
                placeholder="Search customers (name, phone, username, address)..."
                bind:value={searchQuery}
            />
            {#if searchQuery}
                <button 
                    class="clear-search" 
                    onclick={() => searchQuery = ''}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M18 6L6 18M6 6l12 12"/>
                    </svg>
                    <span class="sr-only">Clear search</span>
                </button>
            {/if}
        </div>
    </div>

    <!-- Results Info -->
    <div class="results-info">
        Showing {filteredCustomers.length} of {data.customers.length} customers
    </div>

    <!-- Customers Table -->
    <div class="table-container">
        <table class="customers-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Address</th>
                    <th>Username</th>
                    <th>Orders</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                {#each filteredCustomers as customer (customer.id)}
                    <tr>
                        <td class="customer-cell">
                            <div class="customer-info">
                                <div class="customer-avatar">
                                    {customer.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div class="customer-name">{customer.name}</div>
                                </div>
                            </div>
                        </td>
                        <td class="contact-cell">
                            <div class="contact-info">
                                <span class="contact-phone">{customer.phoneNumber}</span>
                            </div>
                        </td>
                        <td class="address-cell">
                            {#if customer.address}
                                <span class="address-text" title={customer.address}>
                                    {customer.address.length > 40 
                                        ? customer.address.substring(0, 40) + '...' 
                                        : customer.address}
                                </span>
                            {:else}
                                <span class="address-empty">—</span>
                            {/if}
                        </td>
                        <td>
                            <span class="username">@{customer.username || '-'}</span>
                        </td>
                        <td>
                            <span class="order-badge">{customer.orderCount || 0}</span>
                        </td>
                        <td class="actions-cell">
                            <button 
                                class="action-btn view" 
                                title="View Purchase History"
                                onclick={() => viewCustomerHistory(customer)}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="12" cy="12" r="3"/>
                                    <path d="M22 12c-2.667 4.667-6 7-10 7s-7.333-2.333-10-7c2.667-4.667 6-7 10-7s7.333 2.333 10 7z"/>
                                </svg>
                            </button>
                            
                            <a 
                                href={`/admin/customers/edit/${customer.id}`}
                                class="action-btn edit" 
                                title="Edit Customer"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
                                </svg>
                            </a>

                            <button 
                                class="action-btn delete" 
                                title="Delete Customer"
                                onclick={() => confirmDelete(customer)}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                                </svg>
                            </button>
                        </td>
                    </tr>
                {:else}
                    <tr>
                        <td colspan="6" class="empty-state">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.5">
                                <circle cx="12" cy="8" r="4"/>
                                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                            </svg>
                            <p>No customers found</p>
                            <span class="empty-sub">Try adjusting your search</span>
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>
    </div>

    <!-- Modal for Purchase History -->
    {#if showModal && selectedCustomer}
        <div 
            class="modal-overlay" 
            role="button"
            tabindex="0"
            aria-label="Close modal"
            onclick={closeModal}
            onkeydown={(e) => e.key === 'Enter' || e.key === 'Space' ? closeModal(e) : null}
        >
            <div 
                class="modal-content" 
                role="dialog"
                aria-modal="true"
                aria-labelledby="history-modal-title"
                tabindex="-1"
                onclick={(e) => e.stopPropagation()}
                onkeydown={(e) => e.stopPropagation()}
            >
                <div class="modal-header">
                    <div class="modal-title">
                        <h2 id="history-modal-title">Purchase History</h2>
                        <p class="customer-subtitle">
                            {selectedCustomer.name} • @{selectedCustomer.username} • {selectedCustomer.phoneNumber}
                        </p>
                        {#if selectedCustomer.address}
                            <p class="customer-address-modal">
                                📍 {selectedCustomer.address}
                            </p>
                        {/if}
                    </div>
                    <button 
                        class="modal-close" 
                        onclick={closeModal}
                        onkeydown={(e) => e.key === 'Enter' || e.key === 'Space' ? closeModal(e) : null}
                        aria-label="Close modal"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <path d="M18 6L6 18M6 6l12 12"/>
                        </svg>
                    </button>
                </div>

                <div class="modal-body">
                    {#if selectedCustomer.purchaseHistory.length === 0}
                        <div class="empty-history">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                <circle cx="12" cy="12" r="10"/>
                                <path d="M12 6v6l4 2"/>
                            </svg>
                            <p>No purchase history yet</p>
                        </div>
                    {:else}
                        <div class="history-list">
                            {#each selectedCustomer.purchaseHistory as item (item.id)}
                                <div class="history-item">
                                    <div class="history-header">
                                        <span class="history-date">{formatDate(item.lastOrdered)}</span>
                                        {#if item.notes}
                                            <span class="history-notes">{item.notes}</span>
                                        {/if}
                                    </div>
                                    
                                    <div class="product-row">
                                        <div class="product-info">
                                            <span class="product-name">{item.productName}</span>
                                            <span class="product-unit">{item.productUnit}</span>
                                        </div>
                                        
                                        <div class="quantity-info">
                                            <span class="quantity-value">{item.quantity}</span>
                                            <span class="quantity-label">×</span>
                                            <span class="price-value">{formatCurrency(item.productPrice)}</span>
                                        </div>
                                        
                                        <div class="total-col">
                                            <span class="total-value">{formatCurrency(item.productPrice * item.quantity)}</span>
                                        </div>
                                    </div>
                                </div>
                            {/each}
                        </div>
                    {/if}
                </div>
            </div>
        </div>
    {/if}

    <!-- Delete Confirmation Modal -->
    {#if showDeleteModal && customerToDelete}
        <div 
            class="modal-overlay" 
            role="button"
            tabindex="0"
            aria-label="Close modal"
            onclick={closeDeleteModal}
            onkeydown={(e) => e.key === 'Enter' || e.key === 'Space' ? closeDeleteModal(e) : null}
        >
            <div 
                class="modal-content delete-modal" 
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-modal-title"
                aria-describedby="delete-modal-description"
                tabindex="-1"
                onclick={(e) => e.stopPropagation()}
                onkeydown={(e) => e.stopPropagation()}
            >
                <div class="modal-header">
                    <h2 id="delete-modal-title">Delete Customer</h2>
                    <button 
                        class="modal-close" 
                        onclick={closeDeleteModal}
                        onkeydown={(e) => e.key === 'Enter' || e.key === 'Space' ? closeDeleteModal(e) : null}
                        aria-label="Close modal"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <path d="M18 6L6 18M6 6l12 12"/>
                        </svg>
                    </button>
                </div>

                <div class="modal-body">
                    <div class="delete-icon" aria-hidden="true">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.5">
                            <circle cx="12" cy="12" r="10"/>
                            <path d="M12 8v4M12 16h.01"/>
                        </svg>
                    </div>
                    
                    <p id="delete-modal-description" class="delete-message">
                        Are you sure you want to delete <strong>{customerToDelete.name}</strong>?
                    </p>
                    
                    <p class="delete-warning">
                        This action cannot be undone. All data associated with this customer will be permanently deleted.
                    </p>

                    <div class="delete-details">
                        <p>• Phone: {customerToDelete.phoneNumber}</p>
                        <p>• Username: @{customerToDelete.username}</p>
                        {#if customerToDelete.address}
                            <p>• Address: {customerToDelete.address}</p>
                        {/if}
                        <p>• Orders: {customerToDelete.orderCount || 0}</p>
                        <p>• Purchase History: {customerToDelete.purchaseHistory.length} items</p>
                    </div>
                </div>

                <div class="modal-footer">
                    <button 
                        class="btn btn-secondary" 
                        onclick={closeDeleteModal}
                        onkeydown={(e) => e.key === 'Enter' || e.key === 'Space' ? closeDeleteModal(e) : null}
                    >
                        Cancel
                    </button>
                    
                    <form method="POST" action="?/deleteCustomer" use:enhance={handleDeleteSubmit}>
                        <input type="hidden" name="customerId" value={String(customerToDelete.id)} />
                        <button 
                            type="submit" 
                            class="btn btn-danger"
                            disabled={isDeleting}
                            aria-label={`Delete customer ${customerToDelete.name}`}
                        >
                            {#if isDeleting}
                                <span class="spinner" aria-hidden="true"></span>
                                Deleting...
                            {:else}
                                Delete Customer
                            {/if}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    {/if}
</div>

<style>
    .customers-page {
        max-width: 1400px;
        margin: 0 auto;
        padding: 24px;
        background: #f8fafc;
        min-height: 100vh;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Header */
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
    }

    .header h1 {
        font-size: 2rem;
        font-weight: 700;
        color: #1e293b;
        margin-bottom: 4px;
        letter-spacing: -0.02em;
    }

    .total-badge {
        font-size: 1rem;
        color: #64748b;
    }

    .total-badge strong {
        color: #4CAF50;
        font-size: 1.2rem;
        margin-left: 4px;
    }

    .add-btn {
        background: #4CAF50;
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 40px;
        font-size: 0.95rem;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(76, 175, 80, 0.25);
        transition: all 0.2s ease;
        border: 1px solid rgba(255,255,255,0.1);
    }

    .add-btn:hover {
        background: #43a047;
        transform: translateY(-1px);
        box-shadow: 0 6px 16px rgba(76, 175, 80, 0.35);
    }

    .add-btn:active {
        transform: translateY(0);
        box-shadow: 0 2px 8px rgba(76, 175, 80, 0.25);
    }

    .add-btn svg {
        stroke: white;
    }

    /* Search Bar */
    .search-bar {
        margin-bottom: 20px;
    }

    .search-input-wrapper {
        position: relative;
        max-width: 500px;
    }

    .search-icon {
        position: absolute;
        left: 16px;
        top: 50%;
        transform: translateY(-50%);
        color: #94a3b8;
        stroke-width: 2;
    }

    .search-input {
        width: 100%;
        padding: 14px 16px 14px 48px;
        border: 1px solid #e2e8f0;
        border-radius: 40px;
        font-size: 0.95rem;
        background: white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        transition: all 0.2s ease;
    }

    .search-input:focus {
        outline: none;
        border-color: #4CAF50;
        box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.15);
    }

    .clear-search {
        position: absolute;
        right: 12px;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        color: #94a3b8;
        cursor: pointer;
        padding: 6px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }

    .clear-search:hover {
        background: #f1f5f9;
        color: #475569;
    }

    /* Results Info */
    .results-info {
        margin-bottom: 16px;
        font-size: 0.9rem;
        color: #64748b;
    }

    /* Table Container */
    .table-container {
        background: white;
        border-radius: 24px;
        padding: 4px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.02);
        border: 1px solid #edf2f7;
        overflow-x: auto;
    }

    .customers-table {
        width: 100%;
        border-collapse: collapse;
        min-width: 900px;
    }

    .customers-table th {
        text-align: left;
        padding: 20px 16px;
        font-size: 0.8rem;
        font-weight: 600;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        border-bottom: 1px solid #e2e8f0;
        background: #fafafa;
    }

    .customers-table td {
        padding: 16px;
        border-bottom: 1px solid #f1f5f9;
        color: #1e293b;
        font-size: 0.95rem;
    }

    .customers-table tr:last-child td {
        border-bottom: none;
    }

    /* Customer Cell */
    .customer-info {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .customer-avatar {
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
        border-radius: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #475569;
        font-weight: 600;
        font-size: 1rem;
        border: 1px solid #cbd5e1;
    }

    .customer-name {
        font-weight: 600;
        color: #1e293b;
    }

    /* Contact Cell */
    .contact-phone {
        font-family: 'SF Mono', 'Menlo', 'Monaco', 'Cascadia Code', 'Consolas', monospace;
        font-size: 0.9rem;
        color: #1e293b;
        letter-spacing: -0.01em;
    }

    /* Address Cell */
    .address-cell {
        max-width: 250px;
    }

    .address-text {
        font-size: 0.85rem;
        color: #475569;
        display: block;
        line-height: 1.4;
        cursor: help;
    }

    .address-empty {
        color: #94a3b8;
        font-size: 0.85rem;
    }

    /* Username */
    .username {
        font-size: 0.85rem;
        color: #64748b;
        background: #f8fafc;
        padding: 4px 10px;
        border-radius: 30px;
        display: inline-block;
        border: 1px solid #e2e8f0;
    }

    .order-badge {
        display: inline-block;
        padding: 4px 10px;
        background: #e2e8f0;
        color: #1e293b;
        border-radius: 30px;
        font-size: 0.8rem;
        font-weight: 600;
    }

    /* Actions */
    .actions-cell {
        display: flex;
        gap: 8px;
    }

    .action-btn {
        width: 38px;
        height: 38px;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        background: white;
        color: #64748b;
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        text-decoration: none;
    }

    .action-btn:hover {
        background: #f8fafc;
        border-color: #cbd5e1;
        color: #1e293b;
        transform: translateY(-1px);
        box-shadow: 0 2px 4px rgba(0,0,0,0.02);
    }

    .action-btn:active {
        transform: translateY(0);
        background: #f1f5f9;
    }

    .action-btn.view:hover {
        background: #e3f2fd;
        border-color: #1976d2;
        color: #1976d2;
    }

    .action-btn.edit:hover {
        background: #fff3e0;
        border-color: #ed6c02;
        color: #ed6c02;
    }

    .action-btn.delete:hover {
        background: #fee2e2;
        border-color: #ef4444;
        color: #ef4444;
    }

    .action-btn svg {
        stroke: currentColor;
        stroke-width: 1.8;
    }

    /* Empty State */
    .empty-state {
        text-align: center;
        padding: 60px 20px !important;
        color: #94a3b8;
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

    /* Message */
    .message {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 20px;
        border-radius: 12px;
        margin-bottom: 20px;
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

    /* Modal Styles */
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 16px;
        animation: fadeIn 0.2s ease;
    }

    .modal-content {
        background: white;
        border-radius: 28px;
        width: 100%;
        max-width: 600px;
        max-height: 80vh;
        overflow: hidden;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        animation: slideUp 0.3s ease;
    }

    .delete-modal {
        max-width: 450px;
    }

    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        padding: 20px 24px;
        border-bottom: 1px solid #e2e8f0;
        background: #fafafa;
    }

    .modal-header h2 {
        font-size: 1.2rem;
        font-weight: 600;
        color: #1e293b;
    }

    .customer-subtitle {
        font-size: 0.8rem;
        color: #64748b;
        margin-top: 4px;
    }

    .customer-address-modal {
        font-size: 0.8rem;
        color: #4CAF50;
        margin-top: 6px;
        background: #e8f5e9;
        padding: 6px 12px;
        border-radius: 12px;
        display: inline-block;
    }

    .modal-close {
        width: 36px;
        height: 36px;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        background: white;
        color: #64748b;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }

    .modal-close:hover {
        background: #f8fafc;
        color: #1e293b;
        border-color: #cbd5e1;
    }

    .modal-body {
        padding: 24px;
        overflow-y: auto;
        max-height: calc(80vh - 100px);
    }

    .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        padding: 20px 24px;
        border-top: 1px solid #e2e8f0;
    }

    /* History List */
    .history-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .history-item {
        background: #ffffff;
        border-radius: 16px;
        padding: 16px;
        border: 1px solid #e2e8f0;
        transition: all 0.2s ease;
    }

    .history-item:hover {
        border-color: #cbd5e1;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02);
    }

    .history-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid #f1f5f9;
    }

    .history-date {
        font-size: 0.8rem;
        font-weight: 600;
        color: #4CAF50;
        background: #e8f5e9;
        padding: 4px 12px;
        border-radius: 30px;
    }

    .history-notes {
        font-size: 0.7rem;
        color: #64748b;
        background: #f1f5f9;
        padding: 4px 10px;
        border-radius: 30px;
        max-width: 200px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .product-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 4px 0;
    }

    .product-info {
        flex: 2;
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .product-name {
        font-weight: 500;
        color: #1e293b;
        font-size: 0.95rem;
    }

    .product-unit {
        font-size: 0.65rem;
        color: #64748b;
        background: #f1f5f9;
        padding: 2px 8px;
        border-radius: 30px;
    }

    .quantity-info {
        flex: 1;
        display: flex;
        align-items: baseline;
        gap: 4px;
        background: #f8fafc;
        padding: 4px 10px;
        border-radius: 30px;
        border: 1px solid #e2e8f0;
        justify-content: center;
    }

    .quantity-value {
        font-weight: 600;
        color: #1e293b;
        font-size: 0.9rem;
    }

    .quantity-label {
        color: #94a3b8;
        font-size: 0.8rem;
    }

    .price-value {
        color: #475569;
        font-size: 0.85rem;
    }

    .total-col {
        flex: 0.8;
        text-align: right;
    }

    .total-value {
        font-weight: 600;
        color: #4CAF50;
        font-size: 0.95rem;
    }

    .empty-history {
        text-align: center;
        padding: 60px 20px;
        color: #94a3b8;
    }

    .empty-history svg {
        margin-bottom: 16px;
        stroke: #94a3b8;
    }

    .empty-history p {
        font-size: 1rem;
        color: #64748b;
        font-weight: 500;
    }

    /* Delete Modal Specific */
    .delete-icon {
        text-align: center;
        margin: 20px 0;
    }

    .delete-message {
        text-align: center;
        font-size: 1.1rem;
        color: #1e293b;
        margin-bottom: 8px;
    }

    .delete-warning {
        text-align: center;
        color: #ef4444;
        font-size: 0.9rem;
        margin-bottom: 20px;
        padding: 10px;
        background: #fee2e2;
        border-radius: 12px;
    }

    .delete-details {
        background: #f8fafc;
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 10px;
        font-size: 0.9rem;
        color: #475569;
    }

    .delete-details p {
        margin: 4px 0;
    }

    /* Buttons */
    .btn {
        padding: 10px 20px;
        border: none;
        border-radius: 30px;
        font-size: 0.9rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        min-width: 100px;
    }

    .btn-secondary {
        background: #f1f5f9;
        color: #475569;
    }

    .btn-secondary:hover {
        background: #e2e8f0;
    }

    .btn-danger {
        background: #ef4444;
        color: white;
    }

    .btn-danger:hover:not(:disabled) {
        background: #dc2626;
    }

    .btn-danger:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .spinner {
        display: inline-block;
        width: 16px;
        height: 16px;
        border: 2px solid white;
        border-top-color: transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-right: 6px;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    /* Responsive */
    @media (max-width: 1024px) {
        .customers-table {
            min-width: 900px;
        }
    }

    @media (max-width: 768px) {
        .customers-page {
            padding: 16px;
        }

        .header {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
        }

        .header h1 {
            font-size: 1.75rem;
        }

        .add-btn {
            width: 100%;
            justify-content: center;
        }

        .search-input-wrapper {
            max-width: 100%;
        }
    }

    @media (max-width: 480px) {
        .customers-page {
            padding: 12px;
        }

        .modal-content {
            max-height: 90vh;
        }

        .modal-header {
            padding: 16px;
        }

        .modal-body {
            padding: 16px;
        }

        .history-item {
            padding: 12px;
        }

        .product-row {
            flex-wrap: wrap;
            gap: 8px;
        }

        .product-info {
            flex: 1 0 100%;
        }

        .quantity-info {
            flex: 1;
        }

        .total-col {
            flex: 0.5;
        }

        .history-notes {
            max-width: 120px;
        }
    }
</style>