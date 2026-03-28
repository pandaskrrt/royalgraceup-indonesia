import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { generateInvoicePDF } from '$lib/utils/generate-pdf';
import fs from 'fs';
import path from 'path';

function getQRCodeBase64(): string {
    try {
        const qrPath = path.join(process.cwd(), 'src', 'lib', 'assets', 'image', 'payment.jpeg');
        if (fs.existsSync(qrPath)) {
            const qrBuffer = fs.readFileSync(qrPath);
            const base64 = qrBuffer.toString('base64');
            return `data:image/jpeg;base64,${base64}`;
        }
        return '';
    } catch (error) {
        console.error('Error loading QR code:', error);
        return '';
    }
}

export const GET: RequestHandler = async ({ params }) => {
    const orderId = parseInt(params.id);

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
        return new Response('Order not found', { status: 404 });
    }

    // FILTER: Hanya item yang CONFIRMED_READY
    const readyItems = order.items.filter(item => 
        item.confirmationStatus === 'CONFIRMED_READY'
    );
    
    // Hitung total untuk item yang ready
    const readyTotalAmount = readyItems.reduce((sum, item) => sum + item.subtotal, 0);
    
    // Cek apakah ada item yang tidak ready
    const hasNotReadyItems = order.items.some(item => 
        item.confirmationStatus === 'CONFIRMED_NOT_READY' || item.confirmationStatus === 'PARTIAL'
    );

    const qrCodeBase64 = getQRCodeBase64();

    const invoiceData = {
        invoiceNumber: order.invoiceNumber || order.orderNumber,
        orderNumber: order.orderNumber,
        invoiceDate: new Date(order.invoiceData?.createdAt || order.createdAt).toLocaleDateString('en-SG', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }),
        orderDate: new Date(order.createdAt).toLocaleDateString('en-SG', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-SG', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }),
        customerName: order.customer.name,
        customerPhone: order.customer.phoneNumber,
        customerAddress: order.customer.address || undefined,
        items: readyItems.map(item => ({
            name: item.product.name,
            unit: item.product.unit,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.subtotal,
            description: item.product.description || undefined
        })),
        totalAmount: readyTotalAmount,
        notes: order.notes || undefined,
        qrCodeBase64: qrCodeBase64,
        hasNotReadyItems: hasNotReadyItems
    };

    const pdfBuffer = await generateInvoicePDF(invoiceData);
    
    return new Response(pdfBuffer, {
        headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="invoice-${order.invoiceNumber || order.orderNumber}.pdf"`,
            'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
    });
};