# ALERTO-CABUYAO: Next.js App Router structure

Next.js 16, TypeScript strict, `src/` layout. Route groups in parentheses do not appear in the URL, so each group's role guard is enforced by URL prefix in `src/proxy.ts` and again in each group's `layout.tsx`.

## Tree

```
alerto-cabuyao/
├── .env.example                      # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (server only)
├── .gitignore
├── next.config.ts                    # remotePatterns for Supabase Storage public URLs
├── package.json
├── postcss.config.mjs                # Tailwind CSS
├── tsconfig.json                     # "strict": true, path alias "@/*" -> "src/*"
├── eslint.config.mjs
├── vitest.config.ts
│
├── public/
│   ├── manifest.webmanifest          # PWA metadata, standalone display, dark theme_color
│   ├── sw.js                         # minimal service worker: app shell cache, offline fallback page
│   └── icons/
│       ├── icon-192.png
│       ├── icon-512.png
│       └── icon-maskable-512.png
│
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   ├── seed.sql                      # demo reports: Katapatan Mutual Homes, Cabuyao Poblacion Plaza, Mamatid National Highway
│   └── tests/
│       └── rls_and_state_machine.test.sql   # pgTAP: role matrix, transition matrix, Resolved needs after photo
│
├── docs/                             # SE1 deliverables
│   ├── alerto-cabuyao-erd.mmd
│   ├── app-directory-structure.md
│   ├── sprint-roadmap.md
│   ├── srs.md
│   ├── use-case-specs/
│   ├── dfd/
│   └── test-cases/
│
├── tests/
│   ├── unit/                         # zod schemas, status machine helper, CSV/PDF builders
│   └── e2e/                          # Playwright: report flow on a 375px viewport
│
└── src/
    ├── proxy.ts                      # Next 16 request proxy (formerly middleware.ts): session refresh + RBAC guard
    │
    ├── app/
    │   ├── layout.tsx                # <html class="dark">, fonts, Toaster, EmergencyBanner
    │   ├── globals.css               # Tailwind import, zinc tokens, Leaflet CSS overrides
    │   ├── not-found.tsx
    │   ├── error.tsx
    │   ├── loading.tsx
    │   │
    │   ├── (public)/                 # no login required
    │   │   ├── layout.tsx            # PublicNav, Footer
    │   │   ├── page.tsx              # landing: live counters, link to map, hotline panel
    │   │   ├── map/
    │   │   │   ├── page.tsx          # public hazard map + filters (server shell, client map)
    │   │   │   └── loading.tsx
    │   │   ├── reports/
    │   │   │   └── [ticketCode]/
    │   │   │       ├── page.tsx      # ticket detail: timeline + before/after side by side
    │   │   │       └── loading.tsx
    │   │   ├── login/page.tsx
    │   │   ├── register/page.tsx
    │   │   ├── unauthorized/page.tsx # role mismatch landing, links back to the user's home
    │   │   └── auth/
    │   │       ├── callback/route.ts # code exchange for email confirmation
    │   │       └── signout/route.ts  # POST sign out
    │   │
    │   ├── (citizen)/                # role: citizen, responder, admin (any signed-in user may report)
    │   │   ├── layout.tsx            # requireRole(['citizen','responder','admin']), bottom tab bar on mobile
    │   │   ├── report/
    │   │   │   └── new/
    │   │   │       ├── page.tsx      # live reporting form
    │   │   │       └── loading.tsx
    │   │   ├── my-reports/
    │   │   │   ├── page.tsx          # own tickets with live status chips
    │   │   │   └── [id]/page.tsx     # own ticket tracker
    │   │   └── profile/page.tsx
    │   │
    │   ├── (responder)/
    │   │   └── responder/            # URL prefix /responder
    │   │       ├── layout.tsx        # requireRole(['responder','admin'])
    │   │       ├── page.tsx          # field queue for assigned barangay
    │   │       ├── verify/[id]/page.tsx       # on-site verification, urgency correction
    │   │       └── duplicates/page.tsx        # merge candidates within 50 m
    │   │
    │   ├── (admin)/
    │   │   └── admin/                # URL prefix /admin
    │   │       ├── layout.tsx        # requireRole(['admin'])
    │   │       ├── page.tsx          # analytics: KPIs, MTTR, hotspot ranking, export buttons
    │   │       ├── dispatch/
    │   │       │   ├── page.tsx      # deduplicated queue, filters, map split view
    │   │       │   └── [id]/page.tsx # assign crew, upload after photo, resolve
    │   │       └── users/page.tsx    # promote responders, assign barangay, deactivate
    │   │
    │   └── api/
    │       └── health/route.ts       # uptime probe for Vercel
    │
    ├── actions/                      # server actions, each re-checks role server-side
    │   ├── auth.ts                   # signIn, signUp, signOut
    │   ├── reports.ts                # createReport
    │   ├── transitions.ts            # verifyReport, dispatchCrew, resolveReport
    │   ├── duplicates.ts             # linkDuplicate (rpc link_duplicate)
    │   └── users.ts                  # setUserRole, setUserBarangay, setUserActive
    │
    ├── components/
    │   ├── map/
    │   │   ├── HazardMapClient.tsx   # dynamic(() => import('./HazardMap'), { ssr: false }) + skeleton
    │   │   ├── HazardMap.tsx         # 'use client', MapContainer, CartoDB Dark Matter tiles, markers
    │   │   ├── LocationPickerClient.tsx  # dynamic wrapper, ssr: false
    │   │   ├── LocationPicker.tsx    # draggable pin, GPS accuracy circle, re-center control
    │   │   ├── HazardMarker.tsx      # divIcon, color by urgency, ring by status
    │   │   ├── MapLegend.tsx
    │   │   └── leaflet-setup.ts      # fixes default marker icon paths, sets Cabuyao bounds
    │   ├── report-form/
    │   │   ├── ReportForm.tsx
    │   │   ├── CameraCapture.tsx     # <input capture="environment">, preview, retake
    │   │   ├── UploadProgress.tsx    # compression + upload progress, retry button
    │   │   ├── DuplicateWarning.tsx  # results of check_nearby_duplicates
    │   │   ├── BarangaySelect.tsx
    │   │   └── GpsStatus.tsx         # accuracy radius, weak-signal hint
    │   ├── tickets/
    │   │   ├── StatusPipeline.tsx    # Reported > Verified > Crew Dispatched > Resolved
    │   │   ├── StatusTimeline.tsx    # reads report_status_logs
    │   │   ├── BeforeAfterPhotos.tsx
    │   │   ├── UrgencyBadge.tsx
    │   │   ├── CategoryIcon.tsx
    │   │   └── TicketCard.tsx
    │   ├── dispatch/
    │   │   ├── DispatchTable.tsx
    │   │   ├── FilterBar.tsx         # barangay, category, urgency, status
    │   │   ├── AssignCrewDialog.tsx
    │   │   ├── ResolveDialog.tsx     # blocks submit until after photo attached
    │   │   └── MergeDuplicateDialog.tsx
    │   ├── analytics/
    │   │   ├── KpiCards.tsx
    │   │   ├── HotspotRanking.tsx
    │   │   ├── MttrChart.tsx
    │   │   └── ExportMenu.tsx        # CSV and PDF
    │   ├── layout/
    │   │   ├── EmergencyBanner.tsx   # persistent: life-threatening cases go to national/city hotlines
    │   │   ├── PublicNav.tsx
    │   │   ├── RoleNav.tsx
    │   │   ├── MobileTabBar.tsx
    │   │   └── Footer.tsx
    │   └── ui/                       # small primitives, monochrome
    │       ├── Button.tsx
    │       ├── Dialog.tsx
    │       ├── Skeleton.tsx
    │       ├── Toast.tsx
    │       ├── Select.tsx
    │       └── EmptyState.tsx
    │
    ├── hooks/
    │   ├── useGeolocation.ts         # navigator.geolocation, accuracy, timeout, permission-denied state
    │   ├── useImageCompression.ts    # browser-image-compression, max 1 MB, 1600 px
    │   ├── usePhotoUpload.ts         # Storage upload with exponential backoff retry
    │   ├── useRealtimeReports.ts     # postgres_changes on hazard_reports
    │   ├── useRealtimeTimeline.ts    # postgres_changes on report_status_logs
    │   └── useOnlineStatus.ts
    │
    ├── lib/
    │   ├── supabase/
    │   │   ├── client.ts             # createBrowserClient
    │   │   ├── server.ts             # createServerClient with next/headers cookies
    │   │   ├── proxy.ts              # updateSession(request) used by src/proxy.ts
    │   │   └── admin.ts              # service-role client, import 'server-only'
    │   ├── auth/
    │   │   ├── session.ts            # getSessionProfile(), cached per request
    │   │   ├── require-role.ts       # requireRole(allowed) for layouts and actions
    │   │   └── route-access.ts       # prefix -> allowed roles table shared by proxy and layouts
    │   ├── domain/
    │   │   ├── categories.ts         # 6 categories, icons
    │   │   ├── urgency.ts            # 4 levels, marker colors
    │   │   ├── status-machine.ts     # allowed transitions mirrored from the DB trigger
    │   │   └── barangays.ts          # 18 barangays for form fallbacks
    │   ├── validation/
    │   │   ├── report.schema.ts      # zod
    │   │   ├── auth.schema.ts
    │   │   └── resolve.schema.ts
    │   ├── export/
    │   │   ├── csv.ts                # papaparse
    │   │   └── pdf.ts                # jspdf + jspdf-autotable municipal summary
    │   ├── analytics/
    │   │   └── queries.ts            # KPI, MTTR, hotspot queries
    │   └── utils/
    │       ├── format.ts             # Asia/Manila date formatting
    │       ├── geo.ts                # distance helpers, Cabuyao bounds
    │       └── cn.ts
    │
    └── types/
        ├── database.types.ts         # supabase gen types typescript
        └── app.ts                    # Profile, HazardReport, DispatchRow aliases
```

## RBAC guard design

`src/lib/auth/route-access.ts` holds one table that both the proxy and the layouts read:

| URL prefix | Allowed roles | On failure |
|---|---|---|
| `/`, `/map`, `/reports/*`, `/login`, `/register`, `/unauthorized`, `/auth/*` | anyone | none |
| `/report`, `/my-reports`, `/profile` | citizen, responder, admin | redirect to `/login?next=...` |
| `/responder/*` | responder, admin | signed out: `/login`; wrong role: `/unauthorized` |
| `/admin/*` | admin | signed out: `/login`; wrong role: `/unauthorized` |

The proxy refreshes the Supabase session cookie, reads the role from `profiles`, and redirects early. It is a convenience layer only. The real checks are the layout-level `requireRole()` call, a role re-check at the top of every server action, and the RLS policies and triggers in `001_initial_schema.sql`. A request that skips the proxy still cannot change data.

## Leaflet loading pattern

Leaflet touches `window` on import, so every map file that imports it is `'use client'` and is loaded only through its `*Client.tsx` wrapper:

```ts
// components/map/HazardMapClient.tsx
'use client';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/Skeleton';

export const HazardMapClient = dynamic(() => import('./HazardMap'), {
  ssr: false,
  loading: () => <Skeleton className="h-full min-h-[320px] w-full" />,
});
```

Pages import `HazardMapClient` and `LocationPickerClient`, never `HazardMap` or `LocationPicker` directly.
