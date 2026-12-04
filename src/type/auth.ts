export interface LoginResponse {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  gender: string
  image: string
  accessToken: string
  refreshToken: string
}

export interface SignupResponse {
  id: number
  firstName: string
  lastName: string
  email: string
}
