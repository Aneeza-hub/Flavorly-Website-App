// Photo picking. Picked photos are copied into the app's own folder so they survive restarts.
import { Platform } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { Directory, File, Paths } from 'expo-file-system'
import { makeId } from '../utils/format.js'

export async function pickPhoto({ square = false } = {}) {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: square ? [1, 1] : [4, 3],
    quality: 0.6,
    base64: Platform.OS === 'web',
  })
  if (result.canceled) return null
  const asset = result.assets[0]
  if (Platform.OS === 'web') return asset.base64 ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}` : asset.uri

  const folder = new Directory(Paths.document, 'photos')
  if (!folder.exists) folder.create({ intermediates: true })
  const extension = (asset.uri.split('.').pop() || 'jpg').split('?')[0]
  const target = new File(folder, `${makeId('photo')}.${extension}`)
  await new File(asset.uri).copy(target)
  return target.uri
}
