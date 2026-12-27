// Builds the grocery list from the meal plan. The list is always derived from the plan,
// so it can never get out of step with it. Only ticks, removals and custom items are stored.

export const AISLES = ['Fruit & Vegetables', 'Meat & Poultry', 'Dairy & Eggs', 'Bakery, Rice & Pasta', 'Spices, Sauces & Pantry', 'Added by you']

// First match wins, so the more specific phrases come first.
const RULES = [
  ['Spices, Sauces & Pantry', /stock|broth|powder|masala|ginger-garlic|paste|sauce|ketchup|vinegar|\boil\b|cumin|coriander seed|pepper(corns?)?$|black pepper|chilli flakes|red chilli|turmeric|cinnamon|oregano|paprika|vanilla|sugar|salt|syrup|honey|cocoa|chocolate|chips|baking|yeast|mayo|mustard|peanut butter|breadcrumbs|cornflour|corn flour|seasoning|herbs|nuts|seeds|coffee|espresso|\btin\b|tinned|canned|dried/],
  ['Meat & Poultry', /chicken|beef|mutton|\bmeat\b|mince\b|fish|prawn|sausage/],
  ['Dairy & Eggs', /\beggs?\b(?! noodles)|milk|butter|ghee|cheese|cheddar|mozzarella|parmesan|cream|yoghurt|yogurt|mascarpone|ricotta/],
  ['Bakery, Rice & Pasta', /bread|\bbuns?\b|tortilla|wraps?\b|roti|paratha|naan|rice|pasta|spaghetti|penne|macaroni|noodles|lasagne|flour|oats|biscuit|sponge|ladyfinger|savoiardi|waffle|brioche/],
  ['Fruit & Vegetables', /onion|garlic|tomato|potato|carrot|capsicum|bell pepper|pepper|chill|lettuce|cucumber|spinach|broccoli|mushroom|peas|corn|cabbage|beans|lemon|lime|avocado|banana|berr|fruit|apple|mint|coriander|parsley|basil|chive|ginger|spring|vegetable|zucchini|courgette/],
]

export function aisleFor(line) {
  const text = line.toLowerCase()
  const match = RULES.find(([, pattern]) => pattern.test(text))
  return match ? match[0] : 'Spices, Sauces & Pantry'
}

export const itemKey = (line) => line.trim().toLowerCase().replace(/\s+/g, ' ')

// plan: { 'Monday|Dinner': recipeId }. Identical ingredient lines are combined with a count.
export function ingredientsFromPlan(plan, findRecipe) {
  const items = new Map()
  Object.values(plan).forEach((id) => {
    const recipe = findRecipe(id)
    if (!recipe) return
    recipe.ingredients.forEach((line) => {
      const key = itemKey(line)
      const item = items.get(key) || { key, name: line, count: 0, recipes: [] }
      item.count += 1
      if (!item.recipes.includes(recipe.name)) item.recipes.push(recipe.name)
      items.set(key, item)
    })
  })
  return [...items.values()]
}

export function buildGroceryList(data, findRecipe) {
  const { checked, hidden, custom } = data.grocery
  const planned = ingredientsFromPlan(data.plan, findRecipe)
  // A tick or removal stops applying if the plan now needs more of that item.
  const fromPlan = planned
    .filter((item) => !(hidden[item.key] >= item.count))
    .map((item) => ({ ...item, aisle: aisleFor(item.name), checked: checked[item.key] >= item.count }))
  const removedCount = planned.length - fromPlan.length
  const mine = custom.map((item) => ({ key: item.id, id: item.id, name: item.name, count: 1, recipes: [], custom: true, aisle: 'Added by you', checked: item.checked }))
  const all = [...fromPlan, ...mine]
  const sections = AISLES.map((title) => ({ title, data: all.filter((item) => item.aisle === title).sort((a, b) => Number(a.checked) - Number(b.checked)) })).filter((section) => section.data.length)
  return { sections, total: all.length, done: all.filter((item) => item.checked).length, removedCount }
}
