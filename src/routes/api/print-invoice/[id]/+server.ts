import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import fs from 'fs';
import path from 'path';

export const GET: RequestHandler = async ({ params, locals }) => {
    const session = locals.session;
    
    if (!session) {
        return new Response('Unauthorized', { status: 401 });
    }
    
    const orderId = parseInt(params.id);
    
    const order = await db.order.findUnique({
        where: { id: orderId },
        include: {
            customer: {
                select: {
                    name: true,
                    phoneNumber: true,
                    address: true
                }
            },
            items: {
                include: {
                    product: {
                        select: {
                            name: true,
                            unit: true,
                            description: true
                        }
                    }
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
    
    const readyTotalAmount = readyItems.reduce((sum, item) => sum + item.subtotal, 0);
    const hasNotReadyItems = order.items.some(item => 
        item.confirmationStatus === 'CONFIRMED_NOT_READY' || item.confirmationStatus === 'PARTIAL'
    );
    
    const html = generateInvoiceHTML(order, readyItems, readyTotalAmount, hasNotReadyItems);
    
    return new Response(html, {
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
    });
};

function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-SG', {
        style: 'currency',
        currency: 'SGD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function formatDate(date: Date | string): string {
    return new Intl.DateTimeFormat('en-SG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }).format(new Date(date));
}

function formatDateTime(date: Date | string): string {
    return new Intl.DateTimeFormat('en-SG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(date));
}

function escapeHtml(str: string): string {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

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

function generateInvoiceHTML(order: any, readyItems: any[], readyTotalAmount: number, hasNotReadyItems: boolean): string {
    const invoiceNumber = order.invoiceNumber || order.orderNumber;
    const invoiceDate = formatDateTime(order.invoiceData?.createdAt || order.createdAt);
    const orderDate = formatDate(order.createdAt);
    const dueDate = formatDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
    const qrCodeBase64 = getQRCodeBase64();
    
    const itemsHtml = readyItems.map((item: any, index: number) => `
        <tr style="border-bottom: 1px solid #e0e0e0;">
            <td style="padding: 12px; text-align: center;">${index + 1}</td>
            <td style="padding: 12px;">
                <strong>${escapeHtml(item.product?.name || 'Unknown')}</strong>
                ${item.product?.description ? `<br><small style="font-size: 12px;">${escapeHtml(item.product.description)}</small>` : ''}
            </td>
            <td style="padding: 12px;">${escapeHtml(item.product?.unit || '-')}</td>
            <td style="padding: 12px; text-align: center;">${item.quantity}</td>
            <td style="padding: 12px; text-align: right;">${formatCurrency(item.price)}</td>
            <td style="padding: 12px; text-align: right;">${formatCurrency(item.subtotal)}</td>
        </tr>
    `).join('');
    
    const warningHtml = hasNotReadyItems ? `
        <div style="
            background: #fff3e0;
            border-left: 4px solid #f97316;
            padding: 12px 16px;
            margin-bottom: 20px;
            border-radius: 8px;
        ">
            <p style="margin: 0; color: #f97316; font-weight: 600;">
                ⚠️ Note: Some items are currently out of stock and have been excluded from this invoice.
            </p>
        </div>
    ` : '';
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ${invoiceNumber}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { margin: 0; padding: 30px; background: white; font-family: Arial, Helvetica, sans-serif; color: #333; }
        .invoice-container { max-width: 1000px; margin: 0 auto; background: white; }
        .company-header { display: flex; align-items: center; gap: 20px; margin-bottom: 30px; padding-bottom: 15px; border-bottom: 2px solid #4CAF50; }
        .company-logo img { width: 70px; height: 70px; object-fit: cover; border-radius: 8px; }
        .company-info h1 { font-size: 18px; color: #4CAF50; margin-bottom: 5px; }
        .company-info p { font-size: 10px; color: #666; margin: 2px 0; }
        .invoice-title { text-align: center; margin-bottom: 25px; }
        .invoice-title h2 { font-size: 24px; color: #333; }
        .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; padding: 15px; background: #f9f9f9; border-radius: 6px; }
        .detail-row { margin-bottom: 6px; }
        .detail-label { display: inline-block; width: 100px; font-weight: 600; color: #666; }
        .detail-value { color: #333; }
        .bill-to { margin-bottom: 30px; }
        .bill-to h3 { font-size: 13px; color: #4CAF50; margin-bottom: 10px; padding-bottom: 4px; border-bottom: 1.5px solid #4CAF50; display: inline-block; }
        .customer-info p { margin-bottom: 4px; }
        .items-table { margin-bottom: 30px; overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #4CAF50; color: white; padding: 10px; text-align: left; }
        td { padding: 10px; }
        .summary { width: 300px; margin-left: auto; margin-bottom: 30px; }
        .summary-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
        .summary-row.total { border-top: 2px solid #4CAF50; border-bottom: 2px solid #4CAF50; margin-top: 8px; padding-top: 12px; padding-bottom: 12px; }
        .summary-label { font-weight: 600; color: #666; }
        .summary-value { font-weight: 600; color: #333; }
        .summary-row.total .summary-label, .summary-row.total .summary-value { font-size: 14px; font-weight: 700; color: #4CAF50; }
        .notes { margin-bottom: 25px; padding: 12px; background: #fff9e6; border-left: 3px solid #ffc107; }
        .payment-section { margin-bottom: 25px; text-align: center; padding: 20px; background: #f5f5f5; border-radius: 6px; }
        .payment-section h4 { color: #4CAF50; margin-bottom: 15px; }
        .qr-code img { width: 150px; height: 150px; object-fit: contain; }
        .footer { text-align: center; margin-top: 30px; padding-top: 15px; border-top: 1px solid #e0e0e0; }
        .footer p { color: #666; margin-bottom: 3px; }
        @media print { body { padding: 0; margin: 0; } @page { size: A4; margin: 1.5cm; } }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="company-header">
            <div class="company-logo">
                <img src="/logo.png" alt="ROYAL GRACE CUP" style="width: 70px; height: 70px; object-fit: cover; border-radius: 8px;" onerror="this.style.display='none'">
            </div>
            <div class="company-info">
                <h1>ROYAL GRACE CUP (S) PTE. LTD.</h1>
                <p>12 Woodlands Square, #10-73 Woods Square, Singapore 737715</p>
                <p>Tel: +65 1234 5678 | Email: sales@royalgracecup.com.sg</p>
                <p>GST Reg No: 123456789</p>
            </div>
        </div>
        
        <div class="invoice-title">
            <h2>INVOICE</h2>
        </div>
        
        ${warningHtml}
        
        <div class="invoice-details">
            <div>
                <div class="detail-row"><span class="detail-label">Invoice Number:</span><span class="detail-value">${escapeHtml(invoiceNumber)}</span></div>
                <div class="detail-row"><span class="detail-label">Invoice Date:</span><span class="detail-value">${invoiceDate}</span></div>
                <div class="detail-row"><span class="detail-label">Order Number:</span><span class="detail-value">${escapeHtml(order.orderNumber)}</span></div>
                <div class="detail-row"><span class="detail-label">Order Date:</span><span class="detail-value">${orderDate}</span></div>
            </div>
            <div>
                <div class="detail-row"><span class="detail-label">Due Date:</span><span class="detail-value">${dueDate}</span></div>
            </div>
        </div>
        
        <div class="bill-to">
            <h3>Bill To:</h3>
            <div class="customer-info">
                <p><strong>${escapeHtml(order.customer?.name || '-')}</strong></p>
                <p>Phone: ${escapeHtml(order.customer?.phoneNumber || '-')}</p>
                ${order.customer?.address ? `<p>📍 ${escapeHtml(order.customer.address)}</p>` : ''}
            </div>
        </div>
        
        <div class="items-table">
            <table>
                <thead><tr><th>#</th><th>Item Description</th><th>Unit</th><th>Qty</th><th>Unit Price (SGD)</th><th>Total (SGD)</th></tr></thead>
                <tbody>${itemsHtml || '<tr><td colspan="6" style="text-align: center;">No ready items available</td></tr>'}</tbody>
            </table>
        </div>
        
        <div class="summary">
            <div class="summary-row total">
                <span class="summary-label">Total Amount:</span>
                <span class="summary-value">${formatCurrency(readyTotalAmount)}</span>
            </div>
        </div>
        
        ${order.notes ? `<div class="notes"><h4>Notes:</h4><p>${escapeHtml(order.notes)}</p></div>` : ''}
        
        <div class="payment-section">
            <h4>Scan to Pay</h4>
            <div class="qr-code">${qrCodeBase64 ? `<img src="${qrCodeBase64}" alt="Payment QR Code">` : '<p>QR Code not available</p>'}</div>
        </div>
        
        <div class="footer">
            <p>Thank you for your business!</p>
            <p class="small">This is a computer-generated invoice. No signature required.</p>
        </div>
    </div>
    <script>
        window.onload = function() { setTimeout(() => window.print(), 500); };
        window.onafterprint = function() { window.close(); };
    </script>
</body>
</html>`;
}