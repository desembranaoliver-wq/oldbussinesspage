const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve the static portfolio pages and shared stylesheet from this folder.
app.use(express.static(__dirname));

app.listen(PORT, () => {
    console.log(`Portfolio is running at http://localhost:${PORT}`);
});
