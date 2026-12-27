import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import useRequireAccount from './useRequireAccount.js'

export default function useSave() {
  const { isSaved, dispatch } = useApp()
  const { notify } = useFeedback()
  const requireAccount = useRequireAccount()
  const toggle = (recipe) =>
    requireAccount('save recipes', () => {
      const was = isSaved(recipe.id)
      dispatch({ type: 'toggleSave', id: recipe.id })
      notify(was ? `Removed ${recipe.name} from saved` : `Saved ${recipe.name}`, {
        label: 'Undo',
        onPress: () => dispatch({ type: 'toggleSave', id: recipe.id }),
      })
    })
  return { isSaved, toggle }
}
