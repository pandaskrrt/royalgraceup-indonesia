import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { hash } from '@node-rs/argon2';
import { db } from '$lib/server/db';

export const load: PageServerLoad = async ({ locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }
    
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
    
    return { products };
};

export const actions: Actions = {
    default: async ({ request, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }
        
        const formData = await request.formData();
        
        // Ambil data dasar
        const name = formData.get('name') as string;
        const phoneNumber = formData.get('phoneNumber') as string;
        const username = formData.get('username') as string;
        const password = formData.get('password') as string;
        const address = formData.get('address') as string;
        const hasLastOrders = formData.get('hasLastOrders') === 'on';
        
        // Validasi dasar
        if (!name || !phoneNumber || !username || !password) {
            return fail(400, { 
                error: 'Name, phone number, username and password are required!',
                name, phoneNumber, username, address
            });
        }
        
        try {
            // Cek nomor telepon
            const existingUser = await db.user.findUnique({
                where: { phoneNumber }
            });
            
            if (existingUser) {
                return fail(400, { 
                    error: 'Phone number already registered!',
                    name, phoneNumber, username, address
                });
            }
            
            // Cek username
            const existingUsername = await db.user.findUnique({
                where: { username }
            });
            
            if (existingUsername) {
                return fail(400, { 
                    error: 'Username already taken! Please choose another one.',
                    name, phoneNumber, username, address
                });
            }
            
            // Hash password
            const hashedPassword = await hash(password, {
                memoryCost: 19456,
                timeCost: 2,
                outputLen: 32,
                parallelism: 1
            });
            
            // Buat user dengan address
            const newUser = await db.user.create({
                data: {
                    name,
                    phoneNumber,
                    username,
                    password: hashedPassword,
                    address: address || null,
                    role: 'CUSTOMER'
                }
            });
            
            // Proses multiple last orders
            if (hasLastOrders) {
                const productIds = formData.getAll('productId[]') as string[];
                const quantities = formData.getAll('quantity[]') as string[];
                
                // Buat array order items
                const orderItems = [];
                for (let i = 0; i < productIds.length; i++) {
                    if (productIds[i] && quantities[i]) {
                        orderItems.push({
                            productId: parseInt(productIds[i]),
                            quantity: parseInt(quantities[i])
                        });
                    }
                }
                
                // Simpan ke database
                for (const item of orderItems) {
                    const product = await db.product.findUnique({
                        where: { id: item.productId }
                    });
                    
                    if (product) {
                        await db.customerHistory.create({
                            data: {
                                customerId: newUser.id,
                                productId: item.productId,
                                lastOrdered: new Date(),
                                totalOrders: item.quantity,
                                lastPrice: product.sellingPrice,
                                notes: `Initial order - Quantity: ${item.quantity}`
                            }
                        });
                    }
                }
            }
            
            return { 
                success: true, 
                message: 'Customer added successfully!' 
            };
            
        } catch (error) {
            console.error('Error:', error);
            return fail(500, { 
                error: 'Failed to add customer',
                name, phoneNumber, username, address
            });
        }
    }
};