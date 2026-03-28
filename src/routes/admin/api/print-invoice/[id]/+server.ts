import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';

export const GET: RequestHandler = async ({ params, locals }) => {
    const session = locals.session;
    
    // Check authentication
    if (!session) {
        return new Response('Unauthorized', { status: 401 });
    }
    
    const orderId = parseInt(params.id);
    
    // Fetch order data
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
    
    // Generate pure HTML invoice
    const html = generateInvoiceHTML(order);
    
    // Return HTML with proper headers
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

function generateInvoiceHTML(order: any): string {
    const invoiceNumber = order.invoiceNumber || order.orderNumber;
    const invoiceDate = formatDateTime(order.invoiceData?.createdAt || order.createdAt);
    const dueDate = formatDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
    const subtotal = order.totalAmount;
    const gst = subtotal * 0.09;
    const total = subtotal * 1.09;
    
    // Generate items HTML
    const itemsHtml = order.items.map((item: any, index: number) => `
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
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ${invoiceNumber}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            margin: 0;
            padding: 40px;
            background: white;
            font-family: Arial, Helvetica, sans-serif;
            color: #333;
            line-height: 1.5;
        }
        
        .invoice-container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
        }
        
        /* Company Header */
        .company-header {
            display: flex;
            align-items: center;
            gap: 30px;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 3px solid #4CAF50;
        }
        
        .company-logo svg {
            width: 80px;
            height: 80px;
        }
        
        .company-info h1 {
            font-size: 28px;
            color: #4CAF50;
            margin-bottom: 8px;
        }
        
        .company-info p {
            font-size: 12px;
            color: #666;
            margin: 2px 0;
        }
        
        /* Invoice Title */
        .invoice-title {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .invoice-title h2 {
            font-size: 32px;
            color: #333;
        }
        
        /* Invoice Details */
        .invoice-details {
            display: flex;
            justify-content: space-between;
            margin-bottom: 40px;
            padding: 20px;
            background: #f9f9f9;
            border-radius: 8px;
        }
        
        .detail-row {
            margin-bottom: 8px;
        }
        
        .detail-label {
            display: inline-block;
            width: 120px;
            font-weight: 600;
            color: #666;
        }
        
        .detail-value {
            color: #333;
            font-weight: 500;
        }
        
        /* Bill To */
        .bill-to {
            margin-bottom: 40px;
        }
        
        .bill-to h3 {
            font-size: 18px;
            color: #4CAF50;
            margin-bottom: 15px;
            padding-bottom: 5px;
            border-bottom: 2px solid #4CAF50;
            display: inline-block;
        }
        
        .customer-info {
            margin-top: 15px;
        }
        
        .customer-info p {
            margin-bottom: 5px;
        }
        
        /* Items Table */
        .items-table {
            margin-bottom: 40px;
            overflow-x: auto;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
        }
        
        th {
            background: #4CAF50;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: 600;
            font-size: 14px;
        }
        
        td {
            padding: 12px;
        }
        
        .col-no { width: 5%; text-align: center; }
        .col-item { width: 40%; }
        .col-unit { width: 10%; }
        .col-qty { width: 10%; text-align: center; }
        .col-price { width: 15%; text-align: right; }
        .col-total { width: 20%; text-align: right; }
        
        /* Summary */
        .summary {
            width: 350px;
            margin-left: auto;
            margin-bottom: 40px;
        }
        
        .summary-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #e0e0e0;
        }
        
        .summary-row.total {
            border-top: 2px solid #4CAF50;
            border-bottom: 2px solid #4CAF50;
            margin-top: 10px;
            padding-top: 15px;
            padding-bottom: 15px;
        }
        
        .summary-label {
            font-weight: 600;
            color: #666;
        }
        
        .summary-value {
            font-weight: 600;
            color: #333;
        }
        
        .summary-row.total .summary-label,
        .summary-row.total .summary-value {
            font-size: 18px;
            font-weight: 700;
            color: #4CAF50;
        }
        
        /* Notes */
        .notes {
            margin-bottom: 30px;
            padding: 15px;
            background: #fff9e6;
            border-left: 4px solid #ffc107;
        }
        
        .notes h4 {
            color: #ffc107;
            margin-bottom: 8px;
        }
        
        /* Payment Instructions */
        .payment-instructions {
            margin-bottom: 30px;
            padding: 20px;
            background: #f5f5f5;
            border-radius: 8px;
        }
        
        .payment-instructions h4 {
            color: #4CAF50;
            margin-bottom: 10px;
        }
        
        .bank-details {
            margin-top: 10px;
            padding-left: 20px;
        }
        
        .bank-details p {
            margin-bottom: 5px;
            font-size: 13px;
        }
        
        /* Footer */
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e0e0e0;
        }
        
        .footer p {
            color: #666;
            margin-bottom: 5px;
        }
        
        .footer .small {
            font-size: 11px;
            color: #999;
        }
        
        /* Print Styles */
        @media print {
            body {
                padding: 0;
                margin: 0;
            }
            
            @page {
                size: A4;
                margin: 2cm;
            }
            
            .company-header {
                break-inside: avoid;
            }
            
            .items-table {
                break-inside: auto;
            }
            
            tr {
                break-inside: avoid;
            }
            
            .summary {
                break-inside: avoid;
            }
        }
    </style>
</head>
<body>
    <div class="invoice-container">
        <!-- Company Header -->
        <div class="company-header">
            <div class="company-logo">
                <svg width="80" height="80" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="100" height="100" rx="20" fill="#4CAF50"/>
                    <path d="M30 50 L45 65 L70 35" stroke="white" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                </svg>
            </div>
            <div class="company-info">
                <h1>COMPANY NAME</h1>
                <p>123 Business Street, Singapore 123456</p>
                <p>Tel: +65 1234 5678 | Email: info@company.com</p>
                <p>GST Reg No: 123456789</p>
            </div>
        </div>
        
        <!-- Invoice Title -->
        <div class="invoice-title">
            <h2>INVOICE</h2>
        </div>
        
        <!-- Invoice Details -->
        <div class="invoice-details">
            <div>
                <div class="detail-row">
                    <span class="detail-label">Invoice Number:</span>
                    <span class="detail-value">${escapeHtml(invoiceNumber)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Invoice Date:</span>
                    <span class="detail-value">${invoiceDate}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Order Number:</span>
                    <span class="detail-value">${escapeHtml(order.orderNumber)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Order Date:</span>
                    <span class="detail-value">${formatDate(order.createdAt)}</span>
                </div>
            </div>
            <div>
                <div class="detail-row">
                    <span class="detail-label">Due Date:</span>
                    <span class="detail-value">${dueDate}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Payment Terms:</span>
                    <span class="detail-value">Net 30 days</span>
                </div>
            </div>
        </div>
        
        <!-- Bill To -->
        <div class="bill-to">
            <h3>Bill To:</h3>
            <div class="customer-info">
                <p><strong>${escapeHtml(order.customer?.name || '-')}</strong></p>
                <p>Phone: ${escapeHtml(order.customer?.phoneNumber || '-')}</p>
            </div>
        </div>
        
        <!-- Items Table -->
        <div class="items-table">
            <table>
                <thead>
                    <tr>
                        <th class="col-no">#</th>
                        <th class="col-item">Item Description</th>
                        <th class="col-unit">Unit</th>
                        <th class="col-qty">Quantity</th>
                        <th class="col-price">Unit Price (SGD)</th>
                        <th class="col-total">Total (SGD)</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHtml}
                </tbody>
            </table>
        </div>
        
        <!-- Summary -->
        <div class="summary">
            <div class="summary-row">
                <span class="summary-label">Subtotal:</span>
                <span class="summary-value">${formatCurrency(subtotal)}</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">GST (9%):</span>
                <span class="summary-value">${formatCurrency(gst)}</span>
            </div>
            <div class="summary-row total">
                <span class="summary-label">Total Amount:</span>
                <span class="summary-value">${formatCurrency(total)}</span>
            </div>
        </div>
        
        <!-- Notes -->
        ${order.notes ? `
        <div class="notes">
            <h4>Notes:</h4>
            <p>${escapeHtml(order.notes)}</p>
        </div>
        ` : ''}
        
        <!-- Payment Instructions -->
        <div class="payment-instructions">
            <h4>Payment Instructions:</h4>
            <p>Please make payment to the following bank account:</p>
            <div class="bank-details">
                <p><strong>Bank:</strong> DBS Bank Singapore</p>
                <p><strong>Account Name:</strong> Company Name Pte Ltd</p>
                <p><strong>Account Number:</strong> 123-456-789-0</p>
                <p><strong>SWIFT Code:</strong> DBSSSGSG</p>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p>Thank you for your business!</p>
            <p class="small">This is a computer-generated invoice. No signature required.</p>
        </div>
    </div>
    
    <script>
        // Auto print when page loads
        window.onload = function() {
            setTimeout(function() {
                window.print();
            }, 500);
        };
        
        // Close window after print
        window.onafterprint = function() {
            window.close();
        };
    </script>
</body>
</html>`;
}