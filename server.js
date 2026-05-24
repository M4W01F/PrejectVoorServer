"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const express_ejs_layouts_1 = __importDefault(require("express-ejs-layouts"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const express_session_1 = __importDefault(require("express-session"));
const body_parser_1 = __importDefault(require("body-parser"));
const bcrypt_1 = __importDefault(require("bcrypt"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// EJS instellen
app.set("view engine", "ejs");
app.set("views", path_1.default.join(process.cwd(), "views"));
app.use(express_ejs_layouts_1.default);
app.set("layout", "layout");
// Sessions voor login
app.use((0, express_session_1.default)({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dagen
        httpOnly: true,
        secure: process.env.NODE_ENV === "production" // true voor https (dus render of wanneer het gehost wordt) false voor http (dus local host)
    }
}));
// Nodig voor POST forms (login/register)
app.use(body_parser_1.default.urlencoded({ extended: true }));
// Public folders
app.use(express_1.default.static(path_1.default.join(__dirname, "public")));
app.use("/data", express_1.default.static(path_1.default.join(__dirname, "data")));
// MongoDB connectie
mongoose_1.default
    .connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error("MongoDB error:", err));
// User model importeren
const User_1 = __importDefault(require("./models/User"));
app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
});
// Login pagina
app.get("/login", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (req.session.user)
        return res.redirect("/dashboard");
    res.render("login", { title: "Login", error: null });
});
// Login logic
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    // Zoek user in database
    const user = await User_1.default.findOne({ email });
    if (!user) {
        return res.render("login", {
            title: "Login",
            error: "Ongeldige login gegevens",
        });
    }
    // Vergelijk wachtwoord met bcrypt
    const match = await bcrypt_1.default.compare(password, user.password);
    if (!match) {
        return res.render("login", {
            title: "Login",
            error: "Ongeldige login gegevens",
        });
    }
    // Login OK → sessie zetten
    req.session.user = {
        email: user.email,
        role: user.role, // "ADMIN" of "USER"
    };
    res.redirect("/dashboard");
});
// Register pagina
app.get("/register", (req, res) => {
    res.render("register", { title: "Register" });
});
// Register logic
app.post("/register", async (req, res) => {
    const { email, password } = req.body;
    const exists = await User_1.default.findOne({ email });
    if (exists) {
        return res.send("Email bestaat al");
    }
    // Hash het wachtwoord
    const hashed = await bcrypt_1.default.hash(password, 10);
    await User_1.default.create({
        email,
        password: hashed,
        role: "USER" // <-- default user role
    });
    res.redirect("/login");
});
// Dashboard (beveiligd)
app.get("/dashboard", (req, res) => {
    if (!req.session.user)
        return res.redirect("/login");
    res.render("index", {
        title: "Home",
        user: req.session.user,
    });
});
// Logout
app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login");
    });
});
// JSON ophalen via fetch (oude functionaliteit blijft werken) nu via database
/* OUD alleen gebruiken wanneer geen internet en local te rennen
async function getItems() {
  const res = await fetch("http://localhost:3000/data/items.json");
  return await res.json();
}

async function getLocations() {
  const res = await fetch("http://localhost:3000/data/locations.json");
  return await res.json();
}

async function getCharacters() {
  const res = await fetch("http://localhost:3000/data/characters.json");
  return await res.json();
}
*/
// database versie fetch functie json
async function getCharacters() {
    return await mongoose_1.default.connection
        .collection("characters")
        .find()
        .toArray();
}
async function getItems() {
    return await mongoose_1.default.connection
        .collection("items")
        .find()
        .toArray();
}
async function getLocations() {
    return await mongoose_1.default.connection
        .collection("locations")
        .find()
        .toArray();
}
// Homepage
app.get("/", (req, res) => {
    res.render("index", {
        title: "Home",
        user: req.session.user || null,
    });
});
// Character Overview
app.get("/characters", async (req, res) => {
    let characters = await getCharacters();
    // Filter
    const search = req.query.search?.toString().toLowerCase() || "";
    if (search) {
        characters = characters.filter((c) => c.name.toLowerCase().includes(search));
    }
    // Sort default name: asc
    const sort = req.query.sort?.toString() || "name";
    const dir = req.query.dir === "desc" ? -1 : 1;
    characters.sort((a, b) => {
        if (a[sort] < b[sort])
            return -1 * dir;
        if (a[sort] > b[sort])
            return 1 * dir;
        return 0;
    });
    res.render("characters", {
        title: "Characters",
        characters,
        search,
        sort,
        dir,
        user: req.session.user || null,
    });
});
// Detail Pagina
app.get("/characters/:id", async (req, res) => {
    const characters = await getCharacters();
    const id = Number(req.params.id);
    const character = characters.find((c) => c.id === id);
    if (!character) {
        return res.status(404).send("Character not found");
    }
    res.render("character-detail", {
        title: character.name,
        character,
        user: req.session.user || null,
    });
});
// Items
app.get("/items", async (req, res) => {
    let items = await getItems();
    const search = req.query.search?.toString().toLowerCase() || "";
    if (search) {
        items = items.filter((i) => i.name.toLowerCase().includes(search));
    }
    const sort = req.query.sort?.toString() || "name";
    const dir = req.query.dir === "desc" ? -1 : 1;
    // Sort op rarity/zeldzaamheid
    const rarityOrder = {
        common: 1,
        uncommon: 2,
        rare: 3,
        "super rare": 4,
        epic: 5,
        legendary: 6,
    };
    items.sort((a, b) => {
        if (sort === "rarity") {
            const aRank = rarityOrder[a.rarity.toLowerCase()] || 999;
            const bRank = rarityOrder[b.rarity.toLowerCase()] || 999;
            return (aRank - bRank) * dir;
        }
        // Default sort
        if (a[sort] < b[sort])
            return -1 * dir;
        if (a[sort] > b[sort])
            return 1 * dir;
        return 0;
    });
    res.render("items", {
        title: "Items",
        items,
        search,
        sort,
        dir,
        user: req.session.user || null,
    });
});
// Item detail
app.get("/items/:id", async (req, res) => {
    const items = await getItems();
    const id = Number(req.params.id);
    const item = items.find((i) => i.id === id);
    if (!item)
        return res.status(404).send("Item not found");
    res.render("item-detail", {
        title: item.name,
        item,
        user: req.session.user || null,
    });
});
// Locations
app.get("/locations", async (req, res) => {
    let locations = await getLocations();
    const search = req.query.search?.toString().toLowerCase() || "";
    if (search) {
        locations = locations.filter((l) => l.name.toLowerCase().includes(search));
    }
    const sort = req.query.sort?.toString() || "name";
    const dir = req.query.dir === "desc" ? -1 : 1;
    locations.sort((a, b) => {
        if (a[sort] < b[sort])
            return -1 * dir;
        if (a[sort] > b[sort])
            return 1 * dir;
        return 0;
    });
    res.render("locations", {
        title: "Locations",
        locations,
        search,
        sort,
        dir,
        user: req.session.user || null,
    });
});
// Location detail
app.get("/locations/:id", async (req, res) => {
    const locations = await getLocations();
    const id = Number(req.params.id);
    const location = locations.find((l) => l.id === id);
    if (!location)
        return res.status(404).send("Location not found");
    res.render("location-detail", {
        title: location.name,
        location,
        user: req.session.user || null,
    });
});
// OOS Paginas
app.get("/quests", (req, res) => {
    res.render("out-of-scope", {
        title: "Quests",
        page: "Quests",
        user: req.session.user || null,
    });
});
// Start Server
app.listen(PORT, () => {
    console.log(`Server running at: ` + PORT);
});
//# sourceMappingURL=server.js.map