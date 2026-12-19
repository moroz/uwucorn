import * as palettes from "./palettes.js";

interface PalettePreset {
  readonly id: string;
  readonly name: string;
  readonly nickname?: string;
  colors: readonly string[];
}

const PRESETS: readonly PalettePreset[] = [
  { id: "CONFETTI", name: "Confetti", colors: palettes.CONFETTI },
  { id: "GOLD_AND_AMBER", name: "Gold & Amber", colors: palettes.GOLD_AND_AMBER },
  { id: "CYBER_NEON", name: "Cyber Neon", colors: palettes.CYBER_NEON },
  { id: "PRIDE", name: "Pride", nickname: "Pride & Pixels", colors: palettes.PRIDE },
  { id: "ORIGINAL_PRIDE", name: "Original Pride", nickname: "Disco Mode ’78", colors: palettes.ORIGINAL_PRIDE },
  { id: "PHILADELPHIA_PRIDE", name: "Philadelphia Pride", nickname: "Philly Cheesequake", colors: palettes.PHILADELPHIA_PRIDE },
  { id: "PROGRESS_PRIDE", name: "Progress Pride", nickname: "Progress Bar", colors: palettes.PROGRESS_PRIDE },
  { id: "INTERSEX_INCLUSIVE_PROGRESS", name: "Intersex-Inclusive Progress", nickname: "Progress Bar + DLC", colors: palettes.INTERSEX_INCLUSIVE_PROGRESS },
  { id: "TRANSGENDER", name: "Transgender", nickname: "Cotton Candy.exe", colors: palettes.TRANSGENDER },
  { id: "ABROSEXUAL", name: "Abrosexual", nickname: "Melon Drama", colors: palettes.ABROSEXUAL },
  { id: "ACEFLUX", name: "Aceflux", nickname: "Jam Session 404", colors: palettes.ACEFLUX },
  { id: "ACHILLEAN", name: "Achillean", nickname: "Heel Yeah!", colors: palettes.ACHILLEAN },
  { id: "AGENDER", name: "Agender", nickname: "Gender Not Found", colors: palettes.AGENDER },
  { id: "AROACE", name: "Aroace", nickname: "Sunset Overdrive", colors: palettes.AROACE },
  { id: "AROMANTIC", name: "Aromantic", nickname: "Aro Dynamic", colors: palettes.AROMANTIC },
  { id: "ASEXUAL", name: "Asexual", nickname: "Garlic Bread Club", colors: palettes.ASEXUAL },
  { id: "BEAR", name: "Bear", nickname: "Bearista Blend", colors: palettes.BEAR },
  { id: "BIGENDER", name: "Bigender", nickname: "Double Feature", colors: palettes.BIGENDER },
  { id: "BISEXUAL", name: "Bisexual", nickname: "Bi-Fi Connected", colors: palettes.BISEXUAL },
  { id: "DEMIBOY", name: "Demiboy", nickname: "Blue Screen of Floof", colors: palettes.DEMIBOY },
  { id: "DEMIGIRL", name: "Demigirl", nickname: "Pink Screen of Floof", colors: palettes.DEMIGIRL },
  { id: "DEMIROMANTIC", name: "Demiromantic", nickname: "Slow Burn.exe", colors: palettes.DEMIROMANTIC },
  { id: "DEMISEXUAL", name: "Demisexual", nickname: "Slow Cooker Mode", colors: palettes.DEMISEXUAL },
  { id: "GAY_MEN", name: "Gay Men", nickname: "Mint Condition", colors: palettes.GAY_MEN },
  { id: "GENDERFLUID", name: "Genderfluid", nickname: "Liquid Assets", colors: palettes.GENDERFLUID },
  { id: "GENDERFLUX", name: "Genderflux", nickname: "Flux Capacitor", colors: palettes.GENDERFLUX },
  { id: "GENDERQUEER", name: "Genderqueer", nickname: "Lavender & Order", colors: palettes.GENDERQUEER },
  { id: "GRAYROMANTIC", name: "Grayromantic", nickname: "Foggy McFogface", colors: palettes.GRAYROMANTIC },
  { id: "GRAYSEXUAL", name: "Graysexual", nickname: "Earl Gray Area", colors: palettes.GRAYSEXUAL },
  { id: "INTERSEX", name: "Intersex", nickname: "Lord of the Ring", colors: palettes.INTERSEX },
  { id: "LEATHER", name: "Leather", nickname: "Jacket Required", colors: palettes.LEATHER },
  { id: "LESBIAN", name: "Lesbian", nickname: "Sapphic Sunset.gif", colors: palettes.LESBIAN },
  { id: "MAVERIQUE", name: "Maverique", nickname: "Mango Rogue", colors: palettes.MAVERIQUE },
  { id: "NONBINARY", name: "Nonbinary", nickname: "Ternary Operator", colors: palettes.NONBINARY },
  { id: "OMNISEXUAL", name: "Omnisexual", nickname: "Omni Nom Nom", colors: palettes.OMNISEXUAL },
  { id: "PANGENDER", name: "Pangender", nickname: "Pastel Buffet", colors: palettes.PANGENDER },
  { id: "PANSEXUAL", name: "Pansexual", nickname: "Pan-tastic", colors: palettes.PANSEXUAL },
  { id: "POLYAMORY", name: "Polyamory", nickname: "Shared Calendar", colors: palettes.POLYAMORY },
  { id: "POLYAMORY_1995", name: "Polyamory (1995)", nickname: "Windows Pi ’95", colors: palettes.POLYAMORY_1995 },
  { id: "POLYSEXUAL", name: "Polysexual", nickname: "Polly Wants RGB", colors: palettes.POLYSEXUAL },
  { id: "QUEER", name: "Queer", nickname: "Queerly Beloved", colors: palettes.QUEER },
  { id: "SAPPHIC", name: "Sapphic", nickname: "Violet Tendencies", colors: palettes.SAPPHIC },
  { id: "TRANSFEMININE", name: "Transfeminine", nickname: "Blush Rush", colors: palettes.TRANSFEMININE },
  { id: "TRANSMASCULINE", name: "Transmasculine", nickname: "Blue Raspberry Pi", colors: palettes.TRANSMASCULINE },
  { id: "XENOGENDER", name: "Xenogender", nickname: "Area 51 Flavors", colors: palettes.XENOGENDER },
];

function preview(colors: readonly string[]) {
  const strip = document.createElement("span");
  strip.className = "strip";
  strip.setAttribute("aria-hidden", "true");
  for (const color of colors) {
    const band = document.createElement("span");
    band.style.backgroundColor = color;
    strip.append(band);
  }
  return strip;
}

export function createPalettePicker(
  root: ShadowRoot,
  t: (text: string) => string,
  onSelect: () => void,
) {
  const picker = root.querySelector<HTMLElement>(".picker")!;
  const button = root.querySelector<HTMLButtonElement>("#palette")!;
  const menu = root.querySelector<HTMLElement>("#menu")!;
  const search = root.querySelector<HTMLInputElement>("#search")!;
  const list = root.querySelector<HTMLElement>("#choices")!;
  const empty = root.querySelector<HTMLElement>("#empty")!;

  const customPreset: PalettePreset = {
    id: "CUSTOM",
    name: "Custom",
    colors: palettes.CONFETTI,
  };
  const items: PalettePreset[] = [...PRESETS, customPreset];
  const byId = new Map(items.map((item) => [item.id, item]));

  let selectedId = "CONFETTI";
  let active = 0;
  let matches: HTMLElement[] = [];

  const normalize = (text: string) =>
    text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

  const rows = items.map((item, index) => {
    const row = document.createElement("div");
    row.id = "choice-" + index;
    row.setAttribute("role", "option");
    row.dataset.id = item.id;
    const text = document.createElement("span");
    text.textContent = t(item.nickname ?? item.name);
    if (item.nickname) {
      const flag = document.createElement("small");
      flag.textContent = t(item.name);
      text.append(flag);
    }
    row.dataset.search = normalize(
      [
        item.id,
        item.name,
        item.nickname ?? "",
        t(item.name),
        t(item.nickname ?? item.name),
      ].join(" "),
    );
    row.append(preview(item.colors), text);
    row.onclick = () => {
      select(item.id);
      close();
      onSelect();
    };
    list.append(row);
    return row;
  });

  function select(id: string) {
    selectedId = id;
    const item = byId.get(id)!;
    const title = document.createElement("span");
    title.textContent = t(item.nickname ?? item.name);
    button.replaceChildren(preview(item.colors), title);
    button.title = item.nickname
      ? t(item.nickname) + " · " + t(item.name)
      : t(item.name);
    button.setAttribute(
      "aria-label",
      t("Glitter palette") + ": " + button.title,
    );
    for (const row of rows) {
      row.setAttribute("aria-selected", String(row.dataset.id === id));
    }
  }

  function highlight(index: number) {
    matches[active]?.classList.remove("active");
    active = index;
    const row = matches[index];
    if (!row) {
      search.removeAttribute("aria-activedescendant");
      return;
    }
    row.classList.add("active");
    search.setAttribute("aria-activedescendant", row.id);
    row.scrollIntoView({ block: "nearest" });
  }

  function filter() {
    const query = normalize(search.value.trim());
    matches[active]?.classList.remove("active");
    matches = rows.filter((row) => {
      row.hidden = !row.dataset.search!.includes(query);
      return !row.hidden;
    });
    empty.hidden = matches.length > 0;
    highlight(
      query ? 0 : matches.findIndex((row) => row.dataset.id === selectedId),
    );
  }

  function close(restoreFocus = true) {
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (restoreFocus) button.focus({ preventScroll: true });
  }

  button.onclick = () => {
    if (!menu.hidden) return close();
    const rect = button.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    const above = rect.top;
    const flip = below < 350 && above > below;
    menu.classList.toggle("above", flip);
    menu.style.maxHeight =
      Math.max(150, Math.min(360, (flip ? above : below) - 16)) + "px";
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
    search.value = "";
    search.focus({ preventScroll: true });
    filter();
  };
  button.onkeydown = (event) => {
    if (event.key === "Escape" && !menu.hidden) close();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      button.click();
    }
  };
  search.oninput = filter;
  search.onkeydown = (event) => {
    switch (event.key) {
      case "Escape":
        close();
        break;
      case "Enter":
        matches[active]?.click();
        break;
      case "ArrowDown":
        highlight(Math.min(active + 1, matches.length - 1));
        break;
      case "ArrowUp":
        highlight(Math.max(0, active - 1));
        break;
      default:
        return;
    }
    event.preventDefault();
  };
  // Keep the search field focused while choosing a row with the mouse.
  list.onmousedown = (event) => event.preventDefault();
  picker.addEventListener("focusout", (event) => {
    if (!picker.contains(event.relatedTarget as Node | null)) close(false);
  });
  const dismiss = (event: PointerEvent) => {
    if (!menu.hidden && !event.composedPath().includes(picker)) close(false);
  };
  document.addEventListener("pointerdown", dismiss, true);
  select(selectedId);
  return {
    get value() {
      return selectedId;
    },
    get colors() {
      return byId.get(selectedId)!.colors;
    },
    setCustom(bands: string[]) {
      byId.get("CUSTOM")!.colors = bands;
      rows.at(-1)!.firstElementChild!.replaceWith(preview(bands));
      select("CUSTOM");
    },
    destroy() {
      document.removeEventListener("pointerdown", dismiss, true);
    },
  };
}
