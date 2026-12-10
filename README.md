# RuneBell

RuneBell is a fixed-price launch desk for SPL assets representing Bitcoin Runes. The public site includes a launch planner, ord etching file export, allocation calculator and wallet receipts.

## Public deployment

GitHub Pages builds the browser client from web/. The network configuration currently has no active settlement program. Visitors can prepare launch terms and inspect allocations without sending funds.

## Settlement

An authorized verifier registers the mint, its issuer, Rune identifier and reserve transaction. The issuer escrows token inventory before a timed SOL subscription opens. Orders aggregate per wallet. Settlement rounds each proportional allocation down to whole lots, refunds excess SOL and pays the issuer for the filled lots. A missed minimum refunds every order. Any caller can settle a receipt to its bound destinations.

The verifier attests to external custody. This repository does not implement a two-way Bitcoin bridge or independently prove Bitcoin reserves. The ord export prepares a batch for an external Bitcoin wallet. An operator must independently check Rune identity, balances, control of reserve addresses and the redemption process.

## Development

Use Node 22 and run npm install, npm test and npm run build. Serve dist/ using a static HTTP server. Run cargo test --manifest-path contract/Cargo.toml for escrow math and program checks.

Before enabling payments, build the Solana program with the intended public RUNEBELL_PROGRAM_ID and RUNEBELL_VERIFIER, deploy it using the matching authorized deployment account and exercise issuance, subscription and claims on devnet. Set the corresponding public keys, cluster and RPC in web/network.json. The default program ID is for builds and is not a deployed service.

Prepare a reserve registration instruction using `node scripts/attestation.mjs evidence.json`. Supply the public program, verifier, mint and issuer keys, name, runeId in height:index format and reserveTx as displayed on Bitcoin. The command emits the account list and base64 instruction data for review and signing by the configured verifier. It only reads public data.
