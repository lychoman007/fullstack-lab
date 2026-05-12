const express = require("express");

const app = express();

app.get("/api", (req, res) => {

  res.json({
    message: "Backend Connected Successfully!"
  });

});

app.listen(5000, () => {
  console.log("Backend running on port 5000");
});