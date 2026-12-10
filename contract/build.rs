use std::{env, fs, path::PathBuf};
fn main() {
    println!("cargo:rerun-if-env-changed=RUNEBELL_PROGRAM_ID");
    println!("cargo:rerun-if-env-changed=RUNEBELL_VERIFIER");
    let id = env::var("RUNEBELL_PROGRAM_ID").unwrap_or_else(|_| "GJJzC5TUEWJ5A7RxaWMRbVANkNd9NnynWCYv5kA89PvU".into());
    let out = PathBuf::from(env::var_os("OUT_DIR").unwrap()).join("program_id.rs");
    fs::write(out, format!("anchor_lang::declare_id!({id:?});")).unwrap();
}
