Build a full-stack hackathon-ready web application called "NyaySetu".

Tech Stack:
- Next.js 14 (App Router)
- TypeScript
- MongoDB (Mongoose)
- Clerk (authentication + role-based access)
- TailwindCSS for styling
- Gemini API for AI legal assistant

Project Goal:
A simple AI-powered legal assistance platform where:
- Consumers can ask legal questions
- Browse lawyers
- Send case contact requests
- Lawyers can receive and manage incoming case requests

Keep architecture clean, simple, and production-ready.
Avoid overengineering.
No payment system.
No case tracking lifecycle.
No admin panel.

-----------------------------------
AUTHENTICATION (Clerk)
-----------------------------------

Use Clerk for authentication.

Roles:
- consumer
- lawyer

On first login:
- Show role selection page
- Save role in Clerk publicMetadata

Protect routes:
- /consumer → only consumer role
- /lawyer → only lawyer role

If unauthorized → redirect to homepage.

-----------------------------------
DATABASE (MongoDB with Mongoose)
-----------------------------------

Create Mongoose models:

1) Lawyer
- _id
- userId (Clerk user id)
- name
- specialization (string)
- city (string)
- experience (number)
- bio (string)
- isAvailable (boolean)
- createdAt

2) CaseRequest
- _id
- consumerId (Clerk user id)
- lawyerId (reference)
- title
- description
- city
- phone
- documentUrl (optional)
- aiSummary (optional)
- createdAt

Create MongoDB connection utility in /lib/db.ts

-----------------------------------
FEATURES
-----------------------------------

LANDING PAGE
- Hero section:
  “AI Powered Legal Help Platform”
- CTA buttons:
  “Ask AI Assistant”
  “Find a Lawyer”
- Clean modern UI

-----------------------------------
CONSUMER DASHBOARD
-----------------------------------

Route: /consumer

Sections:
1) AI Legal Assistant
   - Chat UI
   - Input field
   - Display response
   - Use Gemini API route
   - Include legal disclaimer

2) Browse Lawyers
   - Fetch all lawyers
   - Filter by:
       specialization
       city
   - Show card:
       name
       specialization
       city
       experience
       short bio
       “Contact Lawyer” button

3) Contact Lawyer Form
   - Case Title
   - Description
   - City
   - Phone number
   - Document upload (optional)
   - Submit button

On submit:
- Generate AI summary using Gemini
- Save CaseRequest in MongoDB
- Show success message

-----------------------------------
LAWYER DASHBOARD
-----------------------------------

Route: /lawyer

Sections:

1) Profile Setup Page
   - Specialization
   - City
   - Experience
   - Bio
   - Availability toggle
   - Save to MongoDB

2) Incoming Case Requests
   - Fetch CaseRequest where lawyerId = current user
   - Show:
       title
       description
       aiSummary
       consumer contact phone
       document link
   - Buttons:
       Accept
       Reject (optional simple delete)

No tracking system needed.

-----------------------------------
GEMINI INTEGRATION
-----------------------------------

Create API route:
app/api/gemini/route.ts

Use:
@google/generative-ai

Environment variable:
GEMINI_API_KEY

AI Chat Prompt:
"You are a legal assistant for Indian users. Explain the issue in simple language. Suggest next steps. Add disclaimer that this is general legal information, not legal advice."

AI Summary Prompt:
"Summarize the following legal case into key bullet points and identify the legal category."

-----------------------------------
FILE UPLOAD
-----------------------------------

Use simple file upload:
- Local upload for hackathon OR
- Cloudinary integration
Store document URL in CaseRequest.

-----------------------------------
UI DESIGN
-----------------------------------

- Use TailwindCSS
- Minimalist modern UI
- Light neutral color theme
- Card-based layout
- Clean dashboard sidebar navigation

-----------------------------------
FOLDER STRUCTURE
-----------------------------------

/app
  /api
    /gemini
  /consumer
  /lawyer
  /select-role
  /sign-in
  /sign-up
/lib
  db.ts
  models/
    Lawyer.ts
    CaseRequest.ts
/components
  Navbar.tsx
  Sidebar.tsx
  LawyerCard.tsx
  ContactForm.tsx
  ChatBox.tsx

-----------------------------------
SECURITY
-----------------------------------

- Protect API routes using Clerk auth
- Validate role before DB operations
- Use server components where possible

-----------------------------------
DELIVERABLES
-----------------------------------

Generate:
- All required pages
- MongoDB models
- API routes
- Gemini integration
- Clerk integration example
- Protected route middleware
- Clean, readable TypeScript code
- .env example file

Keep code modular and hackathon-friendly.

Do not add unnecessary enterprise features.
Do not include payment systems.
Do not include complex admin dashboards.
Focus on clarity and smooth demo experience.
