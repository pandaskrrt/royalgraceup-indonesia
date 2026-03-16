import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';

export const load: PageServerLoad = async () => {
    
    // Ambil semua order PENDING (yang perlu dikonfirmasi supplier)
    const pendingOrders = await db.order.findMany({
        where: {
            status: 'PENDING'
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

    // Ambil semua order yang sudah dikonfirmasi supplier
    const confirmedOrders = await db.order.findMany({
        where: {
            status: 'SUPPLIER_CONFIRMED'
        },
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
        take: 20
    });

    return {
        pendingOrders,
        confirmedOrders
    };
};