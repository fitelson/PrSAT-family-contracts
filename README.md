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

The GitHub Actions matrix runs all four published branches on every change to this suite, and each application runs it on every push to its own branch. A failure in any matrix entry identifies an application that has not inherited a common fix. There is no scheduled run: the applications pin their dependencies, so nothing changes between pushes.
