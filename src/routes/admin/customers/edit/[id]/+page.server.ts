import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { hash } from '@node-rs/argon2';

export const load: PageServerLoad = async ({ params, locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }

    // KONVERSI ID KE INTEGER!
    const customerId = parseInt(params.id);

    // Ambil data customer
    const customer = await db.user.findUnique({
        where: {
            id: customerId,
            role: 'CUSTOMER'
        }
    });

    if (!customer) {
        throw redirect(302, '/admin/customers');
    }

    return {
        customer: {
            id: customer.id,
            name: customer.name,
            phoneNumber: customer.phoneNumber,
            username: customer.username
        }
    };
};

export const actions: Actions = {
    default: async ({ request, params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        // KONVERSI ID KE INTEGER!
        const customerId = parseInt(params.id);
        const formData = await request.formData();

        const name = formData.get('name') as string;
        const phoneNumber = formData.get('phoneNumber') as string;
        const username = formData.get('username') as string;
        const password = formData.get('password') as string;

        if (!name || !phoneNumber || !username) {
            return fail(400, { 
                error: 'Name, phone number and username are required!',
                name, phoneNumber, username
            });
        }

        try {
            // Cek nomor telepon sudah dipakai customer lain
            const existingPhone = await db.user.findFirst({
                where: {
                    phoneNumber,
                    NOT: {
                        id: customerId
                    }
                }
            });

            if (existingPhone) {
                return fail(400, { 
                    error: 'Phone number already used by another customer!',
                    name, phoneNumber, username
                });
            }

            // Cek username sudah dipakai customer lain
            const existingUsername = await db.user.findFirst({
                where: {
                    username,
                    NOT: {
                        id: customerId
                    }
                }
            });

            if (existingUsername) {
                return fail(400, { 
                    error: 'Username already taken!',
                    name, phoneNumber, username
                });
            }

            // Siapkan data update
            const updateData: any = {
                name,
                phoneNumber,
                username
            };

            // Update password jika diisi
            if (password) {
                updateData.password = await hash(password, {
                    memoryCost: 19456,
                    timeCost: 2,
                    outputLen: 32,
                    parallelism: 1
                });
            }

            // Update customer dengan id INTEGER
            await db.user.update({
                where: { id: customerId },
                data: updateData
            });

            return { 
                success: true, 
                message: 'Customer updated successfully!' 
            };

        } catch (error) {
            console.error('Error updating customer:', error);
            return fail(500, { 
                error: 'Failed to update customer',
                name, phoneNumber, username
            });
        }
    }
};