
// Starter community recipes (shown to everyone).
// Recipes submitted through the form are saved in the browser (localStorage).
// A real backend/database would be needed to share them between different users.

// Starter cooks. These are demo profiles so public profile pages have something to show.
export const seedUsers = [
  { id: 'seed-ayesha', name: 'Ayesha Khan', username: 'ayesha.khan', location: 'Lahore', avatar: null,
    bio: 'Home cook who believes every weeknight deserves a proper meal. Marinating things overnight is my love language.',
    interests: ['Meal prep', 'Grilling'], cuisines: ['Pakistani', 'Middle Eastern'], joinedAt: '2026-03-02T10:00:00Z' },
  { id: 'seed-daniyal', name: 'Daniyal Raza', username: 'daniyal.raza', location: 'Karachi', avatar: null,
    bio: 'Baking hobbyist chasing the perfect fudgy brownie.',
    interests: ['Baking', 'Desserts'], cuisines: ['American', 'Italian'], joinedAt: '2026-04-11T10:00:00Z' },
  { id: 'seed-maria', name: 'Maria Fernandes', username: 'maria.fernandes', location: 'Goa', avatar: null,
    bio: 'Cooking my grandmother\'s recipes and writing down the stories that go with them.',
    interests: ['Vegetarian', 'Healthy eating'], cuisines: ['Indian', 'Pakistani'], joinedAt: '2026-02-20T10:00:00Z' },
  { id: 'seed-hamza', name: 'Hamza Siddiqui', username: 'hamza.siddiqui', location: 'Islamabad', avatar: null,
    bio: 'Quick dinners, short ingredient lists, minimal washing up.',
    interests: ['Quick dinners', 'Street food'], cuisines: ['Italian', 'Chinese'], joinedAt: '2026-05-08T10:00:00Z' },
]

export const seedPosts = [
  {
    id: 'seed-1',
    ownerId: 'seed-ayesha',
    author: 'Ayesha Khan',
    location: 'Lahore',
    title: 'Smoky Tikka Wraps for Busy Weeknights',
    category: 'Fast Food & Snacks',
    coverRecipe: 'chicken-wrap',
    description: 'I marinate the chicken the night before so dinner takes ten minutes. The secret is a spoon of mint chutney mixed into the garlic mayo.',
    ingredients: ['500 g chicken thigh strips', '3 tbsp tikka masala', '3 tbsp yoghurt', '4 tortillas', 'Mint chutney and garlic mayo', 'Sliced onion and cucumber'],
    instructions: ['Marinate the chicken with tikka masala and yoghurt overnight.', 'Pan-sear on high heat for 8 minutes until charred.', 'Spread mint mayo on warm tortillas, add chicken and vegetables, roll and toast.'],
  },
  {
    id: 'seed-2',
    ownerId: 'seed-daniyal',
    author: 'Daniyal Raza',
    location: 'Karachi',
    title: 'Sea Salt Midnight Brownies',
    category: 'Desserts & Baking',
    coverRecipe: 'chocolate-brownies',
    description: 'A very dark, very fudgy brownie topped with flaky sea salt. Chill the tray before slicing for clean edges.',
    ingredients: ['200 g dark chocolate', '150 g butter', '3 eggs', '200 g sugar', '90 g flour', 'Flaky sea salt'],
    instructions: ['Melt the chocolate and butter together and let cool.', 'Whisk in sugar and eggs, then fold in the flour.', 'Bake at 180°C for 22 minutes, scatter with sea salt and chill before cutting.'],
  },
  {
    id: 'seed-3',
    ownerId: 'seed-maria',
    author: 'Maria Fernandes',
    location: 'Goa',
    title: 'Sunday Masala Daal Chawal',
    category: 'Desi & Pakistani',
    coverRecipe: 'daal-chawal',
    description: 'My grandmother\'s daal, finished with a sizzling tarka of garlic, cumin and dried chillies. Best with a squeeze of lemon.',
    ingredients: ['1 cup masoor daal', '1 tsp turmeric', '4 garlic cloves', '1 tsp cumin seeds', '2 dried red chillies', '2 tbsp ghee', 'Cooked basmati rice'],
    instructions: ['Boil the daal with turmeric and salt until completely soft.', 'Fry the cumin, garlic and chillies in hot ghee until golden.', 'Pour the tarka over the daal and serve over rice.'],
  },
  {
    id: 'seed-4',
    ownerId: 'seed-hamza',
    author: 'Hamza Siddiqui',
    location: 'Islamabad',
    title: 'Lemon Garlic Pasta in 15',
    category: 'Quick & Easy Meals',
    coverRecipe: '15-minute-garlic-pasta',
    description: 'No cream, no fuss. Toasted garlic, a splash of pasta water and lots of lemon zest make a light, bright sauce.',
    ingredients: ['200 g spaghetti', '5 garlic cloves', '4 tbsp olive oil', 'Zest of 1 lemon', 'Parmesan and parsley'],
    instructions: ['Cook the spaghetti and save a cup of the water.', 'Gently toast sliced garlic in olive oil.', 'Toss everything with pasta water, lemon zest and Parmesan.'],
  },
]
