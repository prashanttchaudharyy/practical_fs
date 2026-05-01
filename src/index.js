const express = require('express');
const mongoose = require("mongoose");
const shortid = require("shortid");
const URL = require("./models/url");


const app = express();
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/url-shortener")
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));


app.post("/shortUrl", async(req, res) => {
    const body = req.body;

    if (!req.body || !req.body.url) {
        return res.status(400).json({ error: "URL is required" });
    }

    const shortId = shortid();

    await URL.create({
        shortId: shortId,
        redirectURL: body.url,
        visitHistory: [],
    });
    
    return res.json({
        shortUrl: `http://localhost:5000/${shortId}`,
    });
});

app.get("/:shortId", async (req, res) => {
    const shortId = req.params.shortId;

    const entry = await URL.findOneAndUpdate(
        { shortId },
        {
            $push: {
                visitHistory: {
                    timestamp: Date.now(),
                },
            },
        },
        { new: true } 
    );

    if (!entry) return res.status(404).send("URL not found");

    res.redirect(entry.redirectURL);
});

app.patch("/:shortId", async (req, res) => {
    const shortId = req.params.shortId;

    if (!req.body || !req.body.url) {
        return res.status(400).json({ error: "URL required" });
    }

    const updated = await URL.findOneAndUpdate(
        { shortId },
        { redirectURL: req.body.url },
        { new: true } 
    );

    if (!updated) {
        return res.status(404).json({ error: "Not found" });
    }

    res.json(updated);
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});