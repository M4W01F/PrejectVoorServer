import * as fs from "fs";
import * as readline from "readline";
import { Character } from "./interfaces";

// JSON inlezen
const characters: Character[] = JSON.parse(
  fs.readFileSync("./Data/characters.json", "utf-8")
);

// Terminal interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function showMenu() {
  process.stdout.write("\x1B[2J\x1B[3J\x1B[H");
  console.log("Welcome to the JSON data viewer!\n");
  console.log("1. View all data");
  console.log("2. Filter by ID");
  console.log("3. Exit\n");

  rl.question("Please enter your choice: ", (choice) => {
    switch (choice) {
      case "1":
        viewAll();
        break;
      case "2":
        filterById();
        break;
      case "3":
        console.log("Goodbye!");
        rl.close();
        break;
      default:
        console.log("Invalid choice!");
        returnToMenu();
    }
  });
}

function viewAll() {
  process.stdout.write("\x1B[2J\x1B[3J\x1B[H");
  characters.forEach((char) => {
    console.log(`- ${char.name} (${char.id})`);
  });
  returnToMenu();
}

function filterById() {
    process.stdout.write("\x1B[2J\x1B[3J\x1B[H");
    rl.question("\nPlease enter the ID you want to filter by: ", (idInput) => {
        const id = Number(idInput);
        const character = characters.find((c) => c.id === id);

        if (!character) {
        console.log("\nNo character found with that ID.");
        returnToMenu();
        return;
        }

        console.log(`- ${character.name} (${character.id})`);
        console.log(`\t- Description: ${character.description}`);
        console.log(`\t- Level: ${character.level}`);
        console.log(`\t- Active: ${character.isActive}`);
        console.log(`\t- Birthdate: ${character.birthDate}`);
        console.log(`\t- Image: ${character.image}`);
        console.log(`\t- Class: ${character.class}`);
        console.log(`\t- Skills: ${character.skills.join(", ")}`);

        console.log(`\t- Inventory Item:`);
        console.log(`\t\t- Name: ${character.inventoryItem.name}`);
        console.log(`\t\t- Type: ${character.inventoryItem.type}`);
        console.log(`\t\t- Value: ${character.inventoryItem.value}`);
        console.log(`\t\t- Rarity: ${character.inventoryItem.rarity}`);
        console.log(`\t\t- Image: ${character.inventoryItem.image}`);

        console.log(`\t- Home Location ID: ${character.homeLocationId}`);

        returnToMenu();
  });
}

function returnToMenu() {
  rl.question("\nPress ENTER to return to the menu...", () => {
    process.stdout.write("\x1B[2J\x1B[3J\x1B[H");
    showMenu();
  });
}

// Start app
showMenu();