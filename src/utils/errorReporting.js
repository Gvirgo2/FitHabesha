function report(level, context, error, extra) {
  const prefix = `[FitHabesha] ${context}`

  if (extra === undefined) {
    console[level](prefix, error)
    return
  }

  console[level](prefix, error, extra)
}

export function reportError(context, error, extra) {
  report('error', context, error, extra)
}

export function reportWarning(context, error, extra) {
  report('warn', context, error, extra)
}
