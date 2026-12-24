import { useEffect, useState } from 'react'
import { readStored, writeStored } from '../storage.js'

export function useStoredState(key, initial, validate) {
  const [value, setValue] = useState(() => readStored(key, initial, validate))
  const [saved, setSaved] = useState(true)
  useEffect(() => {
    setSaved(writeStored(key, value))
  }, [key, value])
  return [value, setValue, saved]
}
