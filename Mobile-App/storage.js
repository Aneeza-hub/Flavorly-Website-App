// Persistent data on the phone (AsyncStorage). There is no server: everything stays on this device.
import AsyncStorage from '@react-native-async-storage/async-storage'

const KEY = 'flavorly:data:v1'

export async function loadData() {
  const text = await AsyncStorage.getItem(KEY)
  return text ? JSON.parse(text) : null
}

// Writes are chained so that an older write can never finish after a newer one.
let queue = Promise.resolve()
export function saveData(data) {
  const text = JSON.stringify(data)
  queue = queue.catch(() => {}).then(() => AsyncStorage.setItem(KEY, text))
  return queue
}
