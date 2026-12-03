---
urlSlug: transporte
order: 1
title: University Transport System
kind: Public-sector system
summary: Student transport management with three access roles, signed QR Code boarding and security reviews.
year: "2026"
role: Full stack development, architecture and deploy
status: Deploy validated on a VPS
stack: [Django 6, DRF, React 19, PostgreSQL]
infra: [Docker, nginx, Gunicorn]
focus: [Authentication, Auditing, Data privacy (LGPD)]
cover: /covers/transporte.svg
coverAlt: Placeholder illustration of the transport system — student card with QR Code and bus route
metrics:
  - value: "3"
    label: access roles, deny by default
  - value: "11"
    label: entities in the domain model
  - value: "4"
    label: containers orchestrated in production
featured: true
---

## The problem

Student transport to schools and universities was organised manually, with passenger lists for each trip and paper checks at boarding. Staff assigning vehicles and drivers had little visibility of the operation. The system also stores national ID numbers and enrolment documents, which require protection.

## The solution

The system has three roles, each with a screen suited to its task:

- Passengers confirm their outbound and return trips for each day and show a digital card with a QR Code.
- Drivers scan the QR with their phone camera to register boarding.
- Admins open the day's plan, assign vehicles and drivers, and set which institutions each vehicle serves.

## Technical decisions

- Roles come from the database, never from the client. Authorisation is *default-deny*: no profile, no access.
- The first QR Code used an unsigned id, which allowed forgery. The token is now signed server-side and expires in a day. The backend rejects tampered tokens, unconfirmed trips and duplicate boardings.
- Enrolment documents never sit behind a public URL: Django authorises and nginx serves them through an internal route. Uploads are validated by actual file content, limited in size and given random names.
- As it was also an academic project, the system applies design patterns such as Observer for notifications, Facade for planning and a service layer.
- The application edge uses HSTS, CSP, secure cookies and per-IP login throttling.

## Results

- Full deploy validated on a VPS in São Paulo, with four containers (database, API, front-end and proxy).
- Three security review rounds. The issues found (IDOR, forgeable QR and public media) were fixed.
- Next steps: custom domain with a Let's Encrypt certificate and automated backups.
