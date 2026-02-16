'use client'

import { MapPin, Briefcase, Clock, Star } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

export default function LawyerCard({ lawyer, onContact }) {
  const { isSignedIn } = useAuth()
  const router = useRouter()

  const handleContact = () => {
    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }
    if (onContact) {
      onContact(lawyer)
    }
  }

  return (
    <Card className="border border-gray-200 hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-bold text-[#0F172A] text-lg">{lawyer.name}</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <MapPin className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-sm text-gray-500">{lawyer.city}</span>
            </div>
          </div>
          <Badge className="bg-[#C9A227]/10 text-[#C9A227] border-[#C9A227]/20 hover:bg-[#C9A227]/20">
            {lawyer.specialization}
          </Badge>
        </div>

        <div className="flex items-center gap-4 mb-3 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            <span>{lawyer.experience} yrs exp</span>
          </div>
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 text-[#C9A227]" />
            <span>Available</span>
          </div>
        </div>

        {lawyer.bio && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">{lawyer.bio}</p>
        )}

        <Button
          onClick={handleContact}
          className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white"
          size="sm"
        >
          <Briefcase className="h-4 w-4 mr-2" />
          Contact Lawyer
        </Button>
      </CardContent>
    </Card>
  )
}
