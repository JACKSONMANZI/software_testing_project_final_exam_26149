# Home Care Connect – React Frontend

This frontend connects to the Spring Boot API at `http://localhost:8080/api`.

## Requirements
- Node.js 18 or newer
- Spring Boot backend running on port 8080
- Backend CORS must allow `http://localhost:5173` and the `PATCH` method

## Run
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Production build
```bash
npm run build
```

## Backend integration notes
- Caregiver update endpoint changes first name, last name and phone only. Zone assignment uses the dedicated PATCH endpoint. Skills are selected when creating a caregiver because the backend has no caregiver-skill update endpoint.
- Care note listing requires selecting a care recipient; the backend lists notes by recipient national ID.
- Care notes can only be created for visits with `VISITED` status.
- Home visit status transitions are restricted by the backend. The UI offers REQUESTED → ASSIGNED/DECLINED and ASSIGNED → VISITED/DECLINED.
- A home visit with care notes cannot be deleted.

## Optional API URL
Copy `.env.example` to `.env` and set `VITE_API_URL` if your API is hosted somewhere other than `http://localhost:8080/api`.
