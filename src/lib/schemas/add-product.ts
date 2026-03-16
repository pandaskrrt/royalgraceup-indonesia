import { z } from 'zod'

const AddProductSchema = z.object({
	name: z.string().min(1, 'Nama produk wajib diisi!'),
	price: z.number().or(z.string()).refine(val => Number(val) > 0, 'Harga harus lebih dari 0!'),
	unit: z.string().min(1, 'Unit wajib diisi!'),
	description: z.string().optional()
})

export default AddProductSchema