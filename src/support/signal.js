const listeners = []

const onStop = listener => {
  listeners.push(listener)

  return () => {
    const index = listeners.findIndex(listener)

    if (index === -1) {
      return
    }

    listeners.splice(index, 1)
  }
}

module.exports = { onStop }