
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true,
        enum: ["Transport", "Energy", "Water", "Waste", "Food"]
    },

    points: {
        type: Number,
        default: 0
    },

    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Activity", activitySchema);
