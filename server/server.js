import express from "express";
import cors from "cors";
import {
  S3Client,
  PutObjectCommand,
  ListObjectsV2Command,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import "dotenv/config";

const app = express();
const port = process.env.PORT || 5000;

// CORS config
const corsConfig = {
  origin: [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:5174",
  ],
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsConfig));
app.use(express.json());

// S3
const s3 = new S3Client({
  region: "ap-southeast-1",
  endpoint: "http://localhost:4566",
  forcePathStyle: true,
  credentials: {
    accessKeyId: "test",
    secretAccessKey: "test",
  },
});

const BUCKET_NAME = "waragud-nga-bucket";

// Middleware for log requests
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`${timestamp}: ${req.method} ${req.url}`);
  next();
});

// welcome page
app.get("/", (req, res) => {
  res.json({
    message: "🚀 S3 Upload API - LocalStack",
    status: "online",
    endpoints: {
      upload: "POST /api/s3/upload",
      list: "GET /api/s3/files",
      download: "GET /api/s3/download/:key",
      delete: "DELETE /api/s3/delete/:key",
    },
  });
});

// upload file to s3
app.post("/api/s3/upload", async (req, res) => {
  try {
    const { fileName, content } = req.body;

    if (!fileName || !content) {
      return res.status(400).json({
        success: false,
        error: "fileName and content are required",
      });
    }

    // Sanitize filename and add .txt extension
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9-_]/g, "_");
    const key = `${sanitizedFileName}.txt`;

    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
      Body: content,
      ContentType: "text/plain",
    };

    await s3.send(new PutObjectCommand(params));

    console.log(`✅ Uploaded: ${key}`);

    res.json({
      success: true,
      message: "File uploaded successfully!",
      fileName: key,
      bucket: BUCKET_NAME,
    });
  } catch (error) {
    console.error("❌ S3 Error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Get all the files in s3
app.get("/api/s3/files", async (req, res) => {
  try {
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
    });

    const response = await s3.send(command);
    const files =
      response.Contents?.map((file) => ({
        key: file.Key,
        size: file.Size,
        lastModified: file.LastModified,
      })) || [];

    res.json({
      success: true,
      files,
      count: files.length,
    });
  } catch (error) {
    console.error("❌ S3 List Error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Download file from s3
app.get("/api/s3/download/:key", async (req, res) => {
  try {
    const { key } = req.params;

    if (!key) {
      return res.status(400).json({
        success: false,
        error: "File key is required",
      });
    }

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const response = await s3.send(command);

    // Convert stream to string for text files
    const streamToString = (stream) =>
      new Promise((resolve, reject) => {
        const chunks = [];
        stream.on("data", (chunk) => chunks.push(chunk));
        stream.on("error", reject);
        stream.on("end", () => resolve(Buffer.concat(chunks)));
      });

    const bodyContents = await streamToString(response.Body);

    console.log(`✅ Downloaded: ${key}`);

    // Set headers for file download
    res.setHeader("Content-Disposition", `attachment; filename="${key}"`);
    res.setHeader(
      "Content-Type",
      response.ContentType || "application/octet-stream",
    );
    res.send(bodyContents);
  } catch (error) {
    console.error("❌ S3 Download Error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Delete file from s3
app.delete("/api/s3/delete/:key", async (req, res) => {
  try {
    const { key } = req.params;

    if (!key) {
      return res.status(400).json({
        success: false,
        error: "File key is required",
      });
    }

    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    await s3.send(command);

    console.log(`🗑️ Deleted: ${key}`);

    res.json({
      success: true,
      message: `File ${key} deleted successfully`,
      fileName: key,
    });
  } catch (error) {
    console.error("❌ S3 Delete Error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.listen(port, () => {
  console.log(`
╔════════════════════════════════════════════╗
║  🚀 S3 Upload Server Running               ║
║  📍 http://localhost:${port}                  ║
║  🪣 Bucket: ${BUCKET_NAME}                  ║
║  🔗 LocalStack: http://localhost:4566      ║
╚════════════════════════════════════════════╝
  `);
});
