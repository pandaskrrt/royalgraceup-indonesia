import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db';
import { redirect, fail } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'CUSTOMER') {
        throw redirect(302, '/login');
    }

    // Ambil data customer
    const customer = await db.user.findUnique({
        where: {
            id: session.id
        },
        include: {
            purchaseHistory: {
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                            sellingPrice: true,
                            unit: true
                        }
                    }
                },
                orderBy: {
                    lastOrdered: 'desc'
                },
                take: 10
            },
            customerOrders: {
                include: {
                    items: {
                        include: {
                            product: {
                                select: {
                                    name: true,
                                    unit: true
                                }
                            }
                        }
                    }
                },
                orderBy: {
                    createdAt: 'desc'
                },
                take: 10
            }
        }
    });

    // Ambil semua produk yang tersedia
    const products = await db.product.findMany({
        select: {
            id: true,
            name: true,
            sellingPrice: true,
            unit: true
        },
        orderBy: {
            name: 'asc'
        }
    });

    // Format purchase history
    const purchaseHistory = customer?.purchaseHistory.map(h => ({
        id: h.id,
        productId: h.product.id,
        productName: h.product.name,
        productPrice: h.product.sellingPrice,
        productUnit: h.product.unit,
        quantity: h.totalOrders,
        lastOrdered: h.lastOrdered
    })) || [];

    return {
        customer: {
            name: customer?.name,
            phoneNumber: customer?.phoneNumber,
            username: customer?.username,
            email: customer?.username
        },
        purchaseHistory,
        orders: customer?.customerOrders || [],
        products,
        stats: {
            totalOrders: customer?.customerOrders.length || 0,
            totalSpent: customer?.customerOrders.reduce((sum, o) => sum + o.totalAmount, 0) || 0,
            favoriteProducts: purchaseHistory.slice(0, 3)
        }
    };
};

export const actions: Actions = {
    addNewProduct: async ({ request, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'CUSTOMER') {
            throw redirect(302, '/login');
        }

        const formData = await request.formData();
        const productId = formData.get('productId') as string;
        const quantity = formData.get('quantity') as string;

        if (!productId || !quantity) {
            return fail(400, { error: 'Please select a product and quantity' });
        }

        try {
            const productIdNum = parseInt(productId);
            const quantityNum = parseInt(quantity);

            const product = await db.product.findUnique({
                where: { id: productIdNum }
            });

            if (!product) {
                return fail(404, { error: 'Product not found' });
            }

            const date = new Date();
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
            const orderNumber = `ORD/${year}${month}${day}/${random}`;

            await db.order.create({
                data: {
                    orderNumber,
                    customerId: session.id,
                    totalAmount: product.sellingPrice * quantityNum,
                    status: 'PENDING',
                    items: {
                        create: {
                            productId: productIdNum,
                            quantity: quantityNum,
                            price: product.sellingPrice,
                            subtotal: product.sellingPrice * quantityNum
                        }
                    }
                }
            });

            const existingHistory = await db.customerHistory.findUnique({
                where: {
                    customerId_productId: {
                        customerId: session.id,
                        productId: productIdNum
                    }
                }
            });

            if (existingHistory) {
                await db.customerHistory.update({
                    where: { id: existingHistory.id },
                    data: {
                        lastOrdered: new Date(),
                        totalOrders: quantityNum,
                        lastPrice: product.sellingPrice
                    }
                });
            } else {
                await db.customerHistory.create({
                    data: {
                        customerId: session.id,
                        productId: productIdNum,
                        lastOrdered: new Date(),
                        totalOrders: quantityNum,
                        lastPrice: product.sellingPrice
                    }
                });
            }

            return { 
                success: true, 
                message: 'Product added successfully!' 
            };

        } catch (error) {
            console.error('Error adding product:', error);
            return fail(500, { error: 'Failed to add product' });
        }
    },

    addToOrder: async ({ request, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'CUSTOMER') {
            throw redirect(302, '/login');
        }

        const formData = await request.formData();
        const historyId = formData.get('historyId') as string;
        const addQuantity = formData.get('addQuantity') as string;

        if (!historyId || !addQuantity) {
            return fail(400, { error: 'Invalid request' });
        }

        try {
            const history = await db.customerHistory.findUnique({
                where: { id: parseInt(historyId) },
                include: { product: true }
            });

            if (!history) {
                return fail(404, { error: 'History not found' });
            }

            const addQty = parseInt(addQuantity);
            
            const date = new Date();
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
            const orderNumber = `ORD/${year}${month}${day}/${random}`;

            await db.order.create({
                data: {
                    orderNumber,
                    customerId: session.id,
                    totalAmount: history.product.sellingPrice * addQty,
                    status: 'PENDING',
                    items: {
                        create: {
                            productId: history.product.id,
                            quantity: addQty,
                            price: history.product.sellingPrice,
                            subtotal: history.product.sellingPrice * addQty
                        }
                    }
                }
            });

            await db.customerHistory.update({
                where: { id: history.id },
                data: {
                    lastOrdered: new Date(),
                    totalOrders: addQty,
                    lastPrice: history.product.sellingPrice
                }
            });

            return { 
                success: true, 
                message: 'Order added successfully!' 
            };

        } catch (error) {
            console.error('Error adding to order:', error);
            return fail(500, { error: 'Failed to add to order' });
        }
    },

    addMultipleToCart: async ({ request, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'CUSTOMER') {
            throw redirect(302, '/login');
        }

        const formData = await request.formData();
        const itemsJson = formData.get('items') as string;
        
        if (!itemsJson) {
            return fail(400, { error: 'No items selected' });
        }

        try {
            const items = JSON.parse(itemsJson);
            
            const date = new Date();
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
            const orderNumber = `ORD/${year}${month}${day}/${random}`;

            let totalAmount = 0;
            const orderItems = [];

            for (const item of items) {
                const product = await db.product.findUnique({
                    where: { id: item.productId }
                });

                if (product) {
                    const subtotal = product.sellingPrice * item.quantity;
                    totalAmount += subtotal;

                    orderItems.push({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: product.sellingPrice,
                        subtotal
                    });

                    const existingHistory = await db.customerHistory.findUnique({
                        where: {
                            customerId_productId: {
                                customerId: session.id,
                                productId: item.productId
                            }
                        }
                    });

                    if (existingHistory) {
                        await db.customerHistory.update({
                            where: { id: existingHistory.id },
                            data: {
                                lastOrdered: new Date(),
                                totalOrders: item.quantity,
                                lastPrice: product.sellingPrice
                            }
                        });
                    } else {
                        await db.customerHistory.create({
                            data: {
                                customerId: session.id,
                                productId: item.productId,
                                lastOrdered: new Date(),
                                totalOrders: item.quantity,
                                lastPrice: product.sellingPrice
                            }
                        });
                    }
                }
            }

            await db.order.create({
                data: {
                    orderNumber,
                    customerId: session.id,
                    totalAmount,
                    items: {
                        create: orderItems
                    },
                    status: 'PENDING'
                }
            });

            return { 
                success: true, 
                message: 'Order placed successfully!' 
            };

        } catch (error) {
            console.error('Error placing order:', error);
            return fail(500, { error: 'Failed to place order' });
        }
    }
};