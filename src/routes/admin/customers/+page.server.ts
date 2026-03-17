import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';

export const load: PageServerLoad = async () => {
    // Ambil semua user dengan role CUSTOMER
    const customers = await db.user.findMany({
        where: {
            role: 'CUSTOMER'
        },
        include: {
            purchaseHistory: {
                include: {
                    product: {
                        select: {
                            name: true,
                            price: true,
                            unit: true
                        }
                    }
                },
                orderBy: {
                    lastOrdered: 'desc'
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    // Format data untuk tampilan
    const formattedCustomers = customers.map(customer => ({
        id: customer.id,
        name: customer.name,
        phoneNumber: customer.phoneNumber,
        username: customer.username,
        purchaseHistory: customer.purchaseHistory.map(history => ({
            id: history.id,
            productName: history.product.name,
            productPrice: history.product.price,
            productUnit: history.product.unit,
            quantity: history.totalOrders, // totalOrders sebagai quantity
            lastPrice: history.lastPrice,
            lastOrdered: history.lastOrdered,
            notes: history.notes
        }))
    }));

    const totalCustomers = customers.length;

    return {
        customers: formattedCustomers,
        totalCustomers
    };
};