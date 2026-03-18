import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }

    // Dapatkan tanggal hari ini
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Dapatkan awal bulan ini
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Dapatkan awal bulan lalu untuk perhitungan growth
    const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    // ==================== CUSTOMER STATS ====================
    const totalCustomers = await db.user.count({
        where: { role: 'CUSTOMER' }
    });

    const newCustomersToday = await db.user.count({
        where: {
            role: 'CUSTOMER',
            createdAt: {
                gte: today,
                lt: tomorrow
            }
        }
    });

    const newCustomersThisMonth = await db.user.count({
        where: {
            role: 'CUSTOMER',
            createdAt: {
                gte: startOfMonth
            }
        }
    });

    const newCustomersLastMonth = await db.user.count({
        where: {
            role: 'CUSTOMER',
            createdAt: {
                gte: startOfLastMonth,
                lt: startOfMonth
            }
        }
    });

    // Hitung active customers (yang melakukan order dalam 30 hari terakhir)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeCustomers = await db.user.count({
        where: {
            role: 'CUSTOMER',
            customerOrders: {
                some: {
                    createdAt: {
                        gte: thirtyDaysAgo
                    }
                }
            }
        }
    });

    // Growth customer (persentase)
    const customerGrowth = newCustomersLastMonth > 0 
        ? ((newCustomersThisMonth - newCustomersLastMonth) / newCustomersLastMonth) * 100 
        : newCustomersThisMonth > 0 ? 100 : 0;

    // ==================== ORDER STATS ====================
    const totalOrders = await db.order.count();

    const pendingOrders = await db.order.count({
        where: { status: 'PENDING' }
    });

    const processingOrders = await db.order.count({
        where: { 
            status: {
                in: ['PROCESSING', 'SUPPLIER_CONFIRMED', 'ADMIN_CONFIRMED']
            }
        }
    });

    const ordersThisMonth = await db.order.count({
        where: {
            createdAt: {
                gte: startOfMonth
            }
        }
    });

    const ordersLastMonth = await db.order.count({
        where: {
            createdAt: {
                gte: startOfLastMonth,
                lt: startOfMonth
            }
        }
    });

    // Growth orders
    const orderGrowth = ordersLastMonth > 0 
        ? ((ordersThisMonth - ordersLastMonth) / ordersLastMonth) * 100 
        : ordersThisMonth > 0 ? 100 : 0;

    // ==================== COMPLETED ORDER STATS ====================
    const completedOrders = await db.order.count({
        where: { status: 'DELIVERED' }
    });

    const completedToday = await db.order.count({
        where: {
            status: 'DELIVERED',
            createdAt: {
                gte: today,
                lt: tomorrow
            }
        }
    });

    const completedThisMonth = await db.order.count({
        where: {
            status: 'DELIVERED',
            createdAt: {
                gte: startOfMonth
            }
        }
    });

    const completedLastMonth = await db.order.count({
        where: {
            status: 'DELIVERED',
            createdAt: {
                gte: startOfLastMonth,
                lt: startOfMonth
            }
        }
    });

    const completedGrowth = completedLastMonth > 0 
        ? ((completedThisMonth - completedLastMonth) / completedLastMonth) * 100 
        : completedThisMonth > 0 ? 100 : 0;

    // Revenue
    const totalRevenueResult = await db.order.aggregate({
        where: { status: 'DELIVERED' },
        _sum: { totalAmount: true }
    });
    const totalRevenue = totalRevenueResult._sum.totalAmount || 0;

    // Revenue today
    const revenueTodayResult = await db.order.aggregate({
        where: {
            status: 'DELIVERED',
            createdAt: {
                gte: today,
                lt: tomorrow
            }
        },
        _sum: { totalAmount: true }
    });
    const revenueToday = revenueTodayResult._sum.totalAmount || 0;

    // ==================== TODAY'S STATS ====================
    const ordersToday = await db.order.count({
        where: {
            createdAt: {
                gte: today,
                lt: tomorrow
            }
        }
    });

    const customersToday = newCustomersToday;

    const completedOrdersToday = completedToday;

    // ==================== RECENT ORDERS ====================
    const recentOrders = await db.order.findMany({
        take: 5,
        orderBy: {
            createdAt: 'desc'
        },
        include: {
            customer: {
                select: {
                    name: true
                }
            },
            items: {
                take: 3,
                select: {
                    product: {
                        select: {
                            name: true
                        }
                    }
                }
            }
        }
    });

    // Format recent orders
    const formattedRecentOrders = recentOrders.map(order => ({
        id: order.orderNumber,
        customer: order.customer.name,
        items: order.items.map(item => item.product.name).join(', '),
        total: order.totalAmount,
        status: order.status.toLowerCase(),
        time: getTimeAgo(order.createdAt)
    }));

    return {
        dashboardData: {
            customers: {
                total: totalCustomers,
                new: newCustomersToday,
                active: activeCustomers,
                growth: Number(customerGrowth.toFixed(1))
            },
            orders: {
                total: totalOrders,
                pending: pendingOrders,
                processing: processingOrders,
                growth: Number(orderGrowth.toFixed(1))
            },
            completed: {
                total: completedOrders,
                today: completedToday,
                revenue: totalRevenue,
                growth: Number(completedGrowth.toFixed(1))
            }
        },
        todayStats: {
            orders: ordersToday,
            customers: customersToday,
            revenue: revenueToday,
            completedOrders: completedOrdersToday
        },
        recentOrders: formattedRecentOrders
    };
};

// Helper function untuk format waktu relatif
function getTimeAgo(date: Date): string {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Baru saja';
    if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} jam yang lalu`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} hari yang lalu`;
}