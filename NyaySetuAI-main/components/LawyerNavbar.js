'use client'

import { UserButton, useUser } from '@clerk/nextjs'
import { Scale } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function LawyerNavbar() {
    const { isLoaded, isSignedIn } = useUser()

    return (
        <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 fixed top-0 w-full z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                <Scale className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-xl font-bold text-primary">NyayaSetu Lawyer</span>
                        </Link>
                    </div>

                    {/* Right Side - User Profile */}
                    <div className="flex items-center gap-4">
                        {isLoaded && isSignedIn && (
                            <UserButton
                                afterSignOutUrl="/"
                                appearance={{
                                    elements: {
                                        avatarBox: "w-9 h-9 border border-gray-200"
                                    }
                                }}
                            />
                        )}
                        {/* Fallback if not signed in */}
                        {(!isLoaded || !isSignedIn) && (
                            <Link href="/sign-in">
                                <Button variant="ghost" size="sm">Sign In</Button>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}
