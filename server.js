require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const Restaurant = require("./models/Restaurant");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Connect DB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err.message));

/**
 * 4) GET all restaurants (select all columns)
 * AND
 * 6) GET selected columns + sortBy=ASC/DESC
 *
 * /restaurants
 * /restaurants?sortBy=ASC
 * /restaurants?sortBy=DESC
 */
app.get("/restaurants", async (req, res) => {
  try {
    const { sortBy } = req.query;

    // If sortBy exists -> requirement #6 (selected columns + sort)
    if (sortBy) {
      const dir = String(sortBy).toUpperCase() === "DESC" ? -1 : 1;

      const data = await Restaurant.find(
        {},
        {
          _id: 1, // "id" requirement -> Mongo gives _id; we include it
          cuisine: 1,
          name: 1,
          city: 1,
          restaurant_id: 1,
        }
      ).sort({ restaurant_id: dir });

      return res.json(data);
    }

    // Else -> requirement #4 (all columns)
    const data = await Restaurant.find({});
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

/**
 * 5) GET all restaurant details by cuisine (select all columns)
 * /restaurants/cuisine/Japanese
 */
app.get("/restaurants/cuisine/:cuisine", async (req, res) => {
  try {
    const cuisine = req.params.cuisine;

    // case-insensitive match helps if data has inconsistent casing
    const data = await Restaurant.find({
      cuisine: { $regex: `^${cuisine}$`, $options: "i" },
    });

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

/**
 * 7) GET restaurants where cuisine == Delicatessen AND city != Brooklyn
 * - include cuisines(name says cuisines but field is cuisine), name, city
 * - exclude id
 * - sort by name ascending
 *
 * /restaurants/Delicatessen
 */
app.get("/restaurants/:cuisine", async (req, res) => {
  try {
    const cuisine = req.params.cuisine;

    const data = await Restaurant.find(
      {
        cuisine: { $regex: `^${cuisine}$`, $options: "i" },
        city: { $ne: "Brooklyn" },
      },
      {
        _id: 0, // exclude id
        cuisine: 1,
        name: 1,
        city: 1,
      }
    ).sort({ name: 1 });

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
