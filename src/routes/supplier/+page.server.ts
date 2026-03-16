import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';

export const load: PageServerLoad = async () => {
    // Ambil semua order yang statusnya PENDING (butuh konfirmasi supplier)
    const pendingOrders = await db.order.findMany({
        where: {
            status: 'PENDING'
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
                            price: true,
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

    // Ambil semua order (untuk history/statistik)
    const allOrders = await db.order.findMany({
        include: {
            customer: {
                select: {
                    name: true,
                    phoneNumber: true
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        },
        take: 10 // 10 order terbaru
    });

    // Statistik
    const totalPending = pendingOrders.length;
    const totalConfirmed = await db.order.count({
        where: {
            status: 'SUPPLIER_CONFIRMED'
        }
    });
    const totalOrders = await db.order.count();

    return {
        pendingOrders,
        allOrders,
        stats: {
            totalPending,
            totalConfirmed,
            totalOrders
        }
    };
};