import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db';
import { redirect, fail } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params, locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }

    const orderId = parseInt(params.id);

    const order = await db.order.findUnique({
        where: { id: orderId },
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
                            id: true,
                            name: true,
                            sellingPrice: true,
                            unit: true
                        }
                    }
                }
            }
        }
    });

    if (!order) {
        throw redirect(302, '/admin/orders');
    }

    return { order };
};

export const actions: Actions = {
    // Admin confirm after supplier confirmed
    adminConfirm: async ({ params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const orderId = parseInt(params.id);

        try {
            await db.order.update({
                where: { id: orderId },
                data: { 
                    status: 'ADMIN_CONFIRMED'
                }
            });

            await db.adminAction.create({
                data: {
                    actionType: 'ADMIN_CONFIRM',
                    description: `Order confirmed by admin`,
                    adminId: session.id,
                    orderId: orderId
                }
            });

            return { success: true, message: 'Order confirmed by admin!' };
        } catch (error) {
            console.error('Error confirming order:', error);
            return fail(500, { error: 'Failed to confirm order' });
        }
    },

    // Create invoice (after admin confirm)
    createInvoice: async ({ params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const orderId = parseInt(params.id);
        const invoiceNumber = `INV/${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}/${orderId}`;

        try {
            await db.order.update({
                where: { id: orderId },
                data: { 
                    status: 'INVOICE_CREATED',
                    invoiceNumber: invoiceNumber,
                    invoiceData: {
                        createdAt: new Date(),
                        items: await db.orderItem.findMany({
                            where: { orderId },
                            include: { product: true }
                        })
                    }
                }
            });

            await db.adminAction.create({
                data: {
                    actionType: 'CREATE_INVOICE',
                    description: `Invoice ${invoiceNumber} created`,
                    adminId: session.id,
                    orderId: orderId
                }
            });

            return { success: true, message: `Invoice ${invoiceNumber} created!` };
        } catch (error) {
            console.error('Error creating invoice:', error);
            return fail(500, { error: 'Failed to create invoice' });
        }
    },

    // NEW: Send invoice via WhatsApp
    sendInvoice: async ({ params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const orderId = parseInt(params.id);

        try {
            // Get order details with customer and items
            const order = await db.order.findUnique({
                where: { id: orderId },
                include: {
                    customer: true,
                    items: {
                        include: {
                            product: true
                        }
                    }
                }
            });

            if (!order) {
                return fail(404, { error: 'Order not found' });
            }

            if (!order.customer?.phoneNumber) {
                return fail(400, { error: 'Customer phone number not found' });
            }

            // Generate WhatsApp link
            const whatsappLink = generateWhatsAppLink(order);

            // Update status to INVOICE_SENT
            await db.order.update({
                where: { id: orderId },
                data: {
                    status: 'INVOICE_SENT',
                    invoiceSent: true,
                    invoiceSentAt: new Date()
                }
            });

            await db.adminAction.create({
                data: {
                    actionType: 'SEND_INVOICE',
                    description: `Invoice sent via WhatsApp to ${order.customer.phoneNumber}`,
                    adminId: session.id,
                    orderId: orderId
                }
            });

            return { 
                success: true, 
                whatsappLink,
                message: 'Invoice sent successfully!'
            };
        } catch (error) {
            console.error('Error sending invoice:', error);
            return fail(500, { error: 'Failed to send invoice' });
        }
    },

    // Update order status (for shipping)
    updateStatus: async ({ request, params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const orderId = parseInt(params.id);
        const formData = await request.formData();
        const newStatus = formData.get('status') as string;

        const validStatuses = ['PROCESSING', 'READY_FOR_SHIPPING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
        
        if (!validStatuses.includes(newStatus)) {
            return fail(400, { error: 'Invalid status' });
        }

        try {
            await db.order.update({
                where: { id: orderId },
                data: { status: newStatus as any }
            });

            await db.adminAction.create({
                data: {
                    actionType: newStatus,
                    description: `Order status updated to ${newStatus}`,
                    adminId: session.id,
                    orderId: orderId
                }
            });

            return { success: true, message: `Order status updated to ${newStatus}` };
        } catch (error) {
            console.error('Error updating status:', error);
            return fail(500, { error: 'Failed to update status' });
        }
    }
};

// Helper function to generate WhatsApp link
function generateWhatsAppLink(order: any): string {
    // Format phone number
    let phone = order.customer.phoneNumber.replace(/\s/g, '');
    if (phone.startsWith('0')) {
        phone = '+65' + phone.substring(1);
    } else if (!phone.startsWith('+')) {
        phone = '+65' + phone;
    }

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-SG', {
            style: 'currency',
            currency: 'SGD',
            minimumFractionDigits: 2
        }).format(amount);
    };

    // Build items list
    const itemsList = order.items.map((item: any) => {
        return `- ${item.product.name}: ${item.quantity} x ${formatCurrency(item.product.sellingPrice)} = ${formatCurrency(item.subtotal)}`;
    }).join('\n');

    // Get base URL
    const baseUrl = process.env.BASE_URL || 'http://localhost:5173';
    const invoiceUrl = `${baseUrl}/admin/orders/${order.id}/invoice`;

    // Build message
    const message = `*INVOICE ${order.invoiceNumber}*

Dear ${order.customer.name},

Thank you for your order! Here's your invoice:

*Order Number:* ${order.orderNumber}
*Invoice Number:* ${order.invoiceNumber}
*Date:* ${new Date(order.createdAt).toLocaleDateString('en-SG')}

*Items:*
${itemsList}

*Total Amount:* ${formatCurrency(order.totalAmount)}

*View & Download Invoice:*
${invoiceUrl}

Payment due within 30 days.

For questions, contact us at +65 1234 5678.

Thank you for your business!`;

    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${phone}?text=${encodedMessage}`;
}