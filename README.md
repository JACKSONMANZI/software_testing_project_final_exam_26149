# Home Care Connect – Software Testing Final Exam

**Student:** MANZI JACKSON  
**Student ID:** 26149

Home Care Connect is a full-stack application for managing caregivers, care recipients, care skills, zones, home visits and care notes. This repository contains the frontend, backend, database schema and API testing collection together.

## Repository structure

| Directory | Contents |
| --- | --- |
| `backend/` | Java 17 Spring Boot API, Maven wrapper, source code, existing Spring Boot context test and Postman collection |
| `frontend/` | React / Vite source code, dependency manifests and environment example |
| `database/` | PostgreSQL schema dump (seven tables; no seed records) |

## Prerequisites

- Java Development Kit (JDK) 17
- Node.js 18 or later, with npm
- PostgreSQL and the `psql` command-line client (the provided dump was generated with PostgreSQL 18.6; use a compatible version, preferably 18)
- Internet access for the first Maven/npm dependency installation
- Postman for the supplied API requests

All commands below assume Windows PowerShell and start from the repository root unless stated otherwise.

## 1. Set up the database

Create an empty PostgreSQL database called `homecare`. For example:

```powershell
psql -U postgres -c "CREATE DATABASE homecare;"
psql -U postgres -d homecare -v ON_ERROR_STOP=1 -f .\database\Home_Care_Connect_Database.sql
```

The script is a PostgreSQL plain-text dump; restore it only into an empty database. It contains schema definitions rather than test records. The database owner specified in the dump is `postgres`.

## 2. Start the backend

Open a terminal at the repository root:

```powershell
cd backend
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your_local_postgresql_password"
.\mvnw.cmd spring-boot:run
```

Replace the placeholder password with your own PostgreSQL password. The API uses `http://localhost:8080/api`. Database configuration is in `backend/src/main/resources/application.properties`; passwords are supplied as environment variables rather than committed to Git.

## 3. Start the frontend

Open a second terminal at the repository root:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173 in a browser. The frontend defaults to the backend API at `http://localhost:8080/api`. To change it, copy `frontend/.env.example` to `frontend/.env` and edit `VITE_API_URL`.

To generate a production build, run `npm run build` in the frontend directory.

## 4. Testing

- **Backend automated test:** with PostgreSQL running and the database environment variables set, open a backend terminal and run `.\mvnw.cmd test`. The supplied source contains one Spring Boot context-loading test.
- **API testing:** import `backend/home-care-connect-midterm.postman_collection.json` into Postman. It contains 54 request definitions. Start the backend first, create prerequisite records, and adjust resource IDs to match the actual IDs in your local database before sending dependent requests. The identity and contact fixtures in the packaged collection are synthetic examples.
- **Frontend:** run the application and follow the testing scenarios specified in your software testing report. The supplied frontend has no dedicated automated test suite.

The source archives do not contain the final report or separate test-result evidence. Submit any separately produced report, screenshots and results through the required course submission channel, or add them to the repository if appropriate.

## Submission hygiene

Generated frontend dependencies, Maven build artifacts, IDE files, and the old nested Git repository are excluded. Dependency manifests and project source files are retained. Do not commit passwords, actual patient records or personal information.
