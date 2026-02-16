'use client'

import { useState, useEffect } from 'react'
import {
  UserCircle, FileText, Save, Loader2, Check, X, Trash2,
  MapPin, Phone, Calendar, AlertCircle, ChevronDown, ChevronUp,
  Briefcase, Menu, LogOut, Settings, LayoutDashboard
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useClerk, UserProfile } from '@clerk/nextjs'

export default function LawyerDashboard({ userId, userName }) {
  const { signOut } = useClerk()
  const [activeTab, setActiveTab] = useState('case-requests')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const [profile, setProfile] = useState({
    name: userName,
    specialization: '',
    city: '',
    experience: '',
    bio: '',
    isAvailable: true,
  })
  const [profileExists, setProfileExists] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)
  const [caseRequests, setCaseRequests] = useState([])
  const [loadingCases, setLoadingCases] = useState(false)
  const [expandedCase, setExpandedCase] = useState(null)
  const [loadingSummary, setLoadingSummary] = useState({})

  // Fetch lawyer profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`/api/lawyers/${userId}`)
        if (res.ok) {
          const data = await res.json()
          if (data.lawyer) {
            setProfile({
              name: data.lawyer.name || userName,
              specialization: data.lawyer.specialization || '',
              city: data.lawyer.city || '',
              experience: data.lawyer.experience?.toString() || '',
              bio: data.lawyer.bio || '',
              isAvailable: data.lawyer.isAvailable !== undefined ? data.lawyer.isAvailable : true,
            })
            setProfileExists(true)
          }
        }
      } catch (err) {
        console.error('Failed to fetch profile:', err)
      }
    }
    fetchProfile()
  }, [userId, userName])

  // Fetch case requests
  const fetchCaseRequests = async () => {
    setLoadingCases(true)
    try {
      const res = await fetch('/api/case-requests?role=lawyer')
      if (res.ok) {
        const data = await res.json()
        setCaseRequests(data.caseRequests || [])
      }
    } catch (err) {
      console.error('Failed to fetch case requests:', err)
    } finally {
      setLoadingCases(false)
    }
  }

  useEffect(() => {
    fetchCaseRequests()
  }, [])

  const handleExpandCase = async (id, currentSummary) => {
    if (expandedCase === id) {
      setExpandedCase(null)
      return
    }

    setExpandedCase(id)

    if (!currentSummary) {
      setLoadingSummary(prev => ({ ...prev, [id]: true }))
      try {
        const res = await fetch(`/api/case-requests?action=summarize`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id }),
        })

        if (res.ok) {
          const data = await res.json()
          // Update local state with new summary
          setCaseRequests(prev => prev.map(c =>
            c._id === id ? { ...c, aiSummary: data.caseRequest.aiSummary } : c
          ))
        }
      } catch (error) {
        console.error('Failed to generate summary:', error)
      } finally {
        setLoadingSummary(prev => ({ ...prev, [id]: false }))
      }
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    setProfileSaved(false)

    try {
      const res = await fetch('/api/lawyers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profile,
          experience: parseInt(profile.experience) || 0,
        }),
      })

      if (res.ok) {
        setProfileExists(true)
        setProfileSaved(true)
        setTimeout(() => setProfileSaved(false), 3000)
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to save profile')
      }
    } catch (err) {
      alert('Something went wrong')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleAcceptCase = async (id) => {
    try {
      const res = await fetch('/api/case-requests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'accepted' }),
      })
      if (res.ok) {
        fetchCaseRequests()
      }
    } catch (err) {
      console.error('Accept error:', err)
    }
  }

  const handleRejectCase = async (id) => {
    if (!confirm('Are you sure you want to reject this case request?')) return
    try {
      const res = await fetch('/api/case-requests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'rejected' }),
      })
      if (res.ok) {
        fetchCaseRequests()
      }
    } catch (err) {
      console.error('Reject error:', err)
    }
  }

  const specializations = [
    'Criminal Law', 'Civil Law', 'Family Law', 'Corporate Law',
    'Tax Law', 'Labour Law', 'Property Law', 'Intellectual Property',
    'Immigration Law', 'Environmental Law', 'Consumer Law', 'Banking Law',
    'Cyber Law', 'Constitutional Law', 'Other'
  ]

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
          {userName ? userName.charAt(0).toUpperCase() : 'L'}
        </div>
        <div>
          <h3 className="font-bold text-gray-900 text-sm truncate max-w-[140px]">{userName || 'Lawyer'}</h3>
          <p className="text-xs text-gray-500">Lawyer Account</p>
        </div>
      </div>

      <div className="flex-1 py-6 px-4 space-y-2">
        <NavItem id="case-requests" label="Case Requests" icon={FileText} badge={caseRequests.filter(c => c.status === 'pending').length} />
        <NavItem id="profile" label="My Profile" icon={UserCircle} />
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
    <div className="min-h-screen bg-[#F8FAFC] flex">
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
          {/* Dynamic Header */}
          <header className="mb-8 mt-10">
            <h1 className="text-3xl font-bold text-primary">
              {activeTab === 'case-requests' && 'Client Case Requests'}
              {activeTab === 'profile' && 'Professional Profile'}
              {activeTab === 'settings' && 'Account Settings'}
            </h1>
            <p className="text-gray-500 mt-2">
              {activeTab === 'case-requests' && 'Review and manage incoming legal consultation requests.'}
              {activeTab === 'profile' && 'Manage your public profile and visibility.'}
              {activeTab === 'settings' && 'Manage your account security and preferences.'}
            </p>
          </header>

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === 'settings' && (
              <div className="w-full flex justify-center">
                <UserProfile routing="hash" />
              </div>
            )}

            {activeTab === 'profile' && (
              <Card className="max-w-3xl border-0 shadow-sm">
                <CardHeader className="border-b border-gray-100 pb-6">
                  <CardTitle className="text-[#0F172A] flex items-center gap-2 text-xl">
                    <UserCircle className="h-6 w-6 text-[#C9A227]" />
                    {profileExists ? 'Edit Your Profile' : 'Setup Your Profile'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          value={profile.name}
                          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          placeholder="Your full name"
                          className="mt-2"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="specialization">Specialization *</Label>
                        <Select
                          value={profile.specialization}
                          onValueChange={(val) => setProfile({ ...profile, specialization: val })}
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue placeholder="Select specialization" />
                          </SelectTrigger>
                          <SelectContent>
                            {specializations.map((spec) => (
                              <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          value={profile.city}
                          onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                          placeholder="Your city"
                          className="mt-2"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="experience">Years of Experience *</Label>
                        <Input
                          id="experience"
                          type="number"
                          min="0"
                          value={profile.experience}
                          onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                          placeholder="e.g., 5"
                          className="mt-2"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={profile.bio}
                        onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                        placeholder="Tell clients about your expertise and approach..."
                        rows={4}
                        className="mt-2"
                      />
                    </div>

                    <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <div>
                        <Label className="font-medium text-base">Available for New Cases</Label>
                        <p className="text-sm text-gray-500">Toggle to show/hide from lawyer directory</p>
                      </div>
                      <Switch
                        checked={profile.isAvailable}
                        onCheckedChange={(checked) => setProfile({ ...profile, isAvailable: checked })}
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={savingProfile || !profile.specialization || !profile.city || !profile.experience}
                      className="w-full md:w-auto bg-[#C9A227] hover:bg-[#A88520] text-white px-8 h-12 text-base"
                    >
                      {savingProfile ? (
                        <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Saving...</>
                      ) : profileSaved ? (
                        <><Check className="h-4 w-4 mr-2" /> Saved!</>
                      ) : (
                        <><Save className="h-4 w-4 mr-2" /> Save Profile</>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {activeTab === 'case-requests' && (
              <div className="space-y-6">
                {!profileExists && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 flex items-start gap-4 shadow-sm">
                    <div className="p-3 bg-amber-100 rounded-full">
                      <AlertCircle className="h-6 w-6 text-amber-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-amber-900 text-lg">Incomplete Profile</h3>
                      <p className="text-amber-700 mt-1">Please complete your professional profile setup to start appearing in search results and receiving case requests.</p>
                      <Button
                        variant="outline"
                        className="mt-4 border-amber-600 text-amber-800 hover:bg-amber-100"
                        onClick={() => setActiveTab('profile')}
                      >
                        Go to Profile
                      </Button>
                    </div>
                  </div>
                )}

                {loadingCases ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-10 w-10 animate-spin text-[#C9A227]" />
                  </div>
                ) : caseRequests.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-primary mb-2">No case requests yet</h3>
                    <p className="text-gray-500">When clients contact you, their requests will appear here.</p>
                  </div>
                ) : (
                  <div className="grid gap-5">
                    {caseRequests.map((caseReq) => (
                      <Card key={caseReq._id} className="border-0 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
                        <CardContent className="p-0">
                          <div className="flex flex-col md:flex-row">
                            <div className={`w-2 md:w-2 md:h-auto h-2 flex-shrink-0 
                                    ${caseReq.status === 'accepted' ? 'bg-green-500' : ''}
                                    ${caseReq.status === 'rejected' ? 'bg-red-500' : ''}
                                    ${caseReq.status === 'pending' ? 'bg-amber-500' : ''}
                                `}></div>
                            <div className="p-6 flex-1">
                              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                                <div>
                                  <h3 className="text-xl font-bold text-[#0F172A] mb-1">{caseReq.title}</h3>
                                  <div className="flex items-center gap-3 text-sm text-gray-500">
                                    <span className="flex items-center gap-1.5">
                                      <Calendar className="h-4 w-4" />
                                      {new Date(caseReq.createdAt).toLocaleDateString()}
                                    </span>
                                    {caseReq.city && (
                                      <span className="flex items-center gap-1.5">
                                        <MapPin className="h-4 w-4" />
                                        {caseReq.city}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <Badge
                                  className={`self-start px-3 py-1 text-sm font-medium ${caseReq.status === 'accepted'
                                    ? 'bg-green-100 text-green-700 hover:bg-green-100'
                                    : caseReq.status === 'rejected'
                                      ? 'bg-red-100 text-red-700 hover:bg-red-100'
                                      : 'bg-amber-100 text-amber-700 hover:bg-amber-100'
                                    }`}
                                >
                                  {caseReq.status.charAt(0).toUpperCase() + caseReq.status.slice(1)}
                                </Badge>
                              </div>

                              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</h4>
                                <p className="text-gray-700 text-sm leading-relaxed">{caseReq.description}</p>
                              </div>

                              {/* AI Summary Toggle */}
                              {(caseReq.aiSummary || !caseReq.aiSummary) && (
                                <div className="mb-4">
                                  <button
                                    onClick={() => handleExpandCase(caseReq._id, caseReq.aiSummary)}
                                    className="flex items-center gap-2 text-sm font-medium text-[#C9A227] hover:text-[#A88520] transition-colors"
                                  >
                                    {expandedCase === caseReq._id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                    {expandedCase === caseReq._id ? 'Hide AI Analysis' : 'Show AI Analysis'}
                                  </button>

                                  {expandedCase === caseReq._id && (
                                    <div className="mt-3 bg-gradient-to-br from-[#C9A227]/5 to-[#C9A227]/10 border border-[#C9A227]/20 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
                                      <div className="flex items-center gap-2 mb-2 text-[#C9A227] font-bold text-sm">
                                        <Briefcase className="h-4 w-4" />
                                        AI Case Analysis
                                      </div>
                                      {loadingSummary[caseReq._id] ? (
                                        <div className="flex items-center gap-2 text-gray-500 text-sm">
                                          <Loader2 className="h-4 w-4 animate-spin" />
                                          Generating analysis...
                                        </div>
                                      ) : (
                                        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{caseReq.aiSummary || "Analysis not available."}</p>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gray-100">
                                <div className="flex items-center gap-3">
                                  {caseReq.consumerName && (
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                      <UserCircle className="h-4 w-4 text-gray-400" />
                                      <span className="font-medium text-gray-900">{caseReq.consumerName}</span>
                                    </div>
                                  )}
                                  {caseReq.phone && (
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                      <Phone className="h-4 w-4 text-gray-400" />
                                      <span>{caseReq.phone}</span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center gap-3">
                                  {caseReq.documentUrl && (
                                    <a
                                      href={caseReq.documentUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100 transition-colors"
                                    >
                                      <FileText className="h-4 w-4" />
                                      Document
                                    </a>
                                  )}

                                  {caseReq.status === 'pending' && (
                                    <div className="flex gap-2">
                                      <Button
                                        size="sm"
                                        onClick={() => handleAcceptCase(caseReq._id)}
                                        className="bg-green-600 hover:bg-green-700 text-white shadow-sm hover:shadow"
                                      >
                                        <Check className="h-4 w-4 mr-1" />
                                        Accept
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleRejectCase(caseReq._id)}
                                        className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                                      >
                                        <X className="h-4 w-4 mr-1" />
                                        Reject
                                      </Button>
                                    </div>
                                  )}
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
    </div>
  )
}
