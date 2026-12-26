
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const activityRoutes = require("./routes/activityRoutes");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/activities", activityRoutes);

app.use(express.static("public"));
app.get("/", (req, res) => {
    res.send("Welcome to Eco-Friendly Lifestyle Tracker!");
});

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB connection failed:", error.message);
    });
