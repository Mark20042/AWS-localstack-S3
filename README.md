# AWS LocalStack S3 File Manager

A full-stack application demonstrating AWS S3 operations using **LocalStack** for local development. Upload, download, list, and delete files from an S3-compatible bucket without needing real AWS credentials.

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-19-blue)
![LocalStack](https://img.shields.io/badge/LocalStack-S3-orange)

## ✨ Features

- 📤 **Upload** - Create text files and upload to S3 bucket
- 📥 **Download** - Download files directly from the bucket
- 📋 **List Files** - View all files with size and modification date
- 🗑️ **Delete** - Remove files from the bucket
- 🎨 **Modern UI** - Sleek cyberpunk-inspired interface with Tailwind CSS

## 🛠️ Tech Stack

### Backend
- **Express.js** - REST API server
- **AWS SDK v3** - S3 client operations
- **LocalStack** - AWS cloud emulation

### Frontend
- **React 19** - UI library
- **Vite** - Build tool
- **Tailwind CSS v4** - Styling
- **Axios** - HTTP client

## 📋 Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [Docker](https://www.docker.com/) (for LocalStack)
- [LocalStack](https://localstack.cloud/) running on `localhost:4566`

## 🚀 Getting Started

### 1. Start LocalStack

```bash
docker run -d -p 4566:4566 localstack/localstack
```

### 2. Install Dependencies

**Server:**
```bash
cd server
npm install
```

**Client:**
```bash
cd client
npm install
```

### 3. Run the Application

**Start the backend server (creates bucket automatically):**
```bash
cd server
npm run dev
```

**Start the frontend (in a separate terminal):**
```bash
cd client
npm run dev
```

### 4. Access the App

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | API info & status |
| `POST` | `/api/s3/upload` | Upload a file |
| `GET` | `/api/s3/files` | List all files |
| `GET` | `/api/s3/download/:key` | Download a file |
| `DELETE` | `/api/s3/delete/:key` | Delete a file |

### Upload Example

```bash
curl -X POST http://localhost:5000/api/s3/upload \
  -H "Content-Type: application/json" \
  -d '{"fileName": "hello", "content": "Hello World!"}'
```

## 📁 Project Structure

```
AWS-localstack/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   └── S3Upload.jsx
│   │   └── utils/          # API utilities
│   └── package.json
├── server/                 # Express backend
│   ├── server.js           # Main server file
│   ├── create-bucket.js    # Bucket initialization
│   ├── delete-bucket.js    # Bucket cleanup utility
│   └── package.json
└── README.md
```

## ⚙️ Configuration

The server connects to LocalStack with these default settings:

```javascript
{
  region: "ap-southeast-1",
  endpoint: "http://localhost:4566",
  credentials: {
    accessKeyId: "test",
    secretAccessKey: "test"
  }
}
```

Bucket name: `waragud-nga-bucket`

## 📄 License

MIT License - feel free to use this project for learning and development purposes.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
