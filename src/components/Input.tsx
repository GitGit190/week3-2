import { TextField } from '@radix-ui/themes'
import type { ComponentProps } from 'react'

export default function Input({ className, ...props }: ComponentProps<typeof TextField.Root>) {
  return <TextField.Root {...props} variant="surface" className={`field app-input ${className ?? ''}`} />
}
