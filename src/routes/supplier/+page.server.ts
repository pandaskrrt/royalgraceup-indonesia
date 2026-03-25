import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'SUPPLIER') {
        throw redirect(302, '/login');
    }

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
                            supplierPrice: true,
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

    // Ambil semua order untuk recent orders
    const allOrders = await db.order.findMany({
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
        take: 10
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