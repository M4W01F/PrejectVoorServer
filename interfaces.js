"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.locations = exports.items = exports.characters = void 0;
// JSON data importeren uit data
const characters_json_1 = __importDefault(require("./data/characters.json"));
const items_json_1 = __importDefault(require("./data/items.json"));
const locations_json_1 = __importDefault(require("./data/locations.json"));
exports.characters = characters_json_1.default;
exports.items = items_json_1.default;
exports.locations = locations_json_1.default;
//# sourceMappingURL=interfaces.js.map