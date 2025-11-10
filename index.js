/**
Name: Sierra Medvedeva
Date: 11/8/2025
Description: An API that estimates Diet Coke cans needed for a TV show season using the TVMaze API.
Bugs: Does not currently handle multiple seasons; it sums up ALL episodes listed for the show.
Reflection (including LLM use): Used Gemini to integrate external API logic (TVMaze). The hardest part of this entire assignment was coming up with an API itself, like the brainstorming.
*/

// Imports
import express from "express";
import fetch from "node-fetch"; 

const app = express();
const port = process.env.PORT || 3000; // Use environment variable or default port

// API Endpoint: /coke-estimate
app.get("/coke-estimate", async (req, res) => {
    // 1. Extract and validate required query parameters
    const { title, consumption_rate, unit } = req.query;

    if (!title || !consumption_rate || !unit) {
        return res.status(400).json({
            error: "Missing required query parameters.",
            required: ["title", "consumption_rate", "unit"]
        });
    }

    // Input validation for calculation parameters
    const rate = parseFloat(consumption_rate);
    if (isNaN(rate) || rate <= 0) {
         return res.status(400).json({ error: "Invalid consumption_rate. Must be a positive number." });
    }
    if (unit.toLowerCase() !== "hours" && unit.toLowerCase() !== "minutes") {
        return res.status(400).json({ error: "Invalid 'unit'. Use 'hours' or 'minutes'." });
    }

    try {
        // Step 1: Search external API for the show ID
        const searchUrl = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(title)}`;
        const searchResponse = await fetch(searchUrl);
        const searchData = await searchResponse.json();

        if (searchData.length === 0 || !searchData[0].show) {
            return res.status(404).json({ error: `Resource not found for title: ${title}` });
        }

        const showId = searchData[0].show.id;
        const officialTitle = searchData[0].show.name; 
        
        // Step 2: Fetch all episodes using the show ID
        const episodesUrl = `https://api.tvmaze.com/shows/${showId}/episodes`;
        const episodesResponse = await fetch(episodesUrl);
        const episodesData = await episodesResponse.json();
        
        if (episodesData.length === 0) {
            return res.status(404).json({ error: `No episodes found for show: ${officialTitle}` });
        }

        // Step 3: Aggregate total runtime (in minutes)
        let totalRuntimeMinutes = 0;
        
        episodesData.forEach(episode => {
            if (episode.runtime && !isNaN(parseInt(episode.runtime))) {
                totalRuntimeMinutes += parseInt(episode.runtime);
            }
        });

        // Step 4: Perform core calculation and rounding
        const runtimeHours = totalRuntimeMinutes / 60;
        
        // Total cans needed (rounded up)
        const totalCans = Math.ceil(runtimeHours * rate);

        // Step 5: Format the Output
        const displayRuntime = (unit.toLowerCase() === "hours") 
            ? `${runtimeHours.toFixed(2)} hours` 
            : `${totalRuntimeMinutes} minutes`;
        
        // Step 6: Return the final, context-relevant JSON response
        res.json({
            Requested_Show_Title: officialTitle,
            Total_Episodes_Found: episodesData.length,
            Estimated_Consumption_Rate: `${rate} cans per hour`,
            Total_Watch_Time: displayRuntime,
            Estimated_Diet_Coke_Cans_Needed: totalCans, 
            Professor_Needs_Message: `Professor needs ${totalCans} cans of Diet Coke to finish watching all ${episodesData.length} episodes of "${officialTitle}".`
        });

    } catch (error) {
        console.error("External API Error:", error);
        res.status(500).json({ 
            error: "An internal server error occurred during external API processing.",
            details: error.message 
        });
    }
});


// Default Root Route
app.get("/", (req, res) => {
    res.json({ 
        message: "API root endpoint.",
        usage_example: `/coke-estimate?title=ShowTitle&consumption_rate=1.2&unit=hours` 
    });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});