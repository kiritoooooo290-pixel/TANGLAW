# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary users are Electrical Engineering students who want to explore renewable energy through interactive simulations and connect with their student community.

## Product Purpose

Tanglaw is a free renewable energy simulation hub and student community for Electrical Engineering students. It helps students explore engineering concepts through interactive simulations, an AI study partner, and community discussion.

## Positioning

Tanglaw combines hands-on engineering simulations with a student community. It is built for Electrical Engineering education and applied exploration.

## Operating Context

The platform is a Next.js web app backed by Supabase for authentication, profile data, community posts, and roster-based access rules. Students sign in with approved email or Google accounts, explore simulations, update profile preferences, and may participate in a People directory, follows, private gallery assets, and community posts. The project's README and migration files describe the expected implementation details and required Supabase configuration for production and local development.

## Capabilities and Constraints

- The simulation area currently includes an interactive circuit lab, with renewable energy as the product's academic focus.
- An AI study partner supports general engineering, energy, and simulation questions.
- The former Learn and Quiz pages have been removed. Their Supabase migrations and existing records are retained, but the current app no longer reads or writes that progress.
- Community content is authenticated, moderated, and kept private until approved.
- Profile features include avatar, cover, gallery uploads, privacy controls, follow counts, and discoverability settings.
- The AI assistant provides general study support and does not rely on a lesson catalog.
- Access rules are intentionally constrained: rostered or approved users are allowed into the app; non-rostered accounts are rejected.
- The app requires a configured Supabase project and env vars before the full auth and community workflows can run.

## Brand Commitments

The product name is `Tanglaw`. The experience is academic, modern, and student-first, with a renewable energy and engineering focus. The visual identity uses a clean, bright aesthetic with sky-blue accents, generous responsive spacing, and practical, approachable copy.

## Evidence on Hand

- `README.md` documents the simulation and community platform, Supabase setup, and required database migrations.
- `app/page.tsx` introduces Tanglaw as a renewable energy simulation hub with community and AI assistant entry points.
- `package.json` confirms the project is a Next.js 16 + React 19 + TypeScript app using Supabase and Tailwind.
- `supabase/migrations/` contains the database schema for learning progress, community posts, profiles, follows, notifications, and roster rules.

## Product Principles

- Keep hands-on exploration and clear academic support at the center of the experience.
- Design for technical rigor in Electrical Engineering concepts and applied practice.
- Support student belonging through community, peer visibility, and legitimate social learning.
- Respect privacy, roster restrictions, and role-based access to sensitive user data.
- Prioritize approachable simulations and meaningful student connection.

## Accessibility & Inclusion

The product is built for a diverse student population and includes role-based access patterns, approved email/domain restrictions, and privacy controls for images and profile data. No product-specific accessibility requirements were identified beyond standard inclusive web accessibility practices and support for the app's academic and rostered access model.
