// Combines every category file. The keys are the category slugs from categories.js.

import breakfast from './breakfast.js'
import desi from './desi.js'
import desserts from './desserts.js'
import fastFood from './fastfood.js'
import healthy from './healthy.js'
import pasta from './pasta.js'
import quick from './quick.js'

const recipesByCategory = {
  'breakfast-brunch': breakfast,
  'desi-pakistani': desi,
  'desserts-baking': desserts,
  'fast-food-snacks': fastFood,
  'healthy-meals': healthy,
  'pasta-noodles': pasta,
  'quick-easy-meals': quick,
}

export default recipesByCategory
