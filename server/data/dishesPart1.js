const dishesPart1 = [
  // ==========================================
  // 1. BIRYANI (IDs 1–10)
  // ==========================================
  {
    id: 1,
    name: "Hyderabadi Chicken Dum Biryani",
    category: "Biryani",
    cuisine: "Hyderabadi",
    price: 260,
    originalPrice: 310,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 680,
    proteinGrams: 32,
    carbsGrams: 74,
    fatGrams: 26,
    servingInfo: "Full: 750g (Serves 2–3) · Half: 450g (Serves 1–2) · Quarter: 250g (Serves 1)",
    hasPortions: true,
    halfPrice: 170,
    quarterPrice: 100,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Slow-dum cooked aged basmati rice layered with marinated bone-in chicken, saffron, mint, and crispy birista; served with chilled burani raita and mirchi ka salan.",
    keyFeatures: [
      "Authentic Hyderabadi kacchi-style dum cooking in sealed handi",
      "Crafted with aged basmati rice, pure desi ghee & Kashmiri saffron",
      "Served with chilled burani raita & tangy mirchi ka salan",
      "Packed in tamper-proof thermal container to retain aroma"
    ],
    ingredients: ["Aged Basmati Rice", "Bone-in Chicken", "Kashmiri Saffron", "Caramelized Onions", "Desi Ghee", "Whole Garam Masala"],
    instructions: [
      "Marinate chicken overnight in spiced yogurt, ginger-garlic paste, and mint",
      "Parboil aged basmati rice with bay leaf, cardamom, and shahi jeera",
      "Layer rice and chicken in a dough-sealed handi and slow dum-cook for 35 minutes"
    ],
    inStock: true
  },
  {
    id: 2,
    name: "Lucknowi Awadhi Mutton Biryani",
    category: "Biryani",
    cuisine: "Awadhi",
    price: 380,
    originalPrice: 440,
    image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "35-40 mins",
    caloriesPerServing: 760,
    proteinGrams: 36,
    carbsGrams: 72,
    fatGrams: 34,
    servingInfo: "Full: 750g (4 Mutton Pcs, Serves 2–3) · Half: 450g (2 Pcs) · Quarter: 250g (1 Pc)",
    hasPortions: true,
    halfPrice: 240,
    quarterPrice: 145,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Subtle and aromatic pakki-style Awadhi biryani made with melt-in-the-mouth goat cuts infused with kewra water, saffron milk, and potli spices; served with boondi raita and shorba.",
    keyFeatures: [
      "Tender slow-braised goat cuts cooked in fragrant yakhni stock",
      "Delicately perfumed with rose water, kewra & saffron strands",
      "Mild, royal spice profile without overpowering heat",
      "Accompanied by spiced boondi raita and warm mutton shorba"
    ],
    ingredients: ["Long-Grain Basmati Rice", "Tender Goat Mutton", "Kewra Water", "Saffron Milk", "Desi Ghee", "Awadhi Potli Spices"],
    instructions: [
      "Slow-simmer mutton with potli spices to extract rich aromatic yakhni",
      "Parboil saffron-kissed basmati rice until 75% done",
      "Layer yakhni mutton and rice with kewra water and finish on low dum"
    ],
    inStock: true
  },
  {
    id: 3,
    name: "Kolkata Royal Chicken Biryani",
    category: "Biryani",
    cuisine: "Bengali",
    price: 270,
    originalPrice: 320,
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 710,
    proteinGrams: 31,
    carbsGrams: 82,
    fatGrams: 27,
    servingInfo: "Full: 800g (2 Chicken Pcs + 2 Aloo + 1 Egg) · Half: 480g · Quarter: 280g",
    hasPortions: true,
    halfPrice: 175,
    quarterPrice: 110,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Iconic Kolkata-style fragrant biryani featuring golden saffron-glazed potatoes, succulent chicken pieces, and a boiled egg infused with meetha attar; served with onion raita.",
    keyFeatures: [
      "Includes signature melt-in-mouth spiced Kolkata biryani aloo",
      "Finished with authentic meetha attar and roasted khoya",
      "Balanced mild sweetness and delicate nutmeg-mace aroma",
      "Served with chilled cucumber-onion raita and sliced lemons"
    ],
    ingredients: ["Basmati Rice", "Chicken Leg Quarters", "Golden Spiced Potato", "Boiled Egg", "Meetha Attar", "Nutmeg & Mace"],
    instructions: [
      "Sear saffron-marinated potatoes and chicken in ghee until golden",
      "Infuse parboiled basmati rice with warm milk, saffron, and meetha attar",
      "Assemble layers with boiled egg and slow-steam for 25 minutes"
    ],
    inStock: true
  },
  {
    id: 4,
    name: "Subz Nizami Veg Dum Biryani",
    category: "Biryani",
    cuisine: "Hyderabadi",
    price: 220,
    originalPrice: 260,
    image: "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 540,
    proteinGrams: 14,
    carbsGrams: 78,
    fatGrams: 18,
    servingInfo: "Full: 700g (Serves 2–3) · Half: 420g (Serves 1–2) · Quarter: 240g (Serves 1)",
    hasPortions: true,
    halfPrice: 145,
    quarterPrice: 90,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Garden-fresh cauliflower, French beans, carrots, and green peas simmered in spiced curd masala, layered under fluffy saffron basmati rice; served with mirchi salan and mint raita.",
    keyFeatures: [
      "Loaded with fresh seasonal vegetables and roasted cashews",
      "Cooked on slow dum with fresh mint, coriander & crispy birista",
      "100% vegetarian preparation cooked in dedicated veg handis",
      "Served with cooling mint raita and Hyderabadi mirchi salan"
    ],
    ingredients: ["Aged Basmati Rice", "Cauliflower & Beans", "Green Peas & Carrots", "Spiced Yogurt", "Roasted Cashews", "Fresh Mint"],
    instructions: [
      "Sauté diced vegetables in caramelized onion and spiced yogurt gravy",
      "Parboil whole-spice infused basmati rice until fluffy",
      "Layer vegetables and rice with saffron milk and dum-cook for 20 minutes"
    ],
    inStock: true
  },
  {
    id: 5,
    name: "Smoky Paneer Tikka Biryani",
    category: "Biryani",
    cuisine: "North Indian",
    price: 250,
    originalPrice: 295,
    image: "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 640,
    proteinGrams: 24,
    carbsGrams: 72,
    fatGrams: 28,
    servingInfo: "Full: 720g (8 Paneer Cubes, Serves 2–3) · Half: 430g (4 Cubes) · Quarter: 250g (2 Cubes)",
    hasPortions: true,
    halfPrice: 165,
    quarterPrice: 105,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Charcoal-roasted malai paneer tikka cubes tossed in smoky makhani-biryani masala and layered with fragrant basmati rice; served with boondi raita and pickled onions.",
    keyFeatures: [
      "Fresh soft malai paneer cubes charred in a live clay tandoor",
      "Rich smoky dhungar aroma infused into every grain of rice",
      "High-protein vegetarian meal with crisp bell peppers",
      "Served with spiced boondi raita and laccha pyaz"
    ],
    ingredients: ["Malai Paneer", "Basmati Rice", "Tandoori Marinade", "Bell Peppers", "Charcoal Ghee", "Caramelized Onions"],
    instructions: [
      "Skewer marinated paneer and peppers and char-grill in clay tandoor",
      "Fold grilled tikka pieces into a velvety spiced tomato-onion base",
      "Layer with saffron basmati rice and infuse with live coal smoke"
    ],
    inStock: true
  },
  {
    id: 6,
    name: "Boneless Chicken Tikka Biryani",
    category: "Biryani",
    cuisine: "North Indian",
    price: 290,
    originalPrice: 340,
    image: "https://images.unsplash.com/photo-1599043513900-ed6fe01d3833?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1599043513900-ed6fe01d3833?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 705,
    proteinGrams: 38,
    carbsGrams: 70,
    fatGrams: 29,
    servingInfo: "Full: 750g (10 Boneless Chunks) · Half: 450g (6 Chunks) · Quarter: 250g (3 Chunks)",
    hasPortions: true,
    halfPrice: 185,
    quarterPrice: 115,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Juicy boneless chicken tikka charred in the tandoor, simmered in spiced tikka gravy, and dum-cooked beneath saffron-hued basmati rice; served with mint chutney and burani raita.",
    keyFeatures: [
      "100% boneless tandoor-roasted chicken thigh chunks",
      "Dual-layered flavor combining smoky tikka and royal dum spices",
      "Zero bones for effortless, mess-free dining",
      "Served with cooling burani raita and house mint chutney"
    ],
    ingredients: ["Boneless Chicken Thigh", "Aged Basmati Rice", "Hung Curd", "Kashmiri Chilli", "Fresh Coriander", "Desi Ghee"],
    instructions: [
      "Roast spiced boneless chicken skewers in tandoor until smoky",
      "Toss charred tikka chunks in rich onion-tomato biryani masala",
      "Layer with steamed basmati rice, mint, and ghee, then dum-cook"
    ],
    inStock: true
  },
  {
    id: 7,
    name: "Andhra Guntur Chicken 65 Biryani",
    category: "Biryani",
    cuisine: "Andhra",
    price: 295,
    originalPrice: 350,
    image: "https://images.unsplash.com/photo-1642821373181-696a54913e93?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1642821373181-696a54913e93?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 740,
    proteinGrams: 35,
    carbsGrams: 76,
    fatGrams: 32,
    servingInfo: "Full: 750g (Serves 2–3) · Half: 450g (Serves 1–2) · Quarter: 250g (Serves 1)",
    hasPortions: true,
    halfPrice: 190,
    quarterPrice: 120,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Crispy curry-leaf tempered Chicken 65 tossed in fiery Guntur red chilli masala and crowned over spiced dum biryani rice; served with cooling cucumber raita and salan.",
    keyFeatures: [
      "Authentic spicy Guntur chilli and fresh curry leaf tadka",
      "Crispy boneless Chicken 65 pieces layered with fluffy rice",
      "Bold South Indian spice kick tailored for heat lovers",
      "Served with cooling raita and tangy peanut-sesame salan"
    ],
    ingredients: ["Boneless Chicken 65", "Guntur Red Chillies", "Fresh Curry Leaves", "Basmati Rice", "Garlic", "Spiced Curd"],
    instructions: [
      "Flash-fry marinated boneless chicken until crisp and toss with curry leaves",
      "Prepare spicy Andhra-style biryani rice with Guntur chilli paste",
      "Top spiced rice with hot Chicken 65 and steam briefly to meld flavors"
    ],
    inStock: true
  },
  {
    id: 8,
    name: "Malabar Coastal Prawn Biryani",
    category: "Biryani",
    cuisine: "Kerala",
    price: 390,
    originalPrice: 460,
    image: "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "35-40 mins",
    caloriesPerServing: 650,
    proteinGrams: 34,
    carbsGrams: 68,
    fatGrams: 25,
    servingInfo: "Full: 720g (12 Jumbo Prawns) · Half: 430g (7 Prawns) · Quarter: 250g (4 Prawns)",
    hasPortions: true,
    halfPrice: 250,
    quarterPrice: 155,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Plump deveined jumbo prawns sautéed in caramelized shallots, fennel, and coconut hints, layered with aromatic Jeerakasala rice, fried cashews, and raisins; served with Malabar date pickle and raita.",
    keyFeatures: [
      "Crafted with authentic short-grain Kaima (Jeerakasala) rice",
      "Fresh coastal jumbo prawns marinated in turmeric and black pepper",
      "Garnished with ghee-roasted golden cashews and sweet raisins",
      "Accompanied by tangy Malabar date pickle and onion raita"
    ],
    ingredients: ["Jumbo Prawns", "Jeerakasala Rice", "Malabar Shallots", "Fennel & Pepper", "Cashews & Raisins", "Pure Ghee"],
    instructions: [
      "Sauté spiced prawns quickly with shallots, green chillies, and fennel",
      "Cook fragrant Jeerakasala rice in ghee with whole coastal spices",
      "Layer prawn masala with rice, fried cashews, and raisins on gentle dum"
    ],
    inStock: true
  },
  {
    id: 9,
    name: "Kathal (Jackfruit) Royal Veg Biryani",
    category: "Biryani",
    cuisine: "Awadhi",
    price: 245,
    originalPrice: 290,
    image: "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Vegan",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 565,
    proteinGrams: 12,
    carbsGrams: 84,
    fatGrams: 19,
    servingInfo: "Full: 720g (Serves 2–3) · Half: 430g (Serves 1–2) · Quarter: 250g (Serves 1)",
    hasPortions: true,
    halfPrice: 160,
    quarterPrice: 95,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Tender young jackfruit chunks slow-braised in aromatic clove-cinnamon masala to achieve a meaty texture, dum-cooked with saffron basmati rice; 100% plant-based and served with peanut salan.",
    keyFeatures: [
      "100% plant-based vegan royal biryani cooked without dairy",
      "Young jackfruit braised until tender with meaty bite",
      "Rich aroma of browned onions, mint leaves & roasted garam masala",
      "Served with tangy Hyderabadi mirchi-peanut salan"
    ],
    ingredients: ["Tender Jackfruit", "Aged Basmati Rice", "Caramelized Onions", "Saffron", "Cold-Pressed Oil", "Fresh Mint & Cloves"],
    instructions: [
      "Pan-sear marinated young jackfruit pieces until golden brown",
      "Simmer jackfruit in thick onion-tomato and whole spice masala",
      "Layer with saffron-infused basmati rice and dum-cook in sealed pot"
    ],
    inStock: true
  },
  {
    id: 10,
    name: "Masala Anda (Egg) Dum Biryani",
    category: "Biryani",
    cuisine: "Hyderabadi",
    price: 215,
    originalPrice: 255,
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 625,
    proteinGrams: 26,
    carbsGrams: 75,
    fatGrams: 24,
    servingInfo: "Full: 720g (4 Spiced Eggs) · Half: 430g (2 Eggs) · Quarter: 250g (1 Egg)",
    hasPortions: true,
    halfPrice: 140,
    quarterPrice: 85,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Pan-roasted spiced farm eggs nestled in tangy caramelized onion gravy and layered with fragrant saffron basmati rice; served with burani raita and mirchi ka salan.",
    keyFeatures: [
      "Farm-fresh eggs scored and roasted in turmeric-chilli ghee",
      "Budget-friendly high-protein biryani with bold Hyderabadi flavors",
      "Topped with crispy birista and fresh mint leaves",
      "Served with chilled garlic raita and mirchi ka salan"
    ],
    ingredients: ["Farm-Fresh Eggs", "Aged Basmati Rice", "Caramelized Onions", "Spiced Yogurt", "Turmeric & Chilli", "Fresh Mint"],
    instructions: [
      "Boil, score, and pan-sear eggs in turmeric, chilli powder, and ghee",
      "Prepare rich spiced onion-yogurt biryani base",
      "Layer roasted eggs and masala with basmati rice and dum-cook for 20 minutes"
    ],
    inStock: true
  },

  // ==========================================
  // 2. PIZZA (IDs 11–20)
  // ==========================================
  {
    id: 11,
    name: "Classic Margherita Cheese Pizza",
    category: "Pizza",
    cuisine: "Italian",
    price: 399,
    originalPrice: 459,
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 720,
    proteinGrams: 28,
    carbsGrams: 88,
    fatGrams: 28,
    servingInfo: 'Large (12"): 8 Slices · Medium (10"): 6 Slices · Regular (8"): 4 Slices + Oregano & Chilli Flakes',
    hasPortions: true,
    halfPrice: 279,
    quarterPrice: 179,
    portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    description: "24-hour fermented hand-stretched sourdough crust topped with San Marzano style tomato sauce, molten buffalo mozzarella, fresh sweet basil leaves, and cold-pressed olive oil.",
    keyFeatures: [
      "24-hour cold-fermented airy crust baked on blazing hot stone",
      "100% real stretchy mozzarella with zero mayonnaise or liquid cheese",
      "House-crushed plum tomato sauce seasoned with Italian herbs",
      "Delivered with oregano seasoning and red chilli flakes sachets"
    ],
    ingredients: ["Fermented Pizza Dough", "Crushed Plum Tomatoes", "Fresh Mozzarella", "Sweet Basil", "Extra Virgin Olive Oil", "Sea Salt"],
    instructions: [
      "Hand-stretch fermented dough into a thin crust with airy cornicione rim",
      "Ladle crushed tomato sauce and distribute torn mozzarella evenly",
      "Stone-bake at 350°C until blistered and finish with fresh basil and olive oil"
    ],
    inStock: true
  },
  {
    id: 12,
    name: "Farmhouse Veggie Supreme Pizza",
    category: "Pizza",
    cuisine: "Italian",
    price: 479,
    originalPrice: 549,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 780,
    proteinGrams: 30,
    carbsGrams: 92,
    fatGrams: 31,
    servingInfo: 'Large (12"): 8 Slices · Medium (10"): 6 Slices · Regular (8"): 4 Slices + Seasoning',
    hasPortions: true,
    halfPrice: 349,
    quarterPrice: 229,
    portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    description: "Loaded vegetarian crowd-pleaser piled high with crisp green capsicum, juicy button mushrooms, red onions, sweet golden corn, and ripe tomatoes over bubbling mozzarella.",
    keyFeatures: [
      "Five farm-fresh crunchy vegetable toppings on every slice",
      "Generous layer of golden-browned real mozzarella cheese",
      "Baked on crisp hand-tossed crust brushed with garlic butter",
      "Includes complimentary oregano & chilli flakes packets"
    ],
    ingredients: ["Hand-Tossed Crust", "Mozzarella Cheese", "Button Mushrooms", "Bell Peppers", "Red Onions", "Sweet Corn"],
    instructions: [
      "Spread tangy herb tomato sauce over freshly rolled dough",
      "Top with mozzarella and evenly scatter mushrooms, peppers, onions, and corn",
      "Bake until cheese bubbles golden and brush edges with garlic herb butter"
    ],
    inStock: true
  },
  {
    id: 13,
    name: "Peppy Tandoori Paneer Pizza",
    category: "Pizza",
    cuisine: "Indo-Italian",
    price: 519,
    originalPrice: 599,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 840,
    proteinGrams: 35,
    carbsGrams: 90,
    fatGrams: 36,
    servingInfo: 'Large (12"): 8 Slices · Medium (10"): 6 Slices · Regular (8"): 4 Slices + Mint Drizzle',
    hasPortions: true,
    halfPrice: 379,
    quarterPrice: 249,
    portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    description: "Fusion bestseller topped with tandoor-spiced soft paneer cubes, crunchy red paprika, diced onions, and crisp capsicum over smoky makhani-tandoori pizza sauce.",
    keyFeatures: [
      "Char-grilled tandoori paneer marinated in house spices",
      "Smoky tandoori sauce swirl paired with tangy red paprika",
      "Rich cheese pull with crispy golden crust",
      "Served with Italian seasoning and extra chilli flakes"
    ],
    ingredients: ["Tandoori Paneer Cubes", "Red Paprika", "Mozzarella Cheese", "Tandoori Sauce", "Green Capsicum", "Red Onions"],
    instructions: [
      "Coat hand-stretched crust with smoky tandoori-tomato base sauce",
      "Layer mozzarella, spiced paneer cubes, onions, capsicum, and paprika",
      "Bake at high heat until crust crisps and paneer edges char slightly"
    ],
    inStock: true
  },
  {
    id: 14,
    name: "Smoky BBQ Chicken Pizza",
    category: "Pizza",
    cuisine: "American-Italian",
    price: 549,
    originalPrice: 629,
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 860,
    proteinGrams: 42,
    carbsGrams: 94,
    fatGrams: 34,
    servingInfo: 'Large (12"): 8 Slices · Medium (10"): 6 Slices · Regular (8"): 4 Slices + Seasoning',
    hasPortions: true,
    halfPrice: 399,
    quarterPrice: 269,
    portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    description: "Sweet and smoky hickory BBQ glazed chicken chunks paired with caramelized red onions, charred jalapenos, fresh cilantro, and a double blend of mozzarella and cheddar.",
    keyFeatures: [
      "House-made tangy hickory barbecue glaze over juicy chicken",
      "Dual cheese blend of stretchy mozzarella and sharp cheddar",
      "Sweet caramelized onions balanced by spicy jalapeno slices",
      "Served hot in ventilated corrugated box to preserve crispness"
    ],
    ingredients: ["BBQ Glazed Chicken", "Hickory BBQ Sauce", "Mozzarella & Cheddar", "Red Onions", "Jalapenos", "Fresh Coriander"],
    instructions: [
      "Glaze crust with smoky hickory barbecue and tomato sauce blend",
      "Pile on shredded cheese, BBQ chicken chunks, onions, and jalapenos",
      "Bake until bubbling and finish with an extra BBQ drizzle"
    ],
    inStock: true
  },
  {
    id: 15,
    name: "New York Chicken Pepperoni Pizza",
    category: "Pizza",
    cuisine: "American",
    price: 579,
    originalPrice: 659,
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 890,
    proteinGrams: 40,
    carbsGrams: 86,
    fatGrams: 42,
    servingInfo: 'Large (12"): 8 Slices · Medium (10"): 6 Slices · Regular (8"): 4 Slices + Seasoning',
    hasPortions: true,
    halfPrice: 419,
    quarterPrice: 289,
    portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    description: "Thin, foldable New York-style pizza generously carpeted with smoky chicken pepperoni cups that crisp at the edges, layered over garlicky marinara and aged mozzarella.",
    keyFeatures: [
      "100% halal-certified smoky spiced chicken pepperoni slices",
      "Pepperoni edges curl and crisp perfectly in our stone deck oven",
      "Classic foldable New York crust with rich garlicky marinara",
      "Packed with oregano and crushed red chilli sachets"
    ],
    ingredients: ["Chicken Pepperoni", "Aged Mozzarella", "Garlicky Marinara", "Fermented Dough", "Oregano", "Olive Oil"],
    instructions: [
      "Stretch dough thin for authentic New York foldable bite",
      "Coat with marinara, blanket with mozzarella, and overlap pepperoni slices",
      "Bake until pepperoni cups crisp and cheese turns bubbly golden"
    ],
    inStock: true
  },
  {
    id: 16,
    name: "Four Cheese Quattro Formaggi Pizza",
    category: "Pizza",
    cuisine: "Italian",
    price: 539,
    originalPrice: 619,
    image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 910,
    proteinGrams: 38,
    carbsGrams: 84,
    fatGrams: 46,
    servingInfo: 'Large (12"): 8 Slices · Medium (10"): 6 Slices · Regular (8"): 4 Slices + Seasoning',
    hasPortions: true,
    halfPrice: 389,
    quarterPrice: 259,
    portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    description: "Indulgent white-sauce pizza uniting creamy mozzarella, sharp aged cheddar, nutty Parmesan, and velvety gouda with roasted garlic and cracked black pepper.",
    keyFeatures: [
      "Rich blend of four premium European-style cheeses",
      "Finished with aromatic roasted garlic oil and black pepper",
      "Extra gooey cheese pull ideal for hardcore cheese lovers",
      "Served with Italian herb seasoning and chilli flakes"
    ],
    ingredients: ["Mozzarella", "Aged Cheddar", "Parmesan", "Smoked Gouda", "Roasted Garlic Cream", "Cracked Black Pepper"],
    instructions: [
      "Brush hand-stretched dough with roasted garlic cream base",
      "Layer four grated cheeses evenly all the way to the rim",
      "Bake until deeply golden-spotted and finish with cracked black pepper"
    ],
    inStock: true
  },
  {
    id: 17,
    name: "Peri-Peri Fiery Chicken Pizza",
    category: "Pizza",
    cuisine: "Fusion",
    price: 559,
    originalPrice: 639,
    image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 855,
    proteinGrams: 41,
    carbsGrams: 88,
    fatGrams: 37,
    servingInfo: 'Large (12"): 8 Slices · Medium (10"): 6 Slices · Regular (8"): 4 Slices + Peri Dip',
    hasPortions: true,
    halfPrice: 409,
    quarterPrice: 279,
    portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    description: "African bird's eye chilli peri-peri marinated chicken chunks teamed with red paprika, jalapenos, red onions, and molten mozzarella finished with a zesty peri-peri mayo swirl.",
    keyFeatures: [
      "Zesty bird's eye chilli peri-peri chicken roasted to perfection",
      "Triple heat punch from paprika, jalapenos & peri drizzle",
      "Balanced with cool creamy mozzarella cheese",
      "Includes complimentary peri-peri dip cup on large orders"
    ],
    ingredients: ["Peri-Peri Chicken", "Red Paprika", "Jalapenos", "Mozzarella", "Red Onions", "Peri-Peri Drizzle"],
    instructions: [
      "Spread spiced tomato marinara over hand-stretched pizza dough",
      "Add mozzarella, peri-peri chicken chunks, paprika, onions, and jalapenos",
      "Bake until crisp and finish with zesty peri-peri swirl"
    ],
    inStock: true
  },
  {
    id: 18,
    name: "Butter Chicken Makhani Pizza",
    category: "Pizza",
    cuisine: "Indo-Italian",
    price: 569,
    originalPrice: 649,
    image: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 895,
    proteinGrams: 43,
    carbsGrams: 89,
    fatGrams: 40,
    servingInfo: 'Large (12"): 8 Slices · Medium (10"): 6 Slices · Regular (8"): 4 Slices + Seasoning',
    hasPortions: true,
    halfPrice: 419,
    quarterPrice: 279,
    portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    description: "Rich velvety Delhi-style makhani tomato gravy replaces marinara, crowned with juicy tandoori chicken tikka, red onions, green chillies, kasuri methi, and molten mozzarella.",
    keyFeatures: [
      "Signature creamy butter chicken makhani base infused with kasuri methi",
      "Topped with smoky clay-oven roasted chicken tikka",
      "Desi-Italian fusion favorite bursting with buttery richness",
      "Fresh coriander garnish added right out of the oven"
    ],
    ingredients: ["Makhani Tomato Gravy", "Chicken Tikka", "Mozzarella Cheese", "Kasuri Methi", "Red Onions", "Fresh Coriander"],
    instructions: [
      "Ladle velvety kasuri-methi makhani gravy across stretched dough",
      "Top generously with mozzarella, chicken tikka, and sliced red onions",
      "Stone-bake until bubbly and garnish with fresh chopped coriander"
    ],
    inStock: true
  },
  {
    id: 19,
    name: "Mediterranean Pesto & Burrata Pizza",
    category: "Pizza",
    cuisine: "Italian",
    price: 549,
    originalPrice: 629,
    image: "https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 815,
    proteinGrams: 31,
    carbsGrams: 86,
    fatGrams: 38,
    servingInfo: 'Large (12"): 8 Slices · Medium (10"): 6 Slices · Regular (8"): 4 Slices + Seasoning',
    hasPortions: true,
    halfPrice: 399,
    quarterPrice: 269,
    portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    description: "Artisanal sourdough base spread with fresh walnut-basil pesto, topped with blistered cherry tomatoes, Kalamata black olives, baby arugula, and creamy torn burrata cheese.",
    keyFeatures: [
      "House-blended fresh sweet basil and roasted walnut pesto",
      "Crowned post-bake with creamy artisanal burrata & rocket leaves",
      "Briny Kalamata olives and sweet roasted cherry tomatoes",
      "Light, aromatic gourmet crust with zero heavy grease"
    ],
    ingredients: ["Basil Walnut Pesto", "Creamy Burrata", "Cherry Tomatoes", "Black Olives", "Baby Arugula", "Sourdough Crust"],
    instructions: [
      "Spread fragrant basil pesto over thin fermented sourdough base",
      "Add cherry tomatoes, olives, and light mozzarella, then stone-bake",
      "Top straight out of the oven with fresh torn burrata and baby arugula"
    ],
    inStock: true
  },
  {
    id: 20,
    name: "Wild Mushroom & Truffle Oil Pizza",
    category: "Pizza",
    cuisine: "Italian",
    price: 529,
    originalPrice: 599,
    image: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 790,
    proteinGrams: 29,
    carbsGrams: 85,
    fatGrams: 37,
    servingInfo: 'Large (12"): 8 Slices · Medium (10"): 6 Slices · Regular (8"): 4 Slices + Seasoning',
    hasPortions: true,
    halfPrice: 379,
    quarterPrice: 249,
    portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    description: "Earthy garlic-thyme roasted button and shiitake mushrooms over a velvety white béchamel base, melted mozzarella, shaved Parmesan, and aromatic white truffle oil drizzle.",
    keyFeatures: [
      "Medley of garlic-roasted button and meaty shiitake mushrooms",
      "Finished with aromatic white truffle oil and fresh thyme leaves",
      "Silky roasted garlic béchamel base for gourmet depth",
      "Crisp blistered crust crafted from 24-hour fermented dough"
    ],
    ingredients: ["Button & Shiitake Mushrooms", "White Truffle Oil", "Garlic Béchamel", "Mozzarella & Parmesan", "Fresh Thyme", "Fermented Dough"],
    instructions: [
      "Roast sliced mushrooms with butter, garlic, and thyme until golden",
      "Spread garlic béchamel on dough and top with cheeses and mushrooms",
      "Stone-bake until bubbly and drizzle with white truffle oil before boxing"
    ],
    inStock: true
  },

  // ==========================================
  // 3. BURGERS (IDs 21–30)
  // ==========================================
  {
    id: 21,
    name: "Classic Crispy Aloo Tikki Burger",
    category: "Burgers",
    cuisine: "Indian-American",
    price: 119,
    originalPrice: 149,
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 430,
    proteinGrams: 11,
    carbsGrams: 58,
    fatGrams: 17,
    servingInfo: "1 Burger (210g) · Served with Tomato Ketchup Sachets",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Golden herb-crusted spiced potato and green pea patty layered with crisp iceberg lettuce, red onion rings, juicy tomato slice, and tangy mint-tandoori mayo inside a toasted sesame bun.",
    keyFeatures: [
      "Extra-crunchy panko-coated spiced potato & pea patty",
      "House-blended tangy mint and smoky mayo dressing",
      "Freshly toasted soft sesame seed burger bun",
      "Great everyday comfort snack packed hot in foil wrap"
    ],
    ingredients: ["Spiced Potato Pea Patty", "Sesame Burger Bun", "Iceberg Lettuce", "Red Onion & Tomato", "Mint Mayo", "Chaat Masala"],
    instructions: [
      "Fry spiced potato-pea patty until golden and crispy outside",
      "Butter-toast sesame bun and slather both halves with tangy mint mayo",
      "Assemble with shredded lettuce, onion, tomato, and hot patty"
    ],
    inStock: true
  },
  {
    id: 22,
    name: "Crispy Herb Paneer Makhani Burger",
    category: "Burgers",
    cuisine: "Indo-American",
    price: 199,
    originalPrice: 239,
    image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 560,
    proteinGrams: 22,
    carbsGrams: 54,
    fatGrams: 28,
    servingInfo: "1 Thick Slab Burger (260g) · Served with Tomato Ketchup",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Thick slab of fresh malai paneer marinated in desi herbs, crumb-fried to crunch perfection, topped with melted cheddar, pickled jalapenos, lettuce, and velvety makhani sauce in a brioche bun.",
    keyFeatures: [
      "Whole thick-cut fresh malai paneer slab—never minced or reconstituted",
      "Rich smoky makhani glaze paired with tangy jalapenos",
      "Soft butter-toasted artisanal brioche bun",
      "High-protein indulgent vegetarian gourmet burger"
    ],
    ingredients: ["Thick Malai Paneer Slab", "Brioche Bun", "Makhani Sauce", "Cheddar Cheese Slice", "Pickled Jalapenos", "Iceberg Lettuce"],
    instructions: [
      "Coat spiced paneer slab in seasoned panko crumbs and fry until crisp",
      "Melt a slice of cheddar directly over the hot crispy paneer",
      "Stack on buttered brioche bun with lettuce, jalapenos, and makhani sauce"
    ],
    inStock: true
  },
  {
    id: 23,
    name: "Double Smash Cheese Chicken Burger",
    category: "Burgers",
    cuisine: "American",
    price: 259,
    originalPrice: 309,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 695,
    proteinGrams: 38,
    carbsGrams: 48,
    fatGrams: 39,
    servingInfo: "1 Double-Patty Burger (300g) · Served with Garlic Dip",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Two thin-smashed, lace-edged seared chicken patties stacked with double melted American cheddar, house dill pickles, caramelized onions, and signature smash sauce inside a toasted brioche bun.",
    keyFeatures: [
      "Two griddle-smashed chicken patties with crispy seared edges",
      "Double layer of gooey melted American cheddar cheese",
      "House-cured crunchy dill pickles and sweet caramelized onions",
      "Packed with a complimentary roasted garlic dip"
    ],
    ingredients: ["Double Chicken Smash Patties", "American Cheddar", "Brioche Bun", "Dill Pickles", "Caramelized Onions", "Signature Smash Sauce"],
    instructions: [
      "Smash seasoned chicken balls flat on blazing cast-iron griddle for crisp edges",
      "Flip patties and melt cheddar slices directly on the griddle",
      "Stack double patties on toasted brioche bun with pickles, onions, and smash sauce"
    ],
    inStock: true
  },
  {
    id: 24,
    name: "Nashville Hot Crispy Chicken Burger",
    category: "Burgers",
    cuisine: "American",
    price: 249,
    originalPrice: 299,
    image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 670,
    proteinGrams: 34,
    carbsGrams: 56,
    fatGrams: 34,
    servingInfo: "1 Fillet Burger (285g) · Served with Cool Ranch Dip",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Buttermilk-brined crunchy fried chicken thigh fillet dipped in spicy cayenne-paprika hot oil, paired with creamy house coleslaw, tangy dill pickles, and garlic mayo in a pillowy brioche bun.",
    keyFeatures: [
      "Juicy buttermilk-brined whole chicken thigh—super crunchy outside",
      "Authentic Nashville cayenne spice oil glaze with balanced heat",
      "Cooled down by crisp creamy slaw and crunchy dill pickles",
      "Served with cooling herb ranch dip on the side"
    ],
    ingredients: ["Buttermilk Fried Chicken Thigh", "Nashville Cayenne Oil", "Creamy Coleslaw", "Dill Pickles", "Brioche Bun", "Garlic Mayo"],
    instructions: [
      "Dredge buttermilk-brined chicken thigh in spiced flour and fry until shattering crisp",
      "Brush hot fillet generously with cayenne-paprika infused spice oil",
      "Assemble in butter-toasted brioche bun with creamy slaw and pickles"
    ],
    inStock: true
  },
  {
    id: 25,
    name: "Smoky Grilled Chicken Club Burger",
    category: "Burgers",
    cuisine: "American",
    price: 239,
    originalPrice: 285,
    image: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 520,
    proteinGrams: 37,
    carbsGrams: 44,
    fatGrams: 21,
    servingInfo: "1 Grilled Burger (265g) · High-Protein Choice",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Flame-grilled herb and garlic chicken breast fillet layered with smoked cheese, crisp lettuce, vine-ripened tomatoes, pickled gherkins, and honey-mustard glaze inside a multigrain bun.",
    keyFeatures: [
      "Lean flame-grilled chicken breast—never deep fried",
      "37g protein per burger inside a toasted multigrain bun",
      "Zesty honey-mustard sauce with crisp garden veggies",
      "Guilt-free, lighter gourmet burger option"
    ],
    ingredients: ["Flame-Grilled Chicken Breast", "Multigrain Bun", "Smoked Cheese", "Honey Mustard", "Crisp Lettuce & Tomato", "Gherkins"],
    instructions: [
      "Marinate chicken breast in rosemary, garlic, and olive oil, then flame-grill",
      "Top hot grilled fillet with smoked cheese to gently melt",
      "Build on toasted multigrain bun with lettuce, tomato, gherkins, and honey mustard"
    ],
    inStock: true
  },
  {
    id: 26,
    name: "Crispy Peri-Peri Veggie Crunch Burger",
    category: "Burgers",
    cuisine: "Fusion",
    price: 179,
    originalPrice: 219,
    image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 515,
    proteinGrams: 14,
    carbsGrams: 62,
    fatGrams: 23,
    servingInfo: "1 Burger (240g) · Served with Ketchup Sachets",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Cornflakes-crusted spicy mixed vegetable patty dusted with peri-peri masala, layered with molten cheese slice, crunchy nacho chips, jalapenos, and spicy chipotle dressing.",
    keyFeatures: [
      "Double crunch from cornflakes crust and crispy tortilla chips",
      "Zesty African peri-peri dusting with smoky chipotle mayo",
      "Loaded with melted cheddar slice and pickled jalapenos",
      "Stays crunchy during delivery with breathable wrap"
    ],
    ingredients: ["Spiced Mixed Veg Patty", "Peri-Peri Seasoning", "Cheddar Slice", "Tortilla Chips", "Chipotle Mayo", "Toasted Bun"],
    instructions: [
      "Deep-fry cornflake-crusted vegetable patty and dust hot with peri-peri spice",
      "Layer toasted bun with chipotle mayo, shredded lettuce, and jalapenos",
      "Stack hot patty, cheese slice, and crunchy nacho chips before crowning"
    ],
    inStock: true
  },
  {
    id: 27,
    name: "Truffle Mushroom & Swiss Melt Burger",
    category: "Burgers",
    cuisine: "American",
    price: 235,
    originalPrice: 279,
    image: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 610,
    proteinGrams: 18,
    carbsGrams: 55,
    fatGrams: 35,
    servingInfo: "1 Gourmet Burger (270g) · Served with Garlic Aioli",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Savory mushroom-quinoa-bean patty smothered in garlic-butter sautéed cremini mushrooms, melted Swiss emmental cheese, caramelized onions, and truffle aioli on a toasted brioche bun.",
    keyFeatures: [
      "Umami-rich double mushroom experience with truffle aioli",
      "Melted nutty Swiss cheese over savory herb-roasted patty",
      "Caramelized sweet onions and baby arugula for balance",
      "Handcrafted vegetarian steakhouse-style gourmet burger"
    ],
    ingredients: ["Mushroom Quinoa Patty", "Sautéed Cremini Mushrooms", "Swiss Cheese", "Truffle Aioli", "Caramelized Onions", "Brioche Bun"],
    instructions: [
      "Pan-sear mushroom-quinoa patty until crisp and top with Swiss cheese",
      "Sauté sliced mushrooms with garlic butter and fresh thyme",
      "Pile mushrooms and truffle aioli over the melted patty in a brioche bun"
    ],
    inStock: true
  },
  {
    id: 28,
    name: "Royal Juicy Lamb Seekh Burger",
    category: "Burgers",
    cuisine: "Indo-American",
    price: 299,
    originalPrice: 359,
    image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 715,
    proteinGrams: 36,
    carbsGrams: 49,
    fatGrams: 41,
    servingInfo: "1 Gourmet Burger (290g) · Served with Mint Chutney Dip",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Char-grilled spiced minced lamb patty inspired by royal kebabs, topped with melted cheddar, crisp pickled red onions, fresh mint-yogurt drizzle, and roasted garlic mayo in a brioche bun.",
    keyFeatures: [
      "100% pure minced lamb seasoned with roasted cumin & green chillies",
      "Flame-charred for juicy interior and smoky kebab crust",
      "Paired with cool pudina chutney mayo and pickled onion rings",
      "Includes extra mint chutney dip on the side"
    ],
    ingredients: ["Spiced Minced Lamb Patty", "Brioche Bun", "Cheddar Cheese", "Mint Yogurt Sauce", "Pickled Red Onions", "Fresh Coriander"],
    instructions: [
      "Flame-grill spiced minced lamb patty until juicy and smoky",
      "Melt cheddar cheese over the patty during final minute of grilling",
      "Assemble in toasted brioche bun with mint yogurt sauce and pickled onions"
    ],
    inStock: true
  },
  {
    id: 29,
    name: "Crispy Plant-Based Falafel Avocado Burger",
    category: "Burgers",
    cuisine: "Mediterranean",
    price: 229,
    originalPrice: 269,
    image: "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Vegan",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 545,
    proteinGrams: 17,
    carbsGrams: 61,
    fatGrams: 26,
    servingInfo: "1 Vegan Burger (260g) · Served with Tahini Dip",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Herb-packed chickpea falafel patty fried crisp, topped with creamy smashed avocado, roasted red pepper hummus, pickled turnips, and fresh lettuce inside a vegan multigrain bun.",
    keyFeatures: [
      "100% vegan Mediterranean burger with zero dairy or eggs",
      "Fresh parsley, cilantro & soaked chickpea falafel patty",
      "Layered with rich smashed avocado and smoky tahini hummus",
      "Served with a side of lemon-garlic tahini dip"
    ],
    ingredients: ["Chickpea Herb Falafel Patty", "Smashed Avocado", "Red Pepper Hummus", "Vegan Multigrain Bun", "Pickled Turnips", "Crisp Lettuce"],
    instructions: [
      "Fry freshly ground herb-chickpea falafel patty until crisp golden brown",
      "Spread red pepper hummus on bottom bun and smashed avocado on top bun",
      "Stack falafel patty with crisp lettuce and pickled turnips"
    ],
    inStock: true
  },
  {
    id: 30,
    name: "Crispy Fish Fillet Tartar Burger",
    category: "Burgers",
    cuisine: "American",
    price: 245,
    originalPrice: 289,
    image: "https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 590,
    proteinGrams: 30,
    carbsGrams: 54,
    fatGrams: 28,
    servingInfo: "1 Fish Fillet Burger (260g) · Served with Lemon Wedge",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Flaky boneless basa fish fillet coated in seasoned Japanese panko crumbs, fried light and crisp, layered with cheddar cheese, shredded iceberg lettuce, and tangy caper tartar sauce.",
    keyFeatures: [
      "Tender boneless basa fillet coated in ultra-light panko crumbs",
      "House-made creamy dill, gherkin & caper tartar sauce",
      "Steamed soft potato bun for authentic classic fish-burger texture",
      "Accompanied by a fresh lemon wedge and ketchup"
    ],
    ingredients: ["Panko-Crusted Basa Fillet", "Caper Tartar Sauce", "Steamed Potato Bun", "Cheddar Cheese", "Iceberg Lettuce", "Lemon Juice"],
    instructions: [
      "Coat lemon-seasoned basa fillet in panko crumbs and fry until flaky and crisp",
      "Steam soft burger bun and generously spread tangy caper tartar sauce",
      "Assemble with cheese slice, shredded lettuce, and hot crispy fish fillet"
    ],
    inStock: true
  },

  // ==========================================
  // 4. CHINESE (IDs 31–40)
  // ==========================================
  {
    id: 31,
    name: "Street-Style Veg Hakka Noodles",
    category: "Chinese",
    cuisine: "Indo-Chinese",
    price: 210,
    originalPrice: 250,
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Vegan",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 530,
    proteinGrams: 13,
    carbsGrams: 82,
    fatGrams: 16,
    servingInfo: "Full: 650g (Serves 2) · Half: 380g (Serves 1) · Quarter: 220g (Light) + Chilli Vinegar",
    hasPortions: true,
    halfPrice: 135,
    quarterPrice: 85,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Non-sticky thin noodles flash-tossed in a blazing carbon-steel wok with julienned cabbage, carrots, bell peppers, spring onions, dark soy, and white pepper; served with spicy red chilli sauce.",
    keyFeatures: [
      "Signature smoky 'wok hei' flavor from high-flame carbon-steel tossing",
      "Crunchy julienned vegetables with zero soggy noodles",
      "100% plant-based and free from artificial MSG",
      "Served with green chilli vinegar and house Schezwan dip"
    ],
    ingredients: ["Thin Hakka Noodles", "Cabbage & Carrots", "Bell Peppers", "Spring Onions", "Dark Soy Sauce", "White Pepper & Garlic"],
    instructions: [
      "Boil noodles al dente and toss lightly in sesame oil to prevent clumping",
      "Stir-fry minced garlic and julienned vegetables over scorching high heat",
      "Toss in noodles with soy, vinegar, and white pepper until smoky"
    ],
    inStock: true
  },
  {
    id: 32,
    name: "Fiery Chicken Schezwan Fried Rice",
    category: "Chinese",
    cuisine: "Indo-Chinese",
    price: 255,
    originalPrice: 299,
    image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 645,
    proteinGrams: 29,
    carbsGrams: 79,
    fatGrams: 23,
    servingInfo: "Full: 700g (Serves 2) · Half: 400g (Serves 1) · Quarter: 230g + Schezwan Dip",
    hasPortions: true,
    halfPrice: 165,
    quarterPrice: 100,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Long-grain wok-seared rice tossed with tender diced chicken, scrambled egg ribbons, crunchy French beans, and our house-brewed spicy garlic-Sichuan peppercorn sauce.",
    keyFeatures: [
      "House-made slow-cooked Schezwan chutney with Sichuan peppercorns",
      "Loaded with juicy wok-seared chicken and fluffy egg ribbons",
      "Fluffy separated long grains with crisp diced veggies",
      "Served with extra Schezwan dip and pickled chillies"
    ],
    ingredients: ["Long-Grain Rice", "Diced Chicken", "Scrambled Eggs", "House Schezwan Sauce", "Spring Onions", "Garlic & Ginger"],
    instructions: [
      "Scramble eggs and sear marinated chicken cubes in a smoking-hot wok",
      "Sauté garlic, ginger, veggies, and generous spoonfuls of Schezwan sauce",
      "Toss chilled rice over high flame until smoky and finish with scallions"
    ],
    inStock: true
  },
  {
    id: 33,
    name: "Veg Manchurian Gravy",
    category: "Chinese",
    cuisine: "Indo-Chinese",
    price: 235,
    originalPrice: 280,
    image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Vegan",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 495,
    proteinGrams: 11,
    carbsGrams: 64,
    fatGrams: 22,
    servingInfo: "Full: 550g (10 Balls) · Half: 330g (6 Balls) · Quarter: 200g (3 Balls)",
    hasPortions: true,
    halfPrice: 155,
    quarterPrice: 95,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Crispy hand-rolled cabbage, carrot, and cauliflower dumplings simmered in a glossy, garlicky soy-ginger gravy dotted with crunchy green chillies and fresh spring onion greens.",
    keyFeatures: [
      "Soft inside, crisp outside freshly fried vegetable dumplings",
      "Glossy umami-packed garlic, ginger & dark soy gravy",
      "Ideal accompaniment for fried rice or Hakka noodles",
      "Packed in leak-proof microwave-safe spill-free tub"
    ],
    ingredients: ["Cabbage & Carrot Balls", "Chopped Garlic & Ginger", "Dark Soy Sauce", "Spring Onions", "Green Chillies", "Cornstarch Slurry"],
    instructions: [
      "Fry finely shredded spiced vegetable balls until golden crisp",
      "Sauté minced garlic, ginger, celery, and chillies in sesame oil",
      "Simmer soy-broth gravy to glossy thickness and fold in Manchurian balls"
    ],
    inStock: true
  },
  {
    id: 34,
    name: "Chilli Chicken Gravy",
    category: "Chinese",
    cuisine: "Indo-Chinese",
    price: 285,
    originalPrice: 335,
    image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 560,
    proteinGrams: 34,
    carbsGrams: 38,
    fatGrams: 29,
    servingInfo: "Full: 550g (12 Boneless Pcs) · Half: 330g (7 Pcs) · Quarter: 200g (4 Pcs)",
    hasPortions: true,
    halfPrice: 185,
    quarterPrice: 115,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Crispy batter-fried boneless chicken chunks tossed with chunky green capsicum, diced onions, slit green chillies, and bold garlic-soy gravy with a tangy-spicy Kolkata Tangra kick.",
    keyFeatures: [
      "Authentic Kolkata Tangra-style boneless Chilli Chicken",
      "Crisp cubed bell peppers and onion petals retain bite",
      "Rich glossy gravy balanced with dark soy and chilli paste",
      "Pairs effortlessly with Burnt Garlic Fried Rice or Hakka Noodles"
    ],
    ingredients: ["Boneless Chicken", "Green Capsicum", "Onion Petals", "Slit Green Chillies", "Dark Soy & Chilli Sauce", "Garlic & Ginger"],
    instructions: [
      "Flash-fry marinated boneless chicken bites until crisp golden",
      "Stir-fry garlic, ginger, green chillies, onions, and capsicum over high heat",
      "Add soy-chilli stock, thicken lightly, and toss chicken to glaze"
    ],
    inStock: true
  },
  {
    id: 35,
    name: "Chilli Paneer Dry",
    category: "Chinese",
    cuisine: "Indo-Chinese",
    price: 265,
    originalPrice: 310,
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 540,
    proteinGrams: 23,
    carbsGrams: 34,
    fatGrams: 35,
    servingInfo: "Full: 400g (12 Paneer Cubes) · Half: 240g (7 Cubes) · Quarter: 150g (4 Cubes)",
    hasPortions: true,
    halfPrice: 170,
    quarterPrice: 105,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Golden-seared malai paneer cubes tossed dry in a smoky wok with tri-color bell peppers, onion squares, roasted sesame seeds, and fiery garlic-chilli glaze.",
    keyFeatures: [
      "Soft, fresh malai paneer cubes lightly crisped on the outside",
      "Tossed dry so every bite delivers concentrated smoky wok glaze",
      "Colorful red, yellow & green bell peppers for sweet crunch",
      "Garnished with toasted white sesame and fresh spring onions"
    ],
    ingredients: ["Malai Paneer Cubes", "Tri-Color Bell Peppers", "Red Onions", "Red Chilli Paste", "Garlic & Soy", "Toasted Sesame Seeds"],
    instructions: [
      "Coat paneer cubes in seasoned cornflour batter and fry until crisp",
      "Wok-toss garlic, chillies, onion petals, and bell peppers over high heat",
      "Coat paneer in reduced soy-chilli glaze and scatter toasted sesame"
    ],
    inStock: true
  },
  {
    id: 36,
    name: "Crispy Honey Chilli Potato",
    category: "Chinese",
    cuisine: "Indo-Chinese",
    price: 215,
    originalPrice: 255,
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 510,
    proteinGrams: 8,
    carbsGrams: 76,
    fatGrams: 20,
    servingInfo: "Full: 420g (Serves 2) · Half: 250g (Serves 1) · Quarter: 150g",
    hasPortions: true,
    halfPrice: 140,
    quarterPrice: 85,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Double-fried crispy potato fingers wok-tossed in a glossy sweet-and-spicy forest honey, red chilli, and toasted sesame glaze topped with spring onion curls.",
    keyFeatures: [
      "Double-fried potato batons engineered to stay crisp in transit",
      "Balanced sticky sweet-heat glaze made with natural honey",
      "Generously dusted with toasted white sesame seeds",
      "Delhi's favorite addictive Indo-Chinese starter"
    ],
    ingredients: ["Crispy Potato Fingers", "Natural Honey", "Red Chilli Sauce", "Toasted Sesame Seeds", "Garlic", "Spring Onions"],
    instructions: [
      "Double-fry cornflour-dusted potato fingers until ultra-crispy",
      "Caramelize garlic, chilli paste, soy, and natural honey in a hot wok",
      "Toss hot fries briskly in glaze and finish with sesame seeds and scallions"
    ],
    inStock: true
  },
  {
    id: 37,
    name: "Burnt Garlic Veg Fried Rice",
    category: "Chinese",
    cuisine: "Indo-Chinese",
    price: 225,
    originalPrice: 265,
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Vegan",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 520,
    proteinGrams: 11,
    carbsGrams: 84,
    fatGrams: 15,
    servingInfo: "Full: 650g (Serves 2) · Half: 380g (Serves 1) · Quarter: 220g + Chilli Vinegar",
    hasPortions: true,
    halfPrice: 145,
    quarterPrice: 90,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Fragrant wok-tossed long-grain rice loaded with golden crispy fried garlic chips, crunchy diced carrots, French beans, sweet corn, and aromatic toasted sesame oil.",
    keyFeatures: [
      "Abundant golden-brown crispy garlic chips tossed and garnished on top",
      "Light, aromatic flavor profile that pairs with any Chinese gravy",
      "100% vegan and cooked with cold-pressed sesame oil",
      "Served with house pickled green chilli vinegar"
    ],
    ingredients: ["Long-Grain Rice", "Crispy Burnt Garlic", "Diced Carrots & Beans", "Sweet Corn", "Sesame Oil", "Spring Onion Greens"],
    instructions: [
      "Slow-fry minced garlic until deeply golden, crisp, and aromatic",
      "Stir-fry crisp finely diced vegetables in garlic-infused oil",
      "Toss steamed rice over roaring heat and crown with crispy burnt garlic"
    ],
    inStock: true
  },
  {
    id: 38,
    name: "Crispy Veg Spring Rolls (6 Pcs)",
    category: "Chinese",
    cuisine: "Indo-Chinese",
    price: 189,
    originalPrice: 225,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Vegan",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 440,
    proteinGrams: 10,
    carbsGrams: 56,
    fatGrams: 19,
    servingInfo: "6 Diagonal Pieces (280g) · Served with Sweet Chilli & Schezwan Dip",
    hasPortions: false,
    halfPrice: 0,
    quarterPrice: 0,
    portionLabels: { full: "", half: "", quarter: "" },
    description: "Paper-thin golden-fried cigar rolls tightly stuffed with wok-seared cabbage, carrots, glass noodles, and shiitake mushrooms; sliced into 6 crisp pieces and served with sweet chilli and Schezwan dips.",
    keyFeatures: [
      "Blistered, wafer-thin pastry wrapper with zero oiliness",
      "Savory noodle-and-crunchy-veggie filling seasoned with sesame",
      "Served with two dips: Thai sweet chilli & spicy Schezwan",
      "Packed in vented snack box so rolls arrive piping hot and crunchy"
    ],
    ingredients: ["Spring Roll Wrappers", "Shredded Cabbage & Carrots", "Glass Noodles", "Garlic & Soy", "Sesame Oil", "Spring Onions"],
    instructions: [
      "Stir-fry julienned vegetables and glass noodles dry with soy and pepper",
      "Roll filling tightly into thin pastry sheets and seal edges",
      "Fry until golden-blistered, drain cleanly, and slice diagonally"
    ],
    inStock: true
  },
  {
    id: 39,
    name: "Kung Pao Chicken with Roasted Peanuts",
    category: "Chinese",
    cuisine: "Sichuan Chinese",
    price: 310,
    originalPrice: 365,
    image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 615,
    proteinGrams: 37,
    carbsGrams: 32,
    fatGrams: 38,
    servingInfo: "Full: 520g (Serves 2) · Half: 310g (Serves 1) · Quarter: 190g",
    hasPortions: true,
    halfPrice: 200,
    quarterPrice: 125,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Velvety diced chicken breast stir-fried with whole roasted dried red chillies, zucchini, bell peppers, and crunchy roasted peanuts in an authentic sweet-tangy-numbing Sichuan Kung Pao glaze.",
    keyFeatures: [
      "Authentic Sichuan flavor balancing sweet, tangy, and subtle tingle",
      "Crunchy roasted peanuts add nutty texture to every forkful",
      "Velveted tender chicken breast chunks—high protein & juicy",
      "Packed with vibrant bell peppers and crisp zucchini"
    ],
    ingredients: ["Velveted Chicken Breast", "Roasted Peanuts", "Dried Red Chillies", "Bell Peppers & Zucchini", "Black Vinegar & Soy", "Sichuan Peppercorns"],
    instructions: [
      "Velvet marinated chicken cubes briefly in hot oil until tender",
      "Bloom dried red chillies and Sichuan peppercorns in a hot wok",
      "Toss chicken, veggies, and roasted peanuts in glossy Kung Pao sauce"
    ],
    inStock: true
  },
  {
    id: 40,
    name: "Chilli Garlic Chicken Noodles",
    category: "Chinese",
    cuisine: "Indo-Chinese",
    price: 250,
    originalPrice: 295,
    image: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 630,
    proteinGrams: 30,
    carbsGrams: 78,
    fatGrams: 22,
    servingInfo: "Full: 680g (Serves 2) · Half: 400g (Serves 1) · Quarter: 230g + Schezwan Dip",
    hasPortions: true,
    halfPrice: 165,
    quarterPrice: 100,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Wok-tossed noodles infused with charred red chilli oil, generous minced garlic, tender shredded chicken, egg ribbons, and crunchy stir-fried veggies; served with house Schezwan dip.",
    keyFeatures: [
      "Bold punch of toasted garlic and aromatic roasted red chilli paste",
      "Generous portion of shredded chicken and fluffy egg strips",
      "Smoky high-flame tossed strands with crisp veggies",
      "Served with spicy Schezwan dip and green chilli vinegar"
    ],
    ingredients: ["Hakka Noodles", "Shredded Chicken", "Roasted Garlic & Chilli Paste", "Eggs", "Cabbage & Capsicum", "Spring Onions"],
    instructions: [
      "Sear marinated chicken strips and scramble egg in smoking wok",
      "Sauté abundant minced garlic, chilli paste, and julienned vegetables",
      "Toss al dente noodles over high heat with soy and chilli oil"
    ],
    inStock: true
  },

  // ==========================================
  // 5. NORTH INDIAN (IDs 41–50)
  // ==========================================
  {
    id: 41,
    name: "Old Delhi Butter Chicken",
    category: "North Indian",
    cuisine: "Mughlai",
    price: 340,
    originalPrice: 395,
    image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 610,
    proteinGrams: 36,
    carbsGrams: 22,
    fatGrams: 42,
    servingInfo: "Full: 550g (8 Boneless Tikka Pcs) · Half: 330g (4 Pcs) · Quarter: 200g (2 Pcs) + Pickled Onions",
    hasPortions: true,
    halfPrice: 220,
    quarterPrice: 135,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Charcoal-roasted boneless chicken tikka simmered in velvety slow-cooked vine tomato, white butter, and cashew makhani gravy finished with roasted kasuri methi and fresh cream.",
    keyFeatures: [
      "Authentic Old Delhi recipe with balanced tang—never overly sweet",
      "Made with clay-oven roasted smoky chicken tikka",
      "Finished with rich white butter and fragrant kasuri methi",
      "Served with vinegar-pickled pearl onions and mint chutney"
    ],
    ingredients: ["Tandoori Chicken Tikka", "Vine Tomatoes", "White Butter", "Fresh Cream", "Kasuri Methi", "Cashew Paste"],
    instructions: [
      "Char-grill spiced chicken tikka in a live clay tandoor",
      "Simmer tomatoes, cashews, and Kashmiri chillies, then strain velvety smooth",
      "Fold grilled chicken into butter-enriched makhani gravy with kasuri methi"
    ],
    inStock: true
  },
  {
    id: 42,
    name: "Paneer Butter Masala",
    category: "North Indian",
    cuisine: "Punjabi",
    price: 280,
    originalPrice: 330,
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 585,
    proteinGrams: 22,
    carbsGrams: 26,
    fatGrams: 44,
    servingInfo: "Full: 550g (12 Paneer Cubes) · Half: 330g (7 Cubes) · Quarter: 200g (4 Cubes) + Sirka Pyaz",
    hasPortions: true,
    halfPrice: 180,
    quarterPrice: 115,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Pillow-soft malai paneer cubes nestled in a luscious butter-tomato-cashew gravy perfumed with green cardamom, Kashmiri red chilli, and dried fenugreek leaves.",
    keyFeatures: [
      "Daily-churned ultra-soft malai paneer cubes",
      "Silky strained makhani gravy enriched with real dairy butter",
      "Mild, kid-friendly and crowd-pleasing Punjabi classic",
      "Includes complimentary sirka pyaz (pickled onions)"
    ],
    ingredients: ["Fresh Malai Paneer", "Tomato Puree", "Butter & Cream", "Cashew Paste", "Kasuri Methi", "Green Cardamom"],
    instructions: [
      "Slow-simmer tomatoes, cashews, ginger, and whole cardamom until soft",
      "Blend and sieve into a silk-smooth makhani base cooked in butter",
      "Simmer fresh paneer cubes gently with kasuri methi and fresh cream"
    ],
    inStock: true
  },
  {
    id: 43,
    name: "24-Hour Slow-Cooked Dal Makhani",
    category: "North Indian",
    cuisine: "Punjabi",
    price: 255,
    originalPrice: 299,
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 520,
    proteinGrams: 18,
    carbsGrams: 46,
    fatGrams: 29,
    servingInfo: "Full: 550g (Serves 2–3) · Half: 330g (Serves 1–2) · Quarter: 200g (Serves 1) + Sirka Pyaz",
    hasPortions: true,
    halfPrice: 165,
    quarterPrice: 100,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Whole black urad lentils slow-simmered overnight over glowing tandoor embers with fresh tomato puree, ginger juliennes, white butter, and a swirl of fresh cream.",
    keyFeatures: [
      "Authentic overnight slow-simmering for naturally creamy texture",
      "Zero onion-garlic heaviness—pure tomato, ginger & butter richness",
      "Signature smoky depth from overnight clay-oven resting",
      "Best enjoyed with Garlic Naan, Laccha Paratha, or Jeera Rice"
    ],
    ingredients: ["Whole Black Urad Dal", "White Butter", "Tomato Puree", "Fresh Cream", "Ginger Juliennes", "Kashmiri Chilli"],
    instructions: [
      "Soak whole urad dal and slow-simmer overnight over dying charcoal heat",
      "Cook fresh tomato puree with ginger, Kashmiri chilli, and generous butter",
      "Mash lentils slightly, simmer into rich velvet, and swirl with fresh cream"
    ],
    inStock: true
  },
  {
    id: 44,
    name: "Dhaba-Style Kadai Paneer",
    category: "North Indian",
    cuisine: "Punjabi",
    price: 275,
    originalPrice: 325,
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 545,
    proteinGrams: 23,
    carbsGrams: 24,
    fatGrams: 39,
    servingInfo: "Full: 550g (12 Paneer Cubes) · Half: 330g (7 Cubes) · Quarter: 200g (4 Cubes)",
    hasPortions: true,
    halfPrice: 175,
    quarterPrice: 110,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Cubes of cottage cheese and crisp diced capsicum tossed in a rustic iron-kadai onion-tomato masala spiced with freshly pounded roasted coriander seeds and dried red chillies.",
    keyFeatures: [
      "Freshly hand-pounded kadai masala of whole coriander & red chillies",
      "Crunchy bell peppers and red onion petals for rustic texture",
      "Semi-dry, bold, spicy dhaba-style flavor profile",
      "Garnished with fresh ginger juliennes and chopped coriander"
    ],
    ingredients: ["Cottage Cheese", "Bell Peppers", "Roasted Coriander Seeds", "Dried Red Chillies", "Onion-Tomato Masala", "Ginger Juliennes"],
    instructions: [
      "Dry-roast whole coriander, cumin, and red chillies and coarsely pound",
      "Sauté onion-tomato masala with ginger-garlic until oil separates",
      "Toss in paneer, crisp capsicum, and freshly pounded kadai masala"
    ],
    inStock: true
  },
  {
    id: 45,
    name: "Kashmiri Mutton Rogan Josh",
    category: "North Indian",
    cuisine: "Kashmiri",
    price: 420,
    originalPrice: 490,
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "30-35 mins",
    caloriesPerServing: 675,
    proteinGrams: 39,
    carbsGrams: 16,
    fatGrams: 50,
    servingInfo: "Full: 550g (4 Tender Mutton Pcs) · Half: 330g (2 Pcs) · Quarter: 200g (1 Pc) + Sirka Pyaz",
    hasPortions: true,
    halfPrice: 270,
    quarterPrice: 165,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Fall-off-the-bone goat shoulder slow-braised in aromatic mustard oil and ghee with Kashmiri red chilli, fennel powder, dry ginger, black cardamom, and ratan jot for its iconic ruby sheen.",
    keyFeatures: [
      "Authentic Kashmiri spice blend with saunf (fennel) & dry ginger",
      "Vibrant crimson gravy colored naturally by Kashmiri chillies",
      "Slow-braised bone-in goat cuts that melt effortlessly",
      "Served with sliced pickled onions and fresh lime wedge"
    ],
    ingredients: ["Bone-in Goat Mutton", "Kashmiri Red Chilli", "Fennel & Dry Ginger", "Black Cardamom", "Whipped Yogurt", "Mustard Oil & Ghee"],
    instructions: [
      "Sear goat pieces in smoked mustard oil and ghee with whole spices",
      "Slow-cook with whisked yogurt, Kashmiri chilli, fennel, and dry ginger",
      "Braise gently until meat turns fork-tender and glossy ruby rogan rises"
    ],
    inStock: true
  },
  {
    id: 46,
    name: "Lasooni Palak Paneer",
    category: "North Indian",
    cuisine: "North Indian",
    price: 260,
    originalPrice: 305,
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 470,
    proteinGrams: 24,
    carbsGrams: 19,
    fatGrams: 33,
    servingInfo: "Full: 550g (12 Paneer Cubes) · Half: 330g (7 Cubes) · Quarter: 200g (4 Cubes)",
    hasPortions: true,
    halfPrice: 170,
    quarterPrice: 105,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Vibrant emerald blanched baby spinach puree simmered with soft paneer cubes and crowned with a sizzling desi ghee tempering of golden burnt garlic and whole dried red chillies.",
    keyFeatures: [
      "Shock-blanched baby spinach preserves bright green color & iron",
      "Fragrant burnt-garlic (lasooni) desi ghee tadka poured on top",
      "Wholesome, nutritious high-protein vegetarian curry",
      "Zero artificial food coloring or heavy starch thickeners"
    ],
    ingredients: ["Fresh Baby Spinach", "Malai Paneer", "Golden Fried Garlic", "Desi Ghee", "Cumin Seeds", "Whole Dried Chillies"],
    instructions: [
      "Blanch baby spinach briefly and plunge into ice water before pureeing",
      "Simmer spinach puree with spiced onion-tomato base and soft paneer",
      "Finish with a sizzling desi ghee tadka of sliced garlic and red chillies"
    ],
    inStock: true
  },
  {
    id: 47,
    name: "Smoky Chicken Tikka Masala",
    category: "North Indian",
    cuisine: "North Indian",
    price: 330,
    originalPrice: 385,
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: false,
    dietary: "Non-Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "25-30 mins",
    caloriesPerServing: 590,
    proteinGrams: 38,
    carbsGrams: 20,
    fatGrams: 39,
    servingInfo: "Full: 550g (8 Boneless Tikka Pcs) · Half: 330g (4 Pcs) · Quarter: 200g (2 Pcs)",
    hasPortions: true,
    halfPrice: 215,
    quarterPrice: 130,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Charcoal-grilled boneless chicken tikka folded into a robust, medium-spicy roasted onion-tomato masala with diced peppers, garam masala, and a hint of fresh cream.",
    keyFeatures: [
      "Spicier, thicker, and more rustic than classic Butter Chicken",
      "100% boneless tandoor-charred chicken thigh pieces",
      "Rich bhuna onion-tomato masala packed with bold spices",
      "Served with pickled onions and lemon wedge"
    ],
    ingredients: ["Tandoori Chicken Tikka", "Bhuna Onion-Tomato Gravy", "Garam Masala", "Bell Peppers", "Fresh Cream", "Coriander Leaves"],
    instructions: [
      "Roast yogurt-marinated chicken tikka over glowing tandoor charcoal",
      "Slow-roast chopped onions, ginger-garlic, and tomatoes with ground spices",
      "Simmer smoky chicken pieces into thick masala and finish with coriander"
    ],
    inStock: true
  },
  {
    id: 48,
    name: "Amritsari Pindi Chole Masala",
    category: "North Indian",
    cuisine: "Punjabi",
    price: 220,
    originalPrice: 260,
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Vegan",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 465,
    proteinGrams: 17,
    carbsGrams: 64,
    fatGrams: 15,
    servingInfo: "Full: 550g (Serves 2–3) · Half: 330g (Serves 1–2) · Quarter: 200g + Mango Pickle",
    hasPortions: true,
    halfPrice: 145,
    quarterPrice: 90,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Dark, tangy Amritsari Kabuli chickpeas slow-cooked with tea-leaf potli, roasted anardana (pomegranate seeds), dry mango powder, and ajwain, topped with ginger juliennes and green chillies.",
    keyFeatures: [
      "Authentic dark color from Assam tea-leaf & amla infusion",
      "Tangy punch of crushed anardana and freshly ground chole masala",
      "100% plant-based vegan Punjabi classic rich in fiber & protein",
      "Served with spiced mango pickle and sliced onions"
    ],
    ingredients: ["Kabuli Chickpeas", "Roasted Anardana", "Amchur Powder", "Assam Tea Potli", "Ginger Juliennes", "Whole Spices"],
    instructions: [
      "Pressure-cook soaked chickpeas with black cardamom and tea-leaf potli",
      "Coat tender chickpeas in dry-roasted anardana, cumin, and amchur masala",
      "Pour sizzling oil tempering with ginger juliennes and slit green chillies"
    ],
    inStock: true
  },
  {
    id: 49,
    name: "Mughlai Shahi Paneer",
    category: "North Indian",
    cuisine: "Mughlai",
    price: 285,
    originalPrice: 335,
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 605,
    proteinGrams: 21,
    carbsGrams: 28,
    fatGrams: 45,
    servingInfo: "Full: 550g (12 Paneer Triangles) · Half: 330g (7 Pcs) · Quarter: 200g (4 Pcs)",
    hasPortions: true,
    halfPrice: 185,
    quarterPrice: 115,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Regal triangular malai paneer slices bathed in a creamy saffron-kissed gravy of cashews, melon seeds, caramelized onions, and sweet aromatic spices with a whisper of kewra.",
    keyFeatures: [
      "Royal Mughlai nutty gravy crafted from cashews & melon seeds",
      "Delicately scented with Kashmiri saffron strands and green cardamom",
      "Mild, rich, subtly sweet profile loved across all ages",
      "Garnished with slivered almonds and fresh cream"
    ],
    ingredients: ["Malai Paneer", "Cashews & Melon Seeds", "Kashmiri Saffron", "Fresh Cream", "Green Cardamom", "Pure Desi Ghee"],
    instructions: [
      "Poach onions, cashews, and melon seeds, then puree into a smooth white paste",
      "Slow-cook paste in desi ghee with cardamom, saffron milk, and mild spices",
      "Simmer triangular paneer pieces gently until coated in velvety gravy"
    ],
    inStock: true
  },
  {
    id: 50,
    name: "Dhaba Dal Tadka (Yellow Dal Fry)",
    category: "North Indian",
    cuisine: "North Indian",
    price: 205,
    originalPrice: 245,
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=80"
    ],
    imageFit: "cover",
    isVeg: true,
    dietary: "Veg",
    rating: 0,
    reviewCount: 0,
    deliveryTime: "20-25 mins",
    caloriesPerServing: 410,
    proteinGrams: 19,
    carbsGrams: 54,
    fatGrams: 13,
    servingInfo: "Full: 550g (Serves 2–3) · Half: 330g (Serves 1–2) · Quarter: 200g (Serves 1)",
    hasPortions: true,
    halfPrice: 135,
    quarterPrice: 85,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
    description: "Comforting blend of toor and moong lentils simmered with tomatoes and turmeric, finished with a double highway-dhaba desi ghee tadka of cumin, hing, roasted garlic, and whole red chillies.",
    keyFeatures: [
      "Double tempering (do-tadka) with pure desi ghee and crushed garlic",
      "Light, homestyle protein-rich yellow lentil blend",
      "Aromatic hing (asafoetida) and whole red chilli smokiness",
      "Pairs seamlessly with steamed basmati rice or tandoori rotis"
    ],
    ingredients: ["Toor & Moong Dal", "Pure Desi Ghee", "Garlic & Cumin", "Whole Red Chillies", "Asafoetida (Hing)", "Fresh Coriander"],
    instructions: [
      "Simmer soaked toor and moong lentils with turmeric and salt until creamy",
      "Prepare first tadka of onions, tomatoes, ginger, and green chillies",
      "Crown before packing with sizzling desi ghee, cumin, garlic, and red chilli tadka"
    ],
    inStock: true
  }
];

module.exports = dishesPart1;
