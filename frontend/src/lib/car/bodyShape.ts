export type BodyShape = "hatchback" | "sedan" | "estate" | "suv" | "van";

type ModelsByMake = Record<string, string>;

const sedans: ModelsByMake = {
  "alfa-romeo": "156",
  audi: "100 80 a8 s8",
  azlk: "2140",
  bmw: "3-series 4-series 5-series 7-series",
  chevrolet: "aveo cruze epica",
  chrysler: "300c 300m neon sebring",
  citroen: "c-elysee",
  dacia: "logan",
  "daewoo-fso": "lanos",
  fiat: "albea",
  ford: "sierra",
  gaz: "21 24",
  honda: "accord legend",
  hyundai: "accent elantra sonata",
  iz: "412ie",
  jaguar: "s-type x-type xf xj",
  kia: "cerato optima",
  lada: "110",
  lancia: "thema",
  lexus: "es gs is ls",
  lincoln: "town-car",
  mazda: "323 6",
  "mercedes-benz": "190 200 230-e 250 300 cla-class cls-class e-class s-class",
  mitsubishi: "galant lancer lancer-evolution",
  nissan: "primera",
  peugeot: "406 407 607",
  renault: "fluence thalia",
  rover: "75",
  saab: "9-3 9-5",
  seat: "cordoba toledo",
  suzuki: "baleno",
  tesla: "model-3",
  toyota: "camry carina-e corolla",
  vaz: "2101 2103 2105 2106 2107",
  volkswagen: "bora cc jetta passat-cc phaeton vento",
  volvo: "740 960 s40 s60 s70 s80 s90",
};

const estates: ModelsByMake = {
  "alfa-romeo": "159",
  audi: "a4 a6 s4 s6",
  citroen: "c5",
  fiat: "croma",
  ford: "mondeo",
  hyundai: "i40",
  "mercedes-benz": "250t c-class",
  mini: "clubman",
  opel: "insignia omega vectra",
  peugeot: "508",
  renault: "laguna megane talisman",
  seat: "exeo",
  skoda: "octavia superb",
  subaru: "impreza legacy",
  toyota: "avensis",
  vaz: "2102",
  volkswagen: "passat",
  volvo: "240 850 940 v40 v50 v60 v70 v90",
};

const suvs: ModelsByMake = {
  "amg-hummer": "h2",
  audi: "a4-allroad a6-allroad allroad e-tron q3 q5 q7 q8 sq7",
  bmw: "x1 x3 x4 x5 x6 x7",
  cadillac: "escalade",
  chevrolet: "captiva k1500-tahoe suburban trailblazer",
  citroen: "c-crosser c5-aircross",
  dacia: "duster",
  dodge: "journey nitro",
  fiat: "freemont",
  ford: "edge explorer kuga maverick",
  gaz: "69",
  honda: "cr-v hr-v",
  hyundai: "galloper ix35 kona santa-fe terracan tucson",
  infiniti: "fx35",
  jaguar: "f-pace",
  jeep: "cherokee commander compass grand-cherokee patriot wrangler",
  kia: "niro sorento sportage stonic xceed",
  lada: "niva",
  "land-rover": "defender discovery discovery-sport freelander range-rover range-rover-evoque range-rover-sport",
  lexus: "nx rx",
  lincoln: "navigator",
  mazda: "cx-3 cx-30 cx-5 cx-7",
  "mercedes-benz": "g-class gl-class gla-class glc-class gle-class glk-class gls-class ml-class",
  mini: "countryman",
  mitsubishi: "asx eclipse-cross outlander pajero pajero-sport",
  nissan: "juke murano pathfinder patrol qashqai qashqai-plus-2 terrano x-trail",
  opel: "antara crossland-x frontera grandland-x mokka monterey",
  peugeot: "2008 3008 5008",
  porsche: "cayenne",
  renault: "captur kadjar koleos",
  seat: "ateca tarraco",
  skoda: "kamiq karoq kodiaq yeti",
  ssangyong: "kyron rexton",
  subaru: "b9-tribeca forester outback xv",
  suzuki: "grand-vitara grand-vitara-xl-7 ignis jimny sx4 vitara",
  toyota: "4runner c-hr highlander land-cruiser land-cruiser-prado rav4",
  vaz: "2121",
  volkswagen: "t-cross t-roc tiguan touareg",
  volvo: "v60-cross-country v90-cross-country xc40 xc60 xc70 xc90",
};

const vans: ModelsByMake = {
  chevrolet: "astro express orlando trans-sport",
  chrysler: "grand-voyager pacifica town-country voyager",
  citroen: "berlingo c4-picasso jumper jumpy nemo xsara-picasso",
  dacia: "lodgy",
  fiat: "doblo ducato",
  ford: "c-max galaxy grand-c-max s-max tourneo-connect tourneo-custom transit",
  gmc: "savana",
  honda: "fr-v",
  hyundai: "h-1 matrix trajet",
  kia: "carens carnival venga",
  lancia: "voyager",
  mazda: "5 mpv premacy",
  "mercedes-benz": "b-class r-class sprinter v-class vaneo viano vito",
  mitsubishi: "grandis space-star",
  nissan: "almera-tino primastar",
  opel: "combo meriva vivaro zafira",
  peugeot: "807 boxer expert j5 partner rifter",
  renault: "espace kangoo master megane-scenic modus scenic trafic",
  seat: "alhambra altea",
  skoda: "roomster",
  toyota: "avensis-verso corolla-verso hiace picnic previa proace proace-city-verso verso verso-s yaris-verso",
  volkswagen: "caddy caravelle multivan sharan touran transporter",
};

export function bodyShapeOf(makeSlug: string, modelSlug: string): BodyShape {
  if (includesModel(sedans, makeSlug, modelSlug)) {
    return "sedan";
  }
  if (includesModel(estates, makeSlug, modelSlug)) {
    return "estate";
  }
  if (includesModel(suvs, makeSlug, modelSlug)) {
    return "suv";
  }
  if (includesModel(vans, makeSlug, modelSlug)) {
    return "van";
  }
  return "hatchback";
}

function includesModel(models: ModelsByMake, makeSlug: string, modelSlug: string): boolean {
  if (!Object.hasOwn(models, makeSlug)) {
    return false;
  }
  const modelSlugs = models[makeSlug].split(" ");
  return modelSlugs.includes(modelSlug);
}
