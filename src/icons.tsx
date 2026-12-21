// BONGO CITY 1.2 — one icon language for the whole game.
// Hand-drawn stroke icons (24px grid, round caps) so the HUD, phone,
// menus and map read as one designed product instead of emoji soup.
// Weapon silhouettes are simple filled side profiles, drawn for this
// game. Every icon inherits currentColor.
import type { CSSProperties } from "react";

export type IconName =
  | "map" | "pause" | "phone" | "bag" | "home" | "message" | "users" | "book"
  | "flag" | "heart" | "wallet" | "race" | "star" | "trophy" | "check" | "x"
  | "chevL" | "chevR" | "chevU" | "chevD" | "plus" | "minus" | "settings"
  | "camera" | "play" | "compass" | "nav" | "timer" | "eye" | "shield" | "bolt"
  | "food" | "moon" | "sun" | "cloud" | "rain" | "storm" | "shower" | "vest"
  | "fuel" | "wrench" | "music" | "fish" | "boat" | "plane" | "train" | "bike"
  | "car" | "bus" | "truck" | "flame" | "gift" | "lock" | "unlock" | "call"
  | "send" | "clock" | "pin" | "route" | "crosshair" | "scope" | "reload"
  | "crouch" | "jump" | "sprint" | "fist" | "blade" | "club" | "shirt" | "pill"
  | "watch" | "glasses" | "umbrella" | "battery" | "key" | "bank" | "shop"
  | "cross" | "dumbbell" | "paw" | "ring" | "briefcase" | "anchor" | "waves"
  | "mountain" | "tree" | "coffee" | "cup" | "fruit" | "bread" | "donut"
  | "icecream" | "headphones" | "plug" | "torch" | "ticket" | "droplet"
  | "layers" | "scissors" | "sim" | "shoe" | "spice" | "honey" | "soap"
  | "search" | "help" | "save" | "trash" | "download" | "upload" | "refresh"
  | "grad" | "mic" | "speaker" | "tent" | "flower" | "basket" | "cart"
  | "hammer" | "shovel" | "pickaxe" | "skate" | "heli" | "ferry" | "sail"
  | "warning" | "info" | "sparkle" | "crown" | "medal" | "target" | "bed"
  | "sofa" | "fridge" | "tv" | "desk" | "lamp" | "door" | "lift" | "stairs";

const P: Record<IconName, string> = {
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14",
  pause: "M8 5v14M16 5v14",
  phone: "M7 2.5h10a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1zM10.5 18.5h3",
  bag: "M5 8h14l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.8H8a1.8 1.8 0 0 1-1.8-1.8L5 8zM8.5 8V6.5a3.5 3.5 0 0 1 7 0V8",
  home: "M3.5 10.5 12 3l8.5 7.5M5.5 9v11h13V9M9.5 20v-6h5v6",
  message: "M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12zM8.5 11h7M8.5 14h4",
  users: "M16 20v-1.5a4 4 0 0 0-4-4H6.5a4 4 0 0 0-4 4V20M9.2 11a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2zM21.5 20v-1.5a4 4 0 0 0-3-3.85M15.5 3.9a3.6 3.6 0 0 1 0 6.7",
  book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2.5H6.5A2.5 2.5 0 0 0 4 5v14.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  flag: "M5 21V4c4-2.2 7 2 12 0v9c-5 2-8-2.2-12 0",
  heart: "M12 20.5C6 16.5 3 13.3 3 9.6 3 6.4 5.4 4 8.3 4c1.7 0 3 .9 3.7 2.2C12.7 4.9 14 4 15.7 4 18.6 4 21 6.4 21 9.6c0 3.7-3 6.9-9 10.9z",
  wallet: "M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2M3 7v10a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2zM16.5 14.5h.01",
  race: "M5 21V4M5 4h13l-2.5 4L18 12H5M9 4v4M13 4v4M9 8h4M13 8v4",
  star: "M12 2.6l2.9 6.2 6.8.8-5 4.7 1.3 6.7-6-3.4-6 3.4 1.3-6.7-5-4.7 6.8-.8z",
  trophy: "M7 4h10v5a5 5 0 0 1-10 0V4zM7 5H4a3 3 0 0 0 3.2 5M17 5h3a3 3 0 0 1-3.2 5M12 14v4M8 21h8M10 18h4l.6 3H9.4z",
  check: "M4 12.5l5 5L20 6.5",
  x: "M5 5l14 14M19 5L5 19",
  chevL: "M14.5 5 7.5 12l7 7",
  chevR: "M9.5 5l7 7-7 7",
  chevU: "M5 14.5 12 7.5l7 7",
  chevD: "M5 9.5l7 7 7-7",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09c.25.7.87 1.32 1.55 1.51.68-.19 1.44-.03 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87c.19.68.81 1.3 1.51 1.55H21a2 2 0 1 1 0 4h-.09c-.7.25-1.32.87-1.51 1.55z",
  camera: "M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM12 16.5a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6z",
  play: "M7 4.5v15l13-7.5z",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z",
  nav: "M12 3l6.5 17L12 15.8 5.5 20z",
  timer: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9.5 2.5h5",
  eye: "M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  shield: "M12 3l7 2.5v6c0 4.6-3 7.7-7 9.5-4-1.8-7-4.9-7-9.5v-6zM9 12l2 2 4-4.5",
  bolt: "M13 2 4.5 13.5H11L9.5 22 19 10h-6.5z",
  food: "M6 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M8 3v18M18 3c-1.8 1.6-2.6 4.2-2.6 6.6 0 2 .9 3.4 2.6 3.4v8M18 3v18",
  moon: "M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M19.4 4.6l-1.8 1.8M6.4 17.6l-1.8 1.8",
  cloud: "M17.5 18.5a4.5 4.5 0 0 0 .4-8.97A6 6 0 0 0 6.2 11 4.2 4.2 0 0 0 6.5 18.5z",
  rain: "M17.5 15a4.5 4.5 0 0 0 .4-8.97A6 6 0 0 0 6.2 7.5 4.2 4.2 0 0 0 6.5 15zM8 18.5l-1 3M12.5 18.5l-1 3M17 18.5l-1 3",
  storm: "M17.5 14a4.5 4.5 0 0 0 .4-8.97A6 6 0 0 0 6.2 6.5 4.2 4.2 0 0 0 6.5 14zM12.5 13 9.5 18h3l-1.5 4.5L15 17h-3z",
  shower: "M7 3.5a5 5 0 0 1 5 5V10M12 3.5h1.5M5 14h.01M9 14h.01M13 14h.01M17 14h.01M5 18h.01M9 18h.01M13 18h.01M17 18h.01M7 10.5h10",
  vest: "M8 3.5 5 6l1.5 14.5h11L19 6l-3-2.5c-.6 2-2.2 3.2-4 3.2S8.6 5.5 8 3.5zM6.8 13h10.4",
  fuel: "M5 21V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15M3.5 21h13M15 9l3.5 3.5V18a2 2 0 0 0 4 0v-7.5L19 7M8 8h4v4H8z",
  wrench: "M14.7 6.3a4.2 4.2 0 0 0-5.6 5L3 17.4V21h3.6l6.1-6.1a4.2 4.2 0 0 0 5-5.6l-2.8 2.8-2.4-.7-.7-2.4z",
  music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  fish: "M3 12c2.8-3.6 6.2-5.4 9.5-5.4 3.9 0 6.8 2.3 8.5 5.4-1.7 3.1-4.6 5.4-8.5 5.4C9.2 17.4 5.8 15.6 3 12zM16.5 10.5h.01M3 12l-1.2-4.2M3 12l-1.2 4.2",
  boat: "M4 15.5 5.5 20h13L20 15.5M12 15.5V4M12 4l6 9H12M12 7 7.5 13H12",
  plane: "M22 2 11 13M22 2l-7 20-4-9-9-4z",
  train: "M6 3.5h12a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a2 2 0 0 1 2-2zM4 11h16M8 20.5 6 22M16 20.5l2 1.5M8.5 14.5h.01M15.5 14.5h.01",
  bike: "M6 17.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM18 17.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM6 14h4l2.5-6H16M14 14h4l-2.5-6M9.5 5.5H12",
  car: "M5 11l1.7-4.2A2 2 0 0 1 8.6 5.5h6.8a2 2 0 0 1 1.9 1.3L19 11m-14 0h14a2 2 0 0 1 2 2v4h-2.2M5 11a2 2 0 0 0-2 2v4h2.2m2 0a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zm9.6 0a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zm-9.6 0h9.6",
  bus: "M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M7.5 21l1-3M16.5 21l-1-3M8 14.5h.01M16 14.5h.01",
  truck: "M2.5 6h12v11h-12zM14.5 10h4l3 3.5V17h-7M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 18h7.5",
  flame: "M12 22c4 0 7-2.8 7-7 0-3.2-2-5.4-3.6-7.4C14 5.9 13 4 13 2c-3 2-5 4.8-5 8-1-.6-1.8-1.6-2.2-3C4.6 8.8 5 11 5 13.2 5 18 8 22 12 22z",
  gift: "M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7a3 3 0 1 1 3-3c0 2-3 3-3 3zM12 7a3 3 0 1 0-3-3c0 2 3 3 3 3z",
  lock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 15.5v2",
  unlock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 6.9-.8M12 15.5v2",
  call: "M5 4h4l1.5 5L8 11a12 12 0 0 0 5 5l2-2.5 5 1.5v4a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 3 6.2 2 2 0 0 1 5 4z",
  send: "M21 3 10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2",
  pin: "M12 21.5S5 15.8 5 10a7 7 0 0 1 14 0c0 5.8-7 11.5-7 11.5zM12 12.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z",
  route: "M6 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 16V8a3 3 0 0 1 3-3h6M18 11v2a3 3 0 0 1-3 3H9",
  crosshair: "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4",
  scope: "M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 2v3M12 19v3M2 12h3M19 12h3M12 12h.01",
  reload: "M20.5 12a8.5 8.5 0 1 1-2.5-6M20.8 3.2v4.3h-4.3",
  crouch: "M13 4.5a1.8 1.8 0 1 0 0-.01M11 8l-2.5 4L12 14l1 6M8.5 12 5 15M12 14l-3.5 1.5L7 20M11 8l3.5 2 3 .5",
  jump: "M12 20V7M6 12l6-6 6 6M5 21.5h14",
  sprint: "M4 5l7 7-7 7M12 5l7 7-7 7",
  fist: "M8 11V6.5a1.8 1.8 0 0 1 3.6 0V5a1.8 1.8 0 0 1 3.6 0v1.2a1.8 1.8 0 0 1 3.6 0V13c0 4.5-3 8-7.3 8S5 17.8 5 14v-1.6a2.4 2.4 0 0 1 3-1.4zM8 11h10.8",
  blade: "M4 20 15.5 8.5c2.8-2.8 4.5-4 5.5-4.5-.5 1-1.7 2.7-4.5 5.5L8 18M4 20l-1 1M6.5 14.5l3 3",
  club: "M14.5 3.5c2.8-.8 5.8 1.2 6 4 .2 3.4-2.4 5.6-5.4 6.4L8 21l-3-3 7.1-7.1c.8-3 1-6.6 2.4-7.4z",
  shirt: "M8.5 4 3.5 7l2 3.5L7.5 9v11h9V9l2 1.5 2-3.5-5-3a3.6 3.6 0 0 1-7 0z",
  pill: "M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM8.5 8.5l7 7",
  watch: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 9V7M15 12h2",
  glasses: "M3 9h18M3 9l1.5 6a2.5 2.5 0 0 0 2.4 1.9h1.2A2.5 2.5 0 0 0 10.5 14l.4-1.6a1.2 1.2 0 0 1 2.2 0l.4 1.6a2.5 2.5 0 0 0 2.4 2.9h1.2A2.5 2.5 0 0 0 19.5 15L21 9",
  umbrella: "M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 12v6.5a2.5 2.5 0 0 0 5 0M12 3v-1",
  battery: "M2.5 8h17v8h-17zM21.5 11v2M6 11v2M9.5 11v2M13 11v2",
  key: "M14 10a4.5 4.5 0 1 0-4.4 5.3L3 22v-4h4v-4h3.5l1.2-1.2A4.5 4.5 0 0 0 14 10zM16.5 7.5h.01",
  bank: "M3 9.5 12 4l9 5.5M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20.5h18M3 9.5h18",
  shop: "M4 7l1.2-3.5h13.6L20 7M4 7h16v2.5a3.4 3.4 0 0 1-6.8 0 3.4 3.4 0 0 1-6.8 0A3.4 3.4 0 0 1 4 9.5zM5.5 13v7.5h13V13M9.5 20.5v-5h5v5",
  cross: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  dumbbell: "M7 8v8M4 10v4M17 8v8M20 10v4M7 12h10",
  paw: "M11 13.5c3 0 5.5 2.2 5.5 4.7 0 1.8-1.4 2.8-3.2 2.8-1 0-1.6-.4-2.3-.4s-1.3.4-2.3.4c-1.8 0-3.2-1-3.2-2.8 0-2.5 2.5-4.7 5.5-4.7zM6 10.5a1.9 2.3 0 1 0 0-.01M18 10.5a1.9 2.3 0 1 0 0-.01M9.2 6.8a1.9 2.4 0 1 0 0-.01M14.8 6.8a1.9 2.4 0 1 0 0-.01",
  ring: "M12 21a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM9 5.5 12 2l3 3.5L12 8z",
  briefcase: "M3.5 8h17v12h-17zM9 8V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V8M3.5 13.5h17M12 12v3",
  anchor: "M12 8.5V21M12 21a8 8 0 0 1-8-8M12 21a8 8 0 0 0 8-8M4 13H2.5M4 13l1.8-2M20 13h1.5M20 13l-1.8-2M12 6a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM7 10h10",
  waves: "M2.5 9c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0 3-1.6 4-1M2.5 14.5c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0 3-1.6 4-1M2.5 20c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0 3-1.6 4-1",
  mountain: "M3 20 9.5 8l3.5 5L15.5 9 21 20zM9.5 8 8 10.5M15.5 9l-1.3 2",
  tree: "M12 3 6.5 10h3L5.5 16h13L14.5 10h3zM12 16v5",
  coffee: "M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.8a2.7 2.7 0 0 1 0 5.4H16M8.5 5.5c0-1 .8-1.2.8-2.2M12.5 5.5c0-1 .8-1.2.8-2.2",
  cup: "M6 3h12l-1.4 17a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8zM6.8 9h10.4M13.5 3l2.5-1",
  fruit: "M12 8c-1.2-1.6-3.4-2.2-5.2-1C4.6 8.5 4 12 5.6 15.6 7 18.8 9 21 10.6 21c.6 0 .9-.3 1.4-.3s.8.3 1.4.3c1.6 0 3.6-2.2 5-5.4C20 12 19.4 8.5 17.2 7 15.4 5.8 13.2 6.4 12 8zM12 8c0-2.2 1.2-4 3.5-4.5C15.5 6 14 7.8 12 8z",
  bread: "M5 10.5A4.5 4.5 0 0 1 7.6 6 5.5 5.5 0 0 1 12 4.5 5.5 5.5 0 0 1 16.4 6 4.5 4.5 0 0 1 19 10.5c0 1.8-.8 3-2 3.8V19a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-4.7c-1.2-.8-2-2-2-3.8z",
  donut: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM7.5 7.5h.01M16.5 8h.01M8 16.5h.01M16 16h.01",
  icecream: "M7 10.5a5 5 0 1 1 10 0zM7.5 10.5 12 21l4.5-10.5M9.3 14h5.4",
  headphones: "M4 15v-2.5a8 8 0 0 1 16 0V15M4 15h2.5v5H5a1 1 0 0 1-1-1zM20 15h-2.5v5H19a1 1 0 0 0 1-1zM19 20a4 4 0 0 1-4 2h-2",
  plug: "M9 2.5V8M15 2.5V8M6 8h12v3a6 6 0 0 1-12 0zM12 17v4.5",
  torch: "M9.5 3h5l.8 5h-6.6zM9.2 8h5.6l-.6 13H9.8zM12 13.5h.01",
  ticket: "M3.5 8a2.5 2.5 0 0 0 0 5 2.5 2.5 0 0 0 0 5h17a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 0 0-5zM13.5 8v2M13.5 11.5v2M13.5 15v2",
  droplet: "M12 3s6.5 6.8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 9.8 12 3 12 3z",
  layers: "M12 3 3 8l9 5 9-5zM3 13l9 5 9-5",
  scissors: "M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 6.5 20 20M8 17.5 20 4",
  sim: "M7 2.5h7l4 4v15H7zM10 8h4v6h-4zM10 11h4",
  shoe: "M3 16.5V19h18v-2.2c-3.5-.3-6-1.3-8-3.3L9.5 10H6a3 3 0 0 0-3 3.2zM9.5 10l2 2.5M12 12.5l2 2",
  spice: "M9 3h6M10 3v4l-1.8 3v10a1.5 1.5 0 0 0 1.5 1.5h4.6A1.5 1.5 0 0 0 16 20V10L14 7V3M8.2 14.5h7.6",
  honey: "M8 8h8l1.2 11a2 2 0 0 1-2 2.2H8.8a2 2 0 0 1-2-2.2zM9 8V5.5h6V8M7.2 13.5h9.6M8 17.5h8",
  soap: "M4 9.5h16v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM8 9.5a2.6 2.6 0 1 1 2.6-2.6M15.5 7a2 2 0 1 1 2-2",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16.5 16.5 21 21",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.3A2.6 2.6 0 0 1 12 7.5a2.6 2.6 0 0 1 .4 5.2c-.9.2-1.4.8-1.4 1.8M12 17.5h.01",
  save: "M5 3.5h11L20.5 8v12.5h-15.5zM8 3.5V9h8V3.5M8 20.5v-7h8v7",
  trash: "M4 6.5h16M9.5 6V4h5v2M6.5 6.5l1 14h9l1-14M10 10.5v6M14 10.5v6",
  download: "M12 3.5V16M6.5 11 12 16.5 17.5 11M4 20.5h16",
  upload: "M12 16V3.5M6.5 8.5 12 3l5.5 5.5M4 20.5h16",
  refresh: "M20.5 12a8.5 8.5 0 1 1-2.5-6M20.8 3.2v4.3h-4.3",
  grad: "M12 4 2.5 9 12 14l9.5-5zM6.5 11.5V16c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.5M21.5 9v5",
  mic: "M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7",
  speaker: "M4 10v4h3.5L13 19V5L7.5 10zM16 9.5a4 4 0 0 1 0 5M18.5 7a7.5 7.5 0 0 1 0 10",
  tent: "M12 4 2.5 20h19zM12 12l-3.8 8h7.6z",
  flower: "M12 12a2.2 2.2 0 1 0 0-.01M12 9.8C10.8 7.6 11 4.8 12 3c1 1.8 1.2 4.6 0 6.8zM14 11c2.2-1.2 5-1 6.8 0-1.8 1-4.6 1.2-6.8 0zM10 11c-2.2-1.2-5-1-6.8 0 1.8 1 4.6 1.2 6.8 0zM12 21v-6.5",
  basket: "M5 9h14l-1.6 10.5a2 2 0 0 1-2 1.5H8.6a2 2 0 0 1-2-1.5zM8.5 9 12 3.5 15.5 9M9.5 13v4M14.5 13v4",
  cart: "M2.5 4h2.4l2.4 12.5a1.8 1.8 0 0 0 1.8 1.5h8.7a1.8 1.8 0 0 0 1.8-1.4L21 8H6M9.5 21.5a1 1 0 1 0 0-.01M17.5 21.5a1 1 0 1 0 0-.01",
  hammer: "M13.5 4.5 19.5 10.5M15 3l6 6-2.5 2.5-6-6zM12.5 8.5 4 17l3 3 8.5-8.5",
  shovel: "M14 3l7 7-3.5 3.5-7-7zM12.5 8.5 5 16c-1.8 1.8-2.2 4-2 6 2 .2 4.2-.2 6-2l7.5-7.5",
  pickaxe: "M4 6c4.5-2.8 11.5-2.8 16 0-2.8.3-5.4 1.4-7.5 3.2L10 20.5 7.5 18l2.9-8.3C8.3 7.9 6 6.8 4 6z",
  skate: "M3 15.5c6 1.8 12 1.8 18 0l-.6 2.4H3.6zM7.5 21a1.6 1.6 0 1 0 0-.01M16.5 21a1.6 1.6 0 1 0 0-.01",
  heli: "M3 5h18M12 5v3.5M5 14.5c0-3.3 2.7-6 6-6h4c3.3 0 6 2.7 6 6v1H9l-2.5 3M9 15.5h12M7 21h10M14.5 8.5v7",
  ferry: "M4 16.5 5.5 20h13L20 16.5M6 16.5v-4h12v4M9 12.5V9h6v3.5M12 9V6M2.5 22c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0",
  sail: "M12 3v13M12 4l6.5 9H12M12 7l-5 6.5h5M4 19.5 5.5 21h13L20 19.5",
  warning: "M12 3.5 2.5 20.5h19zM12 10v4.5M12 17.5h.01",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.5h.01",
  sparkle: "M12 3l1.8 5.7L19.5 10l-5.7 1.8L12 17.5l-1.8-5.7L4.5 10l5.7-1.3zM19 16.5l.8 2.2 2.2.8-2.2.8L19 22.5l-.8-2.2-2.2-.8 2.2-.8z",
  crown: "M3.5 18h17M4 18 3 7.5l5.5 4L12 5l3.5 6.5L21 7.5 20 18",
  medal: "M12 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM8.8 13.8 7 21l5-2.6L17 21l-1.8-7.2M12 6.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2L8.8 8.5 11 8.2z",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  bed: "M3 18V7M3 14h18v4M3 16.5h18M6.5 14v-1.8A1.7 1.7 0 0 1 8.2 10.5h3.6a1.7 1.7 0 0 1 1.7 1.7V14",
  sofa: "M5.5 11V8.5A2.5 2.5 0 0 1 8 6h8a2.5 2.5 0 0 1 2.5 2.5V11M3.5 13.5a2 2 0 0 1 4 0v1h9v-1a2 2 0 0 1 4 0V18h-17zM6 21v-3M18 21v-3",
  fridge: "M7 2.5h10v19H7zM7 9.5h10M9.5 6v1.5M9.5 12.5V15",
  tv: "M3.5 6h17v12h-17zM9 21h6",
  desk: "M3 8h18M5 8v12M19 8v12M5 13h6v3H5M14 8v5h5",
  lamp: "M9 3h6l2.5 7h-11zM12 10v8M8.5 21h7M12 18v3",
  door: "M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3.5 21h17M15 12h.01",
  lift: "M6 3h12v18H6zM12 3v18M9.5 8 8 6.5 6.5 8M14.5 16l1.5 1.5 1.5-1.5",
  stairs: "M4 20h5v-4.5h5V11h5V6.5h2",
};

export function Ico({ n, size = 20, sw = 2, style, className, fill = false }: {
  n: IconName; size?: number; sw?: number; style?: CSSProperties; className?: string; fill?: boolean;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor"
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden
      style={style} className={className}>
      <path d={P[n]} />
    </svg>
  );
}

// ---- weapon silhouettes (filled side profiles, muzzle right) ----
const GUNS: Record<string, string> = {
  fists: "",
  pistol: "M2 9.5h15l1-2h3.5v3h-2l-.6 3H13l-.8 6.5H8.6L9.6 13H5l-.8 2.5H2zM14 10.5h4",
  revolver: "M2 10h9l1.5-1.8h8v2.6h-3l-.5 2.2h-4.2l-.7 6.2H8.4l1-6.2H4.5L3.8 15H2zM11.5 11.2a1.9 1.9 0 1 0 0 .01",
  smg: "M1.5 10h13l1-1.6h6v2.8h-3.4l-.4 2h-4l-.5 5.3h-3.4l.5-5.3H7l-1 3H3.4l.8-4H1.5zM14.5 8.4V6h3v2.4",
  rifle: "M1 11.5 6 9.8h13l1.2-1.3h2.3v2.3h-2.6l-.4 1.7h-4.6l-.6 5h-3.2l.6-5H8.6l-1.4 2.6H4.6l.7-2.6H1zM11 9.8V7.6h4.5v2.2",
  carbine: "M1 11.5 6 9.8h12.5l1-1.3h3v2.3h-3l-.4 1.7h-4.4l-.6 5h-3.2l.6-5H8.6l-1.4 2.6H4.6l.7-2.6H1zM10.5 9.8V7.4h5v2.4M19.5 12.5v2.6h2.6v-2.6",
  shotgun: "M1 12 7 10.2h15.5v2.4H15l-.7 4.9H11l.7-4.9H8.2L6.4 15H3.8l.8-2.4H1zM13 12.6h6",
  sniper: "M.8 12.2 6.5 10.6h16.7v2H16l-.6 4.4h-3l.6-4.4H9L7.2 15H4.4l.9-2.4H.8zM10 10.6V8.2h6.5v2.4M12 8.2V6.6h3.5v1.6",
  lmg: "M1 11.8 6 10h13.5l1-1.4h2.5v2.6h-2.8l-.4 1.6h-3.2l.8 4.7h-3l-1-4.7h-2.6l-.6 4.7H7l.6-4.7H8L6.6 15H4l.8-2.2H1zM10.5 10V7.8h5V10",
  grenade: "M10 6.5h4V4h3v2.5h-1.6l1 2.2c1.7 1.2 2.6 3 2.6 5.3a7 7 0 1 1-14 0c0-2.3.9-4.1 2.6-5.3l1-2.2H7V4h3zM8.5 12.5h7M8.5 16h7",
  panga: "M3 21 14.5 9.5c2.6-2.6 4.4-3.9 6.5-4.5-.6 2.1-1.9 3.9-4.5 6.5L8 18l-2.2-.4L4 20z",
  rungu: "M15 3c2.9-.7 5.7 1.4 5.9 4.2.2 3.3-2.3 5.5-5.2 6.3L8.2 21l-3.2-3.2 7.5-7.5c.8-2.9 1.1-6.5 2.5-7.3z",
};
export function WeaponIco({ id, size = 26, style }: { id: string; size?: number; style?: CSSProperties }) {
  if (id === "fists") return <Ico n="fist" size={size} style={style} />;
  const d = GUNS[id] ?? GUNS.pistol;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden style={style}>
      <path d={d} />
    </svg>
  );
}

// ---- shop / bag items, by id then by kind ----
const ITEM_ICON: Record<string, IconName> = {
  chips: "food", chips_plain: "food", mishkaki: "flame", nyama_choma: "flame",
  wali_nyama: "food", ugali_samaki: "fish", pilau: "food", supu: "food",
  maharage: "food", mandazi: "donut", sambusa: "bread", mkate: "bread",
  kuku: "food", pizza: "food", burger: "food", matunda: "fruit", ndizi: "fruit",
  karanga: "fruit", maji: "droplet", soda: "cup", juisi: "cup", kahawa: "coffee",
  chai: "coffee", mtindi: "cup", dafu: "fruit", energy: "bolt", mkate2: "bread",
  mayai: "food", mchele: "bag", biskuti: "donut", chokoleti: "gift",
  icecream: "icecream", sabuni: "soap", tochi: "torch", mwavuli: "umbrella",
  dawa: "pill", firstaid: "cross", vitamini: "pill", vocha2: "ticket",
  vocha5: "ticket", earphones: "headphones", chaja: "plug", powerbank: "battery",
  simu: "phone", spana: "wrench", jeki: "car", mafuta: "fuel", tairi: "target",
  betri: "battery", kanga: "layers", kitenge_f: "layers", viatu: "shoe",
  mkoba: "bag", viungo: "spice", asali: "honey", kahawa_bean: "coffee",
  saa: "watch", miwani: "glasses", kunyoa: "scissors", kusuka: "scissors",
  kuosha_gari: "droplet",
};
export function ItemIco({ id, kind, size = 22 }: { id: string; kind?: string; size?: number }) {
  const n = ITEM_ICON[id]
    ?? (id.startsWith("out_") ? "shirt" : kind === "drink" ? "cup" : kind === "clothes" ? "shirt"
      : kind === "service" ? "sparkle" : kind === "meal" || kind === "food" ? "food" : "bag");
  return <Ico n={n} size={size} sw={1.9} />;
}

export function WeatherIco({ weather, night, size = 15 }: { weather: string; night?: boolean; size?: number }) {
  const n: IconName = weather.includes("Storm") ? "storm"
    : weather.includes("Rain") ? "rain"
    : weather.includes("Cloudy") ? "cloud"
    : night ? "moon" : "sun";
  return <Ico n={n} size={size} sw={2.1} />;
}

// Signal / wifi / battery for the phone status bar.
export function StatusIcons() {
  return (
    <span className="flex items-center gap-1.5" aria-hidden>
      <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor">
        <rect x="0" y="7" width="3" height="4" rx="0.8" opacity="0.45" />
        <rect x="4.3" y="5" width="3" height="6" rx="0.8" opacity="0.65" />
        <rect x="8.6" y="2.8" width="3" height="8.2" rx="0.8" opacity="0.85" />
        <rect x="12.9" y="0.5" width="3" height="10.5" rx="0.8" />
      </svg>
      <span className="text-[8px] font-black tracking-wider">4G</span>
      <svg width="25" height="12" viewBox="0 0 25 12" fill="none" aria-hidden>
        <rect x="0.7" y="0.7" width="20" height="10.6" rx="3" stroke="currentColor" opacity="0.55" strokeWidth="1.2" />
        <rect x="2.4" y="2.4" width="13.5" height="7.2" rx="1.8" fill="currentColor" />
        <path d="M23 4v4a2.2 2.2 0 0 0 0-4z" fill="currentColor" opacity="0.55" />
      </svg>
    </span>
  );
}
