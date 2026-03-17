import express from "express";
import path from "path";
import expressLayouts from "express-ejs-layouts";

const app = express();
const PORT = 3000;

// EJS instellen
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layout");

// Public folders
app.use(express.static(path.join(__dirname, "public")));
app.use("/data", express.static(path.join(__dirname, "data")));

// JSON ophalen via fetch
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

// Homepage (Redirect characters)
app.get("/", (req, res) => {
  res.render("index", {
    title: "Home"
  });
});

// Character Overview
app.get("/characters", async (req, res) => {
  let characters = await getCharacters();

  // Filter
  const search = req.query.search?.toString().toLowerCase() || "";
  if (search) {
    characters = characters.filter((c: any) =>
      c.name.toLowerCase().includes(search)
    );
  }

  // Sort default name: asc
  const sort = req.query.sort?.toString() || "name";
  const dir = req.query.dir === "desc" ? -1 : 1;

  if (sort) {
    characters.sort((a: any, b: any) => {
      if (a[sort] < b[sort]) return -1 * dir;
      if (a[sort] > b[sort]) return 1 * dir;
      return 0;
    });
  }

  res.render("characters", {
    title: "Characters",
    characters,
    search,
    sort,
    dir
  });
});

// Detail Pagina
app.get("/characters/:id", async (req, res) => {
  const characters = await getCharacters();
  const id = Number(req.params.id);

  const character = characters.find((c: any) => c.id === id);

  if (!character) {
    return res.status(404).send("Character not found");
  }

  res.render("character-detail", {
    title: character.name,
    character
  });
});

// item overview
app.get("/items", async (req, res) => {
  let items = await getItems();

  const search = req.query.search?.toString().toLowerCase() || "";
  if (search) {
    items = items.filter((i: any) =>
      i.name.toLowerCase().includes(search)
    );
  }

  const sort = req.query.sort?.toString() || "name";
  const dir = req.query.dir === "desc" ? -1 : 1;

  // Sort op rarity/zeldzaamheid
  const rarityOrder: any = {
    "common": 1,
    "uncommon": 2,
    "rare": 3,
    "super rare": 4,
    "epic": 5,
    "legendary": 6
  };

  items.sort((a: any, b: any) => {
    if (sort === "rarity") {
      const aRank = rarityOrder[a.rarity.toLowerCase()] || 999;
      const bRank = rarityOrder[b.rarity.toLowerCase()] || 999;
      return (aRank - bRank) * dir;
    }

    // Default sort
    if (a[sort] < b[sort]) return -1 * dir;
    if (a[sort] > b[sort]) return 1 * dir;
    return 0;
  });


  res.render("items", {
    title: "Items",
    items,
    search,
    sort,
    dir
  });
});

// item detail
app.get("/items/:id", async (req, res) => {
  const items = await getItems();
  const id = Number(req.params.id);

  const item = items.find((i: any) => i.id === id);

  if (!item) return res.status(404).send("Item not found");

  res.render("item-detail", {
    title: item.name,
    item
  });
});

// locations
app.get("/locations", async (req, res) => {
  let locations = await getLocations();

  const search = req.query.search?.toString().toLowerCase() || "";
  if (search) {
    locations = locations.filter((l: any) =>
      l.name.toLowerCase().includes(search)
    );
  }

  const sort = req.query.sort?.toString() || "name";
  const dir = req.query.dir === "desc" ? -1 : 1;

  locations.sort((a: any, b: any) => {
    if (a[sort] < b[sort]) return -1 * dir;
    if (a[sort] > b[sort]) return 1 * dir;
    return 0;
  });

  res.render("locations", {
    title: "Locations",
    locations,
    search,
    sort,
    dir
  });
});

// location detail
app.get("/locations/:id", async (req, res) => {
  const locations = await getLocations();
  const id = Number(req.params.id);

  const location = locations.find((l: any) => l.id === id);

  if (!location) return res.status(404).send("Location not found");

  res.render("location-detail", {
    title: location.name,
    location
  });
});

//OOS Paginas
app.get("/items", (req, res) => {
  res.render("out-of-scope", {
    title: "Items",
    page: "Items"
  });
});

app.get("/locations", (req, res) => {
  res.render("out-of-scope", {
    title: "Locations",
    page: "Locations"
  });
});

app.get("/quests", (req, res) => {
  res.render("out-of-scope", {
    title: "Quests",
    page: "Quests"
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});