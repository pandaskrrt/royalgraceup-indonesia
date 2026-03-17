<!-- AdminProducts.svelte -->
<script lang="ts">
  import { onMount } from 'svelte';

  // Product interface - simplified
  interface Product {
    id: string;
    name: string;
    price: number;
    unit: string;
  }

  // State using runes
  let products = $state<Product[]>([
    {
      id: '1',
      name: 'Fresh Spinach',
      price: 5000,
      unit: 'bundle'
    },
    {
      id: '2',
      name: 'Organic Carrots',
      price: 8000,
      unit: 'kg'
    },
    {
      id: '3',
      name: 'Tomatoes',
      price: 6000,
      unit: 'kg'
    },
    {
      id: '4',
      name: 'Cucumber',
      price: 4000,
      unit: 'piece'
    },
    {
      id: '5',
      name: 'Broccoli',
      price: 7000,
      unit: 'piece'
    },
    {
      id: '6',
      name: 'Fresh Lettuce',
      price: 3000,
      unit: 'bundle'
    },
    {
      id: '7',
      name: 'Red Chili',
      price: 2000,
      unit: 'gram'
    },
    {
      id: '8',
      name: 'Potatoes',
      price: 10000,
      unit: 'kg'
    }
  ]);

  let searchQuery = $state('');
  let showAddModal = $state(false);
  let showEditModal = $state(false);
  let showDeleteModal = $state(false);
  let selectedProduct = $state<Product | null>(null);
  let currentPage = $state(1);
  let itemsPerPage = $state(8);

  // Form state for add/edit
  let formData = $state<Partial<Product>>({
    name: '',
    price: 0,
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

  // Format price to IDR
  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  // Handle add product
  const handleAddProduct = () => {
    if (!formData.name || !formData.price || !formData.unit) {
      alert('Please fill all required fields');
      return;
    }

    const newProduct: Product = {
      id: Date.now().toString(),
      name: formData.name,
      price: formData.price,
      unit: formData.unit
    };

    products = [...products, newProduct];
    resetForm();
    showAddModal = false;
  };

  // Handle edit product
  const handleEditProduct = () => {
    if (!selectedProduct) return;

    products = products.map(p => 
      p.id === selectedProduct.id 
        ? { ...p, ...formData }
        : p
    );
    
    resetForm();
    showEditModal = false;
    selectedProduct = null;
  };

  // Handle delete product
  const handleDeleteProduct = () => {
    if (!selectedProduct) return;
    
    products = products.filter(p => p.id !== selectedProduct.id);
    showDeleteModal = false;
    selectedProduct = null;
  };

  // Open edit modal
  const openEditModal = (product: Product) => {
    selectedProduct = product;
    formData = { ...product };
    showEditModal = true;
  };

  // Open delete modal
  const openDeleteModal = (product: Product) => {
    selectedProduct = product;
    showDeleteModal = true;
  };

  // Reset form
  const resetForm = () => {
    formData = {
      name: '',
      price: 0,
      unit: 'kg'
    };
  };

  // Handle click outside modal
  const handleModalClick = (event: MouseEvent, closeFn: () => void) => {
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
</script>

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
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 4V16M4 10H16" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <span>Add New Product</span>
      </button>
    </div>
  </div>

  <!-- Search Bar Only -->
  <div class="search-bar">
    <div class="search-wrapper">
      <svg class="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z" stroke="#718096" stroke-width="1.5"/>
        <path d="M19 19L15 15" stroke="#718096" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
      <input
        type="text"
        class="search-input"
        placeholder="Search products by name..."
        bind:value={searchQuery}
      />
      {#if searchQuery}
        <button 
          class="clear-search"
          onclick={() => searchQuery = ''}
          aria-label="Clear search"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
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
          <th>Product Name</th>
          <th>Price</th>
          <th>Unit</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {#each paginatedProducts as product (product.id)}
          <tr>
            <td class="product-name">
              <div class="product-info">
                <div class="product-avatar">
                  <span class="product-initials">
                    {product.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </span>
                </div>
                <span class="name">{product.name}</span>
              </div>
            </td>
            <td class="price">{formatPrice(product.price)}</td>
            <td class="unit">
              <span class="unit-badge">{product.unit}</span>
            </td>
            <td class="actions">
              <button 
                class="action-btn edit"
                onclick={() => openEditModal(product)}
                aria-label="Edit product"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M13 2L16 5L7 14H4V11L13 2Z" stroke="#4CAF50" stroke-width="1.5"/>
                </svg>
              </button>
              <button 
                class="action-btn delete"
                onclick={() => openDeleteModal(product)}
                aria-label="Delete product"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M3 4H15M7 4V3C7 2.44772 7.44772 2 8 2H10C10.5523 2 11 2.44772 11 3V4M12 8V13M6 8V13" stroke="#EF4444" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </button>
            </td>
          </tr>
        {:else}
          <tr>
            <td colspan="4" class="empty-state">
              <div class="empty-state-content">
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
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
          <div class="product-avatar large">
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
            <span class="label">Price</span>
            <span class="value price">{formatPrice(product.price)}</span>
          </div>
          <div class="detail-row">
            <span class="label">Unit</span>
            <span class="value unit">
              <span class="unit-badge">{product.unit}</span>
            </span>
          </div>
        </div>
        
        <div class="card-footer">
          <button 
            class="card-action edit"
            onclick={() => openEditModal(product)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M13 2L16 5L7 14H4V11L13 2Z" stroke="currentColor" stroke-width="1.5"/>
            </svg>
            <span>Edit</span>
          </button>
          <button 
            class="card-action delete"
            onclick={() => openDeleteModal(product)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 4H15M7 4V3C7 2.44772 7.44772 2 8 2H10C10.5523 2 11 2.44772 11 3V4M12 8V13M6 8V13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <span>Delete</span>
          </button>
        </div>
      </div>
    {:else}
      <div class="empty-state-card">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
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
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M12 16L6 10L12 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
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
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M8 4L14 10L8 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
  {/if}

  <!-- Add Product Modal -->
  {#if showAddModal}
    <div class="modal-overlay" onclick={(e) => handleModalClick(e, () => showAddModal = false)}>
      <div class="modal-container">
        <div class="modal-header">
          <h2>Add New Product</h2>
          <button class="close-btn" onclick={() => showAddModal = false}>×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label for="name">Product Name *</label>
            <input
              type="text"
              id="name"
              class="form-input"
              placeholder="e.g., Fresh Spinach"
              bind:value={formData.name}
              autofocus
            />
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="price">Price *</label>
              <input
                type="number"
                id="price"
                class="form-input"
                placeholder="5000"
                min="0"
                bind:value={formData.price}
              />
            </div>
            
            <div class="form-group">
              <label for="unit">Unit *</label>
              <select id="unit" class="form-select" bind:value={formData.unit}>
                {#each unitOptions as option}
                  <option value={option.value}>{option.label}</option>
                {/each}
              </select>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick={() => showAddModal = false}>
            Cancel
          </button>
          <button class="btn btn-primary" onclick={handleAddProduct}>
            Add Product
          </button>
        </div>
      </div>
    </div>
  {/if}

  <!-- Edit Product Modal -->
  {#if showEditModal}
    <div class="modal-overlay" onclick={(e) => handleModalClick(e, () => showEditModal = false)}>
      <div class="modal-container">
        <div class="modal-header">
          <h2>Edit Product</h2>
          <button class="close-btn" onclick={() => showEditModal = false}>×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label for="edit-name">Product Name *</label>
            <input
              type="text"
              id="edit-name"
              class="form-input"
              bind:value={formData.name}
            />
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="edit-price">Price *</label>
              <input
                type="number"
                id="edit-price"
                class="form-input"
                min="0"
                bind:value={formData.price}
              />
            </div>
            
            <div class="form-group">
              <label for="edit-unit">Unit *</label>
              <select id="edit-unit" class="form-select" bind:value={formData.unit}>
                {#each unitOptions as option}
                  <option value={option.value}>{option.label}</option>
                {/each}
              </select>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick={() => showEditModal = false}>
            Cancel
          </button>
          <button class="btn btn-primary" onclick={handleEditProduct}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  {/if}

  <!-- Delete Confirmation Modal -->
  {#if showDeleteModal}
    <div class="modal-overlay" onclick={(e) => handleModalClick(e, () => showDeleteModal = false)}>
      <div class="modal-container delete-modal">
        <div class="modal-header">
          <h2>Delete Product</h2>
          <button class="close-btn" onclick={() => showDeleteModal = false}>×</button>
        </div>
        
        <div class="modal-body">
          <div class="delete-icon">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="24" r="20" stroke="#EF4444" stroke-width="2"/>
              <path d="M24 16V24M24 32H24.02" stroke="#EF4444" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
          <p class="delete-message">
            Are you sure you want to delete <strong>{selectedProduct?.name}</strong>?<br />
            This action cannot be undone.
          </p>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick={() => showDeleteModal = false}>
            Cancel
          </button>
          <button class="btn btn-danger" onclick={handleDeleteProduct}>
            Delete Product
          </button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  /* Main container */
  .products-page {
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
  }

  /* Header */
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
    color: var(--dark-text, #2D3748);
    margin-bottom: 4px;
    letter-spacing: -0.5px;
  }

  .subtitle {
    font-size: 14px;
    color: #718096;
  }

  .header-actions {
    display: flex;
    gap: 12px;
  }

  /* Buttons */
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
    touch-action: manipulation;
  }

  .btn-primary {
    background: linear-gradient(135deg, #FF9800, #F57C00);
    color: white;
    box-shadow: 0 4px 10px rgba(255, 152, 0, 0.3);
  }

  .btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 15px rgba(255, 152, 0, 0.4);
  }

  .btn-secondary {
    background: white;
    color: #2D3748;
    border: 1px solid #E2E8F0;
  }

  .btn-secondary:hover {
    background: #F7FAFC;
  }

  .btn-danger {
    background: #EF4444;
    color: white;
  }

  .btn-danger:hover {
    background: #DC2626;
  }

  /* Search Bar */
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

  /* Table Styles */
  .table-container {
    background: white;
    border-radius: 24px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
    border: 1px solid #E2E8F0;
    overflow-x: auto;
    margin-bottom: 24px;
  }

  .products-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 600px;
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

  /* Product Info */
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

  /* Unit Badge */
  .unit-badge {
    display: inline-block;
    padding: 4px 12px;
    background: #F1F8F4;
    color: #4CAF50;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 500;
  }

  /* Price */
  .price {
    font-weight: 600;
    color: #FF9800;
  }

  /* Action Buttons */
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

  /* Mobile Cards */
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

  .detail-row .value.price {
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

  /* Empty State */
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
  }

  .empty-state-content p {
    color: #718096;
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

  /* Modal */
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
    max-width: 500px;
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
  }

  .close-btn:hover {
    background: #F7FAFC;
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

  /* Form Styles */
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

  /* Delete Modal */
  .delete-icon {
    text-align: center;
    margin-bottom: 20px;
  }

  .delete-message {
    text-align: center;
    line-height: 1.6;
    color: #2D3748;
  }

  .delete-message strong {
    color: #EF4444;
  }

  /* Responsive Utilities */
  .desktop-only {
    display: block;
  }

  .mobile-only {
    display: none;
  }

  @media (max-width: 768px) {
    .desktop-only {
      display: none;
    }

    .mobile-only {
      display: block;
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
  }

  @media (max-width: 480px) {
    .products-page {
      padding: 16px;
    }

    .page-header h1 {
      font-size: 20px;
    }

    .product-card {
      padding: 12px;
    }

    .card-footer {
      flex-direction: column;
    }
  }

  /* Animations */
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

  /* Touch optimizations */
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