export const reading = {
  "terms": [
    [
      "Project preparation",
      "The site lets a creator prepare public artwork, names, links, economic settings and venue instructions. Review the files that will be shared. Drafts can be revised on the device that saved them. A revision cannot modify a Bitcoin inscription, registered mint or a sale that has already been opened on chain."
    ],
    [
      "Artwork and public links",
      "Only include material you are entitled to distribute. Check where a link leads before exporting a profile, and keep private contact details out of public metadata. A recipient can redistribute the entire kit, including any operator addresses and fee recipient instructions."
    ],
    [
      "External venue execution",
      "Selecting a venue records a preference for an operator. It does not create a Meteora, pump.fun, Raydium, native Rune or Pons market. Obtain the actual network, account addresses, approved settings and confirmed transaction from the operator before representing an external market as available."
    ],
    [
      "Wallet approval and finality",
      "Read the network and accounts in the wallet prompt. The address used to subscribe determines where the sale receipt is recorded. Returning to the previous browser page does not reverse a transaction that the network has already accepted."
    ],
    [
      "Issuer inventory and timing",
      "An issuer supplies the full offered inventory before opening a round. Its lot size, price, minimum and window govern settlement. Anyone evaluating an offer should use its actual registered account; a screenshot, ticker or marketing statement cannot change the program’s terms."
    ],
    [
      "Settlement and network costs",
      "Oversubscribed rounds allocate integer lots proportionally. A missed minimum permits a full principal refund. Network fees and account rent are separate from sale principal. Account for both when comparing a wallet balance before and after settlement."
    ],
    [
      "Availability and external records",
      "The public site depends on its host and the configured RPC. A slow response can delay a display even when a transaction landed. Keep signatures and inspect the relevant chain independently. Bitcoin reserve attestations and a Solana sale receipt are distinct records."
    ]
  ],
  "privacy": [
    [
      "Data in a launch draft",
      "The studio can store artwork, display name, ticker, description, URLs, supply, contribution, venue settings and recipient instructions in this browser’s local storage. Drafts are not automatically uploaded, published or synchronized between devices."
    ],
    [
      "Image processing and file exports",
      "Artwork is decoded in the browser and converted to a square PNG for the preview and ZIP. The exported files contain the values you entered. Anyone you give the ZIP to can inspect its contents. Review metadata.json and launch.json before distributing the archive."
    ],
    [
      "Connecting a wallet",
      "The wallet extension makes the selected public account available after connection. Signing happens through its own approval flow. The site does not ask for a seed phrase or private key. Outstanding receipts require the public wallet and sale identifiers to be queried through RPC."
    ],
    [
      "Public transactions",
      "Confirmed blockchain instructions and transfers are visible through network infrastructure and explorers. Once published, clearing this browser’s storage does not erase a chain record. A public address can link multiple actions across launches."
    ],
    [
      "Hosting and RPC",
      "GitHub Pages serves the application. When a deployment is configured, RPC requests can include public mint, program and account identifiers. Requests to a third-party link, wallet extension or explorer are handled by that provider."
    ],
    [
      "Local history and retention",
      "The browser maintains a recent list of confirmed actions for this device. A history entry can be missing if storage was cleared, a different profile was used, or a transaction was submitted elsewhere. The wallet and blockchain remain independent sources of transaction history."
    ],
    [
      "Your copies",
      "A user can remove this site’s local storage through browser settings and manage downloaded archives using the operating system. Export work you want to retain first. Local cleanup cannot retract a file already shared with another person."
    ]
  ],
  "verify": [
    [
      "Before looking up a mint",
      "Choose the network on which the representation was registered. A syntactically valid Solana address can refer to a completely different asset on another cluster. Use a mint copied from a known issuer source or from a registered RuneBell sale."
    ],
    [
      "Read the evidence in order",
      "Record the displayed Rune ID, issuer and reserve transaction. Inspect the Bitcoin output carrying the Rune, identify its current spend status and trace any later transfer. A Bitcoin transaction value in BTC does not report the number of Rune units."
    ],
    [
      "Understanding an unavailable result",
      "Registry offline indicates that a deployment has not been configured. An unregistered mint and a verifier mismatch are different outcomes once RPC is active. A returned registration establishes what the verifier signed; redemption and current reserve ownership still require separate evidence."
    ]
  ],
  "migrate": [
    [
      "Collect the Bitcoin record",
      "Find the confirmed Rune by block height and transaction index. Then identify the reserve transfer, which may be different from the etching transaction. Keep the output index and amount in supporting materials so a verifier can reproduce the custody check."
    ],
    [
      "Confirm the Solana side",
      "Use the exact public mint and the issuer key intended to open the round. Check the mint decimals, freeze authority and spendable inventory. A symbol match or two identical images do not establish that the representation is authorized."
    ],
    [
      "Submit to the verifier",
      "The exported JSON has the shape used by the repository’s attestation builder. The verifier reviews the off-chain evidence, prepares the instruction and signs through its own authority. After confirmation, query the registry with the same mint before opening a sale."
    ]
  ],
  "buyback": [
    [
      "Read a buyback record",
      "An auditable record identifies the funding account, asset spent, quantity acquired, official token mint and acquisition transaction. A separate burn record identifies the amount destroyed and the instruction that changed the supply. A transfer from one platform wallet to another does not establish a burn."
    ],
    [
      "Reporting units",
      "Record quantities in base units alongside token decimals. Report acquisition costs in the asset actually paid, and record the timestamp of any separate fiat conversion. A change in market price between acquisition and burn does not change how many token units were destroyed."
    ]
  ],
  "rewards": [
    [
      "A reproducible distribution",
      "Identify the eligible asset and network, publish the snapshot slot or height and explain exclusions. State the reward asset, total amount, minimum balance and rounding rule before any user is asked to claim. A proposed holder rule in an exported venue brief is not a distribution."
    ],
    [
      "Wallet reconciliation",
      "Compare the eligible holder address with the account receiving the reward and retain the transfer signature. To investigate a missing payment, first check the snapshot and declared threshold. For a sale refund, use the separate subscription receipt and its settlement transaction."
    ]
  ],
  "mining": [
    [
      "Model a token release",
      "A creator can record a tranche size and interval in the external venue brief. For 100,000 units released in batches of 2,000, there are 50 full releases. The operator must define the starting block, reward criteria and how any final partial release is assigned."
    ],
    [
      "Separate a schedule from a mining operation",
      "A proposed schedule releases a defined allocation of existing units. Bitcoin mining revenue would require a separate source of block rewards, an identifiable receiving address and evidence of payouts. The fixed-supply etching kit alone does not run a miner or produce BTC."
    ]
  ],
  "treasury": [
    [
      "Reconcile money entering and leaving",
      "Track committed SOL separately from settled issuer proceeds, refunds and transaction fees. Any treasury program would need its own accounts and an explicit funding rule. The existence of a registered sale does not establish that its issuer proceeds are platform income."
    ],
    [
      "Reading a future report",
      "For each event, look for the original transaction, asset identity, amount, source and destination. Compare aggregate amounts with individual records over the same time window. If a data source is disconnected, the correct report is unavailable rather than a zero balance."
    ]
  ],
  "markets": [
    [
      "Choosing a market",
      "For a fixed-price round, inspect the sale window and demand. For a proposed pool, review the base asset, quote asset and initial contribution. A pool changes price as reserves move, while a RuneBell round uses the fixed price set before the first subscription."
    ],
    [
      "Before a swap",
      "An executable swap needs fresh pool reserves or a signed quote, exact asset identifiers, a maximum input or minimum output and a network signature. The preview worksheet accepts reserves supplied by you and never routes an order."
    ]
  ],
  "developers": [
    [
      "Transaction instruction reference",
      "Registration records the verifier’s decision about an issuer and reserve. Open locks inventory and writes sale terms. Subscribe transfers principal and aggregates the buyer’s order. Claim distributes the filled tokens, issuer proceeds and refund. Reclaim releases unused inventory once all receipts have settled."
    ],
    [
      "Exact arithmetic",
      "Store lamports, base units and lot counts as integers. For an oversubscribed sale, compute floor(wallet requested × offer / total requested). Multiply the resulting whole lots by the lot price for proceeds. In JavaScript, prefer BigInt for intermediate products; a floating-point conversion can change the final allocation even when the input strings look small."
    ],
    [
      "Read errors and retries",
      "Distinguish transport failure from missing accounts and invalid ownership. Show the network, configuration and last successful observation when a read fails. Transaction submission and confirmation are separate stages; retaining the signature allows a client to reconcile without issuing a second subscription."
    ],
    [
      "Reading a portable launch kit",
      "Unzip the four root files. Check the schema version and selected execution path in launch.json, validate the public project links in metadata.json, and confirm that batch.yaml references the supplied logo.png. A deployed product should have separate signed records for any operation represented by the exported plan."
    ]
  ]
};
