'use client'

import { UserButton, useUser } from '@clerk/nextjs'
import { Scale, Home, LayoutDashboard, Menu, X, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

export default function Navbar() {
  const { user, isLoaded, isSignedIn } = useUser()
  const role = user?.publicMetadata?.role
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const dashboardLink = role === 'lawyer' ? '/lawyer' : '/consumer'

  const navLinks = [
    { name: 'Features', href: '/#features' },
    { name: 'Top Lawyers', href: '/#lawyers' },
    { name: 'About', href: '#' },
  ]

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
              <span className="text-xl font-bold text-primary">NyayaSetu</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-gray-600 hover:text-primary transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {isLoaded && isSignedIn ? (
              <>
                <Link href={dashboardLink}>
                  <Button className="rounded-full bg-primary hover:bg-primary/90 text-white px-6">
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    Dashboard
                  </Button>
                </Link>
                <UserButton
                  afterSignOutUrl="/"
                  appearance={{
                    elements: {
                      avatarBox: "w-9 h-9 border border-gray-200"
                    }
                  }}
                />
              </>
            ) : (
              <>
                <Link href="/sign-in">
                  <Button variant="ghost" className="text-gray-600 hover:text-black">
                    Log In
                  </Button>
                </Link>
                <Link href="/sign-up">
                  <Button className="rounded-full bg-accent hover:bg-accent/90 text-white font-bold px-6">
                    Get Started <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 p-4 space-y-4 shadow-lg absolute w-full">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-sm font-medium text-gray-600 hover:text-primary py-2"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-4 border-t border-gray-100 flex flex-col gap-3">
            {isLoaded && isSignedIn ? (
              <>
                <Link href={dashboardLink} onClick={() => setIsMobileMenuOpen(false)}>
                  <Button className="w-full justify-center rounded-xl bg-primary hover:bg-primary/90 text-white">
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    Go to Dashboard
                  </Button>
                </Link>
                <div className="flex justify-center">
                  <UserButton afterSignOutUrl="/" />
                </div>
              </>
            ) : (
              <>
                <Link href="/sign-in" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full justify-center rounded-xl">
                    Log In
                  </Button>
                </Link>
                <Link href="/sign-up" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button className="w-full justify-center rounded-xl bg-accent text-primary font-bold">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
