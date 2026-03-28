import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db';
import { redirect, fail } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params, locals }) => {
    const session = locals.session;
    if (!session || session.role !== 'SUPPLIER') {
        throw redirect(302, '/login');
    }

    const orderId = parseInt(params.id);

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
                            id: true,
                            name: true,
                            supplierPrice: true,
                            unit: true,
                            description: true
                        }
                    }
                }
            }
        }
    });

    if (!order) {
        throw redirect(302, '/supplier/orders');
    }

    return { order };
};

export const actions: Actions = {
    // Submit all confirmations at once
    submitConfirmations: async ({ request, params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'SUPPLIER') {
            throw redirect(302, '/login');
        }

        const orderId = parseInt(params.id);
        const formData = await request.formData();
        
        try {
            // Get all items
            const items = await db.orderItem.findMany({
                where: { orderId }
            });

            // Process each item from form data
            for (const item of items) {
                const status = formData.get(`status_${item.id}`) as string;
                const confirmedQuantity = parseInt(formData.get(`quantity_${item.id}`) as string);
                const notes = formData.get(`notes_${item.id}`) as string;

                if (status) {
                    await db.orderItem.update({
                        where: { id: item.id },
                        data: {
                            confirmationStatus: status as any,
                            confirmedQuantity: status === 'CONFIRMED_READY' ? item.quantity : 
                                            status === 'CONFIRMED_NOT_READY' ? 0 : confirmedQuantity,
                            supplierNotes: notes || null,
                            confirmedAt: new Date()
                        }
                    });
                }
            }

            // Update order status
            await db.order.update({
                where: { id: orderId },
                data: { status: 'SUPPLIER_CONFIRMED' }
            });

            await db.adminAction.create({
                data: {
                    actionType: 'SUPPLIER_CONFIRM',
                    description: `All items confirmed by supplier`,
                    adminId: session.id,
                    orderId: orderId
                }
            });

            return { success: true, message: 'All items confirmed successfully!' };
        } catch (error) {
            console.error('Error submitting confirmations:', error);
            return fail(500, { error: 'Failed to submit confirmations' });
        }
    },

    // Confirm all as ready
    confirmAllReady: async ({ params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'SUPPLIER') {
            throw redirect(302, '/login');
        }

        const orderId = parseInt(params.id);

        try {
            const items = await db.orderItem.findMany({
                where: { orderId }
            });

            for (const item of items) {
                await db.orderItem.update({
                    where: { id: item.id },
                    data: {
                        confirmationStatus: 'CONFIRMED_READY',
                        confirmedQuantity: item.quantity,
                        confirmedAt: new Date(),
                        supplierNotes: null
                    }
                });
            }

            await db.order.update({
                where: { id: orderId },
                data: { status: 'SUPPLIER_CONFIRMED' }
            });

            await db.adminAction.create({
                data: {
                    actionType: 'SUPPLIER_CONFIRM',
                    description: `All items confirmed as ready by supplier`,
                    adminId: session.id,
                    orderId: orderId
                }
            });

            return { success: true, message: 'All items confirmed as ready!' };
        } catch (error) {
            console.error('Error:', error);
            return fail(500, { error: 'Failed to confirm all items' });
        }
    }
};