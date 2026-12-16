# JobWallah Frontend

The React and Vite frontend for JobWallah. It connects to the Spring Boot API using `VITE_API_BASE_URL`.

From this directory:

```powershell
npm ci
$env:VITE_API_BASE_URL = "http://localhost:8080"
npm run dev
```

See the [project README](../README.md) for database configuration, Docker Compose setup, API details, and test commands.
