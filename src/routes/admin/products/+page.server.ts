import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';

export const load: PageServerLoad = async ({ locals, url }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }

    const products = await db.product.findMany({
        orderBy: {
            name: 'asc'
        }
    });

    if (url.searchParams.has('data')) {
        return { products };
    }

    return {
        products
    };
};

export const actions: Actions = {
    add: async ({ request, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const formData = await request.formData();
        const name = formData.get('name') as string;
        const price = formData.get('price') as string;
        const unit = formData.get('unit') as string;

        if (!name || !price || !unit) {
            return fail(400, { 
                error: 'All fields are required!',
                addError: true
            });
        }

        try {
            const priceNum = parseFloat(price);
            
            await db.product.create({
                data: {
                    name,
                    price: priceNum,
                    unit
                }
            });

            return { 
                addSuccess: true, 
                message: 'Product added successfully!' 
            };

        } catch (error) {
            console.error('Error adding product:', error);
            return fail(500, { 
                error: 'Failed to add product',
                addError: true
            });
        }
    },

    edit: async ({ request, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const formData = await request.formData();
        const id = formData.get('id') as string;
        const name = formData.get('name') as string;
        const price = formData.get('price') as string;
        const unit = formData.get('unit') as string;

        if (!id || !name || !price || !unit) {
            return fail(400, { 
                error: 'All fields are required!',
                editError: true
            });
        }

        try {
            const priceNum = parseFloat(price);
            const idNum = parseInt(id); // Konversi ke integer
            
            await db.product.update({
                where: { id: idNum },
                data: {
                    name,
                    price: priceNum,
                    unit
                }
            });

            return { 
                editSuccess: true, 
                message: 'Product updated successfully!' 
            };

        } catch (error) {
            console.error('Error updating product:', error);
            return fail(500, { 
                error: 'Failed to update product',
                editError: true
            });
        }
    },

    delete: async ({ request, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'ADMIN') {
            throw redirect(302, '/login');
        }

        const formData = await request.formData();
        const id = formData.get('id') as string;

        if (!id) {
            return fail(400, { 
                error: 'Product ID is required!',
                deleteError: true
            });
        }

        try {
            const idNum = parseInt(id); // Konversi ke integer
            
            await db.product.delete({
                where: { id: idNum }
            });

            return { 
                deleteSuccess: true, 
                message: 'Product deleted successfully!' 
            };

        } catch (error) {
            console.error('Error deleting product:', error);
            return fail(500, { 
                error: 'Failed to delete product',
                deleteError: true
            });
        }
    }
};