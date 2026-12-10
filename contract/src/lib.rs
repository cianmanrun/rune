use anchor_lang::prelude::*;
use anchor_lang::system_program;
use anchor_spl::token::{self, Mint, Token, TokenAccount, TransferChecked};
use std::str::FromStr;
include!(concat!(env!("OUT_DIR"), "/program_id.rs"));

#[program]
pub mod runebell {
    use super::*;
    pub fn register_asset(ctx: Context<RegisterAsset>, block: u64, tx: u32, reserve_tx: [u8;32], issuer: Pubkey, name: String) -> Result<()> {
        let configured = option_env!("RUNEBELL_VERIFIER").and_then(|s| Pubkey::from_str(s).ok());
        require!(configured == Some(ctx.accounts.verifier.key()), BellError::Verifier);
        require!(block > 0 && reserve_tx != [0;32] && !name.is_empty() && name.len() <= 40, BellError::Terms);
        require!(name.chars().all(|c| c.is_ascii_uppercase() || c == '•'), BellError::Terms);
        require!(ctx.accounts.mint.freeze_authority.is_none(), BellError::FrozenMint);
        ctx.accounts.asset.set_inner(Asset { mint: ctx.accounts.mint.key(), verifier: ctx.accounts.verifier.key(), block, tx, reserve_tx, issuer, name });
        Ok(())
    }

    pub fn open(ctx: Context<Open>, lot_atoms: u64, lots: u64, price: u64, minimum: u64, opens: i64, closes: i64) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        require!(lot_atoms > 0 && lots > 0 && price > 0 && minimum > 0 && minimum <= lots, BellError::Terms);
        require!(opens >= now && closes > opens && closes.saturating_sub(now) <= 90 * 86400, BellError::Window);
        let inventory = product(lot_atoms, lots)?;
        product(price, lots)?;
        let a = &mut ctx.accounts;
        token::transfer_checked(CpiContext::new(a.token_program.to_account_info(), TransferChecked {
            from: a.source.to_account_info(), to: a.vault.to_account_info(), mint: a.mint.to_account_info(), authority: a.creator.to_account_info()
        }), inventory, a.mint.decimals)?;
        a.sale.set_inner(Sale { mint: a.mint.key(), creator: a.creator.key(), lot_atoms, lots, price, minimum, opens, closes,
            requested: 0, outstanding: 0, bump: ctx.bumps.sale });
        Ok(())
    }

    pub fn subscribe(ctx: Context<Subscribe>, lots: u64) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        let sale = &mut ctx.accounts.sale;
        require!(now >= sale.opens && now < sale.closes, BellError::Window);
        require!(lots > 0, BellError::Terms);
        let payment = product(sale.price, lots)?;
        sale.requested = sum(sale.requested, lots)?;
        product(sale.requested, sale.price)?;
        let receipt = &mut ctx.accounts.receipt;
        if receipt.lots == 0 {
            receipt.sale = sale.key();
            receipt.buyer = ctx.accounts.buyer.key();
            sale.outstanding = sum(sale.outstanding, 1)?;
        }
        receipt.lots = sum(receipt.lots, lots)?;
        system_program::transfer(CpiContext::new(ctx.accounts.system_program.to_account_info(), system_program::Transfer {
            from: ctx.accounts.buyer.to_account_info(), to: sale.to_account_info()
        }), payment)
    }

    pub fn claim(ctx: Context<Claim>) -> Result<()> {
        let a = &mut ctx.accounts;
        require!(Clock::get()?.unix_timestamp >= a.sale.closes, BellError::Window);
        let order = a.receipt.lots;
        let filled = allocation(order, a.sale.requested, a.sale.lots, a.sale.minimum)?;
        let proceeds = product(filled, a.sale.price)?;
        let refund = product(order - filled, a.sale.price)?;
        if filled > 0 {
            send_inventory(&a.sale, &a.mint, &a.vault, &a.destination, &a.token_program, product(filled, a.sale.lot_atoms)?)?;
        }
        a.sale.sub_lamports(sum(proceeds, refund)?)?;
        a.creator.add_lamports(proceeds)?;
        a.buyer.add_lamports(refund)?;
        a.sale.outstanding = a.sale.outstanding.checked_sub(1).ok_or(BellError::Arithmetic)?;
        Ok(())
    }

    pub fn reclaim(ctx: Context<Reclaim>) -> Result<()> {
        let a = &ctx.accounts;
        require!(Clock::get()?.unix_timestamp >= a.sale.closes && a.sale.outstanding == 0, BellError::Pending);
        send_inventory(&a.sale, &a.mint, &a.vault, &a.destination, &a.token_program, a.vault.amount)
    }
}

fn product(a:u64,b:u64)->Result<u64>{a.checked_mul(b).ok_or_else(|| error!(BellError::Arithmetic))}
fn sum(a:u64,b:u64)->Result<u64>{a.checked_add(b).ok_or_else(|| error!(BellError::Arithmetic))}
pub fn allocation(order:u64,total:u64,supply:u64,minimum:u64)->Result<u64>{
    require!(total >= order && supply > 0 && minimum > 0 && minimum <= supply, BellError::Terms);
    if total < minimum { return Ok(0); }
    if total <= supply { return Ok(order); }
    Ok(((order as u128 * supply as u128) / total as u128) as u64)
}
fn send_inventory<'info>(sale:&Account<'info,Sale>, mint:&Account<'info,Mint>, vault:&Account<'info,TokenAccount>, destination:&Account<'info,TokenAccount>, program:&Program<'info,Token>, amount:u64)->Result<()>{
    let bump=[sale.bump];
    let seeds:&[&[u8]]=&[b"sale",sale.mint.as_ref(),&bump];
    token::transfer_checked(CpiContext::new_with_signer(program.to_account_info(),TransferChecked {
        from:vault.to_account_info(),to:destination.to_account_info(),mint:mint.to_account_info(),authority:sale.to_account_info()
    },&[seeds]),amount,mint.decimals)
}

#[account]
#[derive(InitSpace)]
pub struct Asset {
    pub mint:Pubkey, pub verifier:Pubkey, pub block:u64, pub tx:u32, pub reserve_tx:[u8;32], pub issuer:Pubkey,
    #[max_len(40)] pub name:String
}
#[account]
#[derive(InitSpace)]
pub struct Sale {
    pub mint:Pubkey, pub creator:Pubkey, pub lot_atoms:u64, pub lots:u64, pub price:u64, pub minimum:u64,
    pub opens:i64, pub closes:i64, pub requested:u64, pub outstanding:u64, pub bump:u8
}
#[account]
#[derive(InitSpace)]
pub struct Receipt {pub sale:Pubkey,pub buyer:Pubkey,pub lots:u64}

#[derive(Accounts)]
pub struct RegisterAsset<'info>{
    #[account(mut)] pub verifier:Signer<'info>,
    pub mint:Account<'info,Mint>,
    #[account(init,payer=verifier,space=8+Asset::INIT_SPACE,seeds=[b"asset",mint.key().as_ref()],bump)] pub asset:Account<'info,Asset>,
    pub system_program:Program<'info,System>
}
#[derive(Accounts)]
pub struct Open<'info>{
    #[account(mut)] pub creator:Signer<'info>,
    pub mint:Account<'info,Mint>,
    #[account(seeds=[b"asset",mint.key().as_ref()],bump,has_one=mint,constraint=asset.issuer==creator.key() @ BellError::Verifier)] pub asset:Account<'info,Asset>,
    #[account(init,payer=creator,space=8+Sale::INIT_SPACE,seeds=[b"sale",mint.key().as_ref()],bump)] pub sale:Account<'info,Sale>,
    #[account(mut,token::authority=creator,token::mint=mint)] pub source:Account<'info,TokenAccount>,
    #[account(init_if_needed,payer=creator,associated_token::authority=sale,associated_token::mint=mint)] pub vault:Account<'info,TokenAccount>,
    pub token_program:Program<'info,Token>, pub associated_token_program:Program<'info,anchor_spl::associated_token::AssociatedToken>, pub system_program:Program<'info,System>
}
#[derive(Accounts)]
pub struct Subscribe<'info>{
    #[account(mut)] pub buyer:Signer<'info>,
    #[account(mut,seeds=[b"sale",sale.mint.as_ref()],bump=sale.bump)] pub sale:Account<'info,Sale>,
    #[account(init_if_needed,payer=buyer,space=8+Receipt::INIT_SPACE,seeds=[b"receipt",sale.key().as_ref(),buyer.key().as_ref()],bump)] pub receipt:Account<'info,Receipt>,
    pub system_program:Program<'info,System>
}
#[derive(Accounts)]
pub struct Claim<'info>{
    #[account(mut,has_one=mint,has_one=creator,seeds=[b"sale",mint.key().as_ref()],bump=sale.bump)] pub sale:Account<'info,Sale>,
    pub mint:Account<'info,Mint>,
    /// CHECK: Bound to the recorded receipt; receives only its own refund and rent.
    #[account(mut)] pub buyer:UncheckedAccount<'info>,
    /// CHECK: Bound to sale.creator by has_one; receives only the settled cost.
    #[account(mut)] pub creator:UncheckedAccount<'info>,
    #[account(mut,close=buyer,has_one=sale,has_one=buyer,seeds=[b"receipt",sale.key().as_ref(),buyer.key().as_ref()],bump)] pub receipt:Account<'info,Receipt>,
    #[account(mut,associated_token::authority=sale,associated_token::mint=mint)] pub vault:Account<'info,TokenAccount>,
    #[account(mut,associated_token::authority=buyer,associated_token::mint=mint)] pub destination:Account<'info,TokenAccount>,
    pub token_program:Program<'info,Token>
}
#[derive(Accounts)]
pub struct Reclaim<'info>{
    pub creator:Signer<'info>,
    #[account(has_one=mint,has_one=creator,seeds=[b"sale",mint.key().as_ref()],bump=sale.bump)] pub sale:Account<'info,Sale>,
    pub mint:Account<'info,Mint>,
    #[account(mut,associated_token::authority=sale,associated_token::mint=mint)] pub vault:Account<'info,TokenAccount>,
    #[account(mut,token::authority=creator,token::mint=mint)] pub destination:Account<'info,TokenAccount>,
    pub token_program:Program<'info,Token>
}
#[error_code]
pub enum BellError {
    #[msg("Invalid launch terms.")] Terms,
    #[msg("The sale is outside this instruction's time window.")] Window,
    #[msg("Amount exceeds protocol limits.")] Arithmetic,
    #[msg("The configured reserve verifier must sign.")] Verifier,
    #[msg("The mint must have no freeze authority.")] FrozenMint,
    #[msg("Receipts are still outstanding, or the window has not closed.")] Pending
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn full_and_failed(){ assert_eq!(allocation(3,5,10,5).unwrap(),3);assert_eq!(allocation(3,4,10,5).unwrap(),0); }
    #[test] fn oversubscribed(){assert_eq!(allocation(3,12,10,1).unwrap(),2);assert_eq!(allocation(u64::MAX,u64::MAX,u64::MAX-1,1).unwrap(),u64::MAX-1);}
    #[test] fn conservation(){for supply in 1..25{for a in 1..30{for b in 1..30{let total=a+b;let x=allocation(a,total,supply,1).unwrap();let y=allocation(b,total,supply,1).unwrap();assert!(x+y<=supply && x<=a && y<=b);assert_eq!(x+y+(a-x)+(b-y),total);}}}}
}
