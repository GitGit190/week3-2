export interface UserAddress {
  address: string
  city: string
  state: string
  stateCode: string
  postalCode: string
  coordinates: { lat: number; lng: number }
  country: string
}

export interface UserCompany {
  department: string
  name: string
  title: string
  address: UserAddress
}

export interface UserBank {
  cardExpire: string
  cardNumber: string
  cardType: string
  currency: string
  iban: string
}

export type UserRole = 'admin' | 'moderator' | 'user'

export interface User {
  id: number
  firstName: string
  lastName: string
  maidenName: string
  age: number
  gender: string
  email: string
  phone: string
  username: string
  password: string
  birthDate: string
  image: string
  bloodGroup: string
  height: number
  weight: number
  eyeColor: string
  hair: { color: string; type: string }
  ip: string
  address: UserAddress
  macAddress: string
  university: string
  bank: UserBank
  company: UserCompany
  ein: string
  ssn: string
  userAgent: string
  crypto: { coin: string; wallet: string; network: string }
  role: UserRole
}

export interface UsersResponse<T = User> {
  users: T[]
  total: number
  skip: number
  limit: number
}

export type UserInput = Pick<User, 'firstName' | 'lastName' | 'age' | 'gender' | 'email' | 'phone' | 'username' | 'role'> & {
  address?: Partial<UserAddress>
  company?: Partial<UserCompany>
}

export type UserListItem = UserInput & Pick<User, 'id'> & Partial<Pick<User, 'image'>>

export interface UserChanges {
  added: UserListItem[]
  updated: Record<number, UserListItem>
  removed: number[]
}

export type UserProfile = UserListItem & Partial<Pick<User,
  'maidenName' | 'birthDate' | 'bloodGroup' | 'height' | 'weight' | 'eyeColor' | 'hair' | 'university' | 'bank'
>>

export type UserTableRow = Pick<UserProfile, 'id'> & Partial<UserProfile>
