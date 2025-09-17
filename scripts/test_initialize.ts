import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Connection, PublicKey, Keypair } from "@solana/web3.js";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

// 你部署的合约地址
const PROGRAM_ID = new PublicKey(
  "8eJgMzCVGFLexU2H4PTfenBDn7xwz9hEoUKrgNVf6Hfm"
);

async function testInitialize() {
  console.log("🚀 开始测试 initialize 方法...");

  try {
    // 设置连接
    const connection = new Connection(process.env.RPC_URL, "confirmed");

    // 加载钱包
    const walletKeypair = Keypair.fromSecretKey(
      Uint8Array.from(
        JSON.parse(
          fs.readFileSync(
            "./keypairs/devnet-wallet-vycHV3Q5Jtx6g8LEsLhV9mDsN4p1xJWhoF6tPpbXvVf.json",
            "utf8"
          )
        )
      )
    );

    // 设置 provider
    const wallet = new anchor.Wallet(walletKeypair);
    const provider = new anchor.AnchorProvider(connection, wallet, {
      commitment: "confirmed",
    });
    anchor.setProvider(provider);

    // 加载程序 IDL
    const idl = JSON.parse(
      fs.readFileSync("./target/idl/anonymous_vote.json", "utf8")
    );

    // 创建程序实例
    const program = new Program(idl, provider);

    console.log("📋 程序信息:");
    console.log("- 程序 ID:", PROGRAM_ID.toString());
    console.log("- 钱包地址:", walletKeypair.publicKey.toString());
    console.log("- 连接网络:", connection.rpcEndpoint);

    // 检查钱包余额
    const balance = await connection.getBalance(walletKeypair.publicKey);
    console.log(`- 钱包余额: ${balance / 1e9} SOL`);

    if (balance === 0) {
      console.log("⚠️  钱包余额为 0，请先充值一些 SOL");
      return;
    }

    // 调用 initialize 方法
    console.log("\n🔄 调用 initialize 方法...");

    const tx = await (program.methods as any).initialize().accounts({}).rpc();

    console.log("✅ 交易成功!");
    console.log("📝 交易签名:", tx);
    console.log(
      "🔗 查看交易:",
      `https://explorer.solana.com/tx/${tx}?cluster=devnet`
    );

    // 等待交易确认
    await provider.connection.confirmTransaction(tx, "confirmed");
    console.log("✅ 交易已确认");
  } catch (error) {
    console.error("❌ 测试失败:", error);

    // 更详细的错误信息
    if (error.message.includes("Instruction")) {
      console.log("💡 可能的原因:");
      console.log("- 程序 ID 不正确");
      console.log("- 钱包权限不足");
      console.log("- 网络连接问题");
    }
  }
}

// 运行测试
testInitialize()
  .then(() => {
    console.log("\n🎉 测试完成!");
  })
  .catch((error) => {
    console.error("💥 运行失败:", error);
  });
