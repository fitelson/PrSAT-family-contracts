// `regular` says whether the app has the Regular option. PopperSAT does not.
const profile = (name, title, probability, regular = true) => Object.freeze({ name, title, probability, regular })

export const profiles = Object.freeze({
  'prsat-3.0': profile('PrSAT 3.1', 'PrSAT 3.1', sentence => `Pr(${sentence})`),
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
  poppersat: profile('PopperSAT', 'PopperSAT 1.0', sentence => `Pr(${sentence} | true)`, false),
  // TwistPrSAT is not in the CI matrix; this profile is for local runs.
  twistprsat: profile(
    'TwistPrSAT',
    'TwistPrSAT — LET_K+ probability satisfiability',
    sentence => `Pr(${sentence})`,
  ),
})

export const getProfile = name => {
  const result = profiles[name]
  if (!result) {
    throw new Error(`Unknown profile ${JSON.stringify(name)}. Expected one of: ${Object.keys(profiles).join(', ')}`)
  }
  return result
}
