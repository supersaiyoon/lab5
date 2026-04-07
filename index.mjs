import express from "express";       // Server
import mysql from 'mysql2/promise';  // Database


// Hide database credentials
const dotenv = (await import("dotenv")).default;
dotenv.config();


// Server to listen on
const PORT = 3000;


const app = express();
app.set("view engine", "ejs");
app.use(express.static("public"));

// For Express to get values using POST method
app.use(express.urlencoded({extended:true}));


// Setting up database connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    waitForConnections: true
});


// Routes
app.get("/", async (req, res) => {
    // Populate dropdown list of authors
    let authorsSql = `SELECT authorId, firstName, lastName
                      FROM q_authors
                      ORDER BY lastName`;
    const [authorsRows] = await pool.query(authorsSql);

    // Populate dropdown list of categories
    let categoriesSql = `SELECT DISTINCT category
                         FROM q_quotes
                         ORDER BY category`;
    const [categoriesRows] = await pool.query(categoriesSql);
    res.render("index", {"authors":authorsRows, "categories":categoriesRows});
});

app.get("/searchByKeyword", async (req, res) => {
    let userKeyword = req.query.keyword;
    let sql = `SELECT quote, authorId, firstName, lastName
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE quote LIKE ?`;
    let sqlParams = [`%${userKeyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes":rows});
});

app.get("/searchByAuthor", async (req, res) => {
    let userAuthorId = req.query.authorId;
    let sql = `SELECT authorId, firstName, lastName, quote
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE authorId = ?`;
    let sqlParams = [userAuthorId];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes":rows});
});

app.get("/searchByCategory", async (req, res) => {
    let userCategory = req.query.categoryId;
    let sql = `SELECT authorId, firstName, lastName, quote
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE category = ?`;
    let sqlParams = [userCategory];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes":rows});
});

app.get("/searchByLikes", async (req, res) => {
    let minLikes = req.query.minLikes;
    let maxLikes = req.query.maxLikes;

    let sql = `SELECT authorId, firstName, lastName, quote
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE likes BETWEEN ? AND ?`;

    let sqlParams = [minLikes, maxLikes];
    const [rows] = await pool.query(sql, sqlParams);

    res.render("results", {"quotes":rows});
});

app.get("/api/author/:id", async (req, res) => {
    let authorId = req.params.id;
    let sql = `SELECT *
               FROM q_authors
               WHERE authorId = ?`;
    let [rows] = await pool.query(sql, [authorId]);
    res.send(rows);
});

// Verify database connectivity
app.get("/dbTest", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    }
    catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});

// Start server and listen for incoming requests on PORT
app.listen(PORT, () => {
    console.log(`[SERVER] Listening on port ${PORT}`);
});