export const details = {
  "overview": [
    [
      "Start with the question you are trying to answer",
      "If you are deciding whether to subscribe, start on the Rune’s detail page. Read the price, the minimum demand, the number of offered lots and the close time. The same symbol can be used by unrelated projects, so keep the mint and the sale address when you share the offer with someone else. If you are tracing backing instead, start with the mint on the verification page. Follow the registered Rune ID into Bitcoin evidence before drawing conclusions about the reserve."
    ],
    [
      "How an issuer moves through the site",
      "The studio can be used before any on-chain account exists. Save the identity and artwork, review the units, then download a kit. The Bitcoin operator can review the batch independently of the Solana issuer. Once there is an actual Rune and reserve transaction, prepare the asset record. The verifier must approve it before a real round can be opened. The preparation files do not appear in the public directory."
    ],
    [
      "Why the close matters",
      "A commitment buys the right to a settlement calculation. Until the window ends a later order can change the denominator used to divide an oversubscribed sale. After the close the denominator is fixed. Claiming earlier than another wallet after that point does not change either wallet’s allocation."
    ]
  ],
  "quickstart": [
    [
      "Read a round end to end",
      "Take an offer of 500 lots with 100 token base units per lot, priced at 0.02 SOL. Asking for ten lots commits 0.20 SOL. It does not guarantee ten lots if the round becomes oversubscribed. If demand doubles the offer and the minimum is met, this example fills five lots. The wallet receives 500 base units, the issuer receives 0.10 SOL, and the remaining 0.10 SOL is refundable."
    ],
    [
      "After the wallet prompt",
      "Keep the signature shown by the wallet. A slow confirmation is a reason to inspect the signature, not immediately submit a second order. A second successful subscription adds to the same receipt. A browser refresh does not undo a confirmed order."
    ],
    [
      "If there is no action button",
      "Check the status and window. A pending official card has no subscription contract address. A closed round accepts settlement rather than additional subscriptions. A prelaunch site can still prepare a draft and calculate an example without connecting to a live program."
    ]
  ],
  "wallets": [
    [
      "Prepare the right account",
      "The issuer, reserve verifier and buyer play separate roles. Connecting a wallet with sufficient SOL does not make it a registered issuer. Conversely, an issuer wallet that holds inventory also needs enough SOL to cover network fees and account creation. Compare the first and last characters of the selected address against the identity you intended to use."
    ],
    [
      "Funding differs by workflow",
      "The escrow renderer quotes SOL. The Bitcoin etching file is consumed by a Bitcoin wallet. A BTC or cbBTC value recorded in an external venue brief is an instruction for later review and cannot fund a Solana receipt. Do not send a Bitcoin deposit to the project website or use a Solana mint address as a payment destination."
    ],
    [
      "Restore a view after switching devices",
      "A different browser can query outstanding receipts for the same wallet on the same network. It will not have the previous browser’s local draft list or signature history. Keep a downloaded kit and retain wallet transaction signatures independently if you need a complete history."
    ]
  ],
  "launch": [
    [
      "Pick the execution path first",
      "Choose RuneBell escrow when the goal is to open a timed fixed-price round for an existing registered Solana mint. Choose an external venue when the goal is to hand a reproducible set of launch parameters to an operator. The two paths share the project profile and Bitcoin etching file, but the execution credentials, quote currency and recipients can be different. Changing venue changes which fields are active and which fields appear in the downloaded brief."
    ],
    [
      "Prepare the public identity",
      "Use Display name for readable text and Ticker for a short wallet label. Choose a square artwork preview that remains recognizable at icon size. The studio decodes PNG, JPEG and WebP, fits the image inside a square without distorting it and stores a PNG in the kit. Review the actual exported image, particularly any transparent margins around the mark. Optional links should point to public HTTPS addresses and the description can be up to 512 characters."
    ],
    [
      "Choose a Bitcoin name",
      "With Choose a name, type uppercase letters and optional spacer dots. With Use display name, the studio proposes an uppercase sequence from the display name or ticker. Both paths create an explicit name in batch.yaml. The proposed name can still be unavailable or ineligible when the operator reviews the etching. Choose the optional symbol independently of the ticker. A symbol is one Unicode character; it is not a second token name."
    ],
    [
      "Price and inventory review",
      "Suppose the issuer supplies 100,000 base units split into 1,000 lots. Enter 100 base units per lot and 1,000 offered lots. A minimum demand of 250 refers to requested lots. At 0.02 SOL per lot, the maximum sale proceeds are 20 SOL and the minimum successful commitment is 5 SOL. A full supply of one million whole Rune units in the etching file is a different quantity from the sale inventory."
    ],
    [
      "Routing an external venue brief",
      "For a custom quote asset, supply an identifier that the receiving operator can independently resolve. Specify fees in basis points when the venue standard is not the intended policy. One hundred basis points equals one percent. For multiple recipients, use one address and percentage per line; the percentages must total 100. For holder distributions, describe the eligible asset, snapshot time and minimum balance. The operator must still confirm whether the selected venue supports the requested policy."
    ],
    [
      "Deliver the launch kit",
      "Save the draft to reopen it in this browser. For a portable copy, download the ZIP with project artwork. The etching batch references logo.png within the same folder; keep them together. Open metadata.json to check exactly which public links will be disclosed. Open launch.json to check the venue, contribution and routing instructions. A recipient can review all four files without access to your wallet."
    ],
    [
      "Before a real on-chain open",
      "Connect the registered issuer on the configured network. Check that the registered mint and Rune name match the project you prepared. Choose a future opening time with room to sign and confirm. The wallet review identifies the amount of inventory locked, price and times. Keep the transaction signature; a local save or exported kit cannot substitute for a confirmed open."
    ]
  ],
  "runes": [
    [
      "Inspect the batch before using ord",
      "Unpack the ZIP into a folder and check that batch.yaml and logo.png are siblings. The planner selects separate outputs and zero divisibility. With no ongoing mint terms the full supply is the premine. For an intended supply of 250,000 whole units the two values should agree exactly. The site cannot decide the fee rate, funding inputs or availability of the chosen name on behalf of the Bitcoin wallet."
    ],
    [
      "Separate inscription data from the website profile",
      "The image is referenced by the inscription entry in the YAML. The wallet-facing profile in metadata.json is a separate export. Publishing an image on Bitcoin does not automatically publish the ticker and social links as Solana metadata. The issuer needs a separate publication process for any metadata it wants wallets to discover."
    ],
    [
      "After a successful etching",
      "Keep the Bitcoin transaction, the confirmed Rune ID, original batch and the final image. For a reserve-backed representation there is a further custody step. A transaction confirming the etching is not necessarily the transaction moving the relevant Rune into reserve. Gather that evidence before preparing the intake form."
    ]
  ],
  "names": [
    [
      "Separate labels from addresses",
      "A social post can identify a project by name, while wallets use public keys and Bitcoin indexers use Rune IDs. If two listings have similar spellings, do not infer that one is official from the artwork. Compare the mint on the correct network, then compare the registered Rune ID. Treat a changed public key as a different asset until the issuer provides verifiable evidence."
    ],
    [
      "Check the generated value",
      "The studio can derive an uppercase suggestion by dropping characters other than A–Z from the display name. Punctuation, digits and emoji can disappear. A name consisting only of those characters yields an empty suggestion; switch to the custom name option and enter a valid name. Review the Bitcoin name again after editing the display name in derived mode."
    ]
  ],
  "inventory": [
    [
      "Base units versus displayed units",
      "The sale program transfers base units. For a mint with two decimal places, 250 base units display as 2.50 tokens. With a different mint the same 250 base units can display as a different whole-token amount. Use the mint’s actual decimals when explaining the offer to buyers. The etching package’s zero-divisibility choice is separate from the decimals of a Solana representation."
    ],
    [
      "Why some lots can remain",
      "Suppose three wallets request one lot each but only two lots are offered. The proportional share for each is two thirds of a lot. Whole-lot rounding can fill all three at zero. Refunds preserve principal and remaining inventory stays available for issuer recovery after every receipt is settled. Larger lots amplify this effect. Choose lot granularity with the likely order size in mind."
    ]
  ],
  "existing": [
    [
      "Prepare a traceable handoff",
      "Begin with the source Rune rather than a proposed display name. Read the Rune ID from a confirmed record. Identify the transaction carrying the relevant Rune to the designated reserve output. Record the output and balance in the issuer’s review materials even though the intake form accepts the transaction identifier. Then establish which Solana mint represents this particular asset and who is authorized to open its sale."
    ],
    [
      "What the exported JSON does",
      "The intake form checks identifier formats and exports the public values. A file download does not register the mint and does not grant authority. The operator must independently verify custody and evaluate the mint’s properties. The attestation instruction builder in the repository can prepare the registration for a configured verifier. Retain the actual registration signature alongside the intake file."
    ]
  ],
  "pricing": [
    [
      "Evaluate a minimum",
      "An offer of 400 lots with a 100-lot minimum does not guarantee a partial sale when only 90 lots were requested. In that case the program treats the round as refundable. Reaching exactly 100 lots satisfies the minimum. If total demand is between 100 and 400 lots, each wallet can receive the full quantity requested, subject to submitting its settlement instruction."
    ],
    [
      "Compare offers using the same units",
      "A lower price per lot does not always mean a lower cost per token. Compare both the SOL price and the number of base units delivered in each lot. Two issuers can use different lot sizes and even different mint decimals. Review the sale’s actual inventory and mint, then calculate the cost for a comparable number of display units."
    ]
  ],
  "allocation": [
    [
      "Aggregation changes rounding",
      "If a wallet subscribes multiple times in one sale, the requests are added to one receipt. The program applies the floor to that aggregated order. Rounding an estimate after each individual click can produce a different result. For transparent reporting store the wallet’s cumulative requested lots and use the final total demand once the window closes."
    ],
    [
      "Reconcile a wallet",
      "Multiply requested lots by price to recover committed SOL. Multiply filled lots by price to find issuer proceeds attributable to this wallet. Subtract those proceeds from the commitment to calculate the refund. Multiply filled lots by base units per lot to obtain the token amount. Rent and network transaction fees are separate entries and should not be folded into the price calculation."
    ]
  ],
  "settlement": [
    [
      "Read the two transfers",
      "The token amount and SOL refund are calculated from the same receipt but have different destinations and denominations. Check the mint and base-unit count for the asset transfer. Check lamports and the recorded buyer for the refund. A wallet can receive only a refund if the minimum was missed or if rounding reduced its fill to zero."
    ],
    [
      "If a receipt vanishes",
      "Settlement closes the receipt account after distributing its funds. A missing open receipt is not by itself evidence that the original subscription never happened. Inspect the original signature and any later settlement involving that receipt. The recent list is local to a browser; another browser can show fewer historical actions while reading the same outstanding position."
    ]
  ],
  "fees": [
    [
      "Reconcile the issuer side",
      "For a buyer requesting 25 lots at 0.04 SOL, the gross commitment is 1 SOL. If 15 lots fill, 0.60 SOL goes to the issuer and 0.40 SOL returns to the buyer. If those lots contain 250 base units each, the token delivery is 3,750 base units. The issuer’s proceeds are not 1 SOL, and the refunded 0.40 is not a platform expense. This distinction matters when reporting demand and revenue."
    ],
    [
      "Review a proposed trading fee",
      "An external brief can request a venue standard or a specific number of basis points. That fee applies only if an operator creates a venue with those terms. A 100-basis-point setting requests a 1% fee; it does not modify RuneBell’s escrow contract. If two beneficiaries split a proposed fee 70/30, those percentages split the fee itself, not the entire trade or the token supply."
    ],
    [
      "Network and account costs",
      "A Solana wallet may show costs for the transaction and creation of an associated token or receipt account. These vary with the accounts required. On Bitcoin, artwork size and fee rate affect the transaction a wallet proposes. The web preview cannot quote an exact future fee for both networks. Review the individual wallet prompts and keep their signatures to reconstruct the amounts actually paid."
    ]
  ],
  "reserve": [
    [
      "A transaction is a starting point",
      "Look up the exact reserve transaction, identify the relevant output and verify the Rune balance with an indexer that understands Runes. If the output has since been spent, follow the transfer to the next output and check the current balance. An ordinary BTC value alone does not say how many units of a Rune the output carries. A valid historical transaction can coexist with an outdated reserve claim."
    ],
    [
      "Issuer and verifier have different jobs",
      "The issuer is authorized to open the sale and supply its inventory. The verifier records the association between the Bitcoin evidence, authorized issuer and mint. The client checks the account owner and expected discriminator and compares the recorded verifier with its deployment configuration. Those checks establish what the program recorded. They do not independently prove the verifier still controls Bitcoin reserves."
    ]
  ],
  "bridge": [
    [
      "Trace one asset pair",
      "Start with a Rune ID, locate the reserve transaction and identify the Solana mint associated by the verifier. A subscription settles only against that registered mint. In a separate redemption system an outgoing transfer would also need a destination Bitcoin address, a policy for burning or locking the representation, and a final Bitcoin transaction. None of those details can be inferred from the SOL subscription signature."
    ],
    [
      "Cross-chain failure cases",
      "A Bitcoin transaction can be pending while a Solana RPC already reports a sale. Conversely, a confirmed Bitcoin output may have no registered Solana representation. Check each chain’s record independently. If the issuer has not published redemption terms and a verifiable service, the launch page cannot provide a usable return route merely by displaying two chain names."
    ]
  ],
  "security": [
    [
      "Address substitution",
      "Names, tickers, logos and website links are user-controlled descriptions. A project can imitate another profile. When inspecting a listing, identify the exact mint and sale account on the selected network. For RuneBell’s own token use the published platform mint. A pending field should not be filled from a comment, social reply or a project with similar artwork."
    ],
    [
      "An interrupted approval",
      "If the wallet reports that a signature was submitted but RPC confirmation fails, inspect the signature and the sale or receipt state. A second order is an additional binding commitment if both transactions land. If the original signature expired with no state change, reconnect and rebuild a fresh transaction using the current window rather than reusing a stale message."
    ]
  ],
  "token": [
    [
      "Before the CA is supplied",
      "The official listing is a pinned project profile. Its artwork has a black background and the address field is explicitly pending. It carries no fabricated market cap, price history or holder count. The project identity can appear before a token has been deployed; that listing does not provide an address to receive funds."
    ],
    [
      "How the card changes",
      "Once the operator supplies a platform mint it becomes the identity used to match registered sales. A sale with a similar name but a different mint remains an ordinary project. If the matching registered sale is visible and its window has opened, the card can navigate to the actual terms. Holder payments, mining and buybacks would each require independent verifiable programs."
    ]
  ],
  "markets": [
    [
      "Read the output of each workflow",
      "A fixed-price order has a maximum number of lots and a final fill determined at close. A secondary market trade usually requires an up-to-date quote and liquidity at execution time. A venue brief instead describes an intended configuration and may be produced before any market exists. These three outputs answer different questions; the last one cannot be used as a signed swap."
    ],
    [
      "Prepare a venue handoff",
      "Record the network, the base asset, the quote asset, the intended initial contribution and the recipient rules. Include a custom quote identifier if the default is unsuitable. The receiving operator should return the deployed pool or market address, execution transaction and verified settings before a public listing presents it as tradable."
    ]
  ],
  "treasury": [
    [
      "Follow principal and income separately",
      "Wallet subscriptions temporarily fund the sale escrow. Once a receipt settles, the issuer receives its filled cost and the buyer receives any refund. Neither the remaining vault inventory nor all SOL committed during the window is evidence of a platform treasury. A treasury report must identify the actual source account and transactions for each program."
    ],
    [
      "What a reproducible payout contains",
      "For a holder reward, publish the asset, network, snapshot rule, eligible supply, total distribution, rounding policy and payout transaction identifiers. For a buyback and burn, identify both the acquisition and the burn. A mining program would also need a verifiable source of rewards and a schedule. A draft selecting one of these policies is evidence of intent only."
    ]
  ],
  "api": [
    [
      "Handle partially configured networks",
      "Fetch network.json before creating an RPC client. Treat an empty program or verifier as a deployment state. Avoid querying an empty address or interpreting an unavailable RPC as an empty market. Validate the RPC genesis hash and program executable flag, then read account ownership on the configured cluster. Keep a separate cache key for each cluster and program."
    ],
    [
      "Decode, join and refresh",
      "Fetch Sale accounts using the declared size filter and verify the discriminator before decoding. Decode integer fields using unsigned 64-bit reads except for signed timestamps. Use BigInt for principal, base units and lots. Join each mint to its Asset PDA to retrieve the issuer and reserve evidence. Only apply the platform badge when the mint equals the configured official key. Record the time of the read when presenting an aggregate."
    ],
    [
      "Building an operator integration",
      "The browser client provides the account ordering and instruction encoding used by the site. An operator can inspect the instruction, simulate its own transaction in an appropriate test deployment and request a user signature through its own wallet flow. The public site does not expose an HTTP endpoint that signs or broadcasts arbitrary launch requests on behalf of an issuer."
    ]
  ],
  "glossary": [
    [
      "Three uses of the word supply",
      "Bitcoin etching supply denotes the units requested in the etching plan. The Solana token mint has its own unit representation and decimals. Offered inventory is the number of base units locked in one sale. An offer can cover only some of the issued units. Compare like units before trying to reconcile balances across the asset, vault and sale."
    ],
    [
      "Three uses of confirmation",
      "A saved draft confirms a browser write. A wallet signature authorizes a specific transaction. A confirmed blockchain record shows a transaction included at the chosen commitment level. The website uses these states separately. Only the last state can be used as evidence of a registered sale or settled receipt."
    ]
  ],
  "faq": [
    [
      "Can a private draft be found in search?",
      "The directory searches registered launches and the official project profile. Drafts remain in browser storage. Saving an external venue plan or producing a ZIP does not create a public market entry. For another person to review your project before publication, give them the intended public export rather than your browser profile or signing credentials."
    ],
    [
      "Where do the logo and links go?",
      "The downloadable kit contains a PNG and metadata JSON. The batch references the image file; the description and social links are kept in the metadata. Publishing those files to a wallet registry, metadata service or an external venue is a separate operation. Editing a saved draft cannot change previously submitted Bitcoin or Solana transactions."
    ],
    [
      "Can the issuer choose pass-through fees?",
      "External venue plans can propose recipient rules and refer to another venue’s standard fee. The RuneBell fixed-price escrow has its own settlement rules and charges no platform fee. A custom value in a downloaded brief does not override the deployed program. An operator needs to confirm the actual fees supported at the selected venue."
    ]
  ]
};
