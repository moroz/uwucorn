export const CONFETTI = [
  "#ff4fd8",
  "#ff6b9d",
  "#ff9f43",
  "#ffd43b",
  "#63e6be",
  "#38d9f5",
  "#748ffc",
  "#b197fc",
  "#f783ac",
  "#fff3bf",
] as const;

export const DEFAULT_PALETTE = CONFETTI;

export const GOLD_AND_AMBER = [
  "#ffd43b",
  "#fab005",
  "#ff922b",
  "#fff3bf",
  "#ffe066",
] as const;

export const CYBER_NEON = [
  "#ff00ff",
  "#00f5ff",
  "#7b2cbf",
  "#f72585",
  "#4cc9f0",
] as const;

// Repeated bands give their color more weight in the particle sampler.
// Non-striped designs include the colors of their symbols and chevrons.
// Color reference: https://github.com/TRezendes/pride_palette

export const PRIDE = [
  "#e40303",
  "#ff8c00",
  "#ffed00",
  "#008026",
  "#004dff",
  "#750787",
] as const;

export const ORIGINAL_PRIDE = [
  "#ff69b4",
  "#ff0000",
  "#ff8e00",
  "#ffff00",
  "#008e00",
  "#00c0c0",
  "#400098",
  "#8e008e",
] as const;

export const PHILADELPHIA_PRIDE = ["#000000", "#784f17", ...PRIDE] as const;

export const PROGRESS_PRIDE = [
  ...PRIDE,
  "#ffffff",
  "#ffafc8",
  "#74d7ee",
  "#613915",
  "#000000",
] as const;

export const INTERSEX = ["#ffd800", "#7902aa"] as const;

export const INTERSEX_INCLUSIVE_PROGRESS = [
  ...PROGRESS_PRIDE,
  ...INTERSEX,
] as const;

export const TRANSGENDER = [
  "#5bcefa",
  "#f5a9b8",
  "#ffffff",
  "#f5a9b8",
  "#5bcefa",
] as const;

export const ABROSEXUAL = [
  "#65c286",
  "#b4e4cc",
  "#ffffff",
  "#e796b7",
  "#d9446e",
] as const;

export const ACEFLUX = [
  "#c62253",
  "#c12678",
  "#c0279a",
  "#a928ac",
  "#8c26ae",
] as const;

export const ACHILLEAN = [
  "#99c6ea",
  "#f9fdea",
  "#99c6ea",
  "#acdd4d",
  "#659533",
] as const;

export const AGENDER = [
  "#000000",
  "#b9b9b9",
  "#ffffff",
  "#b8f483",
  "#ffffff",
  "#b9b9b9",
  "#000000",
] as const;

export const AROACE = [
  "#e28c00",
  "#eccd00",
  "#ffffff",
  "#62aedc",
  "#203856",
] as const;

export const AROMANTIC = [
  "#3da542",
  "#a7d379",
  "#ffffff",
  "#a9a9a9",
  "#000000",
] as const;

export const ASEXUAL = ["#000000", "#a3a3a3", "#ffffff", "#800080"] as const;

export const BEAR = [
  "#623804",
  "#d56300",
  "#fedd63",
  "#fee6b8",
  "#ffffff",
  "#555555",
  "#000000",
] as const;

export const BIGENDER = [
  "#c479a2",
  "#eda5cd",
  "#d6c7e8",
  "#ffffff",
  "#d6c7e8",
  "#9ac7e8",
  "#6d82d1",
] as const;

export const BISEXUAL = ["#d60270", "#9b4f96", "#0038a8"] as const;

export const DEMIBOY = [
  "#7f7f7f",
  "#c4c4c4",
  "#9ad9eb",
  "#ffffff",
  "#9ad9eb",
  "#c4c4c4",
  "#7f7f7f",
] as const;

export const DEMIGIRL = [
  "#7f7f7f",
  "#c4c4c4",
  "#ffaec9",
  "#ffffff",
  "#ffaec9",
  "#c4c4c4",
  "#7f7f7f",
] as const;

export const DEMIROMANTIC = [
  "#000000",
  "#ffffff",
  "#338a37",
  "#d2d2d2",
] as const;

export const DEMISEXUAL = [
  "#000000",
  "#ffffff",
  "#6e0070",
  "#d2d2d2",
] as const;

export const GAY_MEN = [
  "#078d70",
  "#26ceaa",
  "#99e8c2",
  "#ffffff",
  "#7bade3",
  "#5049cb",
  "#3e1a78",
] as const;

export const GENDERFLUID = [
  "#ff75a2",
  "#ffffff",
  "#be18d6",
  "#000000",
  "#333ebd",
] as const;

export const GENDERFLUX = [
  "#f47694",
  "#f2a3b9",
  "#cecece",
  "#7ce0f7",
  "#3ecdf9",
  "#fff48e",
] as const;

export const GENDERQUEER = ["#b57edc", "#ffffff", "#4a8123"] as const;

export const GRAYROMANTIC = [
  "#087d16",
  "#b2b2b2",
  "#ffffff",
  "#b2b2b2",
  "#087d16",
] as const;

export const GRAYSEXUAL = [
  "#740195",
  "#b2b2b2",
  "#ffffff",
  "#b2b2b2",
  "#740195",
] as const;

export const LEATHER = [
  "#000000",
  "#18186b",
  "#000000",
  "#18186b",
  "#ffffff",
  "#18186b",
  "#000000",
  "#18186b",
  "#000000",
  "#e70039",
] as const;

export const LESBIAN = [
  "#d52d00",
  "#ef7627",
  "#ff9a56",
  "#ffffff",
  "#d162a4",
  "#b55690",
  "#a30262",
] as const;

export const MAVERIQUE = ["#fff344", "#ffffff", "#f49622"] as const;

export const NONBINARY = ["#fff433", "#ffffff", "#9b59d0", "#2d2d2d"] as const;

export const OMNISEXUAL = [
  "#fc9ccc",
  "#fc54bc",
  "#240444",
  "#645cfc",
  "#8ca4fc",
] as const;

export const PANGENDER = [
  "#fff798",
  "#feddcc",
  "#ffebfc",
  "#ffffff",
  "#ffebfc",
  "#feddcc",
  "#fff798",
] as const;

export const PANSEXUAL = ["#ff218c", "#ffd800", "#21b1ff"] as const;

export const POLYAMORY = [
  "#ffffff",
  "#fcbf00",
  "#009fe3",
  "#e50051",
  "#340c46",
] as const;

export const POLYAMORY_1995 = [
  "#0000ff",
  "#ff0000",
  "#000000",
  "#ffff00",
] as const;

export const POLYSEXUAL = ["#f61cb9", "#07d569", "#1c92f6"] as const;

export const QUEER = [
  "#000000",
  "#99d9ea",
  "#00a2e8",
  "#b5e61d",
  "#ffffff",
  "#ffc90e",
  "#fd6666",
  "#ffaec9",
  "#000000",
] as const;

export const SAPPHIC = [
  "#fd8ba8",
  "#ffffff",
  "#fd8ba8",
  "#c76bc5",
  "#fff71e",
  "#f996c9",
] as const;

export const TRANSFEMININE = [
  "#73deff",
  "#ffe0ed",
  "#ffb5d5",
  "#ff8cbe",
  "#ffb5d5",
  "#ffe0ed",
  "#73deff",
] as const;

export const TRANSMASCULINE = [
  "#ff8abd",
  "#cdf5fe",
  "#9aebff",
  "#74dfff",
  "#9aebff",
  "#cdf5fe",
  "#ff8abd",
] as const;

export const XENOGENDER = [
  "#ff6691",
  "#ff9997",
  "#ffb782",
  "#fbffa6",
  "#84bbff",
  "#9c84ff",
  "#a317ff",
  "#ffffff",
] as const;
