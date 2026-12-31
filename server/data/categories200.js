const categories = [
  {
    "name": "Biryani",
    "slug": "biryani",
    "img": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#fff5f6]",
    "description": "Aromatic dum biryanis layered with fragrant basmati rice and rich spices.",
    "isActive": true,
    "isFeatured": true,
    "displayOrder": 1
  },
  {
    "name": "Pizza",
    "slug": "pizza",
    "img": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#faf8f6]",
    "description": "Hand-tossed stone-baked pizzas loaded with molten mozzarella and gourmet toppings.",
    "isActive": true,
    "isFeatured": true,
    "displayOrder": 2
  },
  {
    "name": "Burgers",
    "slug": "burgers",
    "img": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#fef2f2]",
    "description": "Juicy gourmet patties stacked inside toasted brioche buns with signature sauces.",
    "isActive": true,
    "isFeatured": true,
    "displayOrder": 3
  },
  {
    "name": "Chinese",
    "slug": "chinese",
    "img": "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#f8fafc]",
    "description": "Wok-tossed Indo-Chinese noodles, fried rice, and fiery Manchurian classics.",
    "isActive": true,
    "isFeatured": true,
    "displayOrder": 4
  },
  {
    "name": "North Indian",
    "slug": "north-indian",
    "img": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#fff5f6]",
    "description": "Slow-simmered Mughlai curries, buttery gravies, and rich creamy dals.",
    "isActive": true,
    "isFeatured": true,
    "displayOrder": 5
  },
  {
    "name": "South Indian",
    "slug": "south-indian",
    "img": "https://images.unsplash.com/photo-1630383249896-424e482df921?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#faf8f6]",
    "description": "Crisp golden dosas, fluffy idlis, and piping-hot sambar with fresh chutneys.",
    "isActive": true,
    "isFeatured": true,
    "displayOrder": 6
  },
  {
    "name": "Tandoor & Kebabs",
    "slug": "tandoor-and-kebabs",
    "img": "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#fef2f2]",
    "description": "Charcoal-grilled tikkas, smoky seekh kebabs, and clay-oven specialties.",
    "isActive": true,
    "isFeatured": true,
    "displayOrder": 7
  },
  {
    "name": "Rolls & Wraps",
    "slug": "rolls-and-wraps",
    "img": "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#f8fafc]",
    "description": "Flaky parathas and soft tortillas stuffed with spiced fillings and mint chutney.",
    "isActive": true,
    "isFeatured": true,
    "displayOrder": 8
  },
  {
    "name": "Momos & Dim Sum",
    "slug": "momos-and-dim-sum",
    "img": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#fff5f6]",
    "description": "Steamed, pan-fried, and tandoori dumplings served with fiery red garlic chutney.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 9
  },
  {
    "name": "Street Food & Chaat",
    "slug": "street-food-and-chaat",
    "img": "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#faf8f6]",
    "description": "Tangy, crunchy, and spicy Indian street favorites bursting with bold chutneys.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 10
  },
  {
    "name": "Thali & Combos",
    "slug": "thali-and-combos",
    "img": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#fef2f2]",
    "description": "Complete Indian meals and value-packed curated combos for hearty appetites.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 11
  },
  {
    "name": "Pasta & Italian",
    "slug": "pasta-and-italian",
    "img": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#f8fafc]",
    "description": "Al dente artisanal pastas, baked lasagna, and herbed garlic breads.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 12
  },
  {
    "name": "Mexican & Bowls",
    "slug": "mexican-and-bowls",
    "img": "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#fff5f6]",
    "description": "Zesty burrito bowls, loaded nachos, quesadillas, and fresh guacamole tacos.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 13
  },
  {
    "name": "Asian & Ramen",
    "slug": "asian-and-ramen",
    "img": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#faf8f6]",
    "description": "Steaming Japanese ramen, Thai curries, sushi rolls, and pan-Asian stir-fries.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 14
  },
  {
    "name": "Seafood Specials",
    "slug": "seafood-specials",
    "img": "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#fef2f2]",
    "description": "Coastal fish curries, butter garlic prawns, and crispy spiced seafood platters.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 15
  },
  {
    "name": "Breakfast & Parathas",
    "slug": "breakfast-and-parathas",
    "img": "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#f8fafc]",
    "description": "Stuffed tawa parathas, fluffy omelettes, poha, and wholesome morning plates.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 16
  },
  {
    "name": "Snacks & Fries",
    "slug": "snacks-and-fries",
    "img": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#fff5f6]",
    "description": "Crispy peri-peri fries, loaded wedges, onion rings, and crunchy finger foods.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 17
  },
  {
    "name": "Healthy & Salads",
    "slug": "healthy-and-salads",
    "img": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#faf8f6]",
    "description": "High-protein macro bowls, crisp gourmet salads, and cold-pressed nutrition.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 18
  },
  {
    "name": "Desserts & Mithai",
    "slug": "desserts-and-mithai",
    "img": "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#fef2f2]",
    "description": "Warm gulab jamuns, molten lava cakes, brownies, and royal Indian sweets.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 19
  },
  {
    "name": "Beverages & Shakes",
    "slug": "beverages-and-shakes",
    "img": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=300&auto=format&fit=crop&q=80",
    "bg": "bg-[#f8fafc]",
    "description": "Thick Belgian shakes, chilled cold coffees, masala chai, and fresh coolers.",
    "isActive": true,
    "isFeatured": false,
    "displayOrder": 20
  }
];

module.exports = categories;
