export interface AnswerListItem {
  id: number
  content: string
  author: {
    id: number
    username: string
    avatar: string | null
  }
  votes: number
  isAccepted: boolean
  createdAt: string
}

export interface CreateAnswerRequest {
  content: string
}
