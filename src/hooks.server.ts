import { SECRET_JWT_TOKEN } from '$env/static/private'
import { redirect, type Handle } from '@sveltejs/kit'
import jwt from 'jsonwebtoken'

export const handle: Handle = async ({ event, resolve }) => {
	const authToken = event.cookies.get('authToken')
	
	// Routes yang perlu proteksi
	const isAdminRoute = event.url.pathname.startsWith('/admin')
	const isSupplierRoute = event.url.pathname.startsWith('/supplier')
	const isCustomerRoute = event.url.pathname.startsWith('/customer')
	const isProtectedRoute = isAdminRoute || isSupplierRoute || isCustomerRoute

	if (!authToken) {
		event.locals.session = null
		if (isProtectedRoute) {
			throw redirect(302, `/login?callback=${event.url.pathname}`)
		}
		return resolve(event)
	}

	try {
		const verified = jwt.verify(authToken, SECRET_JWT_TOKEN) as {
			id: number           // number sesuai app.d.ts
			username: string
			role: 'ADMIN' | 'SUPPLIER' | 'CUSTOMER'
		}
		
		event.locals.session = verified

		// Redirect berdasarkan role jika akses route yang salah
		if (isAdminRoute && verified.role !== 'ADMIN') {
			if (verified.role === 'SUPPLIER') {
				throw redirect(302, '/supplier')
			} else if (verified.role === 'CUSTOMER') {
				throw redirect(302, '/customer')
			}
		}

		if (isSupplierRoute && verified.role !== 'SUPPLIER') {
			if (verified.role === 'ADMIN') {
				throw redirect(302, '/admin')
			} else if (verified.role === 'CUSTOMER') {
				throw redirect(302, '/customer')
			}
		}

		if (isCustomerRoute && verified.role !== 'CUSTOMER') {
			if (verified.role === 'ADMIN') {
				throw redirect(302, '/admin')
			} else if (verified.role === 'SUPPLIER') {
				throw redirect(302, '/supplier')
			}
		}

	} catch {
		event.cookies.delete('authToken', { path: '/' })
		event.locals.session = null

		if (isProtectedRoute) {
			throw redirect(302, `/login?callback=${event.url.pathname}`)
		}
	}

	// Jika sudah login dan mencoba akses login page
	if (event.locals.session && event.url.pathname.startsWith('/login')) {
		const role = event.locals.session.role
		if (role === 'ADMIN') {
			throw redirect(302, '/admin')
		} else if (role === 'SUPPLIER') {
			throw redirect(302, '/supplier')
		} else if (role === 'CUSTOMER') {
			throw redirect(302, '/customer')
		}
	}

	return resolve(event)
}