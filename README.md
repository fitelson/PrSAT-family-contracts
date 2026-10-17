# PrSAT Family Contracts

One canonical browser-level regression suite for the related PrSAT applications:

- PrSAT 3.0 (`fitelson/PrSAT`, branch `prsat-3.0`)
- PrSAT 3.1 experimental (`fitelson/PrSAT`, branch `main`)
- PrSAT 3.1 public Z3 (`fitelson/PrSAT`, branch `prsat-3.1-z3-public`)
- PopperSAT (`fitelson/PopperSAT`, branch `master`)

Every common bug should first receive a regression here. The application profiles encode intentional semantic differences such as PopperSAT requiring a conditioning event.

## Run one application

Install dependencies in both this repository and the target application, then run:

```sh
npm run test:app -- poppersat ../PopperSAT-main
```

The CI matrix uses `npm install --ignore-scripts` for application checkouts because some historical branches have package-lock metadata that predates their current package name. The contract repository itself always uses `npm ci`.

Available profiles are `prsat-3.0`, `prsat-3.1-experimental`, `prsat-3.1-public`, and `poppersat`.

## Run the local family

```sh
PRSAT_FAMILY_ROOT=/path/to/todo npm run test:family
```

The GitHub Actions matrix runs all four published branches daily and on every change to this suite. A failure in any matrix entry identifies an application that has not inherited a common fix.

## Keeping scheduled checks enabled

GitHub can disable scheduled workflows after 60 days of repository inactivity,
even while the daily checks are passing. The separate
`keep-workflows-enabled.yml` workflow renews enablement every Monday at
06:43 UTC using GitHub's workflow enable API. It refreshes both the contracts
workflow and itself, so the maintenance schedule stays active too.

This runs entirely on GitHub, using its automatic job token with only
`actions: write` permission. It requires no personal access token or local
service. The existing test matrix and its permissions are unchanged. Renewal
runs only in this repository on its default branch, and deliberately disabled
workflows are respected. API failures fail the maintenance job visibly.

To run or inspect a renewal, open [Keep PrSAT contracts enabled](https://github.com/fitelson/PrSAT-family-contracts/actions/workflows/keep-workflows-enabled.yml)
and use **Run workflow** on the default branch. Its run summary records each
workflow's verified state. Disabling that maintenance workflow stops automatic
renewal; deliberately disabling the contracts workflow leaves it disabled.

See GitHub's [inactivity policy](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)
and [workflow enable API](https://docs.github.com/en/rest/actions/workflows#enable-a-workflow).
