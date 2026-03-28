import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db';
import { redirect, fail } from '@sveltejs/kit';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { randomUUID } from 'crypto';
import * as jsPDFModule from 'jspdf';

export const load: PageServerLoad = async ({ locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }

    const orders = await db.order.findMany({
        include: {
            customer: {
                select: { id: true, name: true, phoneNumber: true }
            },
            items: {
                include: {
                    product: {
                        select: { id: true, name: true, sellingPrice: true, unit: true }
                    }
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    });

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
            productPrice: item.product.sellingPrice,
            productUnit: item.product.unit,
            quantity: item.quantity,
            subtotal: item.subtotal || (item.quantity * item.product.sellingPrice)
        })),
        itemCount: order.items.length,
        invoiceNumber: order.invoiceNumber,
        invoiceSent: order.invoiceSent,
        invoiceSentAt: order.invoiceSentAt
    }));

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

export const actions: Actions = {
    sendInvoice: async ({ request, locals, url }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            return fail(401, { success: false, error: 'Unauthorized' });
        }

        const formData = await request.formData();
        const orderId = Number(formData.get('orderId'));

        console.log('[SendInvoice] Received orderId:', orderId);

        if (!orderId || isNaN(orderId)) {
            return fail(400, { success: false, error: 'Order ID tidak valid' });
        }

        const order = await db.order.findUnique({
            where: { id: orderId },
            include: {
                customer: true,
                items: {
                    include: {
                        product: { select: { name: true, sellingPrice: true, unit: true } }
                    }
                }
            }
        });

        if (!order) {
            return fail(404, { success: false, error: 'Order tidak ditemukan' });
        }

        console.log('[SendInvoice] Order found:', order.orderNumber, 'Status:', order.status);

        if (order.status !== 'INVOICE_CREATED') {
            return fail(400, { 
                success: false, 
                error: `Status order saat ini adalah ${order.status}. Harus INVOICE_CREATED untuk mengirim invoice.` 
            });
        }

        if (!order.invoiceNumber) {
            return fail(400, { success: false, error: 'Order belum memiliki nomor invoice' });
        }

        if (order.invoiceSent) {
            return fail(400, { success: false, error: 'Invoice sudah pernah dikirim sebelumnya' });
        }

        try {
            // Generate PDF
            const { jsPDF } = jsPDFModule;
            const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

            let y = 20;
            doc.setFontSize(20);
            doc.text('INVOICE', 105, y, { align: 'center' });
            y += 15;

            doc.setFontSize(12);
            doc.text(`Invoice Number : ${order.invoiceNumber}`, 20, y); y += 8;
            doc.text(`Order Number   : ${order.orderNumber}`, 20, y); y += 8;
            doc.text(`Date           : ${new Date(order.createdAt).toLocaleDateString('id-ID')}`, 20, y); y += 8;
            doc.text(`Customer       : ${order.customer.name}`, 20, y); y += 8;
            doc.text(`Phone          : ${order.customer.phoneNumber || '-'}`, 20, y); y += 15;

            doc.setFontSize(11);
            doc.text('No', 20, y);
            doc.text('Item', 35, y);
            doc.text('Qty', 120, y);
            doc.text('Price', 140, y);
            doc.text('Amount', 170, y);
            y += 8;
            doc.line(20, y - 5, 190, y - 5);

            order.items.forEach((item, index) => {
                const amount = item.quantity * item.product.sellingPrice;
                doc.text((index + 1).toString(), 20, y);
                doc.text(item.product.name.substring(0, 40), 35, y);
                doc.text(item.quantity.toString(), 120, y);
                doc.text(`SGD ${item.product.sellingPrice.toFixed(2)}`, 140, y);
                doc.text(`SGD ${amount.toFixed(2)}`, 170, y);
                y += 8;
            });

            y += 10;
            doc.setFontSize(13);
            doc.text(`Total Amount: SGD ${order.totalAmount.toFixed(2)}`, 20, y);

            y += 20;
            doc.setFontSize(11);
            doc.text('Payment due within 30 days.', 20, y); y += 8;
            doc.text('For questions, contact us at +65 1234 5678.', 20, y); y += 8;
            doc.text('Thank you for your business!', 20, y);

            // Simpan PDF
            const tempDir = os.tmpdir();
            const safeInvoiceNo = order.invoiceNumber.replace(/\//g, '-');
            const fileName = `${safeInvoiceNo}-${randomUUID().slice(0, 8)}.pdf`;
            const filePath = path.join(tempDir, fileName);

            const pdfOutput = doc.output('arraybuffer');
            fs.writeFileSync(filePath, Buffer.from(pdfOutput));

            const invoicePublicUrl = `${url.origin}/api/invoice/${fileName}`;

            // Update database
            await db.order.update({
                where: { id: orderId },
                data: {
                    invoiceSent: true,
                    invoiceSentAt: new Date()
                }
            });

            // WhatsApp - Format phone number
            let cleanPhone = (order.customer.phoneNumber || '').replace(/\D/g, '');
            if (cleanPhone.startsWith('0')) {
                cleanPhone = '65' + cleanPhone.substring(1);
            }
            if (!cleanPhone.startsWith('65') && cleanPhone.length === 8) {
                cleanPhone = '65' + cleanPhone;
            }
            
            if (!cleanPhone) {
                return fail(400, { success: false, error: 'Nomor WhatsApp customer tidak ditemukan' });
            }

            const formatCurrency = (amount: number) => {
                return new Intl.NumberFormat('en-SG', {
                    style: 'currency',
                    currency: 'SGD',
                    minimumFractionDigits: 2
                }).format(amount);
            };

            const itemsList = order.items.map((item, i) => {
                const amount = item.quantity * item.product.sellingPrice;
                return `${i+1}. ${item.product.name} : ${item.quantity} x ${formatCurrency(item.product.sellingPrice)} = ${formatCurrency(amount)}`;
            }).join('\n');

            const messageText = `*🧾 INVOICE ${order.invoiceNumber}*

Dear ${order.customer.name},

Thank you for your order! Here's your invoice:

*Order Number:* ${order.orderNumber}
*Invoice Number:* ${order.invoiceNumber}
*Date:* ${new Date(order.createdAt).toLocaleDateString('en-SG')}

*Items:*
${itemsList}

*Total Amount:* ${formatCurrency(order.totalAmount)}

*Download PDF Invoice:*
${invoicePublicUrl}

Payment due within 30 days.
For questions, contact us at +65 1234 5678.

Thank you for your business! 🙏`;

            const whatsappLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;

            console.log(`[SendInvoice] Success for order ${orderId}`);
            console.log(`[SendInvoice] WhatsApp link: ${whatsappLink}`);

            // Hapus file setelah 5 menit
            setTimeout(() => {
                try {
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                    }
                } catch (err) {
                    console.error('Error deleting PDF:', err);
                }
            }, 300000);

            return {
                success: true,
                whatsappLink
            };

        } catch (error: any) {
            console.error('[SendInvoice] Error:', error);
            return fail(500, { 
                success: false, 
                error: error.message || 'Gagal membuat PDF atau memproses invoice' 
            });
        }
    }
};