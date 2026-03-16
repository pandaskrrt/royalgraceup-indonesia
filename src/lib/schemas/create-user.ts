import { z } from 'zod'

export const CreateUser = z.object({
	name: z.string().min(1, 'Nama wajib diisi!'),
	phoneNumber: z.string().min(1, 'Nomor telepon wajib diisi!'),
	password: z.string().min(1, 'Password wajib diisi!'),
	lastOrder: z.object({
		productId: z.string().min(1, 'Produk wajib dipilih!'),
		quantity: z.number().or(z.string()).refine(val => Number(val) > 0, 'Jumlah harus lebih dari 0!')
	}).optional()
})

export default CreateUser