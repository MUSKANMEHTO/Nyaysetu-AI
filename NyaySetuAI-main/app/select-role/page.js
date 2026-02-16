'use client'

import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Scale, User, Briefcase, ArrowRight, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function SelectRolePage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [selectedRole, setSelectedRole] = useState(null)

  useEffect(() => {
    if (isLoaded && user) {
      const role = user.publicMetadata?.role
      if (role === 'consumer') router.push('/consumer')
      else if (role === 'lawyer') router.push('/lawyer')
    }
  }, [isLoaded, user, router])

  const handleSelectRole = async (role) => {
    setSelectedRole(role)
    setLoading(true)
    try {
      const res = await fetch('/api/set-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      })
      if (res.ok) {
        // Reload user data to get updated metadata
        await user.reload()
        router.push(role === 'consumer' ? '/consumer' : '/lawyer')
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to set role')
        setLoading(false)
      }
    } catch (err) {
      alert('Something went wrong')
      setLoading(false)
    }
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C9A227]" />
      </div>
    )
  }

  // If user already has a role, show loading while redirecting
  if (user?.publicMetadata?.role) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C9A227]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] flex flex-col items-center justify-center p-4">
      <div className="flex items-center gap-2 mb-8">
        <Scale className="h-8 w-8 text-[#C9A227]" />
        <span className="text-2xl font-bold text-white">NyaySetu</span>
      </div>

      <h1 className="text-3xl font-bold text-white mb-2">Welcome!</h1>
      <p className="text-gray-400 mb-10 text-center max-w-md">
        Choose how you'd like to use NyaySetu. This helps us personalize your experience.
      </p>

      <div className="grid md:grid-cols-2 gap-6 max-w-2xl w-full">
        <Card
          className={`cursor-pointer transition-all duration-200 hover:shadow-xl hover:-translate-y-1 border-2 ${
            selectedRole === 'consumer' ? 'border-[#C9A227] shadow-lg' : 'border-transparent'
          }`}
          onClick={() => !loading && handleSelectRole('consumer')}
        >
          <CardContent className="pt-8 pb-6 px-6 text-center">
            <div className="w-16 h-16 bg-[#C9A227]/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <User className="h-8 w-8 text-[#C9A227]" />
            </div>
            <h3 className="text-xl font-bold text-[#0F172A] mb-2">I Need Legal Help</h3>
            <p className="text-gray-500 text-sm mb-4">
              Ask AI for legal guidance, browse lawyers, and send case requests.
            </p>
            <Button
              className="bg-[#C9A227] hover:bg-[#A88520] text-white w-full"
              disabled={loading}
            >
              {loading && selectedRole === 'consumer' ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <ArrowRight className="h-4 w-4 mr-2" />
              )}
              Continue as Consumer
            </Button>
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer transition-all duration-200 hover:shadow-xl hover:-translate-y-1 border-2 ${
            selectedRole === 'lawyer' ? 'border-[#C9A227] shadow-lg' : 'border-transparent'
          }`}
          onClick={() => !loading && handleSelectRole('lawyer')}
        >
          <CardContent className="pt-8 pb-6 px-6 text-center">
            <div className="w-16 h-16 bg-[#0F172A]/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Briefcase className="h-8 w-8 text-[#0F172A]" />
            </div>
            <h3 className="text-xl font-bold text-[#0F172A] mb-2">I Am a Lawyer</h3>
            <p className="text-gray-500 text-sm mb-4">
              Set up your profile, receive case requests, and connect with clients.
            </p>
            <Button
              className="bg-[#0F172A] hover:bg-[#1E293B] text-white w-full"
              disabled={loading}
            >
              {loading && selectedRole === 'lawyer' ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <ArrowRight className="h-4 w-4 mr-2" />
              )}
              Continue as Lawyer
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
