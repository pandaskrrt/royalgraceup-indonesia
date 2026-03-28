import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export interface InvoiceData {
  invoiceNumber: string;
  orderNumber: string;
  invoiceDate: string;
  orderDate: string;
  dueDate: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  items: Array<{
    name: string;
    unit: string;
    quantity: number;
    price: number;
    subtotal: number;
    description?: string;
  }>;
  totalAmount: number;
  notes?: string;
  qrCodeBase64?: string;
  hasNotReadyItems?: boolean;
}

function getLogoBuffer(): Buffer | null {
  try {
    const logoPath = path.join(process.cwd(), 'static', 'logo.png');
    if (fs.existsSync(logoPath)) {
      return fs.readFileSync(logoPath);
    }
    return null;
  } catch (error) {
    console.error('Error loading logo:', error);
    return null;
  }
}

export async function generateInvoicePDF(data: InvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    let y = 50;
    const logoBuffer = getLogoBuffer();

    // ====================== HEADER + LOGO ======================
    if (logoBuffer) {
      doc.image(logoBuffer, 50, y, { width: 70, height: 70 });
      doc.fontSize(20).font('Helvetica-Bold').fillColor('#4CAF50')
        .text('ROYAL GRACE CUP (S) PTE. LTD.', 135, y + 8);
      doc.fontSize(8).font('Helvetica').fillColor('#666666')
        .text('12 Woodlands Square, #10-73 Woods Square, Singapore 737715', 135, y + 38)
        .text('Tel: +65 1234 5678 | Email: sales@royalgracecup.com.sg', 135, y + 50)
        .text('GST Reg No: 123456789', 135, y + 62);
    } else {
      doc.roundedRect(50, y, 70, 70, 12).fill('#4CAF50');
      doc.fontSize(24).font('Helvetica-Bold').fillColor('white').text('RG', 65, y + 20);
      doc.fontSize(20).font('Helvetica-Bold').fillColor('#4CAF50')
        .text('ROYAL GRACE CUP (S) PTE. LTD.', 135, y + 8);
      doc.fontSize(8).font('Helvetica').fillColor('#666666')
        .text('12 Woodlands Square, #10-73 Woods Square, Singapore 737715', 135, y + 38)
        .text('Tel: +65 1234 5678 | Email: sales@royalgracecup.com.sg', 135, y + 50)
        .text('GST Reg No: 123456789', 135, y + 62);
    }

    y += 90;
    doc.strokeColor('#4CAF50').lineWidth(2).moveTo(50, y).lineTo(545, y).stroke();
    y += 25;

    // ====================== INVOICE TITLE ======================
    doc.fontSize(24).font('Helvetica-Bold').fillColor('#333333')
      .text('INVOICE', 0, y, { align: 'center', width: doc.page.width });
    y += 40;

    // ====================== WARNING IF NOT READY ITEMS ======================
    if (data.hasNotReadyItems) {
      doc.rect(50, y, 495, 35).fill('#FFF3E0');
      doc.strokeColor('#F97316').lineWidth(1).rect(50, y, 495, 35).stroke();
      doc.fontSize(8).font('Helvetica').fillColor('#F97316')
        .text('⚠️ Note: Some items are currently out of stock and have been excluded from this invoice.', 60, y + 12);
      y += 45;
    }

    // ====================== INVOICE DETAILS ======================
    const boxHeight = 85;
    doc.rect(50, y, 495, boxHeight).fill('#f9f9f9').stroke('#e0e0e0');

    const leftX = 70;
    const rightX = 320;
    const labelW = 125;
    const lineH = 20;

    let dy = y + 15;

    doc.fontSize(9).font('Helvetica-Bold').fillColor('#666666');
    doc.text('Invoice Number:', leftX, dy);
    doc.font('Helvetica').fillColor('#333333').text(data.invoiceNumber, leftX + labelW, dy);

    dy += lineH;
    doc.font('Helvetica-Bold').fillColor('#666666').text('Invoice Date:', leftX, dy);
    doc.font('Helvetica').fillColor('#333333').text(data.invoiceDate, leftX + labelW, dy, { width: 170 });

    dy += lineH;
    doc.font('Helvetica-Bold').fillColor('#666666').text('Order Number:', leftX, dy);
    doc.font('Helvetica').fillColor('#333333').text(data.orderNumber, leftX + labelW, dy);

    dy += lineH;
    doc.font('Helvetica-Bold').fillColor('#666666').text('Order Date:', leftX, dy);
    doc.font('Helvetica').fillColor('#333333').text(data.orderDate, leftX + labelW, dy);

    dy = y + 15;
    doc.font('Helvetica-Bold').fillColor('#666666').text('Due Date:', rightX, dy);
    doc.font('Helvetica').fillColor('#333333').text(data.dueDate, rightX + 105, dy, { align: 'right', width: 130 });

    y += boxHeight + 20;

    // ====================== BILL TO ======================
    doc.fontSize(16).font('Helvetica-Bold').fillColor('#4CAF50').text('Bill To:', 50, y);
    doc.strokeColor('#4CAF50').lineWidth(2).moveTo(50, y + 20).lineTo(120, y + 20).stroke();

    y += 30;
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#333333').text(data.customerName, 50, y);
    y += 17;
    doc.fontSize(10).font('Helvetica').fillColor('#666666').text(`Phone: ${data.customerPhone}`, 50, y);
    y += 17;

    if (data.customerAddress) {
      doc.text(`Address: ${data.customerAddress}`, 50, y, { width: 450 });
      y += 22;
    }

    y += 5;

    // ====================== ITEMS TABLE ======================
    const tableTop = y;
    const colPos = [50, 90, 295, 350, 405, 465];

    doc.rect(50, tableTop, 495, 30).fill('#4CAF50');
    doc.font('Helvetica-Bold').fontSize(9).fillColor('white');
    doc.text('#', colPos[0] + 5, tableTop + 9);
    doc.text('Item Description', colPos[1], tableTop + 9);
    doc.text('Unit', colPos[2] + 5, tableTop + 9);
    doc.text('Qty', colPos[3] + 5, tableTop + 9);
    doc.text('Unit Price (SGD)', colPos[4], tableTop + 9, { width: 75, align: 'right' });
    doc.text('Total (SGD)', colPos[5], tableTop + 9, { width: 75, align: 'right' });

    let rowY = tableTop + 30;

    data.items.forEach((item, i) => {
      const rowH = item.description ? 42 : 28;
      if (i % 2 === 0) doc.rect(50, rowY, 495, rowH).fill('#f9f9f9');

      doc.font('Helvetica').fontSize(9).fillColor('#333333');
      doc.text((i + 1).toString(), colPos[0] + 8, rowY + 8);
      doc.text(item.name, colPos[1], rowY + 8, { width: 200 });

      if (item.description) {
        doc.fontSize(8).fillColor('#666666').text(item.description, colPos[1], rowY + 23, { width: 200 });
        doc.fontSize(9).fillColor('#333333');
      }

      doc.text(item.unit, colPos[2] + 5, rowY + 8);
      doc.text(item.quantity.toString(), colPos[3] + 8, rowY + 8);
      doc.text(formatCurrency(item.price), colPos[4], rowY + 8, { width: 75, align: 'right' });
      doc.text(formatCurrency(item.subtotal), colPos[5], rowY + 8, { width: 75, align: 'right' });

      rowY += rowH;
      doc.strokeColor('#e0e0e0').lineWidth(1).moveTo(50, rowY).lineTo(545, rowY).stroke();
    });

    y = rowY + 25;

    // ====================== SUMMARY ======================
    const summaryLabelX = 325;
    const summaryValueX = 445;

    doc.font('Helvetica-Bold').fontSize(13).fillColor('#4CAF50').text('Total Amount:', summaryLabelX, y);
    doc.font('Helvetica-Bold').fontSize(15).fillColor('#4CAF50')
       .text(formatCurrency(data.totalAmount), summaryValueX, y, { align: 'right', width: 95 });

    y += 40;

    // ====================== NOTES ======================
    if (data.notes) {
      doc.rect(50, y, 495, 65).fill('#fff9e6').stroke('#ffc107');
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#ffc107').text('Notes:', 65, y + 10);
      doc.font('Helvetica').fontSize(8).fillColor('#333333').text(data.notes, 65, y + 28, { width: 460 });
      y += 75;
    }

    // ====================== PAYMENT + QR ======================
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#4CAF50').text('Payment Instructions:', 50, y);
    y += 18;

    doc.font('Helvetica').fontSize(9).fillColor('#333333')
      .text('Please make payment to the following bank account:', 50, y);
    y += 20;

    doc.font('Helvetica').fontSize(9).fillColor('#666666')
      .text('Bank: DBS Bank Singapore', 70, y)
      .text('Account Name: ROYAL GRACE CUP (S) PTE. LTD.', 70, y + 14)
      .text('Account Number: 123-456-789-0', 70, y + 28)
      .text('SWIFT Code: DBSSSGSG', 70, y + 42);

    if (data.qrCodeBase64) {
      try {
        const base64Data = data.qrCodeBase64.includes(',') ? data.qrCodeBase64.split(',')[1] : data.qrCodeBase64;
        const qrBuffer = Buffer.from(base64Data, 'base64');
        doc.image(qrBuffer, 395, y - 10, { width: 90, height: 90 });
        doc.fontSize(7).fillColor('#666666').text('Scan to pay', 415, y + 85, { align: 'center' });
      } catch (e) {}
    }

    y += 115;

    // ====================== FOOTER ======================
    const footerY = Math.max(y, 780);
    doc.fontSize(9).fillColor('#666666').text('Thank you for your business!', 0, footerY, { align: 'center' });
    doc.fontSize(7).fillColor('#999999').text('This is a computer-generated invoice. No signature required.', 0, footerY + 15, { align: 'center' });

    doc.end();
  });
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-SG', {
    style: 'currency',
    currency: 'SGD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}