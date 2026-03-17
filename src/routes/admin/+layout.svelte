<!-- AdminNavbar.svelte -->
<script lang="ts">
  import { onMount } from 'svelte';
  
  interface MenuChild {
    id: string;
    label: string;
    icon: string;
    href: string;
    badge?: number;
  }

  interface MenuItem {
    id: string;
    label: string;
    icon: string;
    href: string;
    dropdown?: boolean;
    children?: MenuChild[];
  }

  let { children }: { children: () => any } = $props();
  
  // State using runes
  let isOrderMenuOpen = $state(false);
  let isMobileMenuOpen = $state(false);
  let isProfileMenuOpen = $state(false);
  let activeMenu = $state('dashboard');
  let currentPath = $state('');
  
  // Menu items in English with Dashboard at the top
  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
      href: '/admin'
    },
    {
      id: 'customer',
      label: 'Manage Customers',
      icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
      href: '/admin/customers'
    },
    {
      id: 'products',
      label: 'Product Management',
      icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
      href: '/admin/products'
    },
    {
      id: 'orders',
      label: 'Order Management',
      icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
      href: '#',
      dropdown: true,
      children: [
        {
          id: 'order-list',
          label: 'Order List',
          icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
          href: '/admin/orders',
          badge: 12
        },
        {
          id: 'process-order',
          label: 'Process Orders',
          icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
          href: '/admin/orders/process',
          badge: 5
        }
      ]
    }
  ];

  // Function to get current path
  const getCurrentPath = (): string => {
    if (typeof window !== 'undefined') {
      return window.location.pathname;
    }
    return '';
  };

  // Function to determine active menu based on path
  const updateActiveMenu = (path: string) => {
    // Check dashboard
    if (path === '/admin' || path === '/admin/') {
      activeMenu = 'dashboard';
      isOrderMenuOpen = false;
      return;
    }

    // Check products
    if (path.includes('/admin/products')) {
      activeMenu = 'products';
      isOrderMenuOpen = false;
      return;
    }

    // Check customers
    if (path.includes('/admin/customer')) {
      activeMenu = 'customer';
      isOrderMenuOpen = false;
      return;
    }

    // Check orders and submenus
    if (path.includes('/admin/orders')) {
      activeMenu = 'orders';
      // Open dropdown if on orders page
      isOrderMenuOpen = true;
      
      // Check which child is active
      if (path.includes('/admin/orders/process')) {
        activeMenu = 'process-order';
      } else if (path.includes('/admin/orders')) {
        activeMenu = 'order-list';
      }
      return;
    }
  };

  // Handle navigation click for regular menu
  const handleMenuClick = (item: MenuItem) => {
    if (!item.dropdown) {
      activeMenu = item.id;
    }
    // Close mobile menu after click on mobile
    if (window.innerWidth <= 768) {
      isMobileMenuOpen = false;
      document.body.style.overflow = '';
    }
  };

  // Handle submenu click
  const handleSubmenuClick = (child: MenuChild) => {
    activeMenu = child.id;
    // Close mobile menu after click on mobile
    if (window.innerWidth <= 768) {
      isMobileMenuOpen = false;
      document.body.style.overflow = '';
    }
  };

  // Handle dropdown trigger click
  const handleDropdownClick = (item: MenuItem) => {
    if (item.id === 'orders') {
      toggleOrderMenu();
    }
  };
  
  // Toggle functions
  const toggleOrderMenu = () => {
    isOrderMenuOpen = !isOrderMenuOpen;
    if (isOrderMenuOpen) {
      isProfileMenuOpen = false;
    }
  };
  
  const toggleMobileMenu = () => {
    isMobileMenuOpen = !isMobileMenuOpen;
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  };
  
  const toggleProfileMenu = () => {
    isProfileMenuOpen = !isProfileMenuOpen;
    if (isProfileMenuOpen) {
      isOrderMenuOpen = false;
    }
  };
  
  // Handle click outside
  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (!target.closest('.order-menu-container')) {
      isOrderMenuOpen = false;
    }
    if (!target.closest('.profile-menu-container')) {
      isProfileMenuOpen = false;
    }
  };
  
  onMount(() => {
    document.addEventListener('click', handleClickOutside);
    
    // Set initial path and active menu
    currentPath = getCurrentPath();
    updateActiveMenu(currentPath);

    // Listen for popstate (browser back/forward)
    const handlePopState = () => {
      currentPath = getCurrentPath();
      updateActiveMenu(currentPath);
    };

    window.addEventListener('popstate', handlePopState);

    // Observe URL changes (for SPA navigation)
    const observer = new MutationObserver(() => {
      const newPath = getCurrentPath();
      if (newPath !== currentPath) {
        currentPath = newPath;
        updateActiveMenu(currentPath);
      }
    });

    observer.observe(document.querySelector('main') || document.body, {
      childList: true,
      subtree: true
    });
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
      window.removeEventListener('popstate', handlePopState);
      observer.disconnect();
      document.body.style.overflow = '';
    };
  });
</script>

<nav class="admin-navbar">
  <!-- Top Bar -->
  <div class="top-bar">
    <div class="top-bar-left">
      <button 
        class="mobile-menu-toggle" 
        onclick={toggleMobileMenu}
        aria-label="Toggle menu"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          {#if isMobileMenuOpen}
            <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          {:else}
            <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          {/if}
        </svg>
      </button>
      
      <div class="logo-area">
        <img 
          src="/logo.png"
          alt="VegeAdmin Logo" 
          class="logo-image"
          width="40"
          height="40"
        />
        <span class="logo-text">RGC<span>admin</span></span>
      </div>
    </div>
    
    <div class="top-bar-right">
      <!-- Profile Menu -->
      <div class="profile-menu-container">
        <button class="profile-btn" onclick={toggleProfileMenu} aria-label="Profile menu">
          <div class="profile-avatar">
            <span class="avatar-initials">AD</span>
          </div>
          <span class="profile-name-text">Admin</span>
          <svg class="dropdown-arrow" class:rotate={isProfileMenuOpen} width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
        
        {#if isProfileMenuOpen}
          <div class="dropdown-menu profile-dropdown">
            <div class="profile-header">
              <div class="profile-avatar large">
                <span class="avatar-initials large">AD</span>
              </div>
              <div class="profile-info">
                <span class="profile-name">Admin</span>
                <span class="profile-role">Administrator</span>
              </div>
            </div>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item logout-btn">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7 17H5C4.46957 17 3.96086 16.7893 3.58579 16.4142C3.21071 16.0391 3 15.5304 3 15V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <path d="M13 13L17 9M17 9L13 5M17 9H7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <span>Logout</span>
            </button>
          </div>
        {/if}
      </div>
    </div>
  </div>
  
  <!-- Mobile overlay -->
  {#if isMobileMenuOpen}
    <div class="mobile-overlay" onclick={toggleMobileMenu}></div>
  {/if}
  
  <!-- Sidebar Navigation -->
  <aside class="sidebar" class:sidebar-open={isMobileMenuOpen}>
    <div class="sidebar-header">
      <div class="logo-area large">
        <img 
          src="/logo.png"
          alt="VegeAdmin Logo" 
          class="logo-image"
          width="40"
          height="40"
        />
        <span class="logo-text large">RGC<span>admin</span></span>
      </div>
    </div>
    
    <div class="sidebar-menu">
      {#each menuItems as item (item.id)}
        {#if item.dropdown}
          <!-- Dropdown Menu -->
          <div class="menu-item dropdown-container order-menu-container">
            <button 
              class="menu-link dropdown-trigger"
              class:active={activeMenu === item.id || item.children?.some(c => c.id === activeMenu)}
              onclick={() => handleDropdownClick(item)}
            >
              <span class="menu-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d={item.icon} stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              <span class="menu-label">{item.label}</span>
              <svg 
                class="dropdown-arrow" 
                class:rotate={isOrderMenuOpen}
                width="20" 
                height="20" 
                viewBox="0 0 20 20" 
                fill="none"
              >
                <path d="M6 8L10 12L14 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
            
            {#if isOrderMenuOpen}
              <div class="dropdown-submenu">
                {#each item.children || [] as child (child.id)}
                  <a 
                    href={child.href} 
                    class="submenu-item"
                    class:active={activeMenu === child.id}
                    onclick={() => handleSubmenuClick(child)}
                  >
                    <span class="submenu-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d={child.icon} stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                      </svg>
                    </span>
                    <span class="submenu-label">{child.label}</span>
                    {#if child.badge}
                      <span class="badge">{child.badge}</span>
                    {/if}
                  </a>
                {/each}
              </div>
            {/if}
          </div>
        {:else}
          <!-- Regular Menu Item -->
          <a 
            href={item.href} 
            class="menu-item menu-link"
            class:active={activeMenu === item.id}
            onclick={() => handleMenuClick(item)}
          >
            <span class="menu-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d={item.icon} stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            <span class="menu-label">{item.label}</span>
          </a>
        {/if}
      {/each}
    </div>
    
    <!-- Sidebar Footer -->
    <div class="sidebar-footer">
      <div class="sidebar-footer-info">
        <div class="version">v1.0.0</div>
        <div class="copyright">© 2026 RoyalGraceCup.LTD</div>
      </div>
    </div>
  </aside>
  
  <!-- Main Content Area with children -->
  <main class="main-content" class:sidebar-open={isMobileMenuOpen}>
    <div class="content-wrapper">
      {@render children()}
    </div>
  </main>
</nav>

<style>
  /* CSS styles remain the same */
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  .admin-navbar {
    --primary-green: #4CAF50;
    --primary-orange: #FF9800;
    --dark-text: #2D3748;
    --light-text: #718096;
    --border-color: #E2E8F0;
    --bg-hover: #F7FAFC;
    --bg-active: #F1F8F4;
    --shadow-sm: 0 2px 4px rgba(0,0,0,0.02);
    --shadow-md: 0 4px 6px rgba(0,0,0,0.05);
    --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
    
    min-height: 100vh;
    background: #F9FAFB;
    position: relative;
  }

  /* Top Bar */
  .top-bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 70px;
    background: white;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    border-bottom: 1px solid var(--border-color);
    z-index: 40;
    box-shadow: var(--shadow-sm);
  }

  .top-bar-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .mobile-menu-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border: none;
    background: transparent;
    color: var(--dark-text);
    cursor: pointer;
    border-radius: 12px;
    transition: all 0.2s;
    touch-action: manipulation;
  }

  .mobile-menu-toggle:hover {
    background: var(--bg-hover);
  }

 .logo-area {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .logo-image {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    object-fit: cover;
    box-shadow: 0 2px 8px rgba(76, 175, 80, 0.2);
    border: 2px solid white;
  }

  .logo-area.large .logo-image {
    width: 48px;
    height: 48px;
    border-radius: 12px;
  }

  .logo-text {
    font-size: 20px;
    font-weight: 600;
    color: var(--dark-text, #2D3748);
    letter-spacing: -0.5px;
  }

  .logo-text span {
    color: var(--primary-green, #4CAF50);
  }

  .logo-text.large {
    font-size: 24px;
  }

  /* Pastikan logo selalu terlihat */
  .logo-area,
  .logo-image,
  .logo-text {
    visibility: visible !important;
    opacity: 1 !important;
    display: flex !important;
  }

  .top-bar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  /* Profile Menu */
  .profile-menu-container {
    position: relative;
  }

  .profile-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 8px 4px 4px;
    border: none;
    background: transparent;
    cursor: pointer;
    border-radius: 30px;
    transition: all 0.2s;
    touch-action: manipulation;
  }

  .profile-btn:hover {
    background: var(--bg-hover);
  }

  .profile-avatar {
    width: 40px;
    height: 40px;
    border-radius: 20px;
    background: linear-gradient(135deg, var(--primary-green), #45a049);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .profile-avatar.large {
    width: 48px;
    height: 48px;
    border-radius: 24px;
  }

  .avatar-initials {
    color: white;
    font-weight: 600;
    font-size: 16px;
  }

  .avatar-initials.large {
    font-size: 20px;
  }

  .profile-name-text {
    font-size: 15px;
    font-weight: 500;
    color: var(--dark-text);
  }

  .dropdown-arrow {
    transition: transform 0.3s ease;
  }

  .dropdown-arrow.rotate {
    transform: rotate(180deg);
  }

  .dropdown-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    min-width: 200px;
    background: white;
    border-radius: 16px;
    box-shadow: var(--shadow-lg);
    border: 1px solid var(--border-color);
    z-index: 50;
    animation: fadeIn 0.2s ease;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .profile-header {
    padding: 16px;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .profile-info {
    flex: 1;
  }

  .profile-name {
    display: block;
    font-weight: 600;
    color: var(--dark-text);
    margin-bottom: 4px;
  }

  .profile-role {
    font-size: 13px;
    color: var(--light-text);
  }

  .dropdown-divider {
    height: 1px;
    background: var(--border-color);
    margin: 8px 0;
  }

  .dropdown-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    color: var(--dark-text);
    text-decoration: none;
    transition: background 0.2s;
    width: 100%;
    border: none;
    background: transparent;
    cursor: pointer;
    font-size: 14px;
    touch-action: manipulation;
  }

  .dropdown-item:hover {
    background: var(--bg-hover);
  }

  .dropdown-item.logout-btn {
    color: #EF4444;
  }

  .dropdown-item.logout-btn:hover {
    background: #FEF2F2;
  }

  .mobile-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 45;
    animation: fadeIn 0.3s ease;
  }

  .sidebar {
    position: fixed;
    top: 0;
    left: -280px;
    width: 280px;
    height: 100vh;
    background: white;
    border-right: 1px solid var(--border-color);
    z-index: 50;
    transition: left 0.3s ease;
    display: flex;
    flex-direction: column;
    box-shadow: var(--shadow-lg);
  }

  .sidebar.sidebar-open {
    left: 0;
  }

  .sidebar-header {
    height: 70px;
    padding: 0 20px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid var(--border-color);
  }

  .sidebar-menu {
    flex: 1;
    overflow-y: auto;
    padding: 20px 12px;
  }

  .menu-item {
    margin-bottom: 4px;
  }

  .menu-link {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    color: var(--light-text);
    text-decoration: none;
    border-radius: 12px;
    transition: all 0.2s;
    width: 100%;
    border: none;
    background: transparent;
    cursor: pointer;
    font-size: 15px;
    font-weight: 500;
    touch-action: manipulation;
  }

  .menu-link:hover {
    background: var(--bg-hover);
    color: var(--primary-green);
  }

  .menu-link.active {
    background: var(--bg-active);
    color: var(--primary-green);
    font-weight: 600;
  }

  .menu-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
  }

  .menu-label {
    flex: 1;
  }

  .dropdown-trigger {
    justify-content: flex-start;
  }

  .dropdown-submenu {
    margin-left: 36px;
    margin-top: 4px;
    margin-bottom: 8px;
    padding-left: 12px;
    border-left: 2px solid var(--border-color);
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

  .submenu-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
    color: var(--light-text);
    text-decoration: none;
    border-radius: 10px;
    transition: all 0.2s;
    font-size: 14px;
    margin-bottom: 2px;
    touch-action: manipulation;
  }

  .submenu-item:hover {
    background: var(--bg-hover);
    color: var(--primary-green);
  }

  .submenu-item.active {
    background: var(--bg-active);
    color: var(--primary-green);
    font-weight: 500;
  }

  .submenu-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    opacity: 0.7;
  }

  .submenu-label {
    flex: 1;
  }

  .badge {
    padding: 2px 8px;
    background: var(--primary-orange);
    color: white;
    font-size: 11px;
    font-weight: 600;
    border-radius: 12px;
    min-width: 24px;
    text-align: center;
  }

  .sidebar-footer {
    padding: 20px;
    border-top: 1px solid var(--border-color);
  }

  .sidebar-footer-info {
    text-align: center;
  }

  .version {
    font-size: 12px;
    color: var(--light-text);
    margin-bottom: 4px;
  }

  .copyright {
    font-size: 11px;
    color: #A0AEC0;
  }

  .main-content {
    margin-left: 0;
    padding-top: 70px;
    min-height: 100vh;
    transition: margin-left 0.3s ease;
  }

  .content-wrapper {
    padding: 24px 20px;
  }

  @media (min-width: 768px) {
    .mobile-menu-toggle {
      display: none;
    }

    .sidebar {
      left: 0;
      width: 260px;
    }

    .main-content {
      margin-left: 260px;
    }

    .main-content.sidebar-open {
      margin-left: 260px;
    }

    .mobile-overlay {
      display: none;
    }
  }

  @media (max-width: 767px) {
    .top-bar {
      padding: 0 16px;
    }

    .logo-text {
      font-size: 18px;
    }

    .profile-name-text {
      display: none;
    }

    .dropdown-menu {
      position: fixed;
      top: auto;
      bottom: 0;
      left: 0;
      right: 0;
      width: 100%;
      max-width: 100%;
      border-radius: 24px 24px 0 0;
      animation: slideUp 0.3s ease;
    }

    @keyframes slideUp {
      from {
        transform: translateY(100%);
      }
      to {
        transform: translateY(0);
      }
    }
  }

  @media (max-width: 360px) {
    .profile-avatar {
      width: 36px;
      height: 36px;
    }
  }

  button, 
  a,
  .menu-link,
  .submenu-item,
  .dropdown-item {
    min-height: 44px;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .sidebar-menu::-webkit-scrollbar {
    width: 4px;
  }

  .sidebar-menu::-webkit-scrollbar-track {
    background: transparent;
  }

  .sidebar-menu::-webkit-scrollbar-thumb {
    background: var(--border-color);
    border-radius: 4px;
  }

  .sidebar-menu::-webkit-scrollbar-thumb:hover {
    background: var(--light-text);
  }

  button:focus-visible,
  a:focus-visible,
  .menu-link:focus-visible,
  .submenu-item:focus-visible {
    outline: 2px solid var(--primary-green);
    outline-offset: 2px;
  }
</style>