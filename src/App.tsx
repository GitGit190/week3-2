import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import router from '@/router/router'

export default function App() {
  return (
    <Suspense fallback={<div role="status" className="border border-5 border-brand border-b-transparent rounded-full w-10 h-10 animate-spin mx-auto my-10"></div>}>
      <RouterProvider router={router} />
    </Suspense>
  )
}
