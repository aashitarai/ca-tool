# Frontend Development Guide

This guide covers the frontend architecture, component structure, and development practices for the V.S Sane & Co Practice Management System.

## Table of Contents

1. [Technology Stack](#technology-stack)
2. [Project Structure](#project-structure)
3. [Routing & Navigation](#routing--navigation)
4. [Components Architecture](#components-architecture)
5. [State Management](#state-management)
6. [API Integration](#api-integration)
7. [Authentication Flow](#authentication-flow)
8. [Styling](#styling)
9. [Forms & Validation](#forms--validation)
10. [Development Workflow](#development-workflow)

## Technology Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 14.0.4 | React framework with App Router |
| **React** | 18.2.0 | UI library |
| **TypeScript** | 5.3.3 | Type safety |
| **Tailwind CSS** | 3.4.0 | Utility-first CSS |

### UI Libraries

| Library | Purpose |
|---------|---------|
| **shadcn/ui** | Accessible component library |
| **Lucide React** | Icon library |
| **Radix UI** | Headless UI primitives |

### Data Fetching & Forms

| Library | Purpose |
|---------|---------|
| **Axios** | HTTP client |
| **React Query** | Server state management |
| **React Hook Form** | Form management |
| **Zod** | Schema validation |

### Specialized Libraries

| Library | Purpose |
|---------|---------|
| **FullCalendar** | Calendar and event management |
| **Recharts** | Charts and data visualization |
| **jsPDF** | PDF generation |
| **xlsx** | Excel file generation |
| **React Big Calendar** | Calendar views |
| **@dnd-kit** | Drag and drop |

## Project Structure

```
frontend/
├── public/                      # Static assets
│   ├── favicon.ico
│   └── images/
│
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── (auth)/             # Authentication routes
│   │   │   ├── login/
│   │   │   │   └── page.tsx    # Login page
│   │   │   ├── register/
│   │   │   │   └── page.tsx    # Register page
│   │   │   └── layout.tsx      # Auth layout
│   │   │
│   │   ├── (dashboard)/        # Protected dashboard routes
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx    # Main dashboard
│   │   │   │
│   │   │   ├── attendance/
│   │   │   │   └── page.tsx    # Attendance & leaves
│   │   │   │
│   │   │   ├── clients/
│   │   │   │   ├── page.tsx              # Clients list
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx          # Client details
│   │   │   │   └── components/
│   │   │   │
│   │   │   ├── tasks/
│   │   │   │   ├── page.tsx              # Tasks Kanban
│   │   │   │   └── [id]/page.tsx         # Task details
│   │   │   │
│   │   │   ├── documents/
│   │   │   │   └── page.tsx    # Document management
│   │   │   │
│   │   │   ├── compliance/
│   │   │   │   └── page.tsx    # Compliance tracking
│   │   │   │
│   │   │   ├── notices/
│   │   │   │   └── page.tsx    # Notice board
│   │   │   │
│   │   │   ├── calendar/
│   │   │   │   └── page.tsx    # Calendar view
│   │   │   │
│   │   │   ├── team/
│   │   │   │   └── page.tsx    # Team members
│   │   │   │
│   │   │   ├── profile/
│   │   │   │   └── page.tsx    # User profile
│   │   │   │
│   │   │   ├── admin/          # Admin-only routes
│   │   │   │   ├── users/
│   │   │   │   ├── leaves/
│   │   │   │   └── settings/
│   │   │   │
│   │   │   └── layout.tsx      # Dashboard layout
│   │   │
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Landing page
│   │   └── globals.css         # Global styles
│   │
│   ├── components/             # Reusable components
│   │   ├── ui/                # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── tabs.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/            # Layout components
│   │   │   ├── sidebar.tsx
│   │   │   ├── header.tsx
│   │   │   └── dashboard-layout.tsx
│   │   │
│   │   ├── clients/           # Client-specific components
│   │   │   ├── client-card.tsx
│   │   │   ├── upload-document-form.tsx
│   │   │   └── ...
│   │   │
│   │   ├── tasks/             # Task-specific components
│   │   │   ├── task-card.tsx
│   │   │   ├── kanban-board.tsx
│   │   │   └── ...
│   │   │
│   │   └── providers.tsx      # Context providers
│   │
│   ├── lib/                   # Utilities and helpers
│   │   ├── api.ts            # Axios API client
│   │   └── utils.ts          # Helper functions
│   │
│   └── styles/               # Additional styles
│       └── globals.css
│
├── .env.local                # Environment variables
├── next.config.js            # Next.js configuration
├── tailwind.config.ts        # Tailwind configuration
├── tsconfig.json             # TypeScript configuration
└── package.json
```

## Routing & Navigation

### App Router Structure

Next.js 14 uses the **App Router** with file-system based routing:

```
app/
├── (auth)/                 # Route group (doesn't affect URL)
│   ├── login/page.tsx     # /login
│   └── register/page.tsx  # /register
│
└── (dashboard)/           # Route group (doesn't affect URL)
    ├── dashboard/page.tsx       # /dashboard
    ├── clients/page.tsx         # /clients
    ├── clients/[id]/page.tsx    # /clients/:id
    └── tasks/page.tsx           # /tasks
```

### Route Groups

Route groups use `(folder)` syntax:
- **Purpose**: Organize routes without affecting URLs
- **Benefits**: Shared layouts, logical grouping

**Example:**
```tsx
// app/(auth)/layout.tsx
export default function AuthLayout({ children }) {
  return (
    <div className="auth-container">
      {/* Auth-specific layout */}
      {children}
    </div>
  );
}
```

### Navigation

Use Next.js `Link` component for client-side navigation:

```tsx
import Link from 'next/link';

<Link href="/clients" className="nav-link">
  Clients
</Link>
```

Programmatic navigation:

```tsx
import { useRouter } from 'next/navigation';

const router = useRouter();
router.push('/dashboard');
```

## Components Architecture

### Component Types

#### 1. Server Components (Default)

**Characteristics:**
- Rendered on the server
- Can fetch data directly
- No interactivity
- Smaller bundle size

**Example:**
```tsx
// app/clients/page.tsx
async function ClientsPage() {
  const clients = await fetch('...').then(r => r.json());

  return (
    <div>
      {clients.map(client => (
        <ClientCard key={client.id} client={client} />
      ))}
    </div>
  );
}
```

#### 2. Client Components

**Characteristics:**
- Rendered on the client
- Interactive (useState, useEffect, etc.)
- Event handlers
- Use `'use client'` directive

**Example:**
```tsx
'use client';

import { useState } from 'react';

export function InteractiveComponent() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

### shadcn/ui Components

Pre-built, accessible components. Located in `components/ui/`:

**Adding a new component:**
```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add form
```

**Usage:**
```tsx
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

<Button variant="default" size="lg">
  Click me
</Button>
```

### Custom Components

**Component Structure:**
```tsx
// components/clients/client-card.tsx
'use client';

import { Card } from '@/components/ui/card';

interface ClientCardProps {
  client: {
    id: string;
    companyName: string;
    contactPerson: {
      name: string;
      email: string;
    };
  };
}

export function ClientCard({ client }: ClientCardProps) {
  return (
    <Card className="p-4">
      <h3 className="font-semibold">{client.companyName}</h3>
      <p className="text-sm text-muted-foreground">
        {client.contactPerson.name}
      </p>
      <p className="text-sm">{client.contactPerson.email}</p>
    </Card>
  );
}
```

## State Management

### 1. Local Component State

For simple, component-specific state:

```tsx
'use client';

import { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}
```

### 2. React Context (Global State)

For shared state across components:

```tsx
// components/providers.tsx
'use client';

import { createContext, useContext, useState } from 'react';

const AuthContext = createContext<AuthState | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState(null);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

**Usage:**
```tsx
import { useAuth } from '@/components/providers';

const { user } = useAuth();
```

### 3. React Query (Server State)

For data fetching and caching:

```tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function ClientsList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const response = await api.get('/clients');
      return response.data.data.clients;
    },
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {data.map(client => (
        <ClientCard key={client._id} client={client} />
      ))}
    </div>
  );
}
```

## API Integration

### API Client Setup

```typescript
// lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
      sessionStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export { api };
```

### Making API Calls

**GET Request:**
```tsx
const response = await api.get('/clients');
const clients = response.data.data.clients;
```

**POST Request:**
```tsx
const response = await api.post('/clients', {
  companyName: 'ABC Corp',
  contactPerson: {
    name: 'John Doe',
    email: 'john@example.com',
  },
});
```

**PUT Request:**
```tsx
const response = await api.put(`/clients/${id}`, {
  companyName: 'Updated Name',
});
```

**DELETE Request:**
```tsx
await api.delete(`/clients/${id}`);
```

**File Upload:**
```tsx
const formData = new FormData();
formData.append('document', file);
formData.append('category', 'Tax');
formData.append('direction', 'doc-in');

const response = await api.post(`/clients/${clientId}/documents`, formData, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});
```

## Authentication Flow

### Login Process

```tsx
// app/(auth)/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await api.post('/auth/login', formData);
      const { token, user } = response.data.data;

      // Store token
      sessionStorage.setItem('token', token);

      // Store user
      localStorage.setItem('user', JSON.stringify(user));

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Login error:', error);
      alert(error.response?.data?.message || 'Login failed');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
    </form>
  );
}
```

### Protected Routes

```tsx
// middleware.ts (root level)
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token');

  // Protect dashboard routes
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}
```

**Or use client-side protection:**

```tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ProtectedPage() {
  const router = useRouter();

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  // Page content
}
```

## Styling

### Tailwind CSS

**Utility Classes:**
```tsx
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md">
  <h2 className="text-xl font-semibold text-gray-900">Title</h2>
  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
    Click me
  </Button>
</div>
```

**Responsive Design:**
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Grid items */}
</div>
```

**Custom Colors:**
```ts
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        primary: '#3B82F6',
        secondary: '#10B981',
      },
    },
  },
};
```

### CSS Modules (Optional)

```tsx
// components/MyComponent.module.css
.container {
  padding: 1rem;
  background: white;
}

// components/MyComponent.tsx
import styles from './MyComponent.module.css';

export function MyComponent() {
  return <div className={styles.container}>Content</div>;
}
```

## Forms & Validation

### React Hook Form + Zod

**Setup:**
```tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const schema = z.object({
  companyName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
});

type FormData = z.infer<typeof schema>;

export function ClientForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await api.post('/clients', data);
      alert('Client created!');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label>Company Name</label>
        <input {...register('companyName')} className="..." />
        {errors.companyName && (
          <p className="text-red-500 text-sm">{errors.companyName.message}</p>
        )}
      </div>

      <div>
        <label>Email</label>
        <input {...register('email')} className="..." />
        {errors.email && (
          <p className="text-red-500 text-sm">{errors.email.message}</p>
        )}
      </div>

      <button type="submit">Submit</button>
    </form>
  );
}
```

## Development Workflow

### Running Development Server

```bash
cd frontend
npm run dev
```

Access at: http://localhost:3000

### Building for Production

```bash
npm run build
npm run start
```

### Code Quality

**Linting:**
```bash
npm run lint
```

**Formatting:**
```bash
npm run format
```

### Environment Variables

Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_APP_NAME=V.S Sane & Co
```

**Usage:**
```tsx
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
```

## Best Practices

### 1. Component Organization
- One component per file
- Group related components in folders
- Use TypeScript interfaces for props

### 2. Performance
- Use Server Components by default
- Add `'use client'` only when needed
- Implement lazy loading for heavy components
- Optimize images with Next.js Image component

### 3. Error Handling
- Always handle API errors
- Show user-friendly error messages
- Implement error boundaries

### 4. Type Safety
- Define TypeScript interfaces for all data
- Use Zod for runtime validation
- Avoid `any` type

### 5. Code Style
- Follow ESLint rules
- Use Prettier for formatting
- Consistent naming conventions

## Troubleshooting

### Common Issues

**1. Hydration Errors**
- Ensure server and client HTML match
- Don't use browser APIs in Server Components
- Use `useEffect` for client-only code

**2. API Connection Issues**
- Check `NEXT_PUBLIC_API_URL` is set
- Verify backend is running
- Check CORS configuration

**3. Authentication Issues**
- Verify token is stored correctly
- Check token expiration
- Ensure Authorization header is sent

## Next Steps

- Review the [Backend Guide](./BACKEND.md) for API details
- Check the [API Documentation](./API_DOCUMENTATION.md) for endpoints
- See the [Database Schema](./DATABASE.md) for data structures
