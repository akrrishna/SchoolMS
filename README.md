# School Website Management System

A modern, full-stack web application for managing school content including notices, results, faculty information, events, and gallery. Built with Node.js, Express, MongoDB, and vanilla JavaScript.

## Features

- **Public Website**
  - Responsive, modern design
  - View notices, results, faculty, events, and gallery
  - News/Updates section
  - Contact and About pages

- **Admin Panel**
  - Secure authentication with JWT
  - Dashboard with statistics
  - Manage notices, results, faculty, events, and gallery
  - File uploads for PDFs and images
  - Real-time updates

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB (Mongoose)
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, Rate Limiting, Bcrypt
- **File Upload**: Multer

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd "schools website"
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
MONGO_URI=mongodb://localhost:27017/school-website
# OR for MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/school-website

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
NODE_ENV=development
```

4. (Optional) Seed demo data:
```bash
npm run seed
```

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000` (or the PORT specified in your `.env` file).

## Project Structure

```
schools-website/
├── backend/
│   ├── config/          # Database configuration
│   ├── models/          # Mongoose models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth, validation, upload middleware
│   ├── uploads/         # Uploaded files (PDFs, images)
│   └── server.js        # Express server entry point
│
├── frontend/
│   ├── public/          # Public website pages
│   │   ├── css/         # Public stylesheets
│   │   ├── js/          # Public JavaScript
│   │   └── images/      # Static images
│   │
│   └── admin/           # Admin panel pages
│       ├── css/         # Admin stylesheets
│       └── js/          # Admin JavaScript
│
├── .env                 # Environment variables (not committed)
├── .gitignore          # Git ignore rules
└── package.json        # Dependencies and scripts
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Admin logout
- `GET /api/auth/verify` - Verify token

### Public Endpoints
- `GET /api/notices` - Get all notices
- `GET /api/notices/:id` - Get single notice
- `GET /api/results` - Get all results
- `GET /api/results/:id` - Get single result
- `GET /api/faculty` - Get all faculty
- `GET /api/faculty/:id` - Get single faculty member
- `GET /api/events` - Get all events
- `GET /api/gallery` - Get gallery images

### Protected Endpoints (Admin Only)
- `POST /api/notices` - Create notice
- `PUT /api/notices/:id` - Update notice
- `DELETE /api/notices/:id` - Delete notice
- Similar endpoints for results, faculty, events, and gallery

## Configuration

### Admin Account

For initial admin setup, you can:
1. Use the seed script which creates a demo admin account
2. Create an admin manually through the database or a setup script

Default demo credentials (from seed script):
- Username: `admin`
- Password: `admin123` (change this in production!)

**⚠️ Important**: Always change default passwords in production environments.

## Development

### Scripts

- `npm start` - Start the server (production)
- `npm run dev` - Start the server with nodemon (development)
- `npm run seed` - Seed database with demo data

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGO_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret key for JWT tokens | Yes |
| `PORT` | Server port (default: 5000) | No |
| `NODE_ENV` | Environment (development/production) | No |

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Rate limiting on auth routes
- Helmet.js for security headers
- CORS configuration
- Input validation and sanitization
- File upload size limits

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Support

For issues, questions, or contributions, please open an issue on the GitHub repository.

## Acknowledgments

- Built with modern web technologies
- Responsive design principles
- Security best practices
