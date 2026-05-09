import { z } from 'zod'

export const updateProfileSchema = z.object({
  username: z.string().min(3, '用户名至少3个字符').max(50, '用户名最多50个字符'),
})

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>
