import { z } from 'zod'

// Schema untuk item product dalam last order
const LastOrderItemSchema = z.object({
    productId: z.string().min(1, 'Produk wajib dipilih!'),
    quantity: z.number().or(z.string()).refine(val => Number(val) > 0, 'Jumlah harus lebih dari 0!')
})

export const CreateUser = z.object({
    name: z.string().min(1, 'Nama wajib diisi!'),
    phoneNumber: z.string().min(1, 'Nomor telepon wajib diisi!'),
    password: z.string().min(1, 'Password wajib diisi!'),
    lastOrders: z.array(LastOrderItemSchema).optional().default([])
})

export type CreateUserInput = z.infer<typeof CreateUser>
export type LastOrderItemInput = z.infer<typeof LastOrderItemSchema>
export default CreateUser