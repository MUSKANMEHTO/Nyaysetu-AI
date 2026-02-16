'use client'

import { useState } from 'react'
import { Send, Upload, Loader2, CheckCircle2, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export default function ContactForm({ lawyer, onClose, onSuccess }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    city: '',
    phone: '',
  })
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [step, setStep] = useState('')

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description) return

    setLoading(true)

    try {
      // Step 1: Upload document if provided
      let documentUrl = ''
      if (file) {
        setStep('Uploading document...')
        const formData = new FormData()
        formData.append('file', file)
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json()
          documentUrl = uploadData.url
        }
      }

      // Step 2: Create case request
      setStep('Submitting case request...')
      const res = await fetch('/api/case-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lawyerId: lawyer.userId,
          title: form.title,
          description: form.description,
          city: form.city,
          phone: form.phone,
          documentUrl,
          aiSummary: '', // Defer summary generation
        }),
      })

      if (res.ok) {
        setSuccess(true)
        setTimeout(() => {
          onSuccess && onSuccess()
          onClose && onClose()
        }, 2000)
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to submit case request')
      }
    } catch (err) {
      console.error(err)
      alert('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
      setStep('')
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
        <h3 className="text-xl font-bold text-[#0F172A] mb-2">Case Request Sent!</h3>
        <p className="text-gray-500 text-center">
          Your case request has been sent to {lawyer.name}. They will review it shortly.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-[#0F172A]/5 rounded-lg p-3 mb-2">
        <p className="text-sm text-gray-600">
          Sending case request to <strong className="text-[#0F172A]">{lawyer.name}</strong> ({lawyer.specialization})
        </p>
      </div>

      <div>
        <Label htmlFor="title" className="text-sm font-medium">Case Title *</Label>
        <Input
          id="title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Brief title for your case"
          required
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="description" className="text-sm font-medium">Description *</Label>
        <Textarea
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe your legal issue in detail..."
          required
          rows={4}
          className="mt-1"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="city" className="text-sm font-medium">City</Label>
          <Input
            id="city"
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="Your city"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="phone" className="text-sm font-medium">Phone</Label>
          <Input
            id="phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Contact number"
            className="mt-1"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium">Document (Optional)</Label>
        <div className="mt-1">
          <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg p-4 cursor-pointer hover:border-[#C9A227] transition-colors">
            {file ? (
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#C9A227]" />
                <span className="text-sm text-gray-700">{file.name}</span>
              </div>
            ) : (
              <>
                <Upload className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-500">Click to upload document</span>
              </>
            )}
            <input
              type="file"
              className="hidden"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>
        </div>
      </div>

      <Button
        type="submit"
        disabled={loading || !form.title || !form.description}
        className="w-full bg-[#C9A227] hover:bg-[#A88520] text-white"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            {step || 'Submitting...'}
          </>
        ) : (
          <>
            <Send className="h-4 w-4 mr-2" />
            Submit Case Request
          </>
        )}
      </Button>
    </form>
  )
}
