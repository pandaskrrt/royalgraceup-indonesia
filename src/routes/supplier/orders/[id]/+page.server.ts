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
                            unit: true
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
    confirm: async ({ params, locals }) => {
        const session = locals.session;
        if (!session || session.role !== 'SUPPLIER') {
            throw redirect(302, '/login');
        }

        const orderId = parseInt(params.id);

        try {
            await db.order.update({
                where: { id: orderId },
                data: { 
                    status: 'SUPPLIER_CONFIRMED'
                }
            });

            await db.adminAction.create({
                data: {
                    actionType: 'SUPPLIER_CONFIRM',
                    description: `Order confirmed by supplier`,
                    adminId: session.id,
                    orderId: orderId
                }
            });

            return { success: true, message: 'Order confirmed successfully!' };
        } catch (error) {
            console.error('Error confirming order:', error);
            return fail(500, { error: 'Failed to confirm order' });
        }
    }
};