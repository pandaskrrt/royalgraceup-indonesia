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
                            price: true,
                            unit: true
                        }
                    }
                },
                orderBy: {
                    lastOrdered: 'desc'
                },
                take: 10 // Ambil 10 history terakhir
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
            price: true,
            unit: true
        },
        orderBy: {
            name: 'asc'
        }
    });

    // Format purchase history - ini adalah LAST ORDER (riwayat terakhir)
    const purchaseHistory = customer?.purchaseHistory.map(h => ({
        id: h.id,
        productId: h.product.id,
        productName: h.product.name,
        productPrice: h.product.price,
        productUnit: h.product.unit,
        quantity: h.totalOrders, // Ini adalah quantity terakhir yang dibeli
        lastOrdered: h.lastOrdered
    })) || [];

    return {
        customer: {
            name: customer?.name,
            phoneNumber: customer?.phoneNumber,
            username: customer?.username,
            email: customer?.username
        },
        purchaseHistory, // INI LAST ORDER - RIWAYAT TERAKHIR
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
    // Add new product - UPDATE last order (bukan menambah)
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

            // Get product details
            const product = await db.product.findUnique({
                where: { id: productIdNum }
            });

            if (!product) {
                return fail(404, { error: 'Product not found' });
            }

            // Generate order number
            const date = new Date();
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
            const orderNumber = `ORD/${year}${month}${day}/${random}`;

            // Create order
            await db.order.create({
                data: {
                    orderNumber,
                    customerId: session.id,
                    totalAmount: product.price * quantityNum,
                    status: 'PENDING',
                    items: {
                        create: {
                            productId: productIdNum,
                            quantity: quantityNum,
                            price: product.price,
                            subtotal: product.price * quantityNum
                        }
                    }
                }
            });

            // UPDATE last order - BUKAN MENAMBAH
            // Cek apakah produk sudah pernah dibeli
            const existingHistory = await db.customerHistory.findUnique({
                where: {
                    customerId_productId: {
                        customerId: session.id,
                        productId: productIdNum
                    }
                }
            });

            if (existingHistory) {
                // UPDATE data yang ada dengan quantity BARU (bukan ditambah)
                await db.customerHistory.update({
                    where: { id: existingHistory.id },
                    data: {
                        lastOrdered: new Date(),
                        totalOrders: quantityNum, // INI DIGANTI, BUKAN DITAMBAH!
                        lastPrice: product.price
                    }
                });
            } else {
                // CREATE baru jika belum pernah
                await db.customerHistory.create({
                    data: {
                        customerId: session.id,
                        productId: productIdNum,
                        lastOrdered: new Date(),
                        totalOrders: quantityNum,
                        lastPrice: product.price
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

    // Add to existing order - UPDATE last order dengan quantity baru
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
            
            // Generate order number
            const date = new Date();
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
            const orderNumber = `ORD/${year}${month}${day}/${random}`;

            // Create new order
            await db.order.create({
                data: {
                    orderNumber,
                    customerId: session.id,
                    totalAmount: history.product.price * addQty,
                    status: 'PENDING',
                    items: {
                        create: {
                            productId: history.product.id,
                            quantity: addQty,
                            price: history.product.price,
                            subtotal: history.product.price * addQty
                        }
                    }
                }
            });

            // UPDATE history dengan quantity BARU (bukan ditambah)
            await db.customerHistory.update({
                where: { id: history.id },
                data: {
                    lastOrdered: new Date(),
                    totalOrders: addQty, // INI DIGANTI, BUKAN DITAMBAH!
                    lastPrice: history.product.price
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

    // Add multiple items - UPDATE each product's last order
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
            
            // Generate order number
            const date = new Date();
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
            const orderNumber = `ORD/${year}${month}${day}/${random}`;

            let totalAmount = 0;
            const orderItems = [];

            // Process each item
            for (const item of items) {
                const product = await db.product.findUnique({
                    where: { id: item.productId }
                });

                if (product) {
                    const subtotal = product.price * item.quantity;
                    totalAmount += subtotal;

                    orderItems.push({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: product.price,
                        subtotal
                    });

                    // UPDATE last order untuk setiap produk - BUKAN MENAMBAH
                    const existingHistory = await db.customerHistory.findUnique({
                        where: {
                            customerId_productId: {
                                customerId: session.id,
                                productId: item.productId
                            }
                        }
                    });

                    if (existingHistory) {
                        // UPDATE dengan quantity BARU
                        await db.customerHistory.update({
                            where: { id: existingHistory.id },
                            data: {
                                lastOrdered: new Date(),
                                totalOrders: item.quantity, // DIGANTI, BUKAN DITAMBAH!
                                lastPrice: product.price
                            }
                        });
                    } else {
                        // CREATE baru
                        await db.customerHistory.create({
                            data: {
                                customerId: session.id,
                                productId: item.productId,
                                lastOrdered: new Date(),
                                totalOrders: item.quantity,
                                lastPrice: product.price
                            }
                        });
                    }
                }
            }

            // Create the order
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