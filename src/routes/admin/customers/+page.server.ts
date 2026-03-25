import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db';
import { redirect, fail } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }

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
                            sellingPrice: true,  // Ganti price dengan sellingPrice
                            unit: true
                        }
                    }
                },
                orderBy: {
                    lastOrdered: 'desc'
                }
            },
            customerOrders: {
                select: {
                    id: true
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
            productPrice: history.product.sellingPrice,  // Ganti dengan sellingPrice
            productUnit: history.product.unit,
            quantity: history.totalOrders,
            lastPrice: history.lastPrice,
            lastOrdered: history.lastOrdered,
            notes: history.notes
        })),
        orderCount: customer.customerOrders.length
    }));

    const totalCustomers = customers.length;

    return {
        customers: formattedCustomers,
        totalCustomers
    };
};

export const actions: Actions = {
    deleteCustomer: async ({ request, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const formData = await request.formData();
        const customerId = formData.get('customerId') as string;
        
        if (!customerId) {
            return fail(400, { error: 'Customer ID is required' });
        }

        // KONVERSI KE INTEGER!
        const customerIdNum = parseInt(customerId);

        try {
            // 1. Hapus customer history (child)
            await db.customerHistory.deleteMany({
                where: {
                    customerId: customerIdNum
                }
            });

            // 2. Cari semua orders milik customer ini
            const orders = await db.order.findMany({
                where: {
                    customerId: customerIdNum
                },
                select: {
                    id: true
                }
            });

            const orderIds = orders.map(o => o.id);

            if (orderIds.length > 0) {
                // 3. Hapus order items (child dari orders)
                await db.orderItem.deleteMany({
                    where: {
                        orderId: {
                            in: orderIds
                        }
                    }
                });

                // 4. Hapus admin actions (child dari orders)
                await db.adminAction.deleteMany({
                    where: {
                        orderId: {
                            in: orderIds
                        }
                    }
                });

                // 5. Hapus orders (parent)
                await db.order.deleteMany({
                    where: {
                        id: {
                            in: orderIds
                        }
                    }
                });
            }

            // 6. Hapus user (customer)
            await db.user.delete({
                where: {
                    id: customerIdNum
                }
            });

            return { 
                success: true, 
                message: 'Customer deleted successfully!' 
            };

        } catch (error) {
            console.error('Error deleting customer:', error);
            return fail(500, { error: 'Failed to delete customer' });
        }
    }
};