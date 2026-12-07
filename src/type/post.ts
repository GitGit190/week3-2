import type { User } from './user'

export type PostAuthor = Pick<User, 'id' | 'firstName' | 'lastName' | 'username'> & Partial<Pick<User, 'image'>>

export interface Post {
  id: number
  title: string
  body: string
  tags: string[]
  reactions: { likes: number; dislikes: number }
  views: number
  userId: number
}

export interface PostsResponse {
  posts: Post[]
  total: number
  skip: number
  limit: number
}

export interface PostComment {
  id: number
  body: string
  postId: number
  likes: number
  user: { id: number; username: string; fullName: string }
}

export interface PostCommentsResponse {
  comments: PostComment[]
  total: number
  skip: number
  limit: number
}
