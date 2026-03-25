import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }

    // Ambil semua orders dengan detail
    const orders = await db.order.findMany({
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
                            sellingPrice: true,  // Ganti price dengan sellingPrice
                            unit: true,
                            supplierPrice: true  // Optional, untuk info tambahan
                        }
                    }
                }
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
            productPrice: item.product.sellingPrice,  // Ganti dengan sellingPrice
            productUnit: item.product.unit,
            quantity: item.quantity,
            subtotal: item.subtotal
        })),
        itemCount: order.items.length,
        invoiceNumber: order.invoiceNumber,
        invoiceSent: order.invoiceSent,
        invoiceSentAt: order.invoiceSentAt
    }));

    // Statistik berdasarkan status
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'PENDING').length;
    const supplierConfirmed = orders.filter(o => o.status === 'SUPPLIER_CONFIRMED').length;
    const adminConfirmed = orders.filter(o => o.status === 'ADMIN_CONFIRMED').length;
    const invoiceCreated = orders.filter(o => o.status === 'INVOICE_CREATED').length;
    const invoiceSent = orders.filter(o => o.status === 'INVOICE_SENT').length;
    const processing = orders.filter(o => o.status === 'PROCESSING').length;
    const readyForShipping = orders.filter(o => o.status === 'READY_FOR_SHIPPING').length;
    const shipped = orders.filter(o => o.status === 'SHIPPED').length;
    const delivered = orders.filter(o => o.status === 'DELIVERED').length;
    const cancelled = orders.filter(o => o.status === 'CANCELLED').length;

    return {
        orders: formattedOrders,
        stats: {
            totalOrders,
            pendingOrders,
            supplierConfirmed,
            adminConfirmed,
            invoiceCreated,
            invoiceSent,
            processing,
            readyForShipping,
            shipped,
            delivered,
            cancelled
        }
    };
};