import { useEffect, useState } from "react";

function App() {

  const [message, setMessage] = useState("");

  useEffect(() => {

    fetch("/api")
      .then(res => res.json())
      .then(data => setMessage(data.message))
      .catch(() => setMessage("Backend is unavailable right now."));

  }, []);

  return (
    <div className="App">
      <div className="App-header">
        <h1>Fullstack Lab</h1>
      <h2>{message}</h2>
      </div>
    </div>
  );
}

export default App;
