import { z } from 'zod'

export const createQuestionSchema = z.object({
  title: z.string().min(1, '请输入标题').min(5, '标题至少5个字符').max(100, '标题最多100个字符'),
  content: z.string().min(1, '请输入内容').min(20, '内容至少20个字符').max(5000, '内容最多5000个字符'),
})

export const updateQuestionSchema = z.object({
  title: z.string().min(5, '标题至少5个字符').max(100, '标题最多100个字符').optional(),
  content: z.string().min(20, '内容至少20个字符').max(5000, '内容最多5000个字符').optional(),
})

export type CreateQuestionFormData = z.infer<typeof createQuestionSchema>
export type UpdateQuestionFormData = z.infer<typeof updateQuestionSchema>
