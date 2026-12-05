# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary users are electrical engineering students who need structured learning support, guided practice, and a way to stay motivated and connected with peers. The app is designed around academic workflows: learning lessons, completing quizzes, tracking progress, and participating in a student community around engineering topics.

## Product Purpose

`dEEvelop Learning` helps Electrical Engineering students build understanding and confidence in core concepts by combining lesson-based learning, hands-on circuit practice, quiz feedback, and community discussion. Success means students complete learning activities, improve their understanding of course material, stay engaged with the platform, and can learn from peers and tutors in a supportive environment.

## Positioning

This product sits between a course portal and a student learning community. It is not a generic LMS; it is specifically shaped around Electrical Engineering education, circuit concepts, guided explanations, and a student network that supports practice and accountability.

## Operating Context

The platform is a Next.js web app backed by Supabase for authentication, profile data, learning progress, community posts, and roster-based access rules. Students sign in with approved email or Google accounts, work through learning content and quiz checkpoints, update profile preferences, and may participate in a People directory, follows, private gallery assets, and community posts. The project's README and migration files describe the expected implementation details and required Supabase configuration for production and local development.

## Capabilities and Constraints

- Current lesson catalog centers on Electrical Circuits 1, with other subjects listed for future expansion.
- Lesson progress, quiz results, and learning events are stored per user in Supabase.
- Community content is authenticated, moderated, and kept private until approved.
- Profile features include avatar, cover, gallery uploads, privacy controls, follow counts, and discoverability settings.
- The tutor uses the approved lesson explanation and challenge content as its source of truth, with hint-level research logging enabled in configured database migrations.
- Access rules are intentionally constrained: rostered or approved users are allowed into the app; non-rostered accounts are rejected.
- The app requires a configured Supabase project and env vars before the full auth and community workflows can run.

## Brand Commitments

The product name is `dEEvelop Learning`. The experience is academic, modern, and student-first, with a clear engineering emphasis and a supportive learning-community tone. The repository's UI language uses a clean, bright learning aesthetic with sky-blue accents and practical, approachable product copy.

## Evidence on Hand

- `README.md` documents the learning platform, Supabase setup, and required database migrations.
- `app/page.tsx` establishes the app as an Electrical Engineering learning hub with subject exploration, learning progress, and community entry points.
- `package.json` confirms the project is a Next.js 16 + React 19 + TypeScript app using Supabase and Tailwind.
- `supabase/migrations/` contains the database schema for learning progress, community posts, profiles, follows, notifications, and roster rules.

## Product Principles

- Keep learning outcomes and feedback at the center of the experience.
- Design for technical rigor in Electrical Engineering concepts and applied practice.
- Support student belonging through community, peer visibility, and legitimate social learning.
- Respect privacy, roster restrictions, and role-based access to sensitive user data.
- Prioritize clear, structured progression from lesson to quiz to mastery.

## Accessibility & Inclusion

The product is built for a diverse student population and includes role-based access patterns, approved email/domain restrictions, and privacy controls for images and profile data. No product-specific accessibility requirements were identified beyond standard inclusive web accessibility practices and support for the app's academic and rostered access model.
