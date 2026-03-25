import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
    if (locals.session) {
        const role = locals.session.role;
        if (role === 'ADMIN') {
            throw redirect(302, '/admin');
        } else if (role === 'SUPPLIER') {
            throw redirect(302, '/supplier');
        } else if (role === 'CUSTOMER') {
            throw redirect(302, '/customer');
        }
    }
    
    throw redirect(302, '/login');
};