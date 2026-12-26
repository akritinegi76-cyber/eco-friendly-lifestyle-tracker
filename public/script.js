
const form = document.getElementById("activityForm");
const activityList = document.getElementById("activityList");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const title = document.getElementById("title").value;
    const category = document.getElementById("category").value;
    const points = Number(document.getElementById("points").value);

    try {
        const response = await fetch("/api/activities/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, category, points })
        });

        const result = await response.json();

        if (response.ok) {
            alert("Activity added successfully!");
            form.reset();
            loadActivities();
        } else {
            alert(result.message);
        }
    } catch (error) {
        alert("Error connecting to server.");
    }
});

async function loadActivities() {
    try {
        const response = await fetch("/api/activities");
        const activities = await response.json();
        updatePlanetProgress(activities);
        updateWeeklyProgress(activities);

        activityList.innerHTML = "";

        let total = 0;

        activities.forEach(function (activity) {
            total += activity.points;
        });

        document.getElementById("totalPoints").textContent = total;
        document.getElementById("activityCount").textContent = activities.length;

        const categories = ["Transport", "Energy", "Water", "Waste", "Food"];

        const categoryCounts = categories.map(category =>
            activities.filter(activity => activity.category === category).length
        );

        const ctx = document.getElementById("categoryChart");

        if (window.categoryChartInstance) {
            window.categoryChartInstance.destroy();
        }

        if (ctx && window.Chart) {
            window.categoryChartInstance = new Chart(ctx, {
                type: "doughnut",
                data: {
                    labels: categories,
                    datasets: [{
                        data: categoryCounts,
                        backgroundColor: [
                            "#2e8b57", "#f4c542", "#3498db",
                            "#9b59b6", "#e67e22"
                        ]
                    }]
                },
                options: { responsive: true }
            });
        }

        activities.forEach(function (activity) {
            const item = document.createElement("div");
            item.className = "activity-card";

            const title = document.createElement("h3");
            title.textContent = activity.title;

            const category = document.createElement("p");
            category.textContent = "Category: " + activity.category;

            const points = document.createElement("p");
            points.textContent = "Points: " + activity.points;

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete Activity";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", async function () {
                if (confirm("Are you sure you want to delete this activity?")) {
                    const deleteResponse = await fetch(
                        "/api/activities/" + activity._id,
                        { method: "DELETE" }
                    );

                    if (deleteResponse.ok) {
                        alert("Activity deleted successfully!");
                        loadActivities();
                    } else {
                        alert("Unable to delete activity.");
                    }
                }
            });

            item.appendChild(title);
            item.appendChild(category);
            item.appendChild(points);
            item.appendChild(deleteButton);

            activityList.appendChild(item);
        });

    } catch (error) {
        console.error("Error loading activities:", error);
    }
}

loadActivities();

async function completeGoal(button, points) {
    const goalCard = button.parentElement;
    const title = goalCard.querySelector("h3").textContent;

    let category = "Energy";

    if (title.includes("Bicycle")) {
        category = "Transport";
    } else if (title.includes("Water")) {
        category = "Water";
    } else if (title.includes("Recycle")) {
        category = "Waste";
    }

    try {
        const response = await fetch("/api/activities/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                category: category,
                points: points
            })
        });

        if (response.ok) {
            alert("Congratulations! You earned " + points + " points!");
            loadActivities();
        } else {
            alert("Could not complete goal.");
        }

    } catch (error) {
        alert("Error connecting to server.");
        console.error(error);
    }
}
// DARK MODE TOGGLE
const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "☀️ Light Mode";
    } else {
        themeToggle.textContent = "🌙 Dark Mode";
    }
});

// WEEKLY PROGRESS TRACKER

let weeklyChartInstance = null;

function updateWeeklyProgress(activities) {
    const today = new Date();
    const labels = [];
    const dailyCounts = [];

    // Prepare the last 7 days
    for (let i = 6; i >= 0; i--) {
        const day = new Date(today);
        day.setHours(0, 0, 0, 0);
        day.setDate(today.getDate() - i);

        labels.push(
            day.toLocaleDateString("en-US", { weekday: "short" })
        );

        const nextDay = new Date(day);
        nextDay.setDate(day.getDate() + 1);

        const count = activities.filter(activity => {
            const activityDate = new Date(activity.date);

            return activityDate >= day && activityDate < nextDay;
        }).length;

        dailyCounts.push(count);
    }

    // Calculate weekly total
    const weeklyTotal = dailyCounts.reduce(
        (total, count) => total + count, 0
    );

    document.getElementById("weeklyTotal").textContent = weeklyTotal;

    // Create weekly chart
    const ctx = document.getElementById("weeklyChart");

    if (weeklyChartInstance) {
        weeklyChartInstance.destroy();
    }

    weeklyChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Activities Completed",
                data: dailyCounts,
                backgroundColor: "#278451",
                borderRadius: 8,
                barThickness: 25
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

// ===== MY GREEN PLANET PROGRESS =====


// ===== MY GREEN PLANET PROGRESS =====

function updatePlanetProgress(activities) {
    const totalPoints = activities.reduce((sum, activity) => {
        return sum + Number(activity.points || 0);
    }, 0);

    const progress = Math.min((totalPoints / 500) * 100, 100);

    const progressFill = document.getElementById("planetProgressFill");
    const progressText = document.getElementById("planetProgressText");
    const planetLevel = document.getElementById("planetLevel");
    const planetEmoji = document.getElementById("planetEmoji");

    if (!progressFill || !progressText || !planetLevel) return;

    progressFill.style.width = progress + "%";
    progressText.textContent = Math.round(progress) + "%";

    if (totalPoints < 100) {
        planetEmoji.textContent = "🌱";
        planetLevel.textContent = "🌱 Seedling stage — your planet is beginning to grow!";
    } else if (totalPoints < 250) {
        planetEmoji.textContent = "🌿";
        planetLevel.textContent = "🌿 Growing stage — new life is appearing!";
    } else if (totalPoints < 400) {
        planetEmoji.textContent = "🌳";
        planetLevel.textContent = "🌳 Forest stage — your planet is becoming greener!";
    } else {
        planetEmoji.textContent = "🌍";
        planetLevel.textContent = "🌎 Green Planet stage — you are an Eco Champion!";
    }
}
