// Snackbar messages (with optional Undo) and confirmation dialogs.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, fonts, radius, type } from '../theme/index.js'
import Button from '../components/Button.js'

const FeedbackContext = createContext(null)

export function FeedbackProvider({ children }) {
  const [snack, setSnack] = useState(null)
  const [dialog, setDialog] = useState(null)
  const timer = useRef(null)
  const insets = useSafeAreaInsets()

  const notify = useCallback((message, action) => {
    clearTimeout(timer.current)
    setSnack({ message, action })
    AccessibilityInfo.announceForAccessibility?.(message)
    timer.current = setTimeout(() => setSnack(null), action ? 5000 : 2800)
  }, [])
  const confirm = useCallback((options) => setDialog(options), [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const close = () => setDialog(null)
  const accept = () => {
    close()
    dialog.onConfirm()
  }

  return (
    <FeedbackContext.Provider value={{ notify, confirm }}>
      {children}
      {snack && (
        <View style={[styles.region, { bottom: insets.bottom + 72 }]} pointerEvents="box-none">
          <View style={styles.snack} accessibilityLiveRegion="polite">
            <Text style={styles.snackText}>{snack.message}</Text>
            {snack.action && (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setSnack(null)
                  snack.action.onPress()
                }}
                style={styles.snackAction}
              >
                <Text style={styles.snackActionText}>{snack.action.label}</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}
      <Modal visible={!!dialog} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.backdrop}>
          <View style={styles.dialog} accessibilityViewIsModal>
            <Text style={type.h2} accessibilityRole="header">{dialog?.title}</Text>
            <Text style={[type.body, styles.message]}>{dialog?.message}</Text>
            <Button title={dialog?.confirmLabel || 'Confirm'} variant={dialog?.danger ? 'danger' : 'primary'} onPress={accept} />
            <Button title={dialog?.cancelLabel || 'Cancel'} variant="ghost" onPress={close} />
          </View>
        </View>
      </Modal>
    </FeedbackContext.Provider>
  )
}

export const useFeedback = () => useContext(FeedbackContext)

const styles = StyleSheet.create({
  region: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  snack: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.charcoal, borderRadius: radius.md, paddingHorizontal: 16, minHeight: 48, maxWidth: 460, width: '100%' },
  snackText: { flex: 1, color: colors.white, fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, paddingVertical: 12 },
  snackAction: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  snackActionText: { color: colors.beige, fontFamily: fonts.bold, fontSize: 14 },
  backdrop: { flex: 1, backgroundColor: 'rgba(31, 41, 55, 0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', maxWidth: 380, backgroundColor: colors.cream, borderRadius: radius.lg, padding: 22 },
  message: { marginTop: 8, marginBottom: 18 },
})
