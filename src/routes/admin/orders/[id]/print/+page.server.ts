import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { redirect, error } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params, locals }) => {
    const session = locals.session;
    
    // Allow access for authenticated users
    if (!session) {
        throw redirect(302, '/login');
    }
    
    const orderId = parseInt(params.id);
    
    const order = await db.order.findUnique({
        where: { id: orderId },
        include: {
            customer: {
                select: {
                    id: true,
                    name: true,
                    phoneNumber: true,
                }
            },
            items: {
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                            sellingPrice: true,
                            unit: true,
                            description: true
                        }
                    }
                }
            }
        }
    });
    
    if (!order) {
        throw error(404, 'Order not found');
    }
    
    // Check if order has invoice
    const allowedStatuses = ['INVOICE_CREATED', 'INVOICE_SENT', 'PROCESSING', 'READY_FOR_SHIPPING', 'SHIPPED', 'DELIVERED'];
    if (!allowedStatuses.includes(order.status)) {
        throw error(400, 'Invoice not available for this order');
    }
    
    // Parse invoice data
    let invoiceCreatedAt = order.createdAt;
    let dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    
    if (order.invoiceData && typeof order.invoiceData === 'object') {
        const invoiceData = order.invoiceData as any;
        if (invoiceData.createdAt) {
            invoiceCreatedAt = new Date(invoiceData.createdAt);
        }
        if (invoiceData.dueDate) {
            dueDate = new Date(invoiceData.dueDate);
        }
    }
    
    return { 
        order: {
            ...order,
            invoiceCreatedAt,
            dueDate
        }
    };
};