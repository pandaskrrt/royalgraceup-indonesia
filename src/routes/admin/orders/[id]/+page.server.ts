import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db';
import { redirect, fail } from '@sveltejs/kit';
import { SECRET_RUANGWA_TOKEN } from '$env/static/private';
import axios from 'axios';
import { generateInvoicePDF } from '$lib/utils/generate-pdf';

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
                    id: true,
                    name: true,
                    phoneNumber: true,
                    address: true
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
        throw redirect(302, '/admin/orders');
    }

    const formattedOrder = {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: order.totalAmount,
        notes: order.notes,
        invoiceNumber: order.invoiceNumber,
        invoiceSent: order.invoiceSent,
        invoiceSentAt: order.invoiceSentAt,
        invoiceData: order.invoiceData,
        createdAt: order.createdAt,
        customer: order.customer ? {
            id: order.customer.id,
            name: order.customer.name,
            phoneNumber: order.customer.phoneNumber,
            address: order.customer.address
        } : null,
        items: order.items.map(item => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.subtotal,
            confirmationStatus: item.confirmationStatus,
            confirmedQuantity: item.confirmedQuantity,
            supplierNotes: item.supplierNotes,
            confirmedAt: item.confirmedAt,
            product: item.product ? {
                id: item.product.id,
                name: item.product.name,
                unit: item.product.unit,
                description: item.product.description
            } : null
        }))
    };

    return { order: formattedOrder };
};

export const actions: Actions = {
    adminConfirm: async ({ params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const orderId = parseInt(params.id);

        try {
            await db.order.update({
                where: { id: orderId },
                data: { status: 'ADMIN_CONFIRMED' }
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

    createInvoice: async ({ params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const orderId = parseInt(params.id);
        const invoiceNumber = `INV/${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}/${orderId}`;

        try {
            const orderItems = await db.orderItem.findMany({
                where: { orderId },
                include: { product: true }
            });

            await db.order.update({
                where: { id: orderId },
                data: {
                    status: 'INVOICE_CREATED',
                    invoiceNumber: invoiceNumber,
                    invoiceData: {
                        createdAt: new Date(),
                        items: orderItems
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

    sendInvoiceText: async ({ params, locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }

    const orderId = parseInt(params.id);

    try {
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

        // Cek item yang tidak ready
        const notReadyItems = order.items.filter(item => 
            item.confirmationStatus === 'CONFIRMED_NOT_READY' || item.confirmationStatus === 'PARTIAL'
        );
        
        const readyItems = order.items.filter(item => 
            item.confirmationStatus === 'CONFIRMED_READY'
        );
        
        const hasNotReadyItems = notReadyItems.length > 0;
        
        // Hitung total untuk item yang ready
        const readyTotalAmount = readyItems.reduce((sum, item) => sum + item.subtotal, 0);

        // Format nomor customer
        let customerPhone = order.customer.phoneNumber.replace(/\D/g, '');
        if (customerPhone.startsWith('0')) {
            customerPhone = `62${customerPhone.substring(1)}`;
        } else if (!customerPhone.startsWith('62')) {
            customerPhone = `62${customerPhone}`;
        }

        const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
        const downloadLink = `${baseUrl}/api/invoice/${orderId}/download`;
        
        // Buat daftar item yang ready
        const readyItemsList = readyItems.map(item => {
            const priceFormatted = new Intl.NumberFormat('en-SG', { style: 'currency', currency: 'SGD' }).format(item.price);
            const subtotalFormatted = new Intl.NumberFormat('en-SG', { style: 'currency', currency: 'SGD' }).format(item.subtotal);
            return `- ${item.product.name} (${item.product.unit}): ${item.quantity} x ${priceFormatted} = ${subtotalFormatted}`;
        }).join('\n');
        
        // Buat daftar item yang tidak ready (untuk notifikasi)
        const notReadyItemsList = notReadyItems.map(item => {
            const priceFormatted = new Intl.NumberFormat('en-SG', { style: 'currency', currency: 'SGD' }).format(item.price);
            return `- ${item.product.name} (${item.product.unit}): ${item.quantity} x ${priceFormatted}`;
        }).join('\n');
        
        const totalFormatted = new Intl.NumberFormat('en-SG', { style: 'currency', currency: 'SGD' }).format(readyTotalAmount);
        
        // Pesan WhatsApp
        let waMessage = `*INVOICE ${order.invoiceNumber || order.orderNumber}*

Dear ${order.customer.name},

Thank you for your order! Your invoice is ready for download.

*Order Details:*
Order Number: ${order.orderNumber}
Order Date: ${new Date(order.createdAt).toLocaleDateString('en-SG')}
Due Date: ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-SG')}

*Items Ready:*
${readyItemsList || 'No items available'}

*Total Amount:* ${totalFormatted}`;

        // Tambahkan notifikasi jika ada item yang tidak ready
        if (hasNotReadyItems) {
            waMessage += `

⚠️ *IMPORTANT NOTICE:*
The following items are currently out of stock and have been excluded from this invoice:
${notReadyItemsList}

We will notify you once these items become available.
For any questions, please contact our customer service.`;
        }

        waMessage += `

*📄 Download Invoice (PDF):*
${downloadLink}

Click the link above to automatically download your invoice.

For any questions, please contact us at +65 9747 8590

Thank you for your business!`;

        const options = {
            method: 'POST',
            url: 'https://app.ruangwa.id/api/send_message',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            data: {
                token: SECRET_RUANGWA_TOKEN,
                number: customerPhone,
                message: waMessage
            }
        };

        console.log('Sending download link to customer...');
        console.log('Phone:', customerPhone);
        console.log('Download Link:', downloadLink);
        console.log('Has not ready items:', hasNotReadyItems);
        
        const response = await axios.request(options);
        console.log('RuangWA Response:', JSON.stringify(response.data, null, 2));

        if (response.data.result === 'false') {
            console.error('RuangWA error:', response.data);
            return fail(500, { 
                error: response.data.message || 'Failed to send WhatsApp message',
                details: response.data
            });
        }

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
                description: `Invoice download link sent via WhatsApp to ${order.customer.phoneNumber}${hasNotReadyItems ? ' (with stock shortage notification)' : ''}`,
                adminId: session.id,
                orderId: orderId
            }
        });

        return {
            success: true,
            message: `Invoice download link sent successfully to ${order.customer.phoneNumber}!${hasNotReadyItems ? ' Notification about out-of-stock items included.' : ''}`,
            whatsappSent: true,
            downloadLink: downloadLink
        };

    } catch (error) {
        console.error('Error sending invoice:', error);
        if (error.response) {
            console.error('RuangWA Error Response:', error.response.data);
        }
        return fail(500, { error: 'Failed to send invoice: ' + (error.message || 'Unknown error') });
    }
},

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
    },

    cancelOrder: async ({ params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const orderId = parseInt(params.id);

        try {
            await db.order.update({
                where: { id: orderId },
                data: { status: 'CANCELLED' }
            });

            await db.adminAction.create({
                data: {
                    actionType: 'CANCELLED',
                    description: `Order cancelled by admin`,
                    adminId: session.id,
                    orderId: orderId
                }
            });

            return { success: true, message: 'Order cancelled successfully!' };
        } catch (error) {
            console.error('Error cancelling order:', error);
            return fail(500, { error: 'Failed to cancel order' });
        }
    }
};