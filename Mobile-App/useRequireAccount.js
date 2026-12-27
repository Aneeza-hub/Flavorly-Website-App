import { useNavigation } from '@react-navigation/native'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'

// Runs the action for logged-in users; invites guests to log in or sign up.
export default function useRequireAccount() {
  const { user } = useApp()
  const { confirm } = useFeedback()
  const navigation = useNavigation()
  return (reason, action) => {
    if (user) return action()
    confirm({
      title: 'Account needed',
      message: `Log in or create a free account to ${reason}.`,
      confirmLabel: 'Log in or sign up',
      cancelLabel: 'Not now',
      onConfirm: () => navigation.navigate('Auth', { mode: 'signup' }),
    })
  }
}
