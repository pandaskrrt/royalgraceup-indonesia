import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'SUPPLIER') {
        throw redirect(302, '/login');
    }

    // Dapatkan tanggal hari ini (00:00:00 sampai 23:59:59)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Ambil semua order PENDING (yang perlu dikonfirmasi supplier) - HARI INI SAJA
    const pendingOrders = await db.order.findMany({
        where: {
            status: 'PENDING',
            createdAt: {
                gte: today,
                lt: tomorrow
            }
        },
        include: {
            customer: {
                select: {
                    id: true,
                    name: true,
                    phoneNumber: true
                }
            },
            items: {
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                            supplierPrice: true,  // Ganti price dengan supplierPrice
                            unit: true
                        }
                    }
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    // Ambil semua order yang sudah dikonfirmasi supplier - HARI INI SAJA
    const confirmedOrders = await db.order.findMany({
        where: {
            status: 'SUPPLIER_CONFIRMED',
            createdAt: {
                gte: today,
                lt: tomorrow
            }
        },
        include: {
            customer: {
                select: {
                    name: true,
                    phoneNumber: true
                }
            },
            items: {
                include: {
                    product: {
                        select: {
                            name: true,
                            unit: true
                        }
                    }
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        },
        take: 20
    });

    // Statistik untuk hari ini
    const totalPendingToday = pendingOrders.length;
    const totalConfirmedToday = confirmedOrders.length;
    const totalOrdersToday = await db.order.count({
        where: {
            createdAt: {
                gte: today,
                lt: tomorrow
            }
        }
    });

    return {
        pendingOrders,
        confirmedOrders,
        stats: {
            totalPendingToday,
            totalConfirmedToday,
            totalOrdersToday,
            date: today.toLocaleDateString('en-SG', { 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
            })
        }
    };
};