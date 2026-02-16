'use client'

import { useState, useEffect } from 'react'
import { MessageSquare, Users, Search, Filter, X, FileText, Clock, CheckCircle2, XCircle, ChevronRight, Briefcase, Menu, Home, LogOut, Settings } from 'lucide-react'
import Navbar from '@/components/Navbar'
import ChatBox from '@/components/ChatBox'
import LawyerCard from '@/components/LawyerCard'
import ContactForm from '@/components/ContactForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useClerk, UserProfile } from '@clerk/nextjs'

export default function ConsumerDashboard({ userId, userName }) {
  const { signOut } = useClerk()
  const [activeTab, setActiveTab] = useState('ai-assistant')
  const [lawyers, setLawyers] = useState([])
  const [filteredLawyers, setFilteredLawyers] = useState([])
  const [myCases, setMyCases] = useState([])
  const [selectedLawyer, setSelectedLawyer] = useState(null)
  const [contactDialogOpen, setContactDialogOpen] = useState(false)
  const [searchCity, setSearchCity] = useState('')
  const [searchSpec, setSearchSpec] = useState('')
  const [loadingLawyers, setLoadingLawyers] = useState(false)
  const [loadingCases, setLoadingCases] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const fetchLawyers = async () => {
    setLoadingLawyers(true)
    try {
      const params = new URLSearchParams()
      if (searchCity) params.set('city', searchCity)
      if (searchSpec && searchSpec !== 'all') params.set('specialization', searchSpec)

      const res = await fetch(`/api/lawyers?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setLawyers(data.lawyers || [])
        setFilteredLawyers(data.lawyers || [])
      }
    } catch (err) {
      console.error('Failed to fetch lawyers:', err)
    } finally {
      setLoadingLawyers(false)
    }
  }

  const fetchMyCases = async () => {
    setLoadingCases(true)
    try {
      const res = await fetch('/api/case-requests')
      if (res.ok) {
        const data = await res.json()
        setMyCases(data.caseRequests || [])
      }
    } catch (err) {
      console.error('Failed to fetch my cases:', err)
    } finally {
      setLoadingCases(false)
    }
  }

  useEffect(() => {
    fetchLawyers()
    fetchMyCases()
  }, [])

  useEffect(() => {
    let filtered = lawyers
    if (searchCity && searchCity !== 'all_cities') {
      filtered = filtered.filter((l) =>
        l.city.toLowerCase() === searchCity.toLowerCase()
      )
    }
    if (searchSpec && searchSpec !== 'all') {
      filtered = filtered.filter((l) =>
        l.specialization.toLowerCase().includes(searchSpec.toLowerCase())
      )
    }
    setFilteredLawyers(filtered)
  }, [searchCity, searchSpec, lawyers])

  const handleContactLawyer = (lawyer) => {
    setSelectedLawyer(lawyer)
    setContactDialogOpen(true)
  }

  const specializations = [...new Set(lawyers.map((l) => l.specialization))]

  const NavItem = ({ id, label, icon: Icon, badge }) => (
    <button
      onClick={() => {
        setActiveTab(id)
        setIsMobileMenuOpen(false)
      }}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === id
        ? 'bg-accent/10 text-accent font-semibold shadow-sm'
        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
        }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`h-5 w-5 ${activeTab === id ? 'text-accent' : 'text-gray-400 group-hover:text-gray-600'}`} />
        <span>{label}</span>
      </div>
      {badge && badge > 0 && (
        <span className="bg-accent text-white text-xs font-bold px-2 py-0.5 rounded-full">{badge}</span>
      )}
    </button>
  )

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-gray-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg">
          {userName ? userName.charAt(0).toUpperCase() : 'U'}
        </div>
        <div>
          <h3 className="font-bold text-gray-900 text-sm truncate max-w-[140px]">{userName || 'User'}</h3>
          <p className="text-xs text-gray-500">Consumer Account</p>
        </div>
      </div>

      <div className="flex-1 py-6 px-4 space-y-2">
        <NavItem id="ai-assistant" label="AI Assistant" icon={MessageSquare} />
        <NavItem id="browse-lawyers" label="Find a Lawyer" icon={Users} />
        <NavItem id="my-cases" label="My Cases" icon={FileText} badge={myCases.length} />
        <NavItem id="settings" label="Settings" icon={Settings} />
      </div>

      <div className="p-4 border-t border-gray-100">
        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 bg-white border-r border-gray-200 fixed h-full z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Header & Sidebar */}
      <div className="lg:hidden fixed top-0 w-full bg-white border-b border-gray-200 z-30 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-primary">
          <Menu className="h-6 w-6 text-accent" />
          <span>NyayaSetu</span>
        </div>
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72">
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-72 pt-16 lg:pt-0 p-4 lg:p-8 overflow-y-auto h-screen">
        <div className="max-w-5xl mx-auto">
          {/* Dynamic Header based on active tab */}
          <header className="mb-8 mt-10">
            <h1 className="text-3xl font-bold text-primary">
              {activeTab === 'ai-assistant' && 'AI Legal Assistant'}
              {activeTab === 'browse-lawyers' && 'Find Expert Lawyers'}
              {activeTab === 'my-cases' && 'My Case Requests'}
              {activeTab === 'settings' && 'Account Settings'}
            </h1>
            <p className="text-gray-500 mt-2">
              {activeTab === 'ai-assistant' && 'Ask questions and get instant legal insights.'}
              {activeTab === 'browse-lawyers' && 'Connect with verified legal professionals.'}
              {activeTab === 'my-cases' && 'Track the status of your legal consultations.'}
              {activeTab === 'settings' && 'Manage your profile and account preferences.'}
            </p>
          </header>

          {/* Content Views */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === 'settings' && (
              <div className="w-full flex justify-center">
                <UserProfile routing="hash" />
              </div>
            )}

            {activeTab === 'ai-assistant' && (
              <div className="max-w-4xl">
                <ChatBox />
              </div>
            )}

            {activeTab === 'browse-lawyers' && (
              <div className="space-y-6">
                {/* Filters */}
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm sticky top-4 z-10">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative group">
                      <Select value={searchCity} onValueChange={setSearchCity} disabled={lawyers.length === 0}>
                        <SelectTrigger className="w-full bg-gray-50 border-gray-200 focus:bg-white focus:ring-accent/20 rounded-xl h-11 pl-10 relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
                          <SelectValue placeholder="Filter by City" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all_cities">All Cities</SelectItem>
                          {[...new Set(lawyers.map(l => l.city))].filter(Boolean).sort().map(city => (
                            <SelectItem key={city} value={city}>{city}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Select value={searchSpec} onValueChange={setSearchSpec}>
                      <SelectTrigger className="w-full sm:w-[240px] bg-gray-50 border-gray-200 focus:bg-white focus:ring-accent/20 rounded-xl h-11">
                        <Filter className="h-4 w-4 mr-2 text-gray-400" />
                        <SelectValue placeholder="Specialization" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Specializations</SelectItem>
                        {specializations.map((spec) => (
                          <SelectItem key={spec} value={spec}>
                            {spec}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {(searchCity || searchSpec) && (
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setSearchCity('')
                          setSearchSpec('')
                        }}
                        className="text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-xl h-11 px-4"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Clear
                      </Button>
                    )}
                  </div>
                </div>

                {/* Results */}
                {loadingLawyers ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="animate-spin h-10 w-10 border-4 border-accent border-t-transparent rounded-full shadow-lg shadow-accent/20"></div>
                  </div>
                ) : filteredLawyers.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                    <Users className="h-10 w-10 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-primary mb-2">No lawyers found</h3>
                    <p className="text-gray-500">Try adjusting your filters.</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredLawyers.map((lawyer) => (
                      <LawyerCard
                        key={lawyer._id}
                        lawyer={lawyer}
                        onContact={handleContactLawyer}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'my-cases' && (
              <div>
                {loadingCases ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="animate-spin h-10 w-10 border-4 border-accent border-t-transparent rounded-full shadow-lg shadow-accent/20"></div>
                  </div>
                ) : myCases.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-primary mb-2">No cases yet</h3>
                    <p className="text-gray-500 max-w-md mx-auto mb-6">You haven't submitted any case requests. Browse lawyers to start a new case.</p>
                    <Button
                      onClick={() => setActiveTab('browse-lawyers')}
                      className="bg-primary hover:bg-primary/90 text-white rounded-full px-6"
                    >
                      Find a Lawyer
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {myCases.map((c) => (
                      <Card key={c._id} className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
                        <CardContent className="p-0">
                          <div className="flex flex-col md:flex-row">
                            <div className={`w-2 md:w-2 md:h-auto h-2 flex-shrink-0 
                                            ${c.status === 'accepted' ? 'bg-green-500' : ''}
                                            ${c.status === 'rejected' ? 'bg-red-500' : ''}
                                            ${c.status === 'pending' ? 'bg-amber-500' : ''}
                                        `}></div>
                            <div className="p-6 flex-1">
                              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-3">
                                <div>
                                  <h3 className="text-lg font-bold text-primary mb-1">{c.title}</h3>
                                  <p className="text-gray-500 text-sm line-clamp-2 md:line-clamp-1">{c.description}</p>
                                </div>
                                <Badge className={`self-start flex-shrink-0
                                                    ${c.status === 'accepted' ? 'bg-green-100 text-green-700 hover:bg-green-100' : ''}
                                                    ${c.status === 'rejected' ? 'bg-red-100 text-red-700 hover:bg-red-100' : ''}
                                                    ${c.status === 'pending' ? 'bg-amber-100 text-amber-700 hover:bg-amber-100' : ''}
                                                `}>
                                  {c.status === 'accepted' && <CheckCircle2 className="h-3 w-3 mr-1" />}
                                  {c.status === 'rejected' && <XCircle className="h-3 w-3 mr-1" />}
                                  {c.status === 'pending' && <Clock className="h-3 w-3 mr-1" />}
                                  {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                                </Badge>
                              </div>

                              <div className="flex items-center gap-6 text-sm pt-4 border-t border-gray-100 mt-4">
                                <div className="flex items-center gap-2">
                                  <Briefcase className="h-4 w-4 text-gray-400" />
                                  <span className="text-gray-500">Lawyer:</span>
                                  <span className="font-medium text-primary">{c.lawyerName}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4 text-gray-400" />
                                  <span className="text-gray-500">Date:</span>
                                  <span className="font-medium text-primary">{new Date(c.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Contact Lawyer Dialog */}
      <Dialog open={contactDialogOpen} onOpenChange={setContactDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="text-2xl font-bold text-primary">Contact Lawyer</DialogTitle>
          </DialogHeader>
          <div className="p-6">
            {selectedLawyer && (
              <ContactForm
                lawyer={selectedLawyer}
                onClose={() => setContactDialogOpen(false)}
                onSuccess={() => {
                  setContactDialogOpen(false)
                  fetchMyCases()
                  setActiveTab('my-cases') // Switch to my cases after success
                }}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
