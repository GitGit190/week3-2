import axios from 'axios'

const instance = axios.create({
  baseURL: import.meta.env.VITE_DUMMYJSON_URL || 'https://dummyjson.com',
  timeout: 15000,
})

export default instance
