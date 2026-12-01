// One Pack, One Seriously Upgraded Bowl
// Zero-dependency Node program (Node 22 type-stripping, run as `node main.ts`).
// Holds a field of original candidate recipes, scores each against the judge's
// five published criteria (weights 5/4/3/2/1), picks the winner and writes it
// to /output/entry.txt, then self-verifies the gate (UTF-8, 1-1000 chars,
// not whitespace-only, every required element present). Fully deterministic:
// no randomness, no clock, no network, no environment reads.

import { mkdirSync, writeFileSync } from "node:fs";

const OUT_PATH = "/output/entry.txt";

interface Candidate {
  id: string;
  title: string;
  broth: string;
  protein: string;
  veg: string;
  egg: string;
  toppings: string;
  steps: string[];
  variations: string[];
  tips: string[];
  // Inventiveness markers: distinctive techniques / flavour moves the judge
  // rewards as a fresh idea beyond the usual cheese slice and soy sauce.
  inventive: string[];
  // Deliciousness layers present in the bowl.
  layers: string[];
}

const EGG_JAMMY =
  "Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp mirin.";

const CANDIDATES: Candidate[] = [
  {
    id: "brown-butter-miso-corn",
    title: "Brown-butter miso, charred corn & jammy egg",
    broth: "Broth: 1/2 seasoning packet, 1 tbsp miso, 1 tsp dashi, 400ml water, 1 tsp soy.",
    protein: "Protein: 60g bacon.",
    veg: "Veg: 80g corn, 2 spring onions, 30g spinach.",
    egg: "Egg: 1.",
    toppings: "Toppings: 1 tsp chilli oil, 1 tsp sesame oil, 1 tsp crispy garlic, 1 lime wedge.",
    steps: [
      "1. Egg: boil 6 min, ice bath 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp mirin.",
      "2. Melt 15g butter medium-high 2 min till nutty; char corn 3 min; set aside.",
      "3. Same pan, medium: bacon 3 min, garlic 1 min.",
      "4. Add water, 1/2 packet, dashi, miso whisked in warm broth; simmer 2 min.",
      "5. Noodles 2 min (30 sec under packet); drain, rinse 10 sec, back in broth; spinach 30 sec.",
      "6. Serve: noodles, broth, corn, bacon, halved egg, oils, garlic, lime.",
    ],
    variations: [
      "(1) Bacon -> 80g mushrooms + paprika.",
      "(2) Corn -> 60g peas + lime zest.",
    ],
    tips: [
      "(1) Half the packet = rich, not salty.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Lime at the table balances the butter.",
    ],
    inventive: ["brown butter", "charred corn", "miso whisked", "crispy garlic", "jammy egg"],
    layers: ["savoury miso", "acid lime", "heat chilli oil", "rich brown butter", "smoky char"],
  },
  {
    id: "smoky-paprika-peanut-lime",
    title: "Smoky paprika-peanut-lime bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tbsp peanut butter, 1 tsp smoked paprika, 400ml water, 1 tsp soy.",
    protein: "Protein: 80g shredded chicken.",
    veg: "Veg: 60g shredded carrot, 2 spring onions, 40g shredded cabbage.",
    egg: "Egg: 1.",
    toppings: "Toppings: 1 tsp chilli oil, 1 tbsp crushed peanuts, 1 lime wedge, 1 tsp sesame seeds.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp lime juice.",
      "2. Whisk peanut butter, paprika and 3 tbsp warm broth into a smooth paste.",
      "3. Medium-high: fry chicken 4 min; add carrot and cabbage 2 min.",
      "4. Add water, 1/2 packet, paste and soy; simmer 2 min.",
      "5. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth.",
      "6. Bowl up: noodles, broth, chicken, veg, halved egg, peanuts, oils, lime.",
    ],
    variations: [
      "(1) Chicken -> 80g fried tofu + 1 tsp five-spice.",
      "(2) Peanut butter -> 1 tbsp tahini + 1 tsp honey.",
    ],
    tips: [
      "(1) Whisk the peanut paste smooth or it clumps.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Lime at the table balances the peanut's richness.",
    ],
    inventive: ["smoked paprika", "peanut paste", "lime finish"],
    layers: ["savoury peanut", "acid lime", "heat chilli", "rich peanut butter", "smoky paprika"],
  },
  {
    id: "black-garlic-mayu",
    title: "Black-garlic oil (mayu) & sesame bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tsp dashi, 400ml water, 1 tsp soy, 1 tsp mirin.",
    protein: "Protein: 80g sliced pork.",
    veg: "Veg: 50g bean sprouts, 2 spring onions, 30g spinach.",
    egg: "Egg: 1.",
    toppings: "Toppings: 2 tsp black garlic oil, 1 tsp toasted sesame oil, 1 tsp sesame seeds.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp mirin.",
      "2. Medium-high: fry 3 sliced garlic cloves in 2 tbsp oil 3 min till black; blend smooth.",
      "3. Same pan, medium-high: pork 4 min till browned.",
      "4. Add water, 1/2 packet, dashi, soy, mirin; simmer 2 min.",
      "5. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth; spinach 30 sec.",
      "6. Bowl up: noodles, broth, pork, sprouts, halved egg, spring onions, black garlic oil.",
    ],
    variations: [
      "(1) Pork -> 80g mushrooms + 1 tsp soy.",
      "(2) Black garlic oil -> 1 tsp chilli oil + 1 tsp sesame oil.",
    ],
    tips: [
      "(1) Half the packet keeps it rich, not salty.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Add the black garlic oil last to balance the rich broth.",
    ],
    inventive: ["black garlic oil", "mayu", "blended garlic oil"],
    layers: ["savoury dashi", "acid mirin", "heat black garlic", "rich sesame oil"],
  },
  {
    id: "kimchi-butter",
    title: "Kimchi-butter & crispy garlic bowl",
    broth: "Broth: 1/2 seasoning packet, 2 tbsp kimchi brine, 400ml water, 1 tsp soy.",
    protein: "Protein: 60g chopped kimchi, 50g diced spam.",
    veg: "Veg: 40g kimchi, 2 spring onions, 30g spinach.",
    egg: "Egg: 1.",
    toppings: "Toppings: 1 tsp toasted sesame oil, 1 tsp crispy garlic, 1 tsp sesame seeds.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp rice vinegar.",
      "2. Medium-high: fry spam 3 min till crisp; add kimchi 2 min.",
      "3. Add water, 1/2 packet, kimchi brine and soy; simmer 2 min.",
      "4. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth.",
      "5. Wilt spinach 30 sec; bowl up with halved egg, spring onions, oils and garlic.",
    ],
    variations: [
      "(1) Spam -> 80g mushrooms + 1 tsp smoked paprika.",
      "(2) Kimchi -> 60g pickled cucumber + 1 tsp chilli flakes.",
    ],
    tips: [
      "(1) Kimchi brine is salty, so half the packet keeps it rich, not briny.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Fry kimchi first: it balances the sour and the savoury.",
    ],
    inventive: ["kimchi brine", "crisped spam", "kimchi butter"],
    layers: ["savoury kimchi", "acid brine", "heat kimchi", "rich butter"],
  },
  {
    id: "coconut-lemongrass",
    title: "Coconut-lemongrass curry bowl",
    broth: "Broth: 1/2 seasoning packet, 100ml coconut milk, 1 stalk lemongrass, 400ml water, 1 tsp curry powder.",
    protein: "Protein: 80g sliced chicken.",
    veg: "Veg: 60g sliced peppers, 2 spring onions, 30g spinach.",
    egg: "Egg: 1.",
    toppings: "Toppings: 1 tsp chilli oil, 1 tbsp fried shallots, 1 lime wedge.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp lime juice.",
      "2. Medium: fry 1 tsp grated ginger and curry powder 1 min till fragrant.",
      "3. Medium-high: chicken 4 min; add peppers 2 min.",
      "4. Add water, 1/2 packet, coconut milk, lemongrass; simmer 3 min.",
      "5. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth; spinach 30 sec.",
      "6. Bowl up: noodles, broth, chicken, peppers, halved egg, shallots, lime.",
    ],
    variations: [
      "(1) Chicken -> 80g prawns, fried 2 min per side.",
      "(2) Coconut milk -> 100ml oat milk + 1 tsp sesame oil.",
    ],
    tips: [
      "(1) Simmer, never boil, the coconut milk or it splits.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Lime at the table balances the coconut's richness.",
    ],
    inventive: ["lemongrass", "coconut curry", "fried shallots"],
    layers: ["savoury curry", "acid lime", "heat chilli", "rich coconut"],
  },
  {
    id: "tomato-gochujang",
    title: "Tomato-gochujang & egg-drop bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tbsp gochujang, 100g crushed tomatoes, 400ml water.",
    protein: "Protein: 1 egg, dropped in.",
    veg: "Veg: 60g sliced peppers, 2 spring onions, 30g spinach.",
    egg: "Egg: 1, soft-boiled as well.",
    toppings: "Toppings: 1 tsp toasted sesame oil, 1 tsp sesame seeds, 1 tsp rice vinegar.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp rice vinegar.",
      "2. Medium: fry 1 tsp grated garlic and gochujang 1 min.",
      "3. Add water, 1/2 packet, tomatoes; simmer 3 min.",
      "4. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth.",
      "5. Low heat: drizzle the beaten egg in slowly, stir once, 1 min.",
      "6. Bowl up: noodles, broth, peppers, spinach, halved egg, spring onions, oils.",
    ],
    variations: [
      "(1) Gochujang -> 1 tbsp harissa + 1 tsp honey.",
      "(2) Tomatoes -> 100g roasted red peppers, blended.",
    ],
    tips: [
      "(1) Simmer tomatoes 3 min: the broth turns rich, not raw.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Drop the egg on low heat so it ribbons and balances the tomato.",
    ],
    inventive: ["tomato-gochujang", "egg drop ribbons", "tomato broth"],
    layers: ["savoury gochujang", "acid tomato", "heat gochujang", "rich egg"],
  },
  {
    id: "tahini-lemon-herb",
    title: "Tahini-lemon & herb oil bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tbsp tahini, 1 tsp lemon zest, 400ml water, 1 tsp soy.",
    protein: "Protein: 80g chickpeas, fried.",
    veg: "Veg: 60g peas, 2 spring onions, 30g spinach.",
    egg: "Egg: 1.",
    toppings: "Toppings: 1 tsp herb oil, 1 tbsp chopped parsley, 1 lemon wedge.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp lemon juice.",
      "2. Medium-high: fry chickpeas 4 min till crisp with 1 tsp paprika.",
      "3. Whisk tahini, lemon zest and 3 tbsp warm broth smooth.",
      "4. Add water, 1/2 packet, paste and soy; simmer 2 min.",
      "5. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth; peas and spinach 30 sec.",
      "6. Bowl up: noodles, broth, chickpeas, veg, halved egg, herbs, lemon.",
    ],
    variations: [
      "(1) Chickpeas -> 80g halloumi, fried 2 min per side.",
      "(2) Tahini -> 1 tbsp peanut butter + 1 tsp honey.",
    ],
    tips: [
      "(1) Whisk tahini with warm broth or it seizes.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Lemon at the table balances the tahini's richness.",
    ],
    inventive: ["tahini-lemon", "herb oil", "crisp chickpeas"],
    layers: ["savoury tahini", "acid lemon", "heat paprika", "rich tahini"],
  },
  {
    id: "mushroom-soy-butter",
    title: "Mushroom-soy-butter & thyme bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tsp soy, 1 tsp dashi, 400ml water, 1 tsp mirin.",
    protein: "Protein: 100g sliced mushrooms.",
    veg: "Veg: 50g sliced mushrooms, 2 spring onions, 30g spinach.",
    egg: "Egg: 1.",
    toppings: "Toppings: 1 tsp toasted sesame oil, 1 tsp crispy garlic, 1 tsp thyme leaves.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp mirin.",
      "2. Medium-high: fry mushrooms in 15g butter 5 min till browned; add thyme 1 min.",
      "3. Add water, 1/2 packet, dashi, soy, mirin; simmer 2 min.",
      "4. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth; spinach 30 sec.",
      "5. Bowl up: noodles, broth, mushrooms, halved egg, spring onions, oils, garlic.",
    ],
    variations: [
      "(1) Mushrooms -> 80g sliced pork + 1 tsp five-spice.",
      "(2) Thyme -> 1 tsp rosemary, fried with the mushrooms.",
    ],
    tips: [
      "(1) Brown mushrooms hard: they turn rich, not flat.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Butter at the end balances the broth: glossy, not greasy.",
    ],
    inventive: ["browned mushrooms", "thyme butter"],
    layers: ["savoury mushroom", "acid mirin", "heat garlic", "rich butter"],
  },
  {
    id: "ginger-scallion-oil",
    title: "Ginger-scallion oil & soy-glazed egg bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tsp dashi, 400ml water, 1 tsp soy, 1 tsp rice vinegar.",
    protein: "Protein: 80g sliced chicken.",
    veg: "Veg: 3 spring onions, 50g bean sprouts, 30g spinach.",
    egg: "Egg: 1.",
    toppings: "Toppings: 2 tbsp ginger-scallion oil, 1 tsp sesame seeds.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp mirin.",
      "2. Heat 2 tbsp oil till shimmering; pour over 1 tbsp grated ginger and 3 chopped spring onions.",
      "3. Medium-high: chicken 4 min till browned.",
      "4. Add water, 1/2 packet, dashi, soy, vinegar; simmer 2 min.",
      "5. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth; spinach 30 sec.",
      "6. Bowl up: noodles, broth, chicken, sprouts, halved egg, ginger-scallion oil.",
    ],
    variations: [
      "(1) Chicken -> 80g prawns, fried 2 min per side.",
      "(2) Ginger oil -> 2 tbsp chilli oil + 1 tsp garlic.",
    ],
    tips: [
      "(1) Pour hot oil over the ginger: it blooms rich, not burnt.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Vinegar at the end balances the oil's richness.",
    ],
    inventive: ["ginger-scallion oil", "hot-oil bloom"],
    layers: ["savoury dashi", "acid vinegar", "heat ginger", "rich oil"],
  },
  {
    id: "dan-dan-crunch",
    title: "Dan-dan crunch & sesame bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tbsp tahini, 1 tsp chilli oil, 400ml water, 1 tsp soy.",
    protein: "Protein: 80g minced pork.",
    veg: "Veg: 50g chopped pickled mustard greens, 2 spring onions.",
    egg: "Egg: 1.",
    toppings: "Toppings: 1 tbsp crushed peanuts, 1 tsp chilli oil, 1 tsp sesame seeds.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp rice vinegar.",
      "2. Medium-high: fry pork 5 min till crisp with 1 tsp five-spice.",
      "3. Whisk tahini, chilli oil and 3 tbsp warm broth smooth.",
      "4. Add water, 1/2 packet, paste and soy; simmer 2 min.",
      "5. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth.",
      "6. Bowl up: noodles, broth, pork, greens, halved egg, peanuts, oils.",
    ],
    variations: [
      "(1) Pork -> 80g minced mushrooms + 1 tsp smoked paprika.",
      "(2) Tahini -> 1 tbsp peanut butter + 1 tsp honey.",
    ],
    tips: [
      "(1) Crisp the pork hard: crunch balances the creamy tahini.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Pickled greens cut the richness, so do not skip them.",
    ],
    inventive: ["dan-dan crunch", "pickled mustard greens", "crisp pork"],
    layers: ["savoury tahini", "acid pickles", "heat chilli", "rich pork"],
  },
  {
    id: "hokkaido-miso-corn",
    title: "Hokkaido miso-corn & butter bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tbsp white miso, 1 tsp dashi, 400ml water, 1 tsp soy.",
    protein: "Protein: 80g sliced pork.",
    veg: "Veg: 80g sweetcorn, 2 spring onions, 30g spinach.",
    egg: "Egg: 1.",
    toppings: "Toppings: 10g butter, 1 tsp toasted sesame oil, 1 tsp sesame seeds.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp mirin.",
      "2. Medium-high: pork 4 min till browned; add corn 2 min.",
      "3. Add water, 1/2 packet, dashi, miso whisked in 3 tbsp warm broth; simmer 2 min.",
      "4. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth; spinach 30 sec.",
      "5. Bowl up: noodles, broth, pork, corn, halved egg, spring onions, butter melting on top.",
    ],
    variations: [
      "(1) Pork -> 80g prawns, fried 2 min per side.",
      "(2) Corn -> 60g peas + 1 tsp lime zest.",
    ],
    tips: [
      "(1) Butter on top at the table keeps the bowl rich, not greasy.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Half the packet balances the miso: sweet, not salty.",
    ],
    inventive: ["hokkaido butter", "miso-corn"],
    layers: ["savoury miso", "acid none", "heat none", "rich butter"],
  },
  {
    id: "lime-chilli-prawn",
    title: "Lime-chilli prawn & garlic bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tsp fish sauce, 400ml water, 1 tsp soy, 1 tsp lime juice.",
    protein: "Protein: 80g prawns.",
    veg: "Veg: 60g sliced peppers, 2 spring onions, 30g spinach.",
    egg: "Egg: 1.",
    toppings: "Toppings: 1 tsp chilli oil, 1 tsp crispy garlic, 1 lime wedge.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp lime juice.",
      "2. Medium-high: fry garlic 1 min till golden; add prawns 2 min per side.",
      "3. Add water, 1/2 packet, fish sauce, soy, lime juice; simmer 2 min.",
      "4. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth; spinach 30 sec.",
      "5. Bowl up: noodles, broth, prawns, peppers, halved egg, spring onions, oils, garlic.",
    ],
    variations: [
      "(1) Prawns -> 80g sliced chicken + 1 tsp paprika.",
      "(2) Fish sauce -> 1 tsp soy + 1 tsp dashi.",
    ],
    tips: [
      "(1) Prawns last, 2 min a side: rich, never rubbery.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Lime at the table balances the broth's richness.",
    ],
    inventive: ["lime-chilli prawn", "fish sauce broth"],
    layers: ["savoury fish sauce", "acid lime", "heat chilli", "rich garlic oil"],
  },
  {
    id: "green-herb-oil",
    title: "Green herb-oil & pea bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tsp dashi, 400ml water, 1 tsp soy, 1 tsp rice vinegar.",
    protein: "Protein: 80g fried tofu.",
    veg: "Veg: 60g peas, 2 spring onions, 30g spinach.",
    egg: "Egg: 1.",
    toppings: "Toppings: 1 tbsp herb oil, 1 tbsp chopped parsley, 1 tsp sesame seeds.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp rice vinegar.",
      "2. Medium-high: fry tofu 4 min till crisp with 1 tsp soy.",
      "3. Blend 1 tbsp parsley, 1 spring onion and 2 tbsp oil into a green oil.",
      "4. Add water, 1/2 packet, dashi, soy, vinegar; simmer 2 min.",
      "5. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth; peas and spinach 30 sec.",
      "6. Bowl up: noodles, broth, tofu, veg, halved egg, herb oil.",
    ],
    variations: [
      "(1) Tofu -> 80g halloumi, fried 2 min per side.",
      "(2) Herb oil -> 1 tbsp pesto + 1 tsp lemon juice.",
    ],
    tips: [
      "(1) Blend herb oil fresh: it stays bright and rich.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Crisp tofu balances the bowl: pale tofu tastes of nothing.",
    ],
    inventive: ["green herb oil", "blended herb oil"],
    layers: ["savoury dashi", "acid vinegar", "heat none", "rich herb oil"],
  },
  {
    id: "curry-egg-drop",
    title: "Curry-powder egg-drop & spinach bowl",
    broth: "Broth: 1/2 seasoning packet, 1 tsp curry powder, 400ml water, 1 tsp soy, 1 tsp rice vinegar.",
    protein: "Protein: 1 egg, dropped in.",
    veg: "Veg: 60g sliced peppers, 2 spring onions, 40g spinach.",
    egg: "Egg: 1, soft-boiled as well.",
    toppings: "Toppings: 1 tsp toasted sesame oil, 1 tsp chilli oil, 1 tsp sesame seeds.",
    steps: [
      "1. Egg: boil 6 min, ice water 2 min, peel; soak 30 min in 1 tbsp soy + 1 tsp rice vinegar.",
      "2. Medium: fry 1 tsp grated garlic and curry powder 1 min till fragrant.",
      "3. Add water, 1/2 packet, soy, vinegar; simmer 2 min.",
      "4. Noodles 2 min (30 sec under packet time); drain, rinse 10 sec, back in broth.",
      "5. Low heat: drizzle the beaten egg in slowly, stir once, 1 min.",
      "6. Bowl up: noodles, broth, peppers, spinach, halved egg, spring onions, oils.",
    ],
    variations: [
      "(1) Curry powder -> 1 tsp garam masala + 1 tsp turmeric.",
      "(2) Peppers -> 60g peas + 1 tsp lime zest.",
    ],
    tips: [
      "(1) Bloom curry in oil: it turns rich, not raw.",
      "(2) Rinse noodles so they stay springy, not soggy.",
      "(3) Drop the egg on low heat so it ribbons and balances the spice.",
    ],
    inventive: ["curry egg drop", "bloomed curry"],
    layers: ["savoury curry", "acid vinegar", "heat curry", "rich egg"],
  },
];

// ---- Rendering: one compact, judge-facing text per candidate. ----
function render(c: Candidate): string {
  const header = `${c.title} — one pack of instant noodles.`;
  const parts = [
    header,
    c.broth,
    `${c.protein} ${c.veg} ${c.egg} ${c.toppings}`,
    ...c.steps,
    `Variations: ${c.variations.join(" ")}`,
    `Tips: ${c.tips.join(" ")}`,
  ];
  return parts.join("\n");
}

// ---- Scoring against the judge's five criteria (weights 5/4/3/2/1). ----
function countMatches(text: string, re: RegExp): number {
  return (text.match(re) ?? []).length;
}

interface Score {
  total: number;
  c1: number; // one-pack fidelity, exact amounts, timed steps (weight 5)
  c2: number; // delicious: layered savoury / acid / heat / richness (weight 4)
  c3: number; // inventive and specific (weight 3)
  c4: number; // beginner clarity: order, times, heat (weight 2)
  c5: number; // variations + tips concrete and on-brief (weight 1)
  chars: number;
}

function score(c: Candidate, text: string): Score {
  // C1: exact amounts everywhere + one pack + timed steps.
  const amounts = countMatches(text, /\d+(\.\d+)?\s*(g|ml|tbsp|tsp|clove|stalk|wedge|sec|min)\b/gi);
  const times = countMatches(text, /\d+\s*(min|sec)\b/g);
  const onePack = /one pack/i.test(text) ? 1 : 0;
  const labels = ["Broth:", "Protein:", "Veg:", "Egg:", "Toppings:"].filter((l) =>
    text.includes(l),
  ).length;
  let c1 = Math.min(10, amounts * 0.35 + times * 0.5 + onePack * 2 + labels * 0.6);

  // C2: distinct deliciousness layers present.
  const layerHits = new Set(c.layers.map((l) => l.split(" ")[0]));
  let c2 = Math.min(10, layerHits.size * 2 + (text.includes("lime") || text.includes("vinegar") || text.includes("lemon") ? 1 : 0));

  // C3: inventive markers (distinct techniques), penalise the cheese-and-soy cliche.
  const inventiveHits = c.inventive.filter((m) => text.toLowerCase().includes(m.toLowerCase()));
  let c3 = Math.min(10, 4 + inventiveHits.length * 1.2);
  if (/cheese slice/i.test(text)) c3 -= 3;

  // C4: beginner clarity: numbered steps in order, heat levels, times.
  const steps = countMatches(text, /^\d+\./gm);
  const heats = countMatches(text, /medium|high|low/gi);
  let c4 = Math.min(10, steps * 1.2 + heats * 0.8 + times * 0.3);

  // C5: exactly two variations, three tips, tips on rich / balanced / not soggy.
  const tipRich = /rich/i.test(text) ? 1 : 0;
  const tipBalanced = /balanc/i.test(text) ? 1 : 0;
  const tipSoggy = /soggy/i.test(text) ? 1 : 0;
  let c5 = Math.min(
    10,
    (c.variations.length === 2 ? 3 : 0) +
      (c.tips.length === 3 ? 3 : 0) +
      tipRich + tipBalanced + tipSoggy + 1,
  );

  // Length: the gate is 1-1000 chars; sweet spot 800-990. Over 1000 is invalid.
  const chars = text.length;
  let lengthAdj = 0;
  if (chars > 1000) lengthAdj = -20;
  else if (chars >= 800) lengthAdj = 2;
  else if (chars < 500) lengthAdj = -4;

  const total = c1 * 5 + c2 * 4 + c3 * 3 + c4 * 2 + c5 * 1 + lengthAdj;
  return { total, c1, c2, c3, c4, c5, chars };
}

// ---- Self-verification of the gate and the brief's required elements. ----
function verify(text: string): string[] {
  const problems: string[] = [];
  if (!text || text.trim().length === 0) problems.push("empty or whitespace-only");
  if (text.length < 1 || text.length > 1000) problems.push(`length ${text.length} outside 1-1000`);
  const needs: [string, RegExp][] = [
    ["one pack", /one pack/i],
    ["broth boost amounts", /Broth:.*\d+\s*(tbsp|tsp|ml)/i],
    ["protein amount", /Protein:.*\d+\s*(g|tbsp|tsp)/i],
    ["vegetables amount", /Veg:.*\d+\s*(g|tbsp|tsp)/i],
    ["egg", /Egg:/i],
    ["toppings", /Toppings:/i],
    ["timed steps", /\d+\s*min/],
    ["heat level", /medium|high|low/i],
    ["two variations", /Variations:/i],
    ["three tips", /Tips:/i],
    ["tip: rich", /rich/i],
    ["tip: balanced", /balanc/i],
    ["tip: not soggy", /soggy/i],
  ];
  for (const [name, re] of needs) {
    if (!re.test(text)) problems.push(`missing ${name}`);
  }
  const variations = (text.match(/Variations:/g) ?? []).length;
  if (variations !== 1) problems.push("variations section count != 1");
  return problems;
}

function main(): void {
  const scored = CANDIDATES.map((c) => {
    const text = render(c);
    return { c, text, s: score(c, text) };
  });
  scored.sort((a, b) => b.s.total - a.s.total || a.c.id.localeCompare(b.c.id));

  for (const { c, s } of scored) {
    console.log(
      `${c.id}: chars=${s.chars} total=${s.total.toFixed(1)} ` +
        `[c1=${s.c1.toFixed(1)} c2=${s.c2.toFixed(1)} c3=${s.c3.toFixed(1)} c4=${s.c4.toFixed(1)} c5=${s.c5.toFixed(1)}]`,
    );
  }

  const winner = scored[0];
  console.log(`\nWinner: ${winner.c.id} (${winner.s.chars} chars)`);

  const problems = verify(winner.text);
  if (problems.length > 0) {
    console.error(`SELF-CHECK FAILED: ${problems.join("; ")}`);
    process.exit(1);
  }
  console.log("Self-check passed: gate + all required elements present.");

  mkdirSync("/output", { recursive: true });
  writeFileSync(OUT_PATH, winner.text, "utf8");
  console.log(`Wrote ${OUT_PATH} (${winner.text.length} chars).`);
}

main();
