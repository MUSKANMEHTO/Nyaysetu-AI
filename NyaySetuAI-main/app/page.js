'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Scale, Shield, Clock, Users, Zap, CheckCircle2, Star, Sparkles } from 'lucide-react'
import Navbar from '@/components/Navbar'
import LawyerCard from '@/components/LawyerCard'
import { Button } from '@/components/ui/button'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'

export default function Home() {
  const [lawyers, setLawyers] = useState([])
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' }, [Autoplay({ delay: 4000 })])

  useEffect(() => {
    // Fetch top lawyers for carousel
    const fetchLawyers = async () => {
      try {
        const res = await fetch('/api/lawyers')
        if (res.ok) {
          const data = await res.json()
          setLawyers(data.lawyers || [])
        }
      } catch (err) {
        console.error('Failed to fetch lawyers', err)
      }
    }
    fetchLawyers()
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-accent/30 overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-accent/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Legal Justice</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-primary mb-6 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-100">
            Justice Accessible <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary animate-gradient bg-300%">
              To Everyone
            </span>
          </h1>

          <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600 mb-10 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200">
            AI-powered legal guidance that makes the law accessible to everyone. Get instant answers, connect with verified lawyers, and generate legal documents in minutes.          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-7 duration-700 delay-300">
            <Link href="#lawyers">
              <Button size="lg" className="rounded-full px-8 py-6 text-lg bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 hover:shadow-xl hover:scale-105 transition-all duration-300">
                Get Legal Help <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button size="lg" variant="outline" className="rounded-full px-8 py-6 text-lg border-2 border-gray-200 hover:border-accent hover:text-accent hover:bg-accent/5 transition-all duration-300">
                I am a Lawyer
              </Button>
            </Link>
          </div>

          {/* Stats / Trust Indicators */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-gray-200 pt-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500">
            {[
              { label: 'Active Lawyers', value: '500+' },
              { label: 'Cases Resolved', value: '2k+' },
              { label: 'AI Consultations', value: '50k+' },
              { label: 'User Rating', value: '4.9/5' },
            ].map((stat, i) => (
              <div key={i}>
                <p className="text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-gray-500 uppercase tracking-wider font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-primary mb-4">Why Choose NyayaSetu?</h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-lg">We combine cutting-edge AI technology with a vast network of legal professionals to provide unparalleled service.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Scale className="w-10 h-10 text-accent" />,
                title: "Expert Legal Network",
                desc: "Access a curated network of verified lawyers across various specializations and cities.",
              },
              {
                icon: <Zap className="w-10 h-10 text-accent" />,
                title: "AI Legal Assistant",
                desc: "Get instant answers to your legal queries 24/7 with our advanced Gemini-powered AI.",
              },
              {
                icon: <Shield className="w-10 h-10 text-accent" />,
                title: "Secure & Confidential",
                desc: "Your data and case details are protected with enterprise-grade security and privacy.",
              },
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-3xl bg-gray-50 border border-transparent hover:border-accent/20 hover:bg-white hover:shadow-xl hover:shadow-accent/5 transition-all duration-300">
                <div className="w-16 h-16 rounded-2xl bg-white border border-gray-100 flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold text-primary mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lawyer Carousel Section */}
      <section id="lawyers" className="py-24 bg-slate-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-primary mb-2">Detailed Lawyer Profiles</h2>
              <p className="text-gray-600">Browse some of the top legal minds on our platform.</p>
            </div>
            <div className="hidden md:flex gap-2">
              <Button variant="outline" size="icon" onClick={() => emblaApi?.scrollPrev()} className="rounded-full">
                <ArrowRight className="w-4 h-4 rotate-180" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => emblaApi?.scrollNext()} className="rounded-full">
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div ref={emblaRef} className="overflow-hidden -mx-4 px-4 py-8">
            <div className="flex gap-6">
              {lawyers.length > 0 ? (
                lawyers.map((lawyer) => (
                  <div key={lawyer._id} className="flex-[0_0_100%] md:flex-[0_0_50%] lg:flex-[0_0_33.333%] min-w-0 pl-4">
                    <LawyerCard lawyer={lawyer} />
                  </div>
                ))
              ) : (
                // Skeleton or Placeholder
                [1, 2, 3].map((i) => (
                  <div key={i} className="flex-[0_0_100%] md:flex-[0_0_50%] lg:flex-[0_0_33.333%] min-w-0 pl-4">
                    <div className="h-[250px] bg-white rounded-3xl animate-pulse border border-gray-100 shadow-sm p-6">
                      <div className="h-6 w-1/3 bg-gray-200 rounded mb-4"></div>
                      <div className="h-4 w-2/3 bg-gray-100 rounded mb-2"></div>
                      <div className="h-4 w-1/2 bg-gray-100 rounded"></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link href="/consumer">
              <Button variant="link" className="text-accent text-lg">View All Lawyers <ArrowRight className="ml-2 w-4 h-4" /></Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-full opacity-10">
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
          </svg>
        </div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to Find Your Solution?</h2>
          <p className="text-xl text-gray-300 mb-10">Join thousands of others who have found legal clarity with NyayaSetu.</p>
          <Link href="/sign-up">
            <Button size="lg" className="rounded-full px-10 py-7 text-xl bg-accent hover:bg-accent/90 text-primary font-bold shadow-2xl hover:scale-105 transition-transform">
              Join NyayaSetu Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary text-gray-400 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4 text-white">
              <Scale className="h-8 w-8 text-accent" />
              <span className="text-2xl font-bold">NyayaSetu</span>
            </div>
            <p className="max-w-sm">Bridging the gap between citizens and legal justice through technology and expert connection.</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Platform</h4>
            <ul className="space-y-2">
              <li><Link href="/consumer" className="hover:text-accent transition-colors">Find a Lawyer</Link></li>
              <li><Link href="/consumer" className="hover:text-accent transition-colors">AI Assistant</Link></li>
              <li><Link href="/lawyer" className="hover:text-accent transition-colors">For Lawyers</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Company</h4>
            <ul className="space-y-2">
              <li><Link href="#" className="hover:text-accent transition-colors">About Us</Link></li>
              <li><Link href="#" className="hover:text-accent transition-colors">Contact</Link></li>
              <li><Link href="#" className="hover:text-accent transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-gray-800 text-center text-sm">
          © {new Date().getFullYear()} NyayaSetu. All rights reserved. | Designed with 💛 for Justice


        </div>
      </footer>
    </div>
  )
}
