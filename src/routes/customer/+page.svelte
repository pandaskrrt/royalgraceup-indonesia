<script lang="ts">
    import type { PageProps } from './$types';
    import { enhance } from '$app/forms';
    import { goto } from '$app/navigation';
    import { invalidateAll } from '$app/navigation';
    
    let { data }: PageProps = $props();
    
    // State
    let showAddModal = $state(false);
    let selectedProduct = $state<any>(null);
    let addQuantity = $state(1);
    let showMessage = $state(false);
    let messageText = $state('');
    let messageType = $state('success');
    
    // Cart state
    let cartItems = $state<Array<{
        productId: number;
        name: string;
        price: number;
        quantity: number;
        unit: string;
    }>>([]);
    let showCart = $state(false);
    
    // Avatar dropdown state
    let showAvatarDropdown = $state(false);
    let avatarDropdownRef = $state<HTMLDivElement>();
    
    // Format currency
    const formatCurrency = (amount: number) => {
        return `SGD $${amount.toFixed(2)}`;
    };
    
    // Cart functions
    const addToCart = (product: typeof data.products[0], quantity: number = 1) => {
        const existing = cartItems.find(item => item.productId === product.id);
        if (existing) {
            existing.quantity += quantity;
        } else {
            cartItems.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: quantity,
                unit: product.unit
            });
        }
        cartItems = [...cartItems];
        messageText = `${quantity} x ${product.name} added to cart`;
        messageType = 'success';
        showMessage = true;
        setTimeout(() => showMessage = false, 2000);
    };
    
    // Add ALL from history to cart
    const addAllHistoryToCart = () => {
        let addedCount = 0;
        
        data.purchaseHistory.forEach(historyItem => {
            // Cari product yang sesuai dengan history item
            const product = data.products.find(p => p.name === historyItem.productName);
            if (product) {
                // Gunakan quantity dari last order
                const existing = cartItems.find(item => item.productId === product.id);
                if (existing) {
                    existing.quantity += historyItem.quantity;
                } else {
                    cartItems.push({
                        productId: product.id,
                        name: product.name,
                        price: product.price,
                        quantity: historyItem.quantity,
                        unit: product.unit
                    });
                }
                addedCount++;
            }
        });
        
        cartItems = [...cartItems];
        
        if (addedCount > 0) {
            messageText = `${addedCount} items from last orders added to cart`;
            messageType = 'success';
            showMessage = true;
            setTimeout(() => showMessage = false, 2000);
        }
    };
    
    const removeFromCart = (productId: number) => {
        cartItems = cartItems.filter(item => item.productId !== productId);
        cartItems = [...cartItems];
    };
    
    const updateQuantity = (productId: number, newQuantity: number) => {
        const item = cartItems.find(item => item.productId === productId);
        if (item) {
            if (newQuantity <= 0) {
                removeFromCart(productId);
            } else {
                item.quantity = newQuantity;
                cartItems = [...cartItems];
            }
        }
    };
    
    const cartTotal = $derived(
        cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    );
    
    // Handle form results
    const handleSubmit = (action: string) => {
        return async ({ result, update }: any) => {
            await update();
            if (result.type === 'success' && result.data?.success) {
                messageText = result.data?.message || 'Added successfully!';
                messageType = 'success';
                showMessage = true;
                
                // Refresh data
                await invalidateAll();
                
                setTimeout(() => showMessage = false, 2000);
                if (action === 'add') showAddModal = false;
            } else if (result.data?.error) {
                messageText = result.data.error;
                messageType = 'error';
                showMessage = true;
                setTimeout(() => showMessage = false, 2000);
            }
        };
    };
    
    // Handle cart form submit
    const handleCartSubmit = () => {
        return async ({ result, update }: any) => {
            await update();
            
            if (result.type === 'success' && result.data?.success) {
                // Clear cart
                cartItems = [];
                showCart = false;
                
                // Show success message
                messageText = result.data?.message || 'Order placed successfully!';
                messageType = 'success';
                showMessage = true;
                
                // Refresh data
                await invalidateAll();
                
                setTimeout(() => showMessage = false, 2000);
            } else if (result.data?.error) {
                messageText = result.data.error;
                messageType = 'error';
                showMessage = true;
                setTimeout(() => showMessage = false, 3000);
            } else {
                messageText = 'Failed to place order';
                messageType = 'error';
                showMessage = true;
                setTimeout(() => showMessage = false, 3000);
            }
        };
    };
    
    // Logout function
    const handleLogout = () => {
        goto('/logout');
    };
    
    // Close dropdown when clicking outside
    $effect(() => {
        if (showAvatarDropdown) {
            const handleClickOutside = (event: MouseEvent) => {
                if (avatarDropdownRef && !avatarDropdownRef.contains(event.target as Node)) {
                    showAvatarDropdown = false;
                }
            };
            
            document.addEventListener('click', handleClickOutside);
            return () => document.removeEventListener('click', handleClickOutside);
        }
    });
</script>

<svelte:head>
    <title>Customer Dashboard</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</svelte:head>

<div class="customer-page">
    <!-- Header with Logo and Avatar -->
    <div class="header">
        <div class="logo-container">
            <img 
                src="/logo.png"
                alt="VegeAdmin Logo" 
                class="logo-image"
                width="40"
                height="40"
            />
        </div>
        
        <!-- Avatar with Dropdown -->
        <div class="avatar-container" bind:this={avatarDropdownRef}>
            <button 
                class="avatar-btn" 
                onclick={() => showAvatarDropdown = !showAvatarDropdown}
                aria-label="User menu"
                aria-expanded={showAvatarDropdown}
            >
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="16" cy="12" r="8" fill="#27ae60" stroke="#27ae60" stroke-width="1.5"/>
                    <circle cx="16" cy="12" r="3" fill="white"/>
                    <path d="M4 28C4 22.4772 9.37258 18 16 18C22.6274 18 28 22.4772 28 28" stroke="#27ae60" stroke-width="2" stroke-linecap="round"/>
                    <circle cx="16" cy="12" r="7.5" stroke="white" stroke-width="1" stroke-opacity="0.3"/>
                </svg>
            </button>
            
            {#if showAvatarDropdown}
                <div class="avatar-dropdown">
                    <div class="dropdown-header">
                        <span class="dropdown-user-name">{data.customer.name}</span>
                        <span class="dropdown-user-email">{data.customer.email}</span>
                    </div>
                    <div class="dropdown-divider"></div>
                    <button class="dropdown-item logout-btn" onclick={handleLogout}>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M10 2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2"/>
                            <path d="M6 11l3-3-3-3"/>
                            <path d="M9 8H1"/>
                        </svg>
                        Logout
                    </button>
                </div>
            {/if}
        </div>
    </div>

    <!-- Toast Message -->
    {#if showMessage}
        <div class="toast {messageType}">
            {messageText}
        </div>
    {/if}

    <!-- Last Order Section -->
    <div class="section">
        <h2 class="section-title">LAST ORDERS</h2>
        
        {#if data.purchaseHistory.length === 0}
            <div class="empty-box">
                <p>No orders yet</p>
            </div>
        {:else}
            <div class="receipt-list">
                <!-- Receipt Header -->
                <div class="receipt-header">
                    <span class="receipt-header-item">Item</span>
                    <span class="receipt-header-qty">Qty</span>
                    <span class="receipt-header-price">Price</span>
                    <span class="receipt-header-total">Total</span>
                </div>
                
                <!-- Receipt Items -->
                <div class="receipt-items">
                    {#each data.purchaseHistory as item (item.id)}
                        <div class="receipt-row">
                            <div class="receipt-item-info">
                                <span class="receipt-item-name">{item.productName}</span>
                                <span class="receipt-item-unit">{item.productUnit}</span>
                            </div>
                            <span class="receipt-qty">{item.quantity}</span>
                            <span class="receipt-price">{formatCurrency(item.productPrice)}</span>
                            <span class="receipt-total">{formatCurrency(item.productPrice * item.quantity)}</span>
                        </div>
                    {/each}
                </div>
                
                <!-- Receipt Footer with Total and Add All Button -->
                <div class="receipt-footer">
                    <div class="receipt-total-section">
                        <span class="receipt-footer-label">Total Spent</span>
                        <span class="receipt-footer-amount">
                            {formatCurrency(data.purchaseHistory.reduce((sum, item) => sum + (item.productPrice * item.quantity), 0))}
                        </span>
                    </div>
                    
                    <button class="add-all-btn" onclick={addAllHistoryToCart}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="9" cy="21" r="1"/>
                            <circle cx="20" cy="21" r="1"/>
                            <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
                        </svg>
                        Add All to Cart
                    </button>
                </div>
            </div>
            
            <!-- Info text -->
            <div class="info-text">
                <p>For last orders, if you want to update the quantity you can do it in the <span class="info-highlight"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline; vertical-align: middle; margin-right: 4px;"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>Cart</span></p>
            </div>
        {/if}
    </div>

    <!-- Add More Products Section - Card Grid (2 Columns) -->
    <div class="section">
        <h2 class="section-title">ADD MORE PRODUCTS</h2>
        
        <div class="products-grid">
            {#each data.products as product (product.id)}
                <div class="product-card">
                    <div class="product-content">
                        <div class="product-header">
                            <span class="product-name">{product.name}</span>
                            <span class="product-unit">{product.unit}</span>
                        </div>
                        <div class="product-price">{formatCurrency(product.price)}</div>
                        <button 
                            class="add-to-cart-btn"
                            onclick={() => addToCart(product, 1)}
                        >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="6" cy="14" r="1"/>
                                <circle cx="13" cy="14" r="1"/>
                                <path d="M1 1h3l2 10h8"/>
                                <path d="M6 6h8l-1 4H7L6 6z"/>
                            </svg>
                            Add to Cart
                        </button>
                    </div>
                </div>
            {/each}
        </div>
    </div>

    <!-- Floating Cart Button (Fixed Bottom Right) -->
    <button class="floating-cart-btn" onclick={() => showCart = true}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="9" cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
        </svg>
        {#if cartItems.length > 0}
            <span class="floating-cart-badge">{cartItems.length}</span>
        {/if}
    </button>

    <!-- Cart Sidebar -->
    {#if showCart}
        <div 
            class="cart-overlay" 
            role="button"
            tabindex="0"
            aria-label="Close cart"
            onclick={() => showCart = false}
            onkeydown={(e) => e.key === 'Enter' || e.key === 'Space' ? showCart = false : null}
        >
            <div 
                class="cart-sidebar" 
                role="dialog"
                aria-modal="true"
                aria-labelledby="cart-title"
                tabindex="-1"
                onclick={(e) => e.stopPropagation()}
                onkeydown={(e) => e.stopPropagation()}
            >
                <div class="cart-header">
                    <h2 id="cart-title">Your Cart</h2>
                    <button 
                        class="close-cart" 
                        onclick={() => showCart = false}
                        aria-label="Close cart"
                    >✕</button>
                </div>
                
                <div class="cart-items">
                    {#if cartItems.length === 0}
                        <div class="empty-cart">
                            <p>Your cart is empty</p>
                        </div>
                    {:else}
                        {#each cartItems as item (item.productId)}
                            <div class="cart-item">
                                <div class="cart-item-info">
                                    <span class="cart-item-name">{item.name}</span>
                                    <span class="cart-item-price">{formatCurrency(item.price)}</span>
                                </div>
                                <div class="cart-item-controls">
                                    <button 
                                        class="qty-btn"
                                        onclick={() => updateQuantity(item.productId, item.quantity - 1)}
                                        aria-label={`Decrease quantity of ${item.name}`}
                                    >-</button>
                                    <span class="item-qty" aria-live="polite">{item.quantity}</span>
                                    <button 
                                        class="qty-btn"
                                        onclick={() => updateQuantity(item.productId, item.quantity + 1)}
                                        aria-label={`Increase quantity of ${item.name}`}
                                    >+</button>
                                    <button 
                                        class="remove-btn"
                                        onclick={() => removeFromCart(item.productId)}
                                        aria-label={`Remove ${item.name} from cart`}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" aria-hidden="true">
                                            <path d="M1 1L13 13M1 13L13 1"/>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        {/each}
                    {/if}
                </div>
                
                {#if cartItems.length > 0}
                    <div class="cart-footer">
                        <div class="cart-total">
                            <span>Total</span>
                            <span class="total-amount" aria-live="polite">{formatCurrency(cartTotal)}</span>
                        </div>
                        
                        <!-- FORM UNTUK PLACE ORDER -->
                        <form method="POST" action="?/addMultipleToCart" use:enhance={handleCartSubmit}>
                            <input type="hidden" name="items" value={JSON.stringify(
                                cartItems.map(item => ({
                                    productId: item.productId,
                                    quantity: item.quantity
                                }))
                            )} />
                            <button 
                                type="submit" 
                                class="checkout-btn"
                                aria-label="Place order"
                            >
                                Place Order
                            </button>
                        </form>
                    </div>
                {/if}
            </div>
        </div>
    {/if}
    
    <!-- Add Product Modal -->
    {#if showAddModal}
        <div 
            class="modal-overlay" 
            role="button" 
            tabindex="0"
            aria-label="Close modal"
            onkeydown={(e) => e.key === 'Enter' || e.key === 'Space' ? showAddModal = false : null}
            onclick={() => showAddModal = false}
        >
            <div 
                class="modal" 
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                tabindex="-1"
                onclick={(e) => e.stopPropagation()}
                onkeydown={(e) => e.stopPropagation()}
            >
                <h3 id="modal-title">Add {selectedProduct?.name}</h3>
                
                <form method="POST" action="?/addNewProduct" use:enhance={handleSubmit('add')}>
                    <input type="hidden" name="productId" value={selectedProduct?.id} />
                    
                    <div class="modal-field">
                        <label for="quantity-input">Price: {formatCurrency(selectedProduct?.price)} / {selectedProduct?.unit}</label>
                    </div>
                    <input
                        id="quantity-input"
                        type="number"
                        name="quantity"
                        class="modal-input"
                        bind:value={addQuantity}
                        min="1"
                        required
                    />
                    <div class="modal-total" aria-live="polite">
                        Total: {formatCurrency(selectedProduct?.price * addQuantity)}
                    </div>
                    
                    <div class="modal-actions">
                        <button 
                            type="button" 
                            class="modal-cancel" 
                            onclick={() => showAddModal = false}
                            onkeydown={(e) => e.key === 'Enter' || e.key === 'Space' ? showAddModal = false : null}
                        >
                            Cancel
                        </button>
                        <button type="submit" class="modal-submit">
                            Add
                        </button>
                    </div>
                </form>
            </div>
        </div>
    {/if}
</div>

<style>
    /* Global Styles */
    .customer-page {
        max-width: 600px;
        margin: 0 auto;
        padding: 16px 16px 80px 16px;
        background: #f8f9fa;
        min-height: 100vh;
        font-family: 'Poppins', sans-serif;
        position: relative;
        box-sizing: border-box;
    }

    /* Header */
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
        width: 100%;
    }

    /* Logo */
    .logo-container {
        display: flex;
        align-items: center;
    }

    .logo-image {
        width: 40px;
        height: 40px;
        object-fit: contain;
        border-radius: 8px;
    }

    /* Avatar */
    .avatar-container {
        position: relative;
    }

    .avatar-btn {
        width: 56px;
        height: 56px;
        background: white;
        border: none;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        transition: all 0.2s;
        color: #27ae60;
        padding: 0;
    }

    .avatar-btn:hover {
        transform: scale(1.05);
        box-shadow: 0 8px 20px rgba(39, 174, 96, 0.2);
    }

    .avatar-btn svg {
        width: 40px;
        height: 40px;
    }

    /* Avatar Dropdown */
    .avatar-dropdown {
        position: absolute;
        top: 64px;
        right: 0;
        width: 240px;
        background: white;
        border-radius: 16px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.15);
        z-index: 1000;
        animation: dropdownFade 0.2s ease;
    }

    @keyframes dropdownFade {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
    }

    .dropdown-header {
        padding: 16px;
    }

    .dropdown-user-name {
        display: block;
        font-weight: 600;
        color: #2d3436;
        font-size: 14px;
        margin-bottom: 4px;
    }

    .dropdown-user-email {
        display: block;
        font-size: 12px;
        color: #7f8c8d;
    }

    .dropdown-divider {
        height: 1px;
        background: #ecf0f1;
        margin: 8px 0;
    }

    .dropdown-item {
        width: 100%;
        padding: 12px 16px;
        border: none;
        background: none;
        font-family: 'Poppins', sans-serif;
        font-size: 14px;
        font-weight: 500;
        color: #2d3436;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 12px;
        transition: all 0.2s;
        text-align: left;
        box-sizing: border-box;
    }

    .dropdown-item:hover {
        background: #f8f9fa;
    }

    .logout-btn {
        color: #e74c3c;
    }

    .logout-btn:hover {
        background: #fee9e7;
    }

    .dropdown-item svg {
        width: 16px;
        height: 16px;
    }

    /* Floating Cart Button */
    .floating-cart-btn {
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 60px;
        height: 60px;
        background: #27ae60;
        border: none;
        border-radius: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 16px rgba(39, 174, 96, 0.3);
        transition: all 0.2s;
        color: white;
        z-index: 100;
    }

    .floating-cart-btn:hover {
        transform: scale(1.1);
        box-shadow: 0 8px 24px rgba(39, 174, 96, 0.4);
    }

    .floating-cart-badge {
        position: absolute;
        top: -5px;
        right: -5px;
        background: #e74c3c;
        color: white;
        font-size: 12px;
        font-weight: 600;
        padding: 4px 8px;
        border-radius: 20px;
        min-width: 22px;
        text-align: center;
        box-shadow: 0 2px 4px rgba(231, 76, 60, 0.3);
    }

    /* Toast */
    .toast {
        position: fixed;
        top: 16px;
        right: 16px;
        padding: 12px 20px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 500;
        z-index: 1100;
        animation: slideIn 0.3s ease;
        color: white;
        font-family: 'Poppins', sans-serif;
    }

    .toast.success {
        background: #27ae60;
    }

    .toast.error {
        background: #e74c3c;
    }

    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }

    /* Section */
    .section {
        margin-bottom: 32px;
        width: 100%;
    }

    .section-title {
        font-size: 20px;
        font-weight: 700;
        color: #2d3436;
        margin-bottom: 16px;
        padding-left: 4px;
        letter-spacing: 0.5px;
    }

    /* Empty Box */
    .empty-box {
        background: white;
        padding: 32px;
        text-align: center;
        border-radius: 16px;
        color: #b2bec3;
        font-size: 14px;
        font-weight: 400;
        box-shadow: 0 2px 8px rgba(0,0,0,0.03);
        width: 100%;
        box-sizing: border-box;
    }

    /* Receipt List */
    .receipt-list {
        background: white;
        border-radius: 20px;
        padding: 20px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        width: 100%;
        box-sizing: border-box;
    }

    .receipt-header {
        display: grid;
        grid-template-columns: 2fr 0.8fr 1fr 1fr;
        padding: 12px 0;
        border-bottom: 2px solid #ecf0f1;
        margin-bottom: 8px;
        font-size: 12px;
        font-weight: 600;
        color: #7f8c8d;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        width: 100%;
    }

    .receipt-header-item { grid-column: 1; }
    .receipt-header-qty { grid-column: 2; text-align: center; }
    .receipt-header-price { grid-column: 3; text-align: right; }
    .receipt-header-total { grid-column: 4; text-align: right; }

    .receipt-items {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-bottom: 16px;
        width: 100%;
    }

    .receipt-row {
        display: grid;
        grid-template-columns: 2fr 0.8fr 1fr 1fr;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid #ecf0f1;
        width: 100%;
    }

    .receipt-row:last-child {
        border-bottom: none;
    }

    .receipt-item-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .receipt-item-name {
        font-weight: 600;
        color: #2d3436;
        font-size: 14px;
    }

    .receipt-item-unit {
        font-size: 10px;
        font-weight: 500;
        color: #7f8c8d;
        background: #ecf0f1;
        padding: 2px 8px;
        border-radius: 30px;
        display: inline-block;
        width: fit-content;
    }

    .receipt-qty {
        text-align: center;
        font-weight: 500;
        color: #2d3436;
        font-size: 14px;
    }

    .receipt-price {
        text-align: right;
        color: #7f8c8d;
        font-size: 13px;
    }

    .receipt-total {
        text-align: right;
        font-weight: 600;
        color: #27ae60;
        font-size: 14px;
    }

    .receipt-footer {
        margin-top: 16px;
        padding-top: 16px;
        border-top: 2px solid #ecf0f1;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        width: 100%;
    }

    .receipt-total-section {
        display: flex;
        flex-direction: column;
    }

    .receipt-footer-label {
        font-weight: 600;
        color: #2d3436;
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .receipt-footer-amount {
        font-size: 20px;
        font-weight: 700;
        color: #27ae60;
    }

    .add-all-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 20px;
        background: #27ae60;
        color: white;
        border: none;
        border-radius: 30px;
        font-size: 14px;
        font-weight: 600;
        font-family: 'Poppins', sans-serif;
        cursor: pointer;
        transition: all 0.2s;
        white-space: nowrap;
    }

    .add-all-btn:hover {
        background: #2ecc71;
        transform: scale(1.02);
        box-shadow: 0 4px 12px rgba(39, 174, 96, 0.3);
    }

    .add-all-btn svg {
        width: 18px;
        height: 18px;
    }

    .info-text {
        margin-top: 12px;
        padding: 10px 16px;
        background: #f1f2f6;
        border-radius: 30px;
        font-size: 13px;
        color: #2d3436;
        text-align: center;
        border: 1px solid #e0e0e0;
        width: 100%;
        box-sizing: border-box;
    }

    .info-highlight {
        display: inline-flex;
        align-items: center;
        background: white;
        padding: 5px 12px;
        border-radius: 30px;
        font-weight: 500;
        color: #27ae60;
        margin: 0 4px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }

    .info-highlight svg {
        margin-right: 4px;
    }

    /* Products Grid - 2 Columns */
    .products-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        width: 100%;
    }

    .product-card {
        background: white;
        border-radius: 20px;
        padding: 16px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        transition: all 0.2s;
        display: flex;
        flex-direction: column;
        width: 100%;
        box-sizing: border-box;
    }

    .product-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 24px rgba(0,0,0,0.1);
    }

    .product-content {
        display: flex;
        flex-direction: column;
        width: 100%;
    }

    .product-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        width: 100%;
    }

    .product-name {
        font-weight: 700;
        color: #2d3436;
        font-size: 18px;
        flex: 1;
        line-height: 1.4;
        white-space: normal;
        overflow: visible;
        text-overflow: clip;
        margin-right: 8px;
        word-break: break-word;
    }

    .product-unit {
        font-size: 14px;
        font-weight: 600;
        color: #27ae60;
        background: #e8f5e9;
        padding: 4px 10px;
        border-radius: 30px;
        white-space: nowrap;
    }

    .product-price {
        font-size: 22px;
        font-weight: 800;
        color: #27ae60;
        margin-bottom: 16px;
        letter-spacing: 0.5px;
    }

    .add-to-cart-btn {
        width: 100%;
        padding: 14px 12px;
        background: #27ae60;
        color: white;
        border: none;
        border-radius: 40px;
        font-size: 16px;
        font-weight: 600;
        font-family: 'Poppins', sans-serif;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        cursor: pointer;
        transition: all 0.2s;
        box-sizing: border-box;
    }

    .add-to-cart-btn:hover {
        background: #2ecc71;
        transform: scale(1.02);
    }

    .add-to-cart-btn svg {
        width: 18px;
        height: 18px;
    }

    /* Cart Sidebar */
    .cart-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.5);
        z-index: 2000;
        display: flex;
        justify-content: flex-end;
        backdrop-filter: blur(4px);
    }

    .cart-sidebar {
        width: 100%;
        max-width: 380px;
        background: white;
        height: 100vh;
        display: flex;
        flex-direction: column;
        animation: slideInRight 0.3s ease;
    }

    @keyframes slideInRight {
        from { transform: translateX(100%); }
        to { transform: translateX(0); }
    }

    .cart-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        border-bottom: 1px solid #ecf0f1;
    }

    .cart-header h2 {
        font-size: 18px;
        font-weight: 700;
        color: #2d3436;
        letter-spacing: 0.5px;
    }

    .close-cart {
        width: 36px;
        height: 36px;
        border: 1px solid #ecf0f1;
        border-radius: 30px;
        background: white;
        cursor: pointer;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
    }

    .close-cart:hover {
        background: #f5f6fa;
        transform: rotate(90deg);
    }

    .cart-items {
        flex: 1;
        overflow-y: auto;
        padding: 20px;
    }

    .cart-item {
        background: #f8f9fa;
        padding: 16px;
        border-radius: 16px;
        margin-bottom: 12px;
    }

    .cart-item-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
    }

    .cart-item-name {
        font-weight: 500;
        color: #2d3436;
        font-size: 14px;
    }

    .cart-item-price {
        font-weight: 600;
        color: #27ae60;
        font-size: 14px;
    }

    .cart-item-controls {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .qty-btn {
        width: 32px;
        height: 32px;
        border: 1px solid #ecf0f1;
        border-radius: 30px;
        background: white;
        cursor: pointer;
        font-size: 16px;
        font-weight: 500;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
    }

    .qty-btn:hover {
        background: #27ae60;
        color: white;
        border-color: #27ae60;
    }

    .item-qty {
        min-width: 30px;
        text-align: center;
        font-weight: 500;
    }

    .remove-btn {
        margin-left: auto;
        width: 32px;
        height: 32px;
        border: 1px solid #e74c3c;
        border-radius: 30px;
        background: white;
        color: #e74c3c;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
    }

    .remove-btn:hover {
        background: #e74c3c;
        color: white;
    }

    .empty-cart {
        text-align: center;
        padding: 40px 20px;
        color: #b2bec3;
        font-size: 14px;
    }

    .cart-footer {
        padding: 20px;
        border-top: 1px solid #ecf0f1;
        background: white;
    }

    .cart-total {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        font-size: 16px;
        font-weight: 600;
        color: #2d3436;
    }

    .total-amount {
        font-size: 20px;
        font-weight: 700;
        color: #27ae60;
    }

    .checkout-btn {
        width: 100%;
        padding: 14px;
        background: #27ae60;
        color: white;
        border: none;
        border-radius: 30px;
        font-size: 15px;
        font-weight: 600;
        font-family: 'Poppins', sans-serif;
        cursor: pointer;
        transition: all 0.2s;
    }

    .checkout-btn:hover {
        background: #2ecc71;
        transform: translateY(-2px);
        box-shadow: 0 8px 16px rgba(39, 174, 96, 0.3);
    }

    /* Modal */
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1500;
        padding: 16px;
        backdrop-filter: blur(4px);
    }

    .modal {
        background: white;
        border-radius: 24px;
        padding: 24px;
        width: 100%;
        max-width: 350px;
        animation: modalSlide 0.3s ease;
        box-sizing: border-box;
    }

    @keyframes modalSlide {
        from { transform: translateY(30px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }

    .modal h3 {
        font-size: 18px;
        font-weight: 700;
        color: #2d3436;
        margin-bottom: 20px;
        letter-spacing: 0.5px;
    }

    .modal-field {
        margin-bottom: 16px;
        width: 100%;
    }

    .modal-field label {
        display: block;
        margin-bottom: 6px;
        color: #7f8c8d;
        font-size: 13px;
        font-weight: 500;
    }

    .modal-input {
        width: 100%;
        padding: 12px;
        border: 1.5px solid #ecf0f1;
        border-radius: 30px;
        font-size: 14px;
        font-family: 'Poppins', sans-serif;
        box-sizing: border-box;
    }

    .modal-input:focus {
        outline: none;
        border-color: #27ae60;
    }

    .modal-total {
        margin: 20px 0;
        padding: 12px;
        background: #f8f9fa;
        border-radius: 30px;
        font-weight: 600;
        color: #27ae60;
        text-align: center;
        font-size: 16px;
        box-sizing: border-box;
    }

    .modal-actions {
        display: flex;
        gap: 8px;
        width: 100%;
    }

    .modal-cancel, .modal-submit {
        flex: 1;
        padding: 12px;
        border: none;
        border-radius: 30px;
        font-size: 14px;
        font-weight: 500;
        font-family: 'Poppins', sans-serif;
        cursor: pointer;
        transition: all 0.2s;
        box-sizing: border-box;
    }

    .modal-cancel {
        background: #f1f2f6;
        color: #7f8c8d;
    }

    .modal-submit {
        background: #27ae60;
        color: white;
    }

    .modal-submit:hover {
        background: #2ecc71;
        transform: scale(1.02);
    }

    /* Responsive - Tetap besar di mobile */
    @media (max-width: 600px) {
        .products-grid {
            gap: 12px;
        }
        
        .product-card {
            padding: 14px;
        }
        
        .product-name {
            font-size: 16px;
        }
        
        .product-unit {
            font-size: 13px;
            padding: 3px 8px;
        }
        
        .product-price {
            font-size: 20px;
            margin-bottom: 14px;
        }
        
        .add-to-cart-btn {
            padding: 12px 10px;
            font-size: 15px;
        }
        
        .add-to-cart-btn svg {
            width: 16px;
            height: 16px;
        }
    }

    @media (max-width: 480px) {
        .products-grid {
            gap: 10px;
        }
        
        .product-card {
            padding: 12px;
        }
        
        .product-name {
            font-size: 15px;
        }
        
        .product-unit {
            font-size: 12px;
            padding: 3px 6px;
        }
        
        .product-price {
            font-size: 18px;
            margin-bottom: 12px;
        }
        
        .add-to-cart-btn {
            padding: 10px 8px;
            font-size: 14px;
        }

        .receipt-footer {
            flex-direction: column;
            align-items: stretch;
        }
        
        .receipt-total-section {
            align-items: center;
            margin-bottom: 12px;
        }
        
        .add-all-btn {
            justify-content: center;
        }
        
        .receipt-header {
            font-size: 10px;
        }
        
        .receipt-item-name {
            font-size: 12px;
        }
        
        .receipt-item-unit {
            font-size: 9px;
        }
        
        .receipt-qty, .receipt-price, .receipt-total {
            font-size: 12px;
        }

        .floating-cart-btn {
            width: 50px;
            height: 50px;
            bottom: 15px;
            right: 15px;
        }

        .floating-cart-btn svg {
            width: 24px;
            height: 24px;
        }
    }

    @media (max-width: 400px) {
        .products-grid {
            gap: 8px;
        }
        
        .product-card {
            padding: 10px;
        }
        
        .product-name {
            font-size: 14px;
        }
        
        .product-unit {
            font-size: 11px;
            padding: 2px 6px;
        }
        
        .product-price {
            font-size: 16px;
            margin-bottom: 10px;
        }
        
        .add-to-cart-btn {
            padding: 8px 6px;
            font-size: 13px;
        }
        
        .cart-sidebar {
            max-width: 100%;
        }
    }

    @media (max-width: 360px) {
        .products-grid {
            gap: 6px;
        }
        
        .product-card {
            padding: 8px;
        }
        
        .product-name {
            font-size: 13px;
        }
        
        .product-unit {
            font-size: 10px;
            padding: 2px 4px;
        }
        
        .product-price {
            font-size: 15px;
            margin-bottom: 8px;
        }
        
        .add-to-cart-btn {
            padding: 6px 4px;
            font-size: 12px;
        }
        
        .add-to-cart-btn svg {
            width: 14px;
            height: 14px;
        }
    }
</style>