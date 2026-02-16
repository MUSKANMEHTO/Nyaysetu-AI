import { SignUp } from '@clerk/nextjs'
import { Scale } from 'lucide-react'
import Link from 'next/link'

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] flex flex-col items-center justify-center p-4">
      <Link href="/" className="flex items-center gap-2 mb-8">
        <Scale className="h-8 w-8 text-[#C9A227]" />
        <span className="text-2xl font-bold text-white">NyaySetu</span>
      </Link>
      <SignUp
        appearance={{
          elements: {
            rootBox: 'w-full max-w-md',
            card: 'bg-white shadow-2xl rounded-2xl',
            headerTitle: 'text-[#0F172A] font-bold',
            headerSubtitle: 'text-gray-500',
            formButtonPrimary: 'bg-[#C9A227] hover:bg-[#A88520] text-white',
            footerActionLink: 'text-[#C9A227] hover:text-[#A88520]',
          },
        }}
      />
    </div>
  )
}
