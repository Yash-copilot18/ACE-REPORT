# Ace-Report SCADA Login System

Modern SCADA login system with React frontend and FastAPI backend.

## Project Structure

```
Ace-Report/
├── Frontend/
│   └── vite-project/          # React Vite application
│       ├── src/
│       │   ├── Login.jsx       # Login component with API integration
│       │   ├── Login.css       # Login styling (dark theme)
│       │   ├── App.jsx         # Main app component
│       │   └── main.jsx        # Entry point
│       ├── .env                # Environment variables
│       ├── package.json        # Dependencies
│       └── vite.config.js      # Vite configuration
└── Backend/
    ├── main.py                 # FastAPI application
    ├── requirements.txt        # Python dependencies
    └── README.md               # Backend documentation
```

## Quick Start

### Backend Setup

1. Navigate to Backend folder:
```bash
cd Backend
```

2. Create and activate virtual environment:
```bash
python -m venv venv
venv\Scripts\activate    # Windows
# or
source venv/bin/activate # macOS/Linux
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the server:
```bash
python main.py
```

Server runs at: `http://localhost:8000`

### Frontend Setup

1. Navigate to Frontend folder:
```bash
cd Frontend/vite-project
```

2. Install dependencies:
```bash
npm install
```

3. Run development server:
```bash
npm run dev
```

Frontend runs at: `http://localhost:5173` (or next available port)

## Testing the Login

1. Start both servers (Backend on port 8000, Frontend on port 5173)
2. Open frontend in browser
3. Use demo credentials:
   - Username: `admin` | Password: `admin123`
   - Username: `user` | Password: `user123`

## Features

- **Modern Dark Theme**: Glassmorphism UI with gradients
- **React Frontend**: Functional components with hooks
- **FastAPI Backend**: Fast, modern Python web framework
- **Axios Integration**: Clean API communication
- **CORS Enabled**: Frontend-backend communication setup
- **Error Handling**: Comprehensive error messages
- **Loading States**: User feedback during authentication
- **Local Storage**: Token persistence

## Technologies Used

### Frontend
- React 18
- Vite
- Axios
- Modern CSS with gradients and animations

### Backend
- FastAPI
- Pydantic (validation)
- Uvicorn (ASGI server)
- CORS middleware

## API Documentation

When running the backend, access interactive API docs:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Next Steps

1. Integrate with real authentication system (database)
2. Add JWT token validation
3. Implement password hashing
4. Add user registration
5. Create dashboard component
6. Add more API endpoints
7. Deploy to production

## Notes

- Both servers must be running for the application to work
- Backend uses CORS to allow requests from frontend
- Demo credentials are hardcoded (replace in production)
- Token is stored in localStorage (not secure for production)

## Troubleshooting

**Frontend can't connect to backend?**
- Check backend is running on port 8000
- Verify CORS middleware is enabled
- Check .env file has correct API URL

**Port already in use?**
- Change port in main.py (FastAPI)
- Vite will auto-select next available port (React)

**Dependencies not installing?**
- Ensure Python 3.8+ for backend
- Ensure Node.js 16+ for frontend
- Try deleting node_modules and reinstalling
