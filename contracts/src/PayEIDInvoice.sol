// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {PayeeIdentityRegistry} from "./PayeeIdentityRegistry.sol";

/// @title PayEIDInvoice
/// @notice Direct stablecoin invoicing and payment settlement contract on QDay Aevum Testnet.
/// @dev Uses a snapshotted recipient address at invoice creation; funds transfer directly to the recipient.
contract PayEIDInvoice is ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum InvoiceStatus {
        Pending,
        Paid,
        Expired,
        Cancelled
    }

    struct Invoice {
        uint256 id;
        address creator;
        address recipient;
        bytes32 handleHash;
        string handle;
        string description;
        uint256 amount;
        uint256 createdAt;
        uint256 expiresAt;
        bool paid;
        bool cancelled;
        address payer;
        uint256 paidAt;
    }

    PayeeIdentityRegistry public immutable identityRegistry;
    IERC20 public immutable paymentToken;

    uint256 private _nextInvoiceId = 1;
    mapping(uint256 => Invoice) private _invoices;
    mapping(address => uint256[]) private _creatorInvoices;

    error IdentityNotRegistered();
    error InvalidDescription();
    error InvalidAmount();
    error InvalidExpiry();
    error InvoiceNotFound();
    error InvoiceAlreadyPaid();
    error InvoiceCancelledError();
    error InvoiceExpired();
    error Unauthorized();

    event InvoiceCreated(
        uint256 indexed invoiceId,
        address indexed creator,
        address indexed recipient,
        bytes32 handleHash,
        string handle,
        string description,
        uint256 amount,
        uint256 createdAt,
        uint256 expiresAt
    );

    event InvoicePaid(
        uint256 indexed invoiceId,
        address indexed payer,
        address indexed recipient,
        uint256 amount,
        uint256 paidAt
    );

    event InvoiceCancelled(
        uint256 indexed invoiceId,
        address indexed creator,
        uint256 cancelledAt
    );

    constructor(address _identityRegistry, address _paymentToken) {
        require(_identityRegistry != address(0), "Invalid registry");
        require(_paymentToken != address(0), "Invalid token");
        identityRegistry = PayeeIdentityRegistry(_identityRegistry);
        paymentToken = IERC20(_paymentToken);
    }

    /// @notice Create a new invoice bound to the caller's registered PAYEID identity.
    function createInvoice(
        string calldata description,
        uint256 amount,
        uint256 expiresAt
    ) external returns (uint256 invoiceId) {
        (string memory handle, bytes32 handleHash, , bool registered) = identityRegistry.getIdentity(msg.sender);
        if (!registered) revert IdentityNotRegistered();

        uint256 descLen = bytes(description).length;
        if (descLen == 0 || descLen > 200) revert InvalidDescription();
        if (amount == 0) revert InvalidAmount();
        if (expiresAt <= block.timestamp) revert InvalidExpiry();

        invoiceId = _nextInvoiceId++;

        _invoices[invoiceId] = Invoice({
            id: invoiceId,
            creator: msg.sender,
            recipient: msg.sender,
            handleHash: handleHash,
            handle: handle,
            description: description,
            amount: amount,
            createdAt: block.timestamp,
            expiresAt: expiresAt,
            paid: false,
            cancelled: false,
            payer: address(0),
            paidAt: 0
        });

        _creatorInvoices[msg.sender].push(invoiceId);

        emit InvoiceCreated(
            invoiceId,
            msg.sender,
            msg.sender,
            handleHash,
            handle,
            description,
            amount,
            block.timestamp,
            expiresAt
        );
    }

    /// @notice Pay an active, unpaid invoice using exact tUSD8 token amount.
    function payInvoice(uint256 invoiceId) external nonReentrant {
        Invoice storage inv = _invoices[invoiceId];
        if (inv.id == 0) revert InvoiceNotFound();
        if (inv.paid) revert InvoiceAlreadyPaid();
        if (inv.cancelled) revert InvoiceCancelledError();
        if (block.timestamp > inv.expiresAt) revert InvoiceExpired();

        inv.paid = true;
        inv.payer = msg.sender;
        inv.paidAt = block.timestamp;

        paymentToken.safeTransferFrom(msg.sender, inv.recipient, inv.amount);

        emit InvoicePaid(invoiceId, msg.sender, inv.recipient, inv.amount, block.timestamp);
    }

    /// @notice Cancel an unpaid invoice. Only callable by the invoice creator.
    function cancelInvoice(uint256 invoiceId) external {
        Invoice storage inv = _invoices[invoiceId];
        if (inv.id == 0) revert InvoiceNotFound();
        if (msg.sender != inv.creator) revert Unauthorized();
        if (inv.paid) revert InvoiceAlreadyPaid();
        if (inv.cancelled) revert InvoiceCancelledError();

        inv.cancelled = true;

        emit InvoiceCancelled(invoiceId, msg.sender, block.timestamp);
    }

    /// @notice Returns full invoice data.
    function getInvoice(uint256 invoiceId) external view returns (Invoice memory) {
        if (_invoices[invoiceId].id == 0) revert InvoiceNotFound();
        return _invoices[invoiceId];
    }

    /// @notice Computes the live status of an invoice.
    function getInvoiceStatus(uint256 invoiceId) external view returns (InvoiceStatus) {
        Invoice storage inv = _invoices[invoiceId];
        if (inv.id == 0) revert InvoiceNotFound();
        if (inv.paid) return InvoiceStatus.Paid;
        if (inv.cancelled) return InvoiceStatus.Cancelled;
        if (block.timestamp > inv.expiresAt) return InvoiceStatus.Expired;
        return InvoiceStatus.Pending;
    }

    /// @notice Returns all invoice IDs created by an address.
    function getInvoicesByCreator(address creator) external view returns (uint256[] memory) {
        return _creatorInvoices[creator];
    }

    /// @notice Returns total number of created invoices.
    function totalInvoices() external view returns (uint256) {
        return _nextInvoiceId - 1;
    }
}
