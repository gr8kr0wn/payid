// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {PayeeIdentityRegistry} from "../src/PayeeIdentityRegistry.sol";
import {PayEIDInvoice} from "../src/PayEIDInvoice.sol";

contract DeployPayEID is Script {
    // Official QDay Aevum Testnet tUSD8 ERC-20 (6 decimals)
    address constant AEVUM_TUSD8 = 0x456569838f1d43009A91ebA4263147Afd7233483;

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        address tusd8 = vm.envOr("TUSD8_ADDRESS", AEVUM_TUSD8);

        vm.startBroadcast(deployerPrivateKey);

        PayeeIdentityRegistry registry = new PayeeIdentityRegistry();
        PayEIDInvoice invoice = new PayEIDInvoice(address(registry), tusd8);

        vm.stopBroadcast();

        console.log("PayeeIdentityRegistry deployed at:", address(registry));
        console.log("PayEIDInvoice deployed at:", address(invoice));
        console.log("Payment token (tUSD8):", tusd8);
    }
}
