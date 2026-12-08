import {createStandardRollup} from "@sovereign-sdk/web3";
import {RuntimeCall} from "../types";
import { TurnkeySigner } from "./turnkey-signer";
import dotenv from 'dotenv'; 
dotenv.config(); 


const paymasterUpdateCall: RuntimeCall = {
    paymaster: {
        update_policy: {
			payer:   '0x8a7a1774229CDcdE36b1E4A2321e702F25788698', 
            update: {
                default_policy:  null,
                sequencer_update: null,
                updaters_to_add: null,
                updaters_to_remove: null,
                payee_policies_to_delete: null,
                payee_policies_to_set: [ // Outer array reflects that the option is some
                    // ["0xF61A305199fa1135d76FFaB3752D42F55cBd775A", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x28c50f9329d14b1ee7a3a38a2064e2348950d6b3", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x246A13358Fb27523642D86367a51C2aEB137Ac6C", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xf3d63166F0Ca56C3c1A3508FcE03Ff0Cf3Fb691e", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x1D682340264cF209257f24C3EDcb2a9fc0592535", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x0a998d6ae81cee64e15b164910d3e03c5f06d2d0", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x1a3411431be3063d9ae3f52cd5782831eed9f1f9", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x2134c27b7748ee13e9e6ec943153237d85b57559", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x2be3df6c50fb1b11d8189c2d4de5c16f6712fac4", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x5143dceaf7ceeae6bf24e51c23b8e1eee28f4241", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x5ea8cd330cb5ece0dfa91c45b381ef49736eaa13", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x66ac5b03b68ec3af176c4ee8565c6fa0b19dbd4a", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x6d878dc11d1aee73f9c55b324c23dce05fe91a3d", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x8bde0941b569ab33aaa2ea9617dd992a8a1af805", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x9bee034fb873496ade3d654ac59c3b9c8513749e", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xED1ce6bc5964ff4529A593Bf3ebab2Caf73c31dE", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x8a7a1774229CDcdE36b1E4A2321e702F25788698", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xeE1Bdc7095BD0bE36De7b33b9a32D5aFE86Ff36a", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xbf654552Ce0cA004CE22351ddB908D4A15775871", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xc97f2248153772d58cd618de76810f3afd50f9f3", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xB5f248f687C6A969E6AC9CeA1e3D65381b1F5d19", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x748F61A525B5D796d12B6E4D92b37b6c68A0A50c", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x3ecc9b73705b3BB0486Ad24CFBD499ED0A8dBccA", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x806991eFd4A67D0178387D0fAf04945422FbBc2e", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xA60Ea19dac2ea8d9830eA2cE9d6F4AfB487F4Cc8", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x6f7294a553c4e9474f01B1be7cF72ab1938F8A0e", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x9f9365A88b571593dB1e0CA05cEEFd2F3E020f8e", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x6c942525544eAaE2e3361704B2f596122b718D8E", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xf8ffaA5c3812659D832Ea866526F76A3B7F3b298", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x6BC717Cf27F85df0446e76Bc65eE602E001e0eb0", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x71d8bE89D9f2339F0FE9cBA39496C6C9cbFF9da6", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x04E0FeAF027E0cb198341378ec49Dc9cba5B9558", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xbE595DaD4d75cf04314e6e217F379926aFD38244", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x8636752e1458b6B07318B9Cd53f5CbDD0ef3FEc3", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x57768C7c683Da89d01d0c6b5c79f7ef0aFF75569", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x5A37E4dd40C3A2aeF76c2EA6AC47262807A2ce05", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x97c45B344FFF0b834C8DE9A5F971b130da57d6FC", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x8Aae624283b258E349030355e03B8aEeA83B5EC8", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x24cF627B04F81581ef66A169431d047B2591F5c4", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x04E21D75b9a1fA7Cd389F8E741e1d79B6455e33a", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x9a75C4d05571ff8db7E686Cf1Cb7Ab22Ec7BC2b6", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x8ae05EDcE5aCddedd7Eb9b49f0f206e7CB6eBba3", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x53D29C87b43d54B3BF04b8153C2F6c44Ec031A13", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x2e48D56D8c2528D25B9222C9591ba2CB9756D261", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x097288f38d82C332EeE4B4EB553aa80b1b835c97", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x86b28A8D961e7da3BC3d51B3A1475829dFD81758", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xFb2961F8C1a97443a84224620C4e609F265898C4", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x378211cA3DA2F55cD251015Eb64491934d110257", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xcf5F61c644276803fb5d4205B5c58E77df55a261", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xe07EAC3b0dF423eEdF5d4E84Ade04E9Bf18b9087", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x548699a999ef6D1364887c5817518251C99C10a1", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xd76DFD4Ad3CCFc7ED89c59002209C0AF14f9EAff", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x1345280b40f47A2142a68E131d8308E60Cc2fD2f", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x7F35D8482946d64ea1108E428bD911e51f10788a", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x5df8660d298AcD51b05392E310eD2fE449aC6901", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x87641E21543BEdc70e4F34a254E6abAb8c16EC35", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xa984c4ca650b265E9db76f8713A9A626F704B83a", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}]
                    // ["0x63186f528bcb8d3c60A28dC21e58E07d74f361Dc", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}]
                    // ["0x4C680A0b1e3403AC5c55f891Dfc5b1e8c3c968c0", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xB9d0bbc603E5f0aE0C4508572CEC0a644059C0Fe", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xf1649C78154E93D7dFFa8A05a9671A2d04CF75FD", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xB9434331436Ef5B73D4E034F896af0FC995f5a8C", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xeb631b9E9C1Aac4E6550D54B221234515dd9f2C3", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x9D3c4A5Da06B357eE3467C1Ad7eD2e9b3DB07e43", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x7B1494d60c35AC31336891da83710d90835276c5", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x650dE606498016f5d8BB885f2b401f5EF16edD99", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x0BD803fEE9a6C821e2540DA36Dba681251B899b3", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xfA69CD7c0Ac84a3e3C2cbC8E8649C9d227c4066A", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x2E611dA65f88625b7dbF33454743c49E3301669e", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x341620BCC3AEB84030e49859078D54fe6B552584", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xeBd86D2190ef1Ba37E3A5b1F51F4362a9Fc49c67", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x07539Bfd70355399075c5025d21d12Ee2fC44BFF", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xAB71f8c43c701CD0b728B6752aCcd064c0C307cF", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x3C607D18C7231F5A47A88C726bB89c8e689Ef0A9", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x2D25254aD8A3378b9Fe2B2B0eFeB78Ad18AEfd32", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xE5216a6F1DCa62CF199320Ca9c1204AFD66A7E4B", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0x397Ad114684edE0D2DDA1dA12624E1ca2144E045", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // ["0xa69873eD7BF8Ab54607C9F85d512fA3460309A5D", {allow: {max_fee: null, gas_limit: null, transaction_limit: null, max_gas_price: null}}],
                    // Add more allowed payees here. Do not uncomment previous payees - it will just bloat the callmessage. 
                ]
            }
        }
    }
};


// A saved callmessage to transfer balance from the paymaster to a backup address on the rollup.
// This was invoked during setup, and is preserved here in case it's needed again.
// const transferToSecureAddress: RuntimeCall = {
//     bank: {
//         transfer: {
//             coins: {
//                 amount: 80000000000000000, // .08 ETH. Leaves .01 ETH for paymaster
//                 token_id: "token_1g26n9g2wfhs9y4v2a8h2e73yx232m3jl95snr4ndth04ut8a2qfqd5rvh4",
//             },
//             to: "0x7C574cD8A13E8d8fAC75c80b22aD576B234C3974",
//         }
//     }
// };

console.log("Runtime call:", paymasterUpdateCall);


let signer = await TurnkeySigner.create({
    organizationId: process.env.TURNKEY_ORGANIZATION_ID!,
    apiPublicKey: process.env.TURNKEY_API_PUBLIC_KEY!,
    apiPrivateKey: process.env.TURNKEY_API_PRIVATE_KEY!,
    keyId: process.env.TURNKEY_KEY_ID!,
});
const rollup = await createStandardRollup({
    url: "https://rpc.chain.relay.link",
});
// let signer = new Secp256k1Signer(sequencerPrivateKey);
console.log("Rollup client initialized");

try {
    console.log("Setting paymaster policy...");
    const response = await rollup.call(paymasterUpdateCall, {signer});
    console.log("Full response:");
    console.log(JSON.stringify(response.response));
    console.log("\n-------");
    // Check receipt result first
    const receipt = response.response.receipt;
    // @ts-ignore
    if (receipt.result !== "successful") {
        // @ts-ignore
        console.log("[✗] Receipt result:", receipt.result);
        process.exit(1);
    }

    console.log("[✓] Receipt result: successful");


} catch (e) {
    console.error("failed to call rollup:", e);
}
