// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {PayeeIdentityRegistry} from "../src/PayeeIdentityRegistry.sol";
import {PayEIDInvoice} from "../src/PayEIDInvoice.sol";

contract MockTUSD8 is ERC20 {
    constructor() ERC20("Test USD8", "tUSD8") {}

    function decimals() public pure override returns (uint8) {
        return 6;
    }

    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}

contract PayEIDTest is Test {
    PayeeIdentityRegistry public registry;
    PayEIDInvoice public invoiceContract;
    MockTUSD8 public tusd8;

    address public merchant = address(0xA11CE);
    address public customer = address(0xB0B);
    address public stranger = address(0xDEAD);

    uint256 constant ONE_FIFTY_TUSD8 = 150 * 1e6;

    function setUp() public {
        registry = new PayeeIdentityRegistry();
        tusd8 = new MockTUSD8();
        invoiceContract = new PayEIDInvoice(address(registry), address(tusd8));

        tusd8.mint(customer, 1_000 * 1e6);
    }

    function test_RegisterHandle() public {
        vm.prank(merchant);
        registry.registerHandle("greatdesign");

        assertTrue(registry.isRegistered(merchant));
        (string memory handle, bytes32 handleHash, uint256 registeredAt, bool exists) = registry.getIdentity(merchant);
        assertEq(handle, "greatdesign");
        assertEq(handleHash, keccak256(bytes("greatdesign")));
        assertGt(registeredAt, 0);
        assertTrue(exists);
        assertEq(registry.getWalletByHandle("greatdesign"), merchant);
    }

    function test_RejectDuplicateAndInvalidHandles() public {
        vm.prank(merchant);
        registry.registerHandle("greatdesign");

        // Second registration by same wallet fails
        vm.prank(merchant);
        vm.expectRevert(PayeeIdentityRegistry.AlreadyRegistered.selector);
        registry.registerHandle("anotherhandle");

        // Duplicate handle by another wallet fails
        vm.prank(customer);
        vm.expectRevert(PayeeIdentityRegistry.HandleTaken.selector);
        registry.registerHandle("greatdesign");

        // Too short
        vm.prank(customer);
        vm.expectRevert(PayeeIdentityRegistry.InvalidHandleLength.selector);
        registry.registerHandle("ab");

        // Uppercase rejected
        vm.prank(customer);
        vm.expectRevert(PayeeIdentityRegistry.InvalidHandleCharacter.selector);
        registry.registerHandle("GreatDesign");
    }

    function test_CreateAndPayInvoice() public {
        vm.prank(merchant);
        registry.registerHandle("greatdesign");

        uint256 expiresAt = block.timestamp + 7 days;
        vm.prank(merchant);
        uint256 invoiceId = invoiceContract.createInvoice("Website Design Package", ONE_FIFTY_TUSD8, expiresAt);

        assertEq(invoiceId, 1);
        assertEq(invoiceContract.totalInvoices(), 1);
        assertEq(uint256(invoiceContract.getInvoiceStatus(invoiceId)), uint256(PayEIDInvoice.InvoiceStatus.Pending));

        // Customer approves exact amount and pays
        vm.startPrank(customer);
        tusd8.approve(address(invoiceContract), ONE_FIFTY_TUSD8);
        invoiceContract.payInvoice(invoiceId);
        vm.stopPrank();

        PayEIDInvoice.Invoice memory inv = invoiceContract.getInvoice(invoiceId);
        assertTrue(inv.paid);
        assertEq(inv.payer, customer);
        assertEq(inv.recipient, merchant);
        assertEq(tusd8.balanceOf(merchant), ONE_FIFTY_TUSD8);
        assertEq(tusd8.balanceOf(address(invoiceContract)), 0);
        assertEq(uint256(invoiceContract.getInvoiceStatus(invoiceId)), uint256(PayEIDInvoice.InvoiceStatus.Paid));
    }

    function test_RejectDoublePayment() public {
        vm.prank(merchant);
        registry.registerHandle("greatdesign");

        vm.prank(merchant);
        uint256 invoiceId = invoiceContract.createInvoice("Website Design Package", ONE_FIFTY_TUSD8, block.timestamp + 7 days);

        vm.startPrank(customer);
        tusd8.approve(address(invoiceContract), ONE_FIFTY_TUSD8 * 2);
        invoiceContract.payInvoice(invoiceId);

        vm.expectRevert(PayEIDInvoice.InvoiceAlreadyPaid.selector);
        invoiceContract.payInvoice(invoiceId);
        vm.stopPrank();
    }

    function test_RejectExpiredInvoice() public {
        vm.prank(merchant);
        registry.registerHandle("greatdesign");

        vm.prank(merchant);
        uint256 invoiceId = invoiceContract.createInvoice("Consultation Fee", ONE_FIFTY_TUSD8, block.timestamp + 1 days);

        vm.warp(block.timestamp + 2 days);
        assertEq(uint256(invoiceContract.getInvoiceStatus(invoiceId)), uint256(PayEIDInvoice.InvoiceStatus.Expired));

        vm.startPrank(customer);
        tusd8.approve(address(invoiceContract), ONE_FIFTY_TUSD8);
        vm.expectRevert(PayEIDInvoice.InvoiceExpired.selector);
        invoiceContract.payInvoice(invoiceId);
        vm.stopPrank();
    }

    function test_CancelInvoiceAndUnauthorizedChecks() public {
        vm.prank(merchant);
        registry.registerHandle("greatdesign");

        // Unregistered cannot create invoice
        vm.prank(stranger);
        vm.expectRevert(PayEIDInvoice.IdentityNotRegistered.selector);
        invoiceContract.createInvoice("Hack", ONE_FIFTY_TUSD8, block.timestamp + 1 days);

        vm.prank(merchant);
        uint256 invoiceId = invoiceContract.createInvoice("App Development", ONE_FIFTY_TUSD8, block.timestamp + 7 days);

        // Stranger cannot cancel
        vm.prank(stranger);
        vm.expectRevert(PayEIDInvoice.Unauthorized.selector);
        invoiceContract.cancelInvoice(invoiceId);

        // Merchant cancels
        vm.prank(merchant);
        invoiceContract.cancelInvoice(invoiceId);
        assertEq(uint256(invoiceContract.getInvoiceStatus(invoiceId)), uint256(PayEIDInvoice.InvoiceStatus.Cancelled));

        // Cancelled invoice cannot be paid
        vm.startPrank(customer);
        tusd8.approve(address(invoiceContract), ONE_FIFTY_TUSD8);
        vm.expectRevert(PayEIDInvoice.InvoiceCancelledError.selector);
        invoiceContract.payInvoice(invoiceId);
        vm.stopPrank();
    }
}
