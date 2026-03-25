import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals, url }) => {
    const session = locals.session;
    if (!session || session.role !== 'SUPPLIER') {
        throw redirect(302, '/login');
    }

    // Ambil parameter filter dari URL
    const startDateParam = url.searchParams.get('startDate');
    const endDateParam = url.searchParams.get('endDate');
    const statusFilter = url.searchParams.get('status') || 'ALL';
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Buat filter tanggal
    let dateFilter: any = {};
    
    if (startDateParam && endDateParam) {
        const startDate = new Date(startDateParam);
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date(endDateParam);
        endDate.setHours(23, 59, 59, 999);
        
        dateFilter = {
            gte: startDate,
            lte: endDate
        };
    } else if (startDateParam) {
        const startDate = new Date(startDateParam);
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date(startDateParam);
        endDate.setHours(23, 59, 59, 999);
        
        dateFilter = {
            gte: startDate,
            lte: endDate
        };
    } else if (endDateParam) {
        const endDate = new Date(endDateParam);
        endDate.setHours(23, 59, 59, 999);
        
        dateFilter = {
            lte: endDate
        };
    }

    // Buat filter status
    let statusFilterCondition: any = {};
    if (statusFilter !== 'ALL') {
        statusFilterCondition = { status: statusFilter };
    }

    // Hitung total orders untuk pagination
    const totalOrders = await db.order.count({
        where: {
            ...statusFilterCondition,
            ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {})
        }
    });

    // Ambil orders dengan filter - GUNAKAN supplierPrice
    const orders = await db.order.findMany({
        where: {
            ...statusFilterCondition,
            ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {})
        },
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
                            supplierPrice: true,  // Ganti price dengan supplierPrice
                            unit: true
                        }
                    }
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        },
        skip,
        take: limit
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
            productPrice: item.product.supplierPrice,  // Ganti dengan supplierPrice
            productUnit: item.product.unit,
            quantity: item.quantity,
            subtotal: item.subtotal
        })),
        itemCount: order.items.length
    }));

    // Ambil statistik untuk periode yang difilter
    const totalAmount = await db.order.aggregate({
        where: {
            ...statusFilterCondition,
            ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {})
        },
        _sum: {
            totalAmount: true
        }
    });

    // Statistik per status
    const pendingCount = await db.order.count({
        where: {
            status: 'PENDING',
            ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {})
        }
    });

    const confirmedCount = await db.order.count({
        where: {
            status: 'SUPPLIER_CONFIRMED',
            ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {})
        }
    });

    const deliveredCount = await db.order.count({
        where: {
            status: 'DELIVERED',
            ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {})
        }
    });

    const cancelledCount = await db.order.count({
        where: {
            status: 'CANCELLED',
            ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {})
        }
    });

    // Status options untuk filter
    const statusOptions = [
        { value: 'ALL', label: 'All Status' },
        { value: 'PENDING', label: 'Pending' },
        { value: 'SUPPLIER_CONFIRMED', label: 'Supplier Confirmed' },
        { value: 'ADMIN_CONFIRMED', label: 'Admin Confirmed' },
        { value: 'INVOICE_CREATED', label: 'Invoice Created' },
        { value: 'INVOICE_SENT', label: 'Invoice Sent' },
        { value: 'PROCESSING', label: 'Processing' },
        { value: 'READY_FOR_SHIPPING', label: 'Ready to Ship' },
        { value: 'SHIPPED', label: 'Shipped' },
        { value: 'DELIVERED', label: 'Delivered' },
        { value: 'CANCELLED', label: 'Cancelled' }
    ];

    return {
        orders: formattedOrders,
        stats: {
            totalOrders,
            totalAmount: totalAmount._sum.totalAmount || 0,
            pendingCount,
            confirmedCount,
            deliveredCount,
            cancelledCount
        },
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalOrders / limit),
            limit,
            total: totalOrders
        },
        filters: {
            startDate: startDateParam || '',
            endDate: endDateParam || '',
            status: statusFilter
        },
        statusOptions
    };
};