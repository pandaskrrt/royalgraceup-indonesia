<script lang="ts">
    import type { LayoutProps } from './$types';
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    
    let { data, children }: LayoutProps = $props();
    
    // State untuk mobile menu
    let isMobileMenuOpen = $state(false);
    let isProfileDropdownOpen = $state(false);
    
    // Toggle functions
    const toggleMobileMenu = (e: MouseEvent) => {
        e.stopPropagation();
        isMobileMenuOpen = !isMobileMenuOpen;
    };
    
    const toggleProfileDropdown = (e: MouseEvent) => {
        e.stopPropagation();
        isProfileDropdownOpen = !isProfileDropdownOpen;
    };
    
    // Logout function
    const handleLogout = async (e: MouseEvent) => {
        e.stopPropagation();
        goto('/logout');
    };
    
    // Close mobile menu
    const closeMobileMenu = (e: MouseEvent) => {
        e.stopPropagation();
        isMobileMenuOpen = false;
        isProfileDropdownOpen = false;
    };
    
    // Menu items for Supplier
    const menuItems = [
        {
            title: 'Dashboard',
            icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
            href: '/supplier',
            active: $page.url.pathname === '/supplier'
        },
        {
            title: 'Orders',
            icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
            href: '/supplier/orders',
            active: $page.url.pathname.startsWith('/supplier/orders')
        },
        {
            title: 'History',
            icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
            href: '/supplier/history',
            active: $page.url.pathname.startsWith('/supplier/history')
        }
    ];
    
    // Safe access untuk pendingOrders dengan default value
    const pendingOrders = $derived(data?.pendingOrders ?? 0);
</script>

<svelte:head>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</svelte:head>

<div class="layout">
    <!-- Mobile Menu Overlay -->
    {#if isMobileMenuOpen}
        <div class="mobile-overlay" onclick={closeMobileMenu}></div>
    {/if}
    
    <!-- Sidebar -->
    <aside class="sidebar" class:open={isMobileMenuOpen}>
        <!-- Sidebar Header -->
        <div class="sidebar-header">
            <div class="logo">
                <div class="logo-icon">
                    <img 
                        src="/logo.png"
                        alt="RGC Supply Logo" 
                        class="logo-image"
                        width="40"
                        height="40"
                    />
                </div>
                <div class="brand-text">
                    <span class="brand-name">RGC<span>Supply</span></span>
                </div>
            </div>
            
            <button class="close-btn" onclick={toggleMobileMenu} aria-label="Close menu">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M6 18L18 6M6 6l12 12"/>
                </svg>
            </button>
        </div>

        <!-- Navigation -->
        <nav class="sidebar-nav">
            {#each menuItems as item (item.href)}
                <a 
                    href={item.href}
                    class="nav-item"
                    class:active={item.active}
                >
                    <span class="nav-icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path d={item.icon} />
                        </svg>
                    </span>
                    <span class="nav-title">{item.title}</span>
                    {#if item.title === 'Orders' && pendingOrders > 0}
                        <span class="badge">{pendingOrders}</span>
                    {/if}
                </a>
            {/each}
            
            <!-- Logout Button di Sidebar (Desktop) -->
            <div class="sidebar-logout desktop-only">
                <button class="nav-item logout-item" onclick={handleLogout}>
                    <span class="nav-icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                        </svg>
                    </span>
                    <span class="nav-title">Logout</span>
                </button>
            </div>
        </nav>

        <!-- Footer -->
        <div class="sidebar-footer">
            <div class="footer-text">
                <p>© 2026 RoyalGraceCup.LTD</p>
                <p class="version">v1.0.0</p>
            </div>
        </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
        <!-- Mobile Header -->
        <header class="mobile-header">
            <button class="menu-toggle" onclick={toggleMobileMenu} aria-label="Toggle menu">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M4 6h16M4 12h16M4 18h16"/>
                </svg>
            </button>
            
            <div class="mobile-brand">
                <span class="brand-name">RGC<span>Supply</span></span>
            </div>
            
            <div class="mobile-actions">
                {#if pendingOrders > 0}
                    <span class="mobile-badge">{pendingOrders}</span>
                {/if}
                
                <!-- Avatar dengan dropdown di kanan (Mobile) -->
                <div class="profile-container">
                    <button class="profile-avatar" onclick={toggleProfileDropdown}>
                        <span>SP</span>
                    </button>
                    
                    {#if isProfileDropdownOpen}
                        <div class="profile-dropdown">
                            <button class="dropdown-item logout" onclick={handleLogout}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                                </svg>
                                Logout
                            </button>
                        </div>
                    {/if}
                </div>
            </div>
        </header>
        
        <!-- Content Area -->
        <div class="content-wrapper">
            <div class="content-area">
                {@render children()}
            </div>
        </div>
    </main>
</div>

<style>
    * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
    }

    :global(body) {
        font-family: 'Plus Jakarta Sans', sans-serif;
        background: #f0f5f9;
        color: #1e293b;
    }

    .layout {
        display: flex;
        min-height: 100vh;
        position: relative;
        background: #f0f5f9;
    }

    /* Sidebar Styles */
    .sidebar {
        width: 280px;
        background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
        border-right: 1px solid rgba(76, 175, 80, 0.1);
        display: flex;
        flex-direction: column;
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        z-index: 100;
        transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 4px 0 20px rgba(0, 0, 0, 0.02);
    }

    .sidebar-header {
        padding: 24px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid rgba(76, 175, 80, 0.1);
    }

    .logo {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .logo-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
    }

    .logo-image {
        width: 40px;
        height: 40px;
        object-fit: contain;
        border-radius: 8px;
    }

    .brand-name {
        font-size: 1.3rem;
        font-weight: 800;
        color: #1e293b;
        line-height: 1.2;
    }

    .brand-name span {
        color: #4CAF50;
        font-weight: 800;
    }

    .close-btn {
        display: none;
        background: #f1f5f9;
        border: none;
        color: #64748b;
        cursor: pointer;
        padding: 8px;
        border-radius: 10px;
        transition: all 0.2s;
        align-items: center;
        justify-content: center;
    }

    .close-btn:hover {
        background: #e2e8f0;
        color: #ef4444;
    }

    /* Navigation */
    .sidebar-nav {
        flex: 1;
        padding: 24px 16px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
    }

    .nav-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        margin: 4px 0;
        border-radius: 14px;
        color: #64748b;
        text-decoration: none;
        transition: all 0.3s;
        font-weight: 500;
        position: relative;
        width: 100%;
        background: none;
        border: none;
        cursor: pointer;
        text-align: left;
        font-family: inherit;
        font-size: 0.95rem;
    }

    .nav-item:hover {
        background: rgba(76, 175, 80, 0.08);
        color: #4CAF50;
    }

    .nav-item.active {
        background: linear-gradient(135deg, #4CAF50, #45a049);
        color: white;
        box-shadow: 0 8px 16px -6px rgba(76, 175, 80, 0.5);
    }

    .nav-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 24px;
    }

    .nav-title {
        font-size: 0.95rem;
        font-weight: 600;
        flex: 1;
    }

    .badge {
        background: #ef4444;
        color: white;
        font-size: 0.7rem;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 30px;
        min-width: 26px;
        text-align: center;
        box-shadow: 0 4px 8px -2px rgba(239, 68, 68, 0.4);
    }

    .nav-item.active .badge {
        background: white;
        color: #4CAF50;
    }

    /* Logout item khusus */
    .logout-item {
        margin-top: 20px;
        border-top: 1px solid rgba(76, 175, 80, 0.1);
        padding-top: 16px;
        color: #ef4444;
    }

    .logout-item:hover {
        background: #fee2e2;
        color: #dc2626;
    }

    .logout-item.active {
        background: #dc2626;
        color: white;
    }

    /* Sidebar Footer */
    .sidebar-footer {
        padding: 20px 24px;
        border-top: 1px solid rgba(76, 175, 80, 0.1);
    }

    .footer-text p {
        font-size: 0.75rem;
        color: #94a3b8;
        font-weight: 500;
    }

    .footer-text .version {
        font-size: 0.65rem;
        color: #cbd5e1;
        margin-top: 2px;
    }

    /* Main Content */
    .main-content {
        flex: 1;
        margin-left: 280px;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        background: #f0f5f9;
    }

    /* Mobile Header */
    .mobile-header {
        display: none;
        align-items: center;
        justify-content: space-between;
        padding: 12px 20px;
        background: white;
        border-bottom: 1px solid rgba(76, 175, 80, 0.1);
        position: sticky;
        top: 0;
        z-index: 90;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
    }

    .menu-toggle {
        background: none;
        border: none;
        color: #4CAF50;
        cursor: pointer;
        padding: 8px;
        border-radius: 10px;
        transition: all 0.2s;
    }

    .menu-toggle:hover {
        background: #f1f5f9;
    }

    .mobile-brand .brand-name {
        font-size: 1.2rem;
        font-weight: 700;
    }

    .mobile-actions {
        display: flex;
        align-items: center;
        gap: 16px;
        position: relative;
    }

    .mobile-badge {
        background: #ef4444;
        color: white;
        font-size: 0.65rem;
        font-weight: 700;
        padding: 3px 6px;
        border-radius: 30px;
        position: absolute;
        top: -6px;
        right: 32px;
        z-index: 2;
    }

    /* Profile Avatar with Dropdown */
    .profile-container {
        position: relative;
    }

    .profile-avatar {
        width: 44px;
        height: 44px;
        background: linear-gradient(135deg, #FF9800, #F57C00);
        border: none;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 700;
        font-size: 1rem;
        cursor: pointer;
        box-shadow: 0 6px 12px -4px rgba(255, 152, 0, 0.4);
        transition: all 0.2s;
    }

    .profile-avatar:hover {
        transform: scale(1.05);
        box-shadow: 0 10px 20px -6px rgba(255, 152, 0, 0.5);
    }

    .profile-dropdown {
        position: absolute;
        top: 52px;
        right: 0;
        background: white;
        border-radius: 16px;
        box-shadow: 0 20px 30px -10px rgba(0, 0, 0, 0.2);
        border: 1px solid rgba(76, 175, 80, 0.1);
        overflow: hidden;
        width: 160px;
        z-index: 200;
        animation: slideDown 0.2s ease;
    }

    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .dropdown-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px 16px;
        color: #ef4444;
        text-decoration: none;
        font-size: 0.9rem;
        font-weight: 600;
        transition: all 0.2s;
        width: 100%;
        border: none;
        background: none;
        cursor: pointer;
    }

    .dropdown-item:hover {
        background: #fef2f2;
    }

    .content-wrapper {
        flex: 1;
        padding: 24px;
    }

    .content-area {
        max-width: 1400px;
        margin: 0 auto;
    }

    /* Mobile Overlay */
    .mobile-overlay {
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(4px);
        z-index: 95;
        animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    /* Desktop only */
    .desktop-only {
        display: block;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
        .sidebar {
            transform: translateX(-100%);
            box-shadow: 10px 0 30px rgba(0, 0, 0, 0.1);
        }

        .sidebar.open {
            transform: translateX(0);
        }

        .mobile-header {
            display: flex;
        }

        .main-content {
            margin-left: 0;
        }

        .close-btn {
            display: flex;
        }

        .mobile-overlay {
            display: block;
        }

        .content-wrapper {
            padding: 16px;
        }

        .desktop-only {
            display: none;
        }
    }

    @media (max-width: 480px) {
        .content-wrapper {
            padding: 12px;
        }
        
        .profile-dropdown {
            width: 140px;
        }
    }

    /* Scrollbar */
    .sidebar-nav::-webkit-scrollbar {
        width: 4px;
    }

    .sidebar-nav::-webkit-scrollbar-track {
        background: transparent;
    }

    .sidebar-nav::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 20px;
    }

    .sidebar-nav::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
    }
</style>