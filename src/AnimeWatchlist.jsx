import React, { useEffect, useState } from "react";
import supabase from "./supabase"; // Ensure this file exports the correct Supabase client
import { motion } from "framer-motion";
import './AnimeWatchlist.css';

const AnimeWatchlist = () => {
  const [animeList, setAnimeList] = useState([]);
  const [search, setSearch] = useState("");
  const [newAnime, setNewAnime] = useState({
    title: "",
    status: "Watching",
    episodes_watched: "",
    rating: "",
  });

  useEffect(() => {
    fetchAnime();
  }, []);

  // Fetch Anime List from Supabase
  async function fetchAnime() {
    const { data, error } = await supabase.from("anime_watchlist").select("*");
    if (error) {
      console.error("Error fetching anime:", error);
    } else {
      console.log("Fetched anime data:", data); // Log the data to see the content
      setAnimeList(data);
    }
  }

  // Add Anime to the list
  async function addAnime() {
    if (!newAnime.title) return alert("Title is required!");

    const animeData = {
      ...newAnime,
      episodes_watched: newAnime.episodes_watched ? +newAnime.episodes_watched : 0,
      rating: newAnime.rating ? +newAnime.rating : 0,
    };

    // Optimistically update the list before adding to the database
    const updatedAnimeList = [animeData, ...animeList];
    setAnimeList(updatedAnimeList); // Update state with the new anime at the front

    // Insert new anime into the database
    const { data, error } = await supabase.from("anime_watchlist").insert([animeData]);

    if (error) {
      console.error("Error adding anime:", error);
      return;
    }

    if (data) {
      console.log("Anime added successfully:", data);
      // Reset input fields
      setNewAnime({ title: "", status: "Watching", episodes_watched: "", rating: "" });
    }
  }

  // Delete Anime from the list
  async function deleteAnime(id) {
    const { error } = await supabase.from("anime_watchlist").delete().eq("id", id);
    if (error) console.error("Error deleting anime:", error);
    else setAnimeList(animeList.filter((anime) => anime.id !== id));
  }

  const filteredAnime = animeList.filter((anime) =>
    anime.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="anime-watchlist">
      <h1 className="title">📺 Anime Watchlist</h1>

      {/* Search Bar */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search Anime..."
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Add Anime Section */}
      <div className="add-anime">
        <input
          type="text"
          placeholder="Enter anime title"
          value={newAnime.title}
          onChange={(e) => setNewAnime({ ...newAnime, title: e.target.value })}
        />
        <select
          value={newAnime.status}
          onChange={(e) => setNewAnime({ ...newAnime, status: e.target.value })}
        >
          <option value="Watching">Watching</option>
          <option value="Completed">Completed</option>
          <option value="On Hold">On Hold</option>
          <option value="Dropped">Dropped</option>
          <option value="Plan to Watch">Plan to Watch</option>
        </select>
        <input
          type="number"
          placeholder="Episodes watched"
          value={newAnime.episodes_watched}
          onChange={(e) => setNewAnime({ ...newAnime, episodes_watched: e.target.value })}
        />
        <input
          type="number"
          placeholder="Rating (0-10)"
          value={newAnime.rating}
          onChange={(e) => setNewAnime({ ...newAnime, rating: e.target.value })}
        />
        <button onClick={addAnime}>Add Anime</button>
      </div>

      {/* Anime List by Category */}
      {["Watching", "Completed", "On Hold", "Dropped", "Plan to Watch"].map((category) => (
        <div key={category} className="category-container">
          <h2 className="category-title">{category}</h2>
          <div className="anime-list">
            {filteredAnime.filter((anime) => anime.status === category).map((anime) => (
              <motion.div
                key={anime.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="anime-card"
              >
                <h3>{anime.title}</h3>
                <p>Episodes Watched: {anime.episodes_watched}</p>
                <p>Rating: {anime.rating}/10</p>
                <p>Status: {anime.status}</p>
                <button
                  className="delete-btn"
                  onClick={() => deleteAnime(anime.id)}
                >
                  🗑 Delete
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AnimeWatchlist;
