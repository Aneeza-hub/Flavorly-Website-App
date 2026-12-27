// Blog categories and starter blog posts.
// Blogs written by users are saved in the browser (localStorage), like the rest of the demo.

export const blogCategories = [
  'Recipes & Techniques',
  'Kitchen Tips',
  'Baking & Desserts',
  'Healthy Eating',
  'Food Culture',
  'Street Food & Travel',
]

// Photo used when a blog has no cover image (slugs of recipes in the catalogue)
export const blogFallbackRecipe = {
  'Recipes & Techniques': 'chicken-karahi',
  'Kitchen Tips': '15-minute-garlic-pasta',
  'Baking & Desserts': 'chocolate-chip-cookies',
  'Healthy Eating': 'grilled-chicken-bowl',
  'Food Culture': 'daal-chawal',
  'Street Food & Travel': 'loaded-fries',
}

// In blog content: a blank line starts a new paragraph, and a line starting with "## " is a heading.
export const seedBlogs = [
  {
    id: 'seed-blog-1',
    ownerId: 'seed-ayesha',
    title: 'How to Make Restaurant-Style Biryani at Home',
    description: 'Three small habits, from the onions to the dum, that separate an average biryani from one people ask about for weeks.',
    category: 'Recipes & Techniques',
    coverRecipe: 'chicken-biryani',
    published: true,
    createdAt: '2026-11-14T09:00:00Z',
    publishedAt: '2026-11-14T09:00:00Z',
    content: `Biryani has a reputation for being difficult, but most of the work is patience rather than skill. After years of cooking it for family gatherings, these are the three habits that made the biggest difference for me.

## Fry the onions until they are properly brown

Golden is not enough. Slice the onions thinly and fry them slowly until they are deep amber and crisp at the edges. Half goes into the marinade and half is scattered between the layers. This single step gives biryani its sweet, savoury depth.

## Marinate for longer than you think

Yoghurt, ginger-garlic paste and spices need at least an hour, and overnight is better. The yoghurt gently tenderises the chicken so it stays juicy during the long steam.

## Respect the dum

Par-boil the rice until it is 70 percent done, layer it over the chicken, seal the pot tightly and cook on the lowest heat. Resist the urge to peek. When you finally open the lid, the steam that comes out is the reward.`,
  },
  {
    id: 'seed-blog-2',
    ownerId: 'seed-hamza',
    title: 'Five Pantry Staples That Make Weeknights Easy',
    description: 'A short, realistic list of ingredients that turn "there is nothing to eat" into dinner in fifteen minutes.',
    category: 'Kitchen Tips',
    coverRecipe: '15-minute-garlic-pasta',
    published: true,
    createdAt: '2026-11-28T17:30:00Z',
    publishedAt: '2026-11-28T17:30:00Z',
    content: `Cooking on a busy weeknight is mostly about what is already in the kitchen. I keep five things stocked at all times, and almost every quick dinner I make starts with them.

## The list

Dried pasta, good olive oil, a head of garlic, tinned tomatoes and a hard cheese such as Parmesan. With those five you can make a garlic pasta, a simple tomato sauce or a baked pasta in the time it takes to order takeaway.

## Why it works

Each ingredient lasts for weeks, costs little and tastes better than it has any right to. Add an egg, a handful of spinach or leftover chicken and you have a complete meal.

## Make it yours

Swap the pasta for rice, the cheese for yoghurt, the tomatoes for lentils. The idea is not the exact list, but having a small base that you can always rely on.`,
  },
  {
    id: 'seed-blog-3',
    ownerId: 'seed-daniyal',
    title: 'The Case for Slightly Underbaked Brownies',
    description: 'Why pulling brownies out two minutes early gives you the fudgy centre and crackly top everyone is chasing.',
    category: 'Baking & Desserts',
    coverRecipe: 'chocolate-brownies',
    published: true,
    createdAt: '2026-12-03T12:00:00Z',
    publishedAt: '2026-12-03T12:00:00Z',
    content: `Every brownie argument ends the same way: cakey or fudgy. If you are on the fudgy side, the secret is timing.

## Trust the skewer, not the clock

Ovens vary wildly. Start checking two or three minutes before the recipe says. A skewer should come out with moist crumbs clinging to it, not clean and not wet.

## The tin keeps cooking

Brownies carry a lot of residual heat. Left in a hot tin, the middle continues to set while it cools. By the time you cut it, a slightly underbaked brownie becomes perfectly fudgy.

## Chill before slicing

Thirty minutes in the fridge gives you clean edges and neat squares. Warm brownies taste wonderful, but cold ones look better on the plate.`,
  },
  {
    id: 'seed-blog-4',
    ownerId: 'seed-maria',
    title: 'Why Daal Is the Most Comforting Meal at the Table',
    description: 'A short love letter to the humble lentil dish that quietly holds so many households together.',
    category: 'Food Culture',
    coverRecipe: 'daal-chawal',
    published: true,
    createdAt: '2026-12-10T08:15:00Z',
    publishedAt: '2026-12-10T08:15:00Z',
    content: `In many homes, daal is not a recipe so much as a rhythm. It is what simmers on the stove while homework is finished and the day is talked through.

## A dish with many versions

Every family has its own. Some like it thin and lemony, others thick and creamy, finished with a sizzling tarka of garlic, cumin and dried red chillies poured over the top at the last minute.

## Simple, but never boring

A pot of daal and a plate of rice feeds a family for very little and still feels like care. It is the meal I cook when I want someone to feel looked after.`,
  },
]
