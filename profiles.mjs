const profile = (name, title, probability) => Object.freeze({ name, title, probability })

export const profiles = Object.freeze({
  'prsat-3.0': profile('PrSAT 3.0', 'PrSAT 3.0', sentence => `Pr(${sentence})`),
  'prsat-3.1-experimental': profile(
    'PrSAT 3.1 experimental',
    'PrSAT 3.1 (experimental)',
    sentence => `Pr(${sentence})`,
  ),
  'prsat-3.1-public': profile(
    'PrSAT 3.1 public',
    'PrSAT 3.1 (Experimental)',
    sentence => `Pr(${sentence})`,
  ),
  poppersat: profile('PopperSAT', 'PopperSAT 1.0', sentence => `Pr(${sentence} | true)`),
})

export const getProfile = name => {
  const result = profiles[name]
  if (!result) {
    throw new Error(`Unknown profile ${JSON.stringify(name)}. Expected one of: ${Object.keys(profiles).join(', ')}`)
  }
  return result
}
