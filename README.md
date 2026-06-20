# 📦 S3 Direct File Upload (React + AWS Lambda + Presigned URL + S3 Trigger)

This project demonstrates a complete serverless file upload system using:

- React (frontend)
- AWS Lambda (backend)
- Amazon S3 (file storage)
- Pre-signed URLs (secure direct upload)
- S3 event triggers (post-upload processing)

---

# 🚀 What This Project Does

You can:

1. Select a file in React
2. Request a secure upload URL from Lambda
3. Upload file directly to S3 (no backend file handling)
4. Automatically trigger another Lambda when upload completes

---

# 🧱 Architecture Flow

React App
↓
Lambda (Generate Presigned URL)
↓
S3 Direct Upload (PUT)
↓
S3 Event Trigger
↓
Lambda (Process Uploaded File)

---

# 📁 Project Structure

s3upload/
│
├── src/
│ └── App.js # React frontend
│
├── function-1/
│ └── index.mjs # S3 trigger Lambda (runs after upload)
│
├── function-2/
│ └── index.mjs # Presigned URL generator Lambda

---

# 🖥️ Frontend (React)

📍 File: `src/App.js`

### What it does:

- Selects a file
- Calls Lambda to get a pre-signed URL
- Uploads file directly to S3

```js
import "./App.css";
import { useState } from "react";

function App() {
  const [file, setFile] = useState(null);

  const uploadFile = async () => {
    if (!file) return alert("Please select a file");

    // Step 1: Get presigned URL from Lambda
    const res = await fetch(
      `YOUR_LAMBDA_URL?type=${file.type}`
    );

    const data = await res.json();

    // Step 2: Upload directly to S3
    const response = await fetch(data.url, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });

    if (!response.ok) {
      console.log("Upload failed:", await response.text());
      return;
    }

    alert("Upload successful!");
  };

  return (
    <div style={{ padding: 20 }}>
      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <button onClick={uploadFile}>
        Upload to S3
      </button>
    </div>
  );
}

export default App;
🔐 Lambda Function 1 — S3 Trigger Handler

📍 File: function-1/index.mjs

What it does:

Runs automatically when a file is uploaded to S3.

export const handler = async (event) => {
  console.log("S3 EVENT RECEIVED:", JSON.stringify(event, null, 2));

  for (const record of event.Records) {
    const bucket = record.s3.bucket.name;
    const key = record.s3.object.key;

    console.log("New file uploaded:");
    console.log("Bucket:", bucket);
    console.log("Key:", key);
  }

  return {
    statusCode: 200,
  };
};
🔐 Lambda Function 2 — Presigned URL Generator

📍 File: function-2/index.mjs

What it does:

Generates a secure temporary URL that allows direct upload to S3.

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({
  region: "YOUR_REGION", // e.g. ap-southeast-2
});

export const handler = async (event) => {
  try {
    const bucket = "YOUR_BUCKET_NAME";

    const fileType =
      event.queryStringParameters?.type || "image/jpeg";

    const fileName = `uploads/${Date.now()}`;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: fileName,
      ContentType: fileType,
    });

    const url = await getSignedUrl(s3, command, {
      expiresIn: 60,
    });

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url,
        fileName,
      }),
    };
  } catch (err) {
    console.error("Lambda error:", err);

    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({
        message: "Lambda failed",
        error: err.message,
      }),
    };
  }
};
⚙️ Setup Instructions
1. Create S3 Bucket
Enable public access blocking (keep ON)
No need to make bucket public
2. Configure S3 CORS

Go to S3 → Permissions → CORS:

[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["PUT", "GET", "POST"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }
]
3. Lambda 1 (S3 Trigger)
Attach S3 event trigger
Event type: PUT (ObjectCreated)
Prefix: uploads/
4. Lambda 2 (Presigned URL)

IAM Role must allow:

{
  "Effect": "Allow",
  "Action": "s3:PutObject",
  "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/uploads/*"
}
5. Update React App

Replace:

YOUR_LAMBDA_URL

with your actual Lambda Function URL.

⚠️ Common Issues
❌ 403 Forbidden
Missing IAM permissions for s3:PutObject
❌ SignatureDoesNotMatch
Region mismatch between S3 and Lambda
Modified presigned URL
❌ CORS Error
Missing S3 CORS configuration
Missing Lambda CORS headers
❌ S3 upload works but trigger not firing
S3 event notification not configured
Wrong prefix filter
💡 Key Concepts Learned
Pre-signed URLs for secure uploads
Direct-to-S3 browser uploads
Event-driven architecture
Serverless file processing
🎯 Result

You now have a fully working serverless pipeline:

✔ No backend file handling
✔ Secure uploads using AWS signatures
✔ Automatic processing using Lambda triggers
✔ Scalable and production-style architecture
```
