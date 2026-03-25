import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db';
import { redirect, fail } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals, url }) => {
    const session = locals.session;
    if (!session || session.role !== 'ADMIN') {
        throw redirect(302, '/login');
    }

    const products = await db.product.findMany({
        select: {
            id: true,
            name: true,
            supplierPrice: true,
            sellingPrice: true,
            unit: true
        },
        orderBy: {
            name: 'asc'
        }
    });

    console.log('Products loaded:', products); // Debug: cek data dari database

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
        const supplierPrice = formData.get('supplierPrice') as string;
        const sellingPrice = formData.get('sellingPrice') as string;
        const unit = formData.get('unit') as string;

        console.log('Form data:', { name, supplierPrice, sellingPrice, unit }); // Debug

        if (!name || !supplierPrice || !sellingPrice || !unit) {
            return fail(400, { 
                error: 'All fields are required!',
                addError: true
            });
        }

        try {
            const supplierPriceNum = parseFloat(supplierPrice);
            const sellingPriceNum = parseFloat(sellingPrice);
            
            const newProduct = await db.product.create({
                data: {
                    name,
                    supplierPrice: supplierPriceNum,
                    sellingPrice: sellingPriceNum,
                    unit
                }
            });

            console.log('Product created:', newProduct); // Debug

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
        const supplierPrice = formData.get('supplierPrice') as string;
        const sellingPrice = formData.get('sellingPrice') as string;
        const unit = formData.get('unit') as string;

        if (!id || !name || !supplierPrice || !sellingPrice || !unit) {
            return fail(400, { 
                error: 'All fields are required!',
                editError: true
            });
        }

        try {
            const supplierPriceNum = parseFloat(supplierPrice);
            const sellingPriceNum = parseFloat(sellingPrice);
            const idNum = parseInt(id);
            
            const updatedProduct = await db.product.update({
                where: { id: idNum },
                data: {
                    name,
                    supplierPrice: supplierPriceNum,
                    sellingPrice: sellingPriceNum,
                    unit
                }
            });

            console.log('Product updated:', updatedProduct); // Debug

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
            const idNum = parseInt(id);
            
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