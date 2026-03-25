<script lang="ts">
    import type { PageProps } from './$types';
    import { enhance } from '$app/forms';
    import { goto } from '$app/navigation';
    
    let { data, form }: PageProps = $props();
    
    // State using runes
    let products = $state(data.products);
    let searchQuery = $state('');
    let showAddModal = $state(false);
    let showEditModal = $state(false);
    let showDeleteModal = $state(false);
    let selectedProduct = $state<(typeof products)[0] | null>(null);
    let currentPage = $state(1);
    let itemsPerPage = $state(8);
    
    // Loading states
    let isAdding = $state(false);
    let isEditing = $state(false);
    let isDeleting = $state(false);

    // Form state for add/edit
    let formData = $state<{
        id?: string;
        name: string;
        supplierPrice: number | string;
        sellingPrice: number | string;
        unit: string;
    }>({
        name: '',
        supplierPrice: '',
        sellingPrice: '',
        unit: 'kg'
    });

    // Unit options
    const unitOptions = [
        { value: 'kg', label: 'Kilogram (kg)' },
        { value: 'gram', label: 'Gram (g)' },
        { value: 'bundle', label: 'Bundle' },
        { value: 'piece', label: 'Piece' },
        { value: 'pack', label: 'Pack' }
    ];

    // Filtered products based on search only
    let filteredProducts = $derived(
        products.filter(product => 
            product.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    // Pagination
    let totalPages = $derived(Math.ceil(filteredProducts.length / itemsPerPage));
    let paginatedProducts = $derived(
        filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    );

    // Format price to SGD
    const formatPrice = (price: number): string => {
        if (!price && price !== 0) return 'SGD $0.00';
        return new Intl.NumberFormat('en-SG', {
            style: 'currency',
            currency: 'SGD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(price);
    };

    // Handle add product submit
    const handleAddSubmit = () => {
        isAdding = true;
        return async ({ result, update }: any) => {
            await update();
            isAdding = false;
            
            if (result.type === 'success' && result.data?.addSuccess) {
                resetForm();
                showAddModal = false;
                setTimeout(() => {
                    window.location.reload();
                }, 300);
            }
        };
    };

    // Handle edit product submit
    const handleEditSubmit = () => {
        isEditing = true;
        return async ({ result, update }: any) => {
            await update();
            isEditing = false;
            
            if (result.type === 'success' && result.data?.editSuccess) {
                resetForm();
                showEditModal = false;
                selectedProduct = null;
                setTimeout(() => {
                    window.location.reload();
                }, 300);
            }
        };
    };

    // Handle delete product submit
    const handleDeleteSubmit = () => {
        isDeleting = true;
        return async ({ result, update }: any) => {
            await update();
            isDeleting = false;
            
            if (result.type === 'success' && result.data?.deleteSuccess) {
                showDeleteModal = false;
                selectedProduct = null;
                setTimeout(() => {
                    window.location.reload();
                }, 300);
            }
        };
    };

    // Open edit modal
    const openEditModal = (product: typeof products[0]) => {
        selectedProduct = product;
        formData = {
            id: product.id.toString(),
            name: product.name,
            supplierPrice: product.supplierPrice,
            sellingPrice: product.sellingPrice,
            unit: product.unit
        };
        showEditModal = true;
    };

    // Open delete modal
    const openDeleteModal = (product: typeof products[0]) => {
        selectedProduct = product;
        showDeleteModal = true;
    };

    // Reset form
    const resetForm = () => {
        formData = {
            name: '',
            supplierPrice: '',
            sellingPrice: '',
            unit: 'kg'
        };
    };

    // Handle click outside modal dengan keyboard support
    const handleModalKeyDown = (event: KeyboardEvent, closeFn: () => void) => {
        if (event.key === 'Escape') {
            closeFn();
        }
    };

    // Handle modal overlay click
    const handleModalOverlayClick = (event: MouseEvent, closeFn: () => void) => {
        const target = event.target as HTMLElement;
        if (target.classList.contains('modal-overlay')) {
            closeFn();
        }
    };

    // Reset to first page when searching
    $effect(() => {
        if (searchQuery) {
            currentPage = 1;
        }
    });
    
    // Profit calculator for modal
    $effect(() => {
        if (typeof window !== 'undefined') {
            setTimeout(() => {
                const supplierPriceInput = document.getElementById('supplierPrice') as HTMLInputElement;
                const sellingPriceInput = document.getElementById('sellingPrice') as HTMLInputElement;
                const profitSpan = document.getElementById('profit-margin');
                
                if (supplierPriceInput && sellingPriceInput && profitSpan) {
                    const calculateProfit = () => {
                        const cost = parseFloat(supplierPriceInput.value) || 0;
                        const sell = parseFloat(sellingPriceInput.value) || 0;
                        const profit = sell - cost;
                        const margin = cost > 0 ? (profit / cost * 100).toFixed(1) : 0;
                        profitSpan.textContent = `${margin}% (${profit.toFixed(2)} SGD)`;
                    };
                    
                    supplierPriceInput.addEventListener('input', calculateProfit);
                    sellingPriceInput.addEventListener('input', calculateProfit);
                    calculateProfit();
                }
            }, 100);
        }
    });
</script>

<svelte:head>
    <title>Product Management | Admin</title>
</svelte:head>

<div class="products-page">
    <!-- Header -->
    <div class="page-header">
        <div class="header-title">
            <h1>Product Management</h1>
            <p class="subtitle">Manage your vegetable products</p>
        </div>
        
        <div class="header-actions">
            <button 
                class="btn btn-primary"
                onclick={() => {
                    resetForm();
                    showAddModal = true;
                }}
                aria-label="Add new product"
            >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M10 4V16M4 10H16" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <span>Add New Product</span>
            </button>
        </div>
    </div>

    <!-- Messages -->
    {#if form?.error}
        <div class="message error" role="alert">
            <span class="message-icon" aria-hidden="true">⚠️</span>
            <span>{form.error}</span>
        </div>
    {/if}

    {#if form?.addSuccess}
        <div class="message success" role="status">
            <span class="message-icon" aria-hidden="true">✅</span>
            <span>{form.message}</span>
        </div>
    {/if}

    {#if form?.editSuccess}
        <div class="message success" role="status">
            <span class="message-icon" aria-hidden="true">✅</span>
            <span>{form.message}</span>
        </div>
    {/if}

    {#if form?.deleteSuccess}
        <div class="message success" role="status">
            <span class="message-icon" aria-hidden="true">✅</span>
            <span>{form.message}</span>
        </div>
    {/if}

    <!-- Search Bar -->
    <div class="search-bar">
        <div class="search-wrapper">
            <svg class="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z" stroke="#718096" stroke-width="1.5"/>
                <path d="M19 19L15 15" stroke="#718096" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <input
                type="text"
                class="search-input"
                placeholder="Search products by name..."
                bind:value={searchQuery}
                aria-label="Search products"
            />
            {#if searchQuery}
                <button 
                    class="clear-search"
                    onclick={() => searchQuery = ''}
                    aria-label="Clear search"
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M12 4L4 12M4 4L12 12" stroke="#718096" stroke-width="1.5" stroke-linecap="round"/>
                    </svg>
                </button>
            {/if}
        </div>
    </div>

    <!-- Products Table (Desktop) -->
    <div class="table-container desktop-only">
        <table class="products-table">
            <thead>
                <tr>
                    <th scope="col">Product Name</th>
                    <th scope="col">Unit</th>
                    <th scope="col">Supplier Price</th>
                    <th scope="col">Selling Price</th>
                    <th scope="col">Actions</th>
                </thead>
            <tbody>
                {#each paginatedProducts as product (product.id)}
                    <tr>
                        <td class="product-name">
                            <div class="product-info">
                                <div class="product-avatar" aria-hidden="true">
                                    <span class="product-initials">
                                        {product.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                    </span>
                                </div>
                                <span class="name">{product.name}</span>
                            </div>
                        </td>
                        <td class="unit">
                            <span class="unit-badge">{product.unit}</span>
                        </td>
                        <td class="supplier-price">{formatPrice(product.supplierPrice)}</td>
                        <td class="selling-price">{formatPrice(product.sellingPrice)}</td>
                        <td class="actions">
                            <button 
                                class="action-btn edit"
                                onclick={() => openEditModal(product)}
                                aria-label={`Edit ${product.name}`}
                                title={`Edit ${product.name}`}
                            >
                                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                                    <path d="M13 2L16 5L7 14H4V11L13 2Z" stroke="#4CAF50" stroke-width="1.5"/>
                                </svg>
                            </button>
                            <button 
                                class="action-btn delete"
                                onclick={() => openDeleteModal(product)}
                                aria-label={`Delete ${product.name}`}
                                title={`Delete ${product.name}`}
                            >
                                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                                    <path d="M3 4H15M7 4V3C7 2.44772 7.44772 2 8 2H10C10.5523 2 11 2.44772 11 3V4M12 8V13M6 8V13" stroke="#EF4444" stroke-width="1.5" stroke-linecap="round"/>
                                </svg>
                            </button>
                        </td>
                    </tr>
                {:else}
                    <tr>
                        <td colspan="5" class="empty-state">
                            <div class="empty-state-content">
                                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                                    <circle cx="32" cy="32" r="24" stroke="#E2E8F0" stroke-width="2"/>
                                    <path d="M20 44L28 28L36 36L44 20" stroke="#4CAF50" stroke-width="2" stroke-opacity="0.5"/>
                                </svg>
                                <h3>No products found</h3>
                                <p>Try adjusting your search or add a new product</p>
                            </div>
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>
    </div>

    <!-- Products Cards (Mobile) -->
    <div class="products-grid mobile-only">
        {#each paginatedProducts as product (product.id)}
            <div class="product-card">
                <div class="card-header">
                    <div class="product-avatar large" aria-hidden="true">
                        <span class="product-initials large">
                            {product.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </span>
                    </div>
                    <div class="product-title">
                        <h3>{product.name}</h3>
                    </div>
                </div>
                
                <div class="card-body">
                    <div class="detail-row">
                        <span class="label">Unit</span>
                        <span class="value unit">
                            <span class="unit-badge">{product.unit}</span>
                        </span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Supplier Price</span>
                        <span class="value supplier-price">{formatPrice(product.supplierPrice)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Selling Price</span>
                        <span class="value selling-price">{formatPrice(product.sellingPrice)}</span>
                    </div>
                </div>
                
                <div class="card-footer">
                    <button 
                        class="card-action edit"
                        onclick={() => openEditModal(product)}
                        aria-label={`Edit ${product.name}`}
                    >
                        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                            <path d="M13 2L16 5L7 14H4V11L13 2Z" stroke="currentColor" stroke-width="1.5"/>
                        </svg>
                        <span>Edit</span>
                    </button>
                    <button 
                        class="card-action delete"
                        onclick={() => openDeleteModal(product)}
                        aria-label={`Delete ${product.name}`}
                    >
                        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                            <path d="M3 4H15M7 4V3C7 2.44772 7.44772 2 8 2H10C10.5523 2 11 2.44772 11 3V4M12 8V13M6 8V13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                        </svg>
                        <span>Delete</span>
                    </button>
                </div>
            </div>
        {:else}
            <div class="empty-state-card">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                    <circle cx="24" cy="24" r="20" stroke="#E2E8F0" stroke-width="2"/>
                    <path d="M14 34L20 22L26 28L34 16" stroke="#4CAF50" stroke-width="2" stroke-opacity="0.5"/>
                </svg>
                <h3>No products found</h3>
                <p>Click "Add New Product" to get started</p>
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
                aria-label="Previous page"
            >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M12 16L6 10L12 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
            </button>
            
            <div class="page-numbers" role="navigation" aria-label="Pagination">
                {#each { length: totalPages } as _, i (i)}
                    <button 
                        class="page-number"
                        class:active={currentPage === i + 1}
                        onclick={() => currentPage = i + 1}
                        aria-label={`Go to page ${i + 1}`}
                        aria-current={currentPage === i + 1 ? 'page' : undefined}
                    >
                        {i + 1}
                    </button>
                {/each}
            </div>
            
            <button 
                class="pagination-btn"
                disabled={currentPage === totalPages}
                onclick={() => currentPage++}
                aria-label="Next page"
            >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M8 4L14 10L8 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
            </button>
        </div>
    {/if}

    <!-- Add Product Modal -->
    {#if showAddModal}
        <div 
            class="modal-overlay" 
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-modal-title"
            onclick={(e) => handleModalOverlayClick(e, () => showAddModal = false)}
            onkeydown={(e) => handleModalKeyDown(e, () => showAddModal = false)}
            tabindex="-1"
        >
            <div class="modal-container">
                <div class="modal-header">
                    <h2 id="add-modal-title">Add New Product</h2>
                    <button 
                        class="close-btn" 
                        onclick={() => showAddModal = false}
                        aria-label="Close modal"
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>
                
                <form method="POST" action="?/add" use:enhance={handleAddSubmit}>
                    <div class="modal-body">
                        <div class="form-group">
                            <label for="name">Product Name *</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                class="form-input"
                                placeholder="e.g., Fresh Spinach"
                                value={formData.name}
                                required
                                autofocus
                                aria-required="true"
                            />
                        </div>
                        
                        <div class="form-group">
                            <label for="unit">Unit *</label>
                            <select id="unit" name="unit" class="form-select" value={formData.unit} required aria-required="true">
                                <option value="" disabled>Select unit</option>
                                {#each unitOptions as option (option.value)}
                                    <option value={option.value}>{option.label}</option>
                                {/each}
                            </select>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="supplierPrice">Supplier Price (SGD) *</label>
                                <input
                                    type="number"
                                    id="supplierPrice"
                                    name="supplierPrice"
                                    class="form-input"
                                    placeholder="5.00"
                                    min="0"
                                    step="0.01"
                                    value={formData.supplierPrice}
                                    required
                                    aria-required="true"
                                />
                                <small class="input-hint">Cost price from supplier</small>
                            </div>
                            
                            <div class="form-group">
                                <label for="sellingPrice">Selling Price (SGD) *</label>
                                <input
                                    type="number"
                                    id="sellingPrice"
                                    name="sellingPrice"
                                    class="form-input"
                                    placeholder="5.00"
                                    min="0"
                                    step="0.01"
                                    value={formData.sellingPrice}
                                    required
                                    aria-required="true"
                                />
                                <small class="input-hint">Market price to customer</small>
                            </div>
                        </div>
                        
                        <div class="profit-preview" id="profit-preview">
                            <span>Profit Margin: <strong id="profit-margin">0%</strong></span>
                        </div>
                    </div>
                    
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" onclick={() => showAddModal = false}>
                            Cancel
                        </button>
                        <button type="submit" class="btn btn-primary" disabled={isAdding}>
                            {#if isAdding}
                                <span class="spinner" aria-hidden="true"></span>
                                Adding...
                            {:else}
                                Add Product
                            {/if}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    {/if}

    <!-- Edit Product Modal -->
    {#if showEditModal}
        <div 
            class="modal-overlay" 
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-modal-title"
            onclick={(e) => handleModalOverlayClick(e, () => showEditModal = false)}
            onkeydown={(e) => handleModalKeyDown(e, () => showEditModal = false)}
            tabindex="-1"
        >
            <div class="modal-container">
                <div class="modal-header">
                    <h2 id="edit-modal-title">Edit Product</h2>
                    <button 
                        class="close-btn" 
                        onclick={() => showEditModal = false}
                        aria-label="Close modal"
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>
                
                <form method="POST" action="?/edit" use:enhance={handleEditSubmit}>
                    <input type="hidden" name="id" value={formData.id} />
                    
                    <div class="modal-body">
                        <div class="form-group">
                            <label for="edit-name">Product Name *</label>
                            <input
                                type="text"
                                id="edit-name"
                                name="name"
                                class="form-input"
                                value={formData.name}
                                required
                                aria-required="true"
                            />
                        </div>
                        
                        <div class="form-group">
                            <label for="edit-unit">Unit *</label>
                            <select id="edit-unit" name="unit" class="form-select" value={formData.unit} required aria-required="true">
                                <option value="" disabled>Select unit</option>
                                {#each unitOptions as option (option.value)}
                                    <option value={option.value}>{option.label}</option>
                                {/each}
                            </select>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="edit-supplierPrice">Supplier Price (SGD) *</label>
                                <input
                                    type="number"
                                    id="edit-supplierPrice"
                                    name="supplierPrice"
                                    class="form-input"
                                    min="0"
                                    step="0.01"
                                    value={formData.supplierPrice}
                                    required
                                    aria-required="true"
                                />
                            </div>
                            
                            <div class="form-group">
                                <label for="edit-sellingPrice">Selling Price (SGD) *</label>
                                <input
                                    type="number"
                                    id="edit-sellingPrice"
                                    name="sellingPrice"
                                    class="form-input"
                                    min="0"
                                    step="0.01"
                                    value={formData.sellingPrice}
                                    required
                                    aria-required="true"
                                />
                            </div>
                        </div>
                        
                        <div class="profit-preview" id="edit-profit-preview">
                            <span>Profit Margin: <strong id="edit-profit-margin">0%</strong></span>
                        </div>
                    </div>
                    
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" onclick={() => showEditModal = false}>
                            Cancel
                        </button>
                        <button type="submit" class="btn btn-primary" disabled={isEditing}>
                            {#if isEditing}
                                <span class="spinner" aria-hidden="true"></span>
                                Saving...
                            {:else}
                                Save Changes
                            {/if}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    {/if}

    <!-- Delete Confirmation Modal -->
    {#if showDeleteModal}
        <div 
            class="modal-overlay" 
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            aria-describedby="delete-modal-description"
            onclick={(e) => handleModalOverlayClick(e, () => showDeleteModal = false)}
            onkeydown={(e) => handleModalKeyDown(e, () => showDeleteModal = false)}
            tabindex="-1"
        >
            <div class="modal-container delete-modal">
                <div class="modal-header">
                    <h2 id="delete-modal-title">Delete Product</h2>
                    <button 
                        class="close-btn" 
                        onclick={() => showDeleteModal = false}
                        aria-label="Close modal"
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>
                
                <form method="POST" action="?/delete" use:enhance={handleDeleteSubmit}>
                    <input type="hidden" name="id" value={selectedProduct?.id} />
                    
                    <div class="modal-body">
                        <div class="delete-icon" aria-hidden="true">
                            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                                <circle cx="24" cy="24" r="20" stroke="#EF4444" stroke-width="2"/>
                                <path d="M24 16V24M24 32H24.02" stroke="#EF4444" stroke-width="2" stroke-linecap="round"/>
                            </svg>
                        </div>
                        <p id="delete-modal-description" class="delete-message">
                            Are you sure you want to delete <strong>{selectedProduct?.name}</strong>?<br />
                            This action cannot be undone.
                        </p>
                    </div>
                    
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" onclick={() => showDeleteModal = false}>
                            Cancel
                        </button>
                        <button type="submit" class="btn btn-danger" disabled={isDeleting}>
                            {#if isDeleting}
                                <span class="spinner light" aria-hidden="true"></span>
                                Deleting...
                            {:else}
                                Delete Product
                            {/if}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    {/if}
</div>

<style>
    .products-page {
        padding: 20px;
        max-width: 1200px;
        margin: 0 auto;
    }

    .page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
        flex-wrap: wrap;
        gap: 16px;
    }

    .header-title h1 {
        font-size: 28px;
        font-weight: 700;
        color: #2D3748;
        margin-bottom: 4px;
        letter-spacing: -0.5px;
    }

    .subtitle {
        font-size: 14px;
        color: #718096;
    }

    .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px 24px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        border: none;
        min-height: 44px;
    }

    .btn-primary {
        background: linear-gradient(135deg, #FF9800, #F57C00);
        color: white;
        box-shadow: 0 4px 10px rgba(255, 152, 0, 0.3);
    }

    .btn-primary:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 6px 15px rgba(255, 152, 0, 0.4);
    }

    .btn-secondary {
        background: white;
        color: #2D3748;
        border: 1px solid #E2E8F0;
    }

    .btn-secondary:hover:not(:disabled) {
        background: #F7FAFC;
    }

    .btn-danger {
        background: #EF4444;
        color: white;
    }

    .btn-danger:hover:not(:disabled) {
        background: #DC2626;
    }

    .btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    .spinner {
        width: 18px;
        height: 18px;
        border: 2px solid currentColor;
        border-top-color: transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    .spinner.light {
        border-color: rgba(255,255,255,0.5);
        border-top-color: white;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    .message {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px 20px;
        border-radius: 16px;
        margin-bottom: 24px;
        animation: slideIn 0.3s ease;
    }

    .message.error {
        background: #FEF2F2;
        border: 1px solid #FECACA;
        color: #DC2626;
    }

    .message.success {
        background: #F0FDF4;
        border: 1px solid #DCFCE7;
        color: #16A34A;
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

    .search-bar {
        margin-bottom: 24px;
    }

    .search-wrapper {
        position: relative;
        max-width: 400px;
    }

    .search-icon {
        position: absolute;
        left: 16px;
        top: 50%;
        transform: translateY(-50%);
        color: #718096;
        pointer-events: none;
    }

    .search-input {
        width: 100%;
        height: 48px;
        padding: 0 16px 0 48px;
        border: 2px solid #E2E8F0;
        border-radius: 16px;
        font-size: 16px;
        transition: all 0.2s;
    }

    .search-input:focus {
        outline: none;
        border-color: #4CAF50;
        box-shadow: 0 0 0 4px rgba(76, 175, 80, 0.1);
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
        transition: background 0.2s;
    }

    .clear-search:hover {
        background: #F7FAFC;
    }

    .table-container {
        background: white;
        border-radius: 24px;
        padding: 4px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        border: 1px solid #E2E8F0;
        overflow-x: auto;
        margin-bottom: 24px;
    }

    .products-table {
        width: 100%;
        border-collapse: collapse;
        min-width: 700px;
    }

    .products-table th {
        text-align: left;
        padding: 16px 20px;
        font-size: 14px;
        font-weight: 600;
        color: #718096;
        background: #F9FAFB;
        border-bottom: 2px solid #E2E8F0;
    }

    .products-table td {
        padding: 16px 20px;
        border-bottom: 1px solid #E2E8F0;
        color: #2D3748;
    }

    .products-table tr:hover {
        background: #F7FAFC;
    }

    .product-info {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .product-avatar {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        background: linear-gradient(135deg, #F1F8F4, #E8F5E9);
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .product-avatar.large {
        width: 48px;
        height: 48px;
        border-radius: 16px;
    }

    .product-initials {
        font-weight: 600;
        color: #4CAF50;
        font-size: 14px;
    }

    .product-initials.large {
        font-size: 18px;
    }

    .name {
        font-weight: 500;
    }

    .unit-badge {
        display: inline-block;
        padding: 4px 12px;
        background: #F1F8F4;
        color: #4CAF50;
        border-radius: 20px;
        font-size: 13px;
        font-weight: 500;
    }

    .supplier-price {
        color: #64748b;
        font-weight: 500;
    }

    .selling-price {
        font-weight: 600;
        color: #FF9800;
    }

    .actions {
        display: flex;
        gap: 8px;
    }

    .action-btn {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        border: none;
        background: transparent;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
    }

    .action-btn.edit:hover {
        background: #F1F8F4;
    }

    .action-btn.delete:hover {
        background: #FEE2E2;
    }

    .products-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 16px;
        margin-bottom: 24px;
    }

    .product-card {
        background: white;
        border-radius: 20px;
        padding: 16px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        border: 1px solid #E2E8F0;
    }

    .card-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 1px solid #E2E8F0;
    }

    .product-title h3 {
        font-size: 16px;
        font-weight: 600;
        color: #2D3748;
        margin: 0;
    }

    .card-body {
        margin-bottom: 16px;
    }

    .detail-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 0;
    }

    .detail-row .label {
        font-size: 14px;
        color: #718096;
    }

    .detail-row .value {
        font-weight: 500;
    }

    .detail-row .value.selling-price {
        color: #FF9800;
        font-weight: 600;
    }

    .card-footer {
        display: flex;
        gap: 8px;
    }

    .card-action {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px;
        border-radius: 12px;
        border: 1px solid #E2E8F0;
        background: white;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.2s;
    }

    .card-action.edit {
        color: #4CAF50;
    }

    .card-action.edit:hover {
        background: #F1F8F4;
    }

    .card-action.delete {
        color: #EF4444;
    }

    .card-action.delete:hover {
        background: #FEE2E2;
    }

    .empty-state {
        text-align: center;
        padding: 48px !important;
    }

    .empty-state-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
    }

    .empty-state-content h3 {
        font-size: 18px;
        color: #2D3748;
        margin: 0;
    }

    .empty-state-content p {
        color: #718096;
        margin: 0;
    }

    .empty-state-card {
        text-align: center;
        padding: 48px 24px;
        background: white;
        border-radius: 20px;
        border: 2px dashed #E2E8F0;
    }

    .empty-state-card h3 {
        margin: 16px 0 8px;
        font-size: 16px;
        color: #2D3748;
    }

    .empty-state-card p {
        color: #718096;
        font-size: 14px;
        margin: 0;
    }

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
        border-radius: 12px;
        border: 1px solid #E2E8F0;
        background: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
    }

    .pagination-btn:hover:not(:disabled) {
        background: #F7FAFC;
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
        border-radius: 10px;
        border: 1px solid #E2E8F0;
        background: white;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.2s;
    }

    .page-number.active {
        background: #4CAF50;
        color: white;
        border-color: #4CAF50;
    }

    .page-number:hover:not(.active) {
        background: #F7FAFC;
    }

    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 16px;
        animation: fadeIn 0.2s ease;
    }

    .modal-container {
        background: white;
        border-radius: 24px;
        width: 100%;
        max-width: 550px;
        max-height: 90vh;
        overflow-y: auto;
        animation: slideUp 0.3s ease;
    }

    .delete-modal {
        max-width: 400px;
    }

    .modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 24px;
        border-bottom: 1px solid #E2E8F0;
    }

    .modal-header h2 {
        font-size: 20px;
        font-weight: 600;
        color: #2D3748;
        margin: 0;
    }

    .close-btn {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        border: none;
        background: transparent;
        font-size: 24px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
        color: #64748b;
    }

    .close-btn:hover {
        background: #F7FAFC;
        color: #1e293b;
    }

    .modal-body {
        padding: 24px;
    }

    .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        padding: 20px 24px;
        border-top: 1px solid #E2E8F0;
    }

    .form-group {
        margin-bottom: 20px;
    }

    .form-group label {
        display: block;
        font-size: 14px;
        font-weight: 500;
        color: #2D3748;
        margin-bottom: 6px;
    }

    .form-input,
    .form-select {
        width: 100%;
        height: 48px;
        padding: 0 16px;
        border: 2px solid #E2E8F0;
        border-radius: 16px;
        font-size: 15px;
        transition: all 0.2s;
        background: white;
    }

    .form-input:focus,
    .form-select:focus {
        outline: none;
        border-color: #4CAF50;
        box-shadow: 0 0 0 4px rgba(76, 175, 80, 0.1);
    }

    .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
    }

    .input-hint {
        display: block;
        font-size: 11px;
        color: #94a3b8;
        margin-top: 4px;
    }

    .profit-preview {
        margin-top: 20px;
        padding: 12px;
        background: #f8fafc;
        border-radius: 12px;
        text-align: center;
        font-size: 14px;
        color: #1e293b;
    }

    .profit-preview strong {
        color: #4CAF50;
        font-weight: 600;
    }

    .delete-icon {
        text-align: center;
        margin-bottom: 20px;
    }

    .delete-message {
        text-align: center;
        line-height: 1.6;
        color: #2D3748;
        margin: 0;
    }

    .delete-message strong {
        color: #EF4444;
    }

    .desktop-only {
        display: block;
    }

    .mobile-only {
        display: none;
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes slideUp {
        from {
            transform: translateY(50px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    @media (max-width: 768px) {
        .products-page {
            padding: 16px;
        }

        .page-header {
            flex-direction: column;
            align-items: stretch;
        }

        .header-actions .btn {
            width: 100%;
        }

        .search-wrapper {
            max-width: 100%;
        }

        .modal-container {
            margin: 0;
            max-height: 100vh;
            border-radius: 24px 24px 0 0;
        }

        .modal-overlay {
            align-items: flex-end;
        }

        .form-row {
            grid-template-columns: 1fr;
        }

        .desktop-only {
            display: none;
        }

        .mobile-only {
            display: block;
        }
    }

    @media (max-width: 480px) {
        .products-page {
            padding: 12px;
        }

        .page-header h1 {
            font-size: 24px;
        }

        .product-card {
            padding: 12px;
        }

        .card-footer {
            flex-direction: column;
        }
    }

    button, 
    input,
    select,
    .action-btn,
    .card-action {
        min-height: 44px;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
    }
</style>