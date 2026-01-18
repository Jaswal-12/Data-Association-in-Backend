const express = require("express");
const app = express();
const mongoose = require("mongoose");

const userModel = require("./models/user");
const postModel = require("./models/post");

const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

/* ---------- DB ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/Database-Association")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

/* ---------- MIDDLEWARE ---------- */
app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* ---------- ROUTES ---------- */

app.get("/", (req, res) => res.render("index"));
app.get("/login", (req, res) => res.render("login"));
app.get("/register", (req, res) => res.render("index"));

/* ---------- REGISTER ---------- */
app.post("/register", async (req, res) => {
    const { username, name, age, email, password } = req.body;

    let user = await userModel.findOne({ email });
    if (user) return res.send("User already exists");

    const hash = await bcrypt.hash(password, 10);

    user = await userModel.create({
        username,
        name,
        age,
        email,
        password: hash
    });

    const token = jwt.sign(
        { userid: user._id },
        "xyz"
    );

    res.cookie("token", token);
    res.redirect("/profile");
});

/* ---------- LOGIN ---------- */
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });
    if (!user) return res.send("Invalid credentials");

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.send("Invalid credentials");

    const token = jwt.sign(
        { userid: user._id },
        "xyz"
    );

    res.cookie("token", token);
    res.redirect("/profile");
});

/* ---------- PROFILE ---------- */
app.get("/profile", isLoggedIn, async (req, res) => {
    const user = await userModel
        .findById(req.user.userid)
        .populate("posts");

    res.render("profile", { user });
});

/* ---------- CREATE POST ---------- */
app.post("/post", isLoggedIn, async (req, res) => {
    const user = await userModel.findById(req.user.userid);

    const post = await postModel.create({
        user: user._id,
        content: req.body.content
    });

    user.posts.push(post._id);
    await user.save();

    res.redirect("/profile");
});

/* ---------- LOGOUT ---------- */
app.get("/logout", (req, res) => {
    res.clearCookie("token");
    res.redirect("/login");
});

/* ---------- AUTH ---------- */
function isLoggedIn(req, res, next) {
    const token = req.cookies.token;
    if (!token) return res.redirect("/login");

    try {
        const data = jwt.verify(token, "xyz");
        req.user = data;
        next();
    } catch (err) {
        return res.redirect("/login");
    }
}

app.listen(3000, () => console.log("Server running on port 3000"));
