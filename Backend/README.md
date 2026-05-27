# SCADA Login Backend

FastAPI backend for SCADA system authentication.

## Setup

### Prerequisites
- Python 3.8+
- pip

### Installation

1. Navigate to the Backend folder:
```bash
cd Backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
```

3. Activate virtual environment:
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

4. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Server

```bash
python main.py
```

The API will be available at `http://localhost:8000`

API documentation:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Demo Credentials

Use these credentials for testing:
- Username: `admin` | Password: `admin123`
- Username: `user` | Password: `user123`

## API Endpoints

### POST /login
Login endpoint for SCADA system.

**Request:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Welcome back, admin!",
  "token": "token_admin_..."
}
```

**Error Response (401):**
```json
{
  "detail": {
    "success": false,
    "message": "Invalid username or password."
  }
}
```

### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "running",
  "service": "SCADA Login API"
}
```

## Production Notes

1. Replace hardcoded credentials with a proper database
2. Use JWT tokens instead of simple hash-based tokens
3. Add password hashing (bcrypt)
4. Implement rate limiting
5. Add input validation and sanitization
6. Use environment variables for sensitive data
7. Deploy with production ASGI server (Gunicorn + Uvicorn)
