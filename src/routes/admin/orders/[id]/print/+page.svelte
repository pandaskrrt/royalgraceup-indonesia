<script lang="ts">
    import type { PageData } from './$types';
    import { onMount } from 'svelte';
    
    let { data }: PageData = $props();
    
    // Format currency to SGD
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-SG', {
            style: 'currency',
            currency: 'SGD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    };
    
    // Format date
    const formatDate = (date: Date | string) => {
        return new Intl.DateTimeFormat('en-SG', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(new Date(date));
    };
    
    // Format date with time
    const formatDateTime = (date: Date | string) => {
        return new Intl.DateTimeFormat('en-SG', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    };
    
    // Auto print when page loads
    onMount(() => {
        setTimeout(() => {
            window.print();
        }, 500);
    });
    
    // Handle after print
    const handleAfterPrint = () => {
        window.close();
    };
    
    // Add event listener for after print
    if (typeof window !== 'undefined') {
        window.addEventListener('afterprint', handleAfterPrint);
    }
</script>

<svelte:head>
    <title>Invoice {data.order.invoiceNumber || data.order.orderNumber} | Print</title>
</svelte:head>

<!-- Pure HTML/CSS without any external dependencies -->
<div style="all: initial; display: block;">
    <div style="
        max-width: 1200px;
        margin: 0 auto;
        padding: 40px;
        background: white;
        font-family: Arial, Helvetica, sans-serif;
        color: #333;
        line-height: 1.5;
    ">
        <!-- Company Header -->
        <div style="
            display: flex;
            align-items: center;
            gap: 30px;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 3px solid #4CAF50;
        ">
            <div>
                <svg width="80" height="80" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="100" height="100" rx="20" fill="#4CAF50"/>
                    <path d="M30 50 L45 65 L70 35" stroke="white" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                </svg>
            </div>
            <div>
                <h1 style="font-size: 28px; color: #4CAF50; margin: 0 0 8px 0;">COMPANY NAME</h1>
                <p style="font-size: 12px; color: #666; margin: 2px 0;">123 Business Street, Singapore 123456</p>
                <p style="font-size: 12px; color: #666; margin: 2px 0;">Tel: +65 1234 5678 | Email: info@company.com</p>
                <p style="font-size: 12px; color: #666; margin: 2px 0;">GST Reg No: 123456789</p>
            </div>
        </div>
        
        <!-- Invoice Title -->
        <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="font-size: 32px; color: #333; margin: 0;">INVOICE</h2>
        </div>
        
        <!-- Invoice Details -->
        <div style="
            display: flex;
            justify-content: space-between;
            margin-bottom: 40px;
            padding: 20px;
            background: #f9f9f9;
            border-radius: 8px;
        ">
            <div>
                <div style="margin-bottom: 8px;">
                    <span style="display: inline-block; width: 120px; font-weight: 600; color: #666;">Invoice Number:</span>
                    <span style="color: #333; font-weight: 500;">{data.order.invoiceNumber || data.order.orderNumber}</span>
                </div>
                <div style="margin-bottom: 8px;">
                    <span style="display: inline-block; width: 120px; font-weight: 600; color: #666;">Invoice Date:</span>
                    <span style="color: #333; font-weight: 500;">{formatDateTime(data.order.invoiceCreatedAt || data.order.createdAt)}</span>
                </div>
                <div style="margin-bottom: 8px;">
                    <span style="display: inline-block; width: 120px; font-weight: 600; color: #666;">Order Number:</span>
                    <span style="color: #333; font-weight: 500;">{data.order.orderNumber}</span>
                </div>
                <div style="margin-bottom: 8px;">
                    <span style="display: inline-block; width: 120px; font-weight: 600; color: #666;">Order Date:</span>
                    <span style="color: #333; font-weight: 500;">{formatDate(data.order.createdAt)}</span>
                </div>
            </div>
            <div>
                <div style="margin-bottom: 8px;">
                    <span style="display: inline-block; width: 120px; font-weight: 600; color: #666;">Due Date:</span>
                    <span style="color: #333; font-weight: 500;">{formatDate(data.order.dueDate)}</span>
                </div>
                <div style="margin-bottom: 8px;">
                    <span style="display: inline-block; width: 120px; font-weight: 600; color: #666;">Payment Terms:</span>
                    <span style="color: #333; font-weight: 500;">Net 30 days</span>
                </div>
            </div>
        </div>
        
        <!-- Bill To -->
        <div style="margin-bottom: 40px;">
            <h3 style="
                font-size: 18px;
                color: #4CAF50;
                margin: 0 0 15px 0;
                padding-bottom: 5px;
                border-bottom: 2px solid #4CAF50;
                display: inline-block;
            ">Bill To:</h3>
            <div style="margin-top: 15px;">
                <p style="margin: 0 0 5px 0;"><strong>{data.order.customer?.name || '-'}</strong></p>
                <p style="margin: 0;">Phone: {data.order.customer?.phoneNumber || '-'}</p>
            </div>
        </div>
        
        <!-- Items Table -->
        <div style="margin-bottom: 40px; overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #4CAF50; color: white;">
                        <th style="padding: 12px; text-align: center; width: 5%;">#</th>
                        <th style="padding: 12px; text-align: left; width: 40%;">Item Description</th>
                        <th style="padding: 12px; text-align: left; width: 10%;">Unit</th>
                        <th style="padding: 12px; text-align: center; width: 10%;">Quantity</th>
                        <th style="padding: 12px; text-align: right; width: 15%;">Unit Price (SGD)</th>
                        <th style="padding: 12px; text-align: right; width: 20%;">Total (SGD)</th>
                    </tr>
                </thead>
                <tbody>
                    {#each data.order.items as item, index}
                        <tr style="border-bottom: 1px solid #e0e0e0;">
                            <td style="padding: 12px; text-align: center;">{index + 1}</td>
                            <td style="padding: 12px;">
                                <strong>{item.product?.name || 'Unknown'}</strong>
                                {#if item.product?.description}
                                    <br><small style="font-size: 12px;">{item.product.description}</small>
                                {/if}
                            </td>
                            <td style="padding: 12px;">{item.product?.unit || '-'}</td>
                            <td style="padding: 12px; text-align: center;">{item.quantity}</td>
                            <td style="padding: 12px; text-align: right;">{formatCurrency(item.price)}</td>
                            <td style="padding: 12px; text-align: right;">{formatCurrency(item.subtotal)}</td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
        
        <!-- Summary -->
        <div style="width: 350px; margin-left: auto; margin-bottom: 40px;">
            <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e0e0e0;">
                <span style="font-weight: 600; color: #666;">Subtotal:</span>
                <span style="font-weight: 600; color: #333;">{formatCurrency(data.order.totalAmount)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e0e0e0;">
                <span style="font-weight: 600; color: #666;">GST (9%):</span>
                <span style="font-weight: 600; color: #333;">{formatCurrency(data.order.totalAmount * 0.09)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 15px 0; border-top: 2px solid #4CAF50; border-bottom: 2px solid #4CAF50; margin-top: 10px;">
                <span style="font-size: 18px; font-weight: 700; color: #4CAF50;">Total Amount:</span>
                <span style="font-size: 18px; font-weight: 700; color: #4CAF50;">{formatCurrency(data.order.totalAmount * 1.09)}</span>
            </div>
        </div>
        
        <!-- Notes -->
        {#if data.order.notes}
            <div style="margin-bottom: 30px; padding: 15px; background: #fff9e6; border-left: 4px solid #ffc107;">
                <h4 style="color: #ffc107; margin: 0 0 8px 0;">Notes:</h4>
                <p style="margin: 0;">{data.order.notes}</p>
            </div>
        {/if}
        
        <!-- Payment Instructions -->
        <div style="margin-bottom: 30px; padding: 20px; background: #f5f5f5; border-radius: 8px;">
            <h4 style="color: #4CAF50; margin: 0 0 10px 0;">Payment Instructions:</h4>
            <p style="margin: 0 0 10px 0;">Please make payment to the following bank account:</p>
            <div style="margin-top: 10px; padding-left: 20px;">
                <p style="margin: 0 0 5px 0;"><strong>Bank:</strong> DBS Bank Singapore</p>
                <p style="margin: 0 0 5px 0;"><strong>Account Name:</strong> Company Name Pte Ltd</p>
                <p style="margin: 0 0 5px 0;"><strong>Account Number:</strong> 123-456-789-0</p>
                <p style="margin: 0;"><strong>SWIFT Code:</strong> DBSSSGSG</p>
            </div>
        </div>
        
        <!-- Footer -->
        <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
            <p style="color: #666; margin: 0 0 5px 0;">Thank you for your business!</p>
            <p style="font-size: 11px; color: #999; margin: 0;">This is a computer-generated invoice. No signature required.</p>
        </div>
    </div>
</div>

<style>
    /* Force reset all inherited styles */
    :global(body), :global(html) {
        margin: 0 !important;
        padding: 0 !important;
        background: white !important;
        font-family: Arial, Helvetica, sans-serif !important;
    }
    
    @media print {
        :global(body), :global(html) {
            margin: 0;
            padding: 0;
            background: white;
        }
        
        @page {
            size: A4;
            margin: 2cm;
        }
    }
</style>