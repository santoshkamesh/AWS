import "./App.css";

import { useState } from "react";

function App() {
  const [file, setFile] = useState(null);

  const uploadFile = async () => {
    const res = await fetch(
      `YOUR_LAMBDA_URL?type=${file.type}`, //add your lambda url to get the signed url here, and make sure to pass the file type as a query parameter
    );

    const data = await res.json();

    const response = await fetch(data.url, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });

    if (!response.ok) {
      console.log("ERROR TEXT:", await response.text());
    }
    alert("Upload successful");
  };

  return (
    <div style={{ padding: 20 }}>
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />

      <button onClick={uploadFile}>Upload to S3</button>
    </div>
  );
}

export default App;
