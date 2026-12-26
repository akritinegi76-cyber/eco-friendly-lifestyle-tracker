
const express = require("express");
const router = express.Router();

const Activity = require("../models/ActivityModel");

// Add a new activity
router.post("/add", async (req, res) => {
    try {
        const newActivity = new Activity({
            title: req.body.title,
            category: req.body.category,
            points: req.body.points
        });

        await newActivity.save();

        res.status(201).json({
            message: "Activity added successfully!",
            activity: newActivity
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all activities
router.get("/", async (req, res) => {
    try {
        const activities = await Activity.find();
        res.json(activities);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete an activity
router.delete("/:id", async (req, res) => {
    try {
        const deletedActivity = await Activity.findByIdAndDelete(req.params.id);

        if (!deletedActivity) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        res.json({
            message: "Activity deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
