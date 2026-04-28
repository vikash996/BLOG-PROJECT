const express = require("express");
const app = express();
const axios = require("axios");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");
const authMiddleware = require("./middlewares/authMiddleware");

let isLogin = false;

connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.get("/", (req, res) => {
  res.render("pages/login");
});

app.get("/register", (req, res) => {
  res.render("pages/register");
});

app.post("/register", async (req, res) => {
  try {
    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password;

    await axios.post("http://localhost:5000/api/auth/register", {
      name: name,
      email: email,
      password: password
    });

    res.redirect("/");
  } catch (error) {
    console.log(error);
    res.send("Register failed");
  }
});

app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    message: "You are authorized",
    user: req.user
  });
});

app.post("/login", async (req, res) => {
  try {
    const email = req.body.email;
    const password = req.body.password;

    await axios.post("http://localhost:5000/api/auth/login", {
      email: email,
      password: password
    });

    isLogin = true;

    const postsData = await axios.get("http://localhost:5000/api/posts");

    res.render("pages/dashboard", {
      posts: postsData.data
    });
  } catch (error) {
    console.log(error);
    res.send("Login failed");
  }
});

app.get("/dashboard", async (req, res) => {
  if (!isLogin) {
    return res.redirect("/");
  }

  try {
    const postsData = await axios.get("http://localhost:5000/api/posts");

    res.render("pages/dashboard", {
      posts: postsData.data
    });
  } catch (error) {
    res.send("Error loading dashboard");
  }
});

app.get("/create-post", (req, res) => {
  if (!isLogin) {
    return res.redirect("/");
  }

  res.render("pages/createpost");
});

app.post("/create-post", async (req, res) => {
  try {
    const title = req.body.title;
    const content = req.body.content;

    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ZWIzYjBlYTVhYmM2NDcyNWI5NjA0NCIsImlhdCI6MTc3NzM0NTY0NywiZXhwIjoxNzc3NDMyMDQ3fQ.8UGVfoKfeNKb_OybHGVuReUsbjIfJfkwhjyM8Zgzzhw";

    await axios.post(
      "http://localhost:5000/api/posts",
      {
        title: title,
        content: content
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    res.redirect("/dashboard");
  } catch (error) {
    console.log(error);
    res.send("Post not created");
  }
});

app.get("/post/:id", async (req, res) => {
  if (!isLogin) {
    return res.redirect("/");
  }

  try {
    const id = req.params.id;

    const response = await axios.get("http://localhost:5000/api/posts/" + id);

    res.render("pages/post", {
      post: response.data
    });
  } catch (error) {
    console.log(error);
    res.send("Post not found");
  }
});

app.get("/logout", (req, res) => {
  isLogin = false;
  res.redirect("/");
});

module.exports = app;