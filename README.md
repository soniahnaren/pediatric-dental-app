# DentiBuddy — Pediatric Dental Care Platform

> A production-grade, AI-powered healthcare platform built exclusively for pediatric dentistry (ages 0–18).

## Why this project

Existing healthcare apps are too generic. Parents of young children need:
- **Pediatric-specialized dentist discovery** with AI matching by age, history, symptoms
- **Behavior management** for child anxiety before and during visits
- **Preventive care tracking** with age-specific milestones
- **24/7 emergency triage** for dental emergencies
- **Teledentistry** for remote consultations
- **Age-appropriate education** for children themselves

DentiBuddy bundles all of this into one ecosystem.

## Architecture overview

```
┌─────────────────────────────────────────────────────────────┐
│  Client layer:  Next.js (web)  +  React Native (mobile)     │
└──────────────────────────┬──────────────────────────────────┘
                           │  HTTPS (TLS 1.3)
┌──────────────────────────▼──────────────────────────────────┐
│  API Gateway: JWT auth, rate limit, routing, CORS           │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│  Microservices:  auth, users, children, dentists,           │
│                   appointments, records, emergency,         │
│                   teledentistry, notifications, ai,         │
│                   gamification, payments                    │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│  Data:  MongoDB Atlas | Redis | S3 | OpenAI | Twilio        │
└─────────────────────────────────────────────────────────────┘
```

## Repo layout (monorepo)

```
dentibuddy/
├── apps/
│   ├── web/                   # Next.js 14 (App Router) — parent, dentist, admin
│   └── mobile/                # React Native (Expo) — parent + kids zone
│
├── backend/                   # Node.js + Express API
│   ├── src/
│   │   ├── config/            # env, db, redis, logger, openai
│   │   ├── modules/           # one folder per domain
│   │   │   ├── auth/          # signup, login, refresh, oauth, mfa
│   │   │   ├── users/         # parents, dentists, admins
│   │   │   ├── children/      # child profiles (HIPAA-sensitive)
│   │   │   ├── dentists/      # dentist directory + availability
│   │   │   ├── appointments/  # booking + calendar
│   │   │   ├── records/       # dental health records
│   │   │   ├── emergency/     # triage + nearby clinics
│   │   │   ├── teledentistry/ # video session tokens, notes
│   │   │   ├── notifications/ # push, email, sms
│   │   │   ├── gamification/  # streaks, badges, rewards
│   │   │   ├── ai/            # OpenAI wrappers, prompts
│   │   │   └── payments/      # Razorpay/Stripe
│   │   ├── middleware/        # auth, rbac, error, rate-limit
│   │   ├── sockets/           # socket.io handlers
│   │   ├── jobs/              # cron, queues
│   │   ├── validators/        # zod schemas
│   │   └── utils/             # encryption, logger, helpers
│   └── tests/
│
├── packages/
│   └── shared/                # shared types, constants, validators
│
└── infrastructure/
    ├── docker/                # Dockerfiles, compose
    ├── k8s/                   # k8s manifests
    └── terraform/             # AWS infra as code
```

## Tech stack

| Layer | Technology |
|---|---|
| Web frontend | Next.js 14, React 18, Tailwind CSS, Zustand, React Query |
| Mobile | React Native (Expo), React Navigation, Zustand |
| Backend | Node.js 20, Express, TypeScript |
| Database | MongoDB Atlas (Mongoose ODM) |
| Cache / sessions | Redis (Upstash) |
| Auth | JWT (access + refresh), Google OAuth, RBAC |
| Realtime | Socket.io (chat, notifications), WebRTC via Twilio |
| AI | OpenAI GPT-4o, embeddings for dentist matching |
| Storage | AWS S3 (server-side encryption KMS) |
| Notifications | Firebase Cloud Messaging, SendGrid, Twilio SMS |
| Payments | Razorpay (India) / Stripe (global) |
| Deployment | AWS ECS Fargate / Vercel, Docker, GitHub Actions CI/CD |
| Observability | Pino logs, Sentry, CloudWatch |

## Compliance posture

- **HIPAA-aligned** practices (encryption at rest + in transit, audit logs, least privilege)
- **COPPA**-safe child data handling (parental consent, no direct child marketing)
- **PCI DSS** via Razorpay/Stripe (we never store card data)

## Getting started

```bash
git clone https://github.com/<org>/dentibuddy.git
cd dentibuddy
npm install
cp backend/.env.example backend/.env  # fill in secrets
docker compose up -d                  # mongo + redis
npm run dev:backend
npm run dev:web
```
