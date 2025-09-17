pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;

declare_id!("8eJgMzCVGFLexU2H4PTfenBDn7xwz9hEoUKrgNVf6Hfm");

#[program]
pub mod anonymous_vote {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        initialize::handler(ctx)
    }
}
