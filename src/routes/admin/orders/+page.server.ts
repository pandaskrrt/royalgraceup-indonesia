import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }

    // Ambil semua orders dengan detail customer dan items
    const orders = await db.order.findMany({
        include: {
            customer: {
                select: {
                    id: true,
                    name: true,
                    phoneNumber: true,
                    username: true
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
            },
            adminActions: {
                select: {
                    actionType: true,
                    createdAt: true,
                    admin: {
                        select: {
                            name: true
                        }
                    }
                },
                orderBy: {
                    createdAt: 'desc'
                },
                take: 1
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    // Format orders untuk tampilan
    const formattedOrders = orders.map(order => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: order.totalAmount,
        notes: order.notes,
        createdAt: order.createdAt,
        customer: order.customer,
        items: order.items.map(item => ({
            id: item.id,
            productName: item.product.name,
            productPrice: item.product.price,
            productUnit: item.product.unit,
            quantity: item.quantity,
            subtotal: item.subtotal
        })),
        lastAction: order.adminActions[0] || null,
        itemCount: order.items.length
    }));

    // Statistik
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'PENDING').length;
    const confirmedOrders = orders.filter(o => o.status === 'SUPPLIER_CONFIRMED').length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    return {
        orders: formattedOrders,
        stats: {
            totalOrders,
            pendingOrders,
            confirmedOrders,
            totalRevenue
        }
    };
};