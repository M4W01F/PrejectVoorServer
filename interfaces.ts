export interface Item {
  id: number;
  name: string;
  type: string;
  value: number;
  rarity: string;
  image: string;
}

export interface Location {
  id: number;
  name: string;
  region: string;
  dangerLevel: number;
  isSafeZone: boolean;
  image: string;
}

export interface Character {
  id: number;
  name: string;
  description: string;
  level: number;
  isActive: boolean;
  birthDate: string;
  image: string;
  class: string;
  skills: string[];
  inventoryItem: Item;
  homeLocationId: number;
}

// JSON data importeren uit data
import charactersJson from "./data/characters.json";
import itemsJson from "./data/items.json";
import locationsJson from "./data/locations.json";

export const characters: Character[] = charactersJson;
export const items: Item[] = itemsJson;
export const locations: Location[] = locationsJson;
