// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title PayeeIdentityRegistry
/// @notice On-chain registry mapping unique lowercase PAYEID handles to wallet addresses.
/// @dev Establishing a handle proves wallet control at registration time; it does not represent KYC.
contract PayeeIdentityRegistry {
    struct Identity {
        string handle;
        bytes32 handleHash;
        uint256 registeredAt;
        bool exists;
    }

    mapping(address => Identity) private _identities;
    mapping(bytes32 => address) private _handleToWallet;

    error AlreadyRegistered();
    error HandleTaken();
    error InvalidHandleLength();
    error InvalidHandleCharacter();

    event IdentityRegistered(
        address indexed wallet,
        string handle,
        bytes32 indexed handleHash,
        uint256 registeredAt
    );

    /// @notice Register a unique lowercase PAYEID handle (3-24 chars: a-z, 0-9, _).
    function registerHandle(string calldata handle) external {
        if (_identities[msg.sender].exists) revert AlreadyRegistered();

        bytes memory raw = bytes(handle);
        uint256 len = raw.length;
        if (len < 3 || len > 24) revert InvalidHandleLength();

        for (uint256 i = 0; i < len; ) {
            bytes1 c = raw[i];
            bool valid = (c >= 0x61 && c <= 0x7A) || // a-z
                (c >= 0x30 && c <= 0x39) || // 0-9
                (c == 0x5F); // _
            if (!valid) revert InvalidHandleCharacter();
            unchecked {
                ++i;
            }
        }

        bytes32 hHash = keccak256(raw);
        if (_handleToWallet[hHash] != address(0)) revert HandleTaken();

        _identities[msg.sender] = Identity({
            handle: handle,
            handleHash: hHash,
            registeredAt: block.timestamp,
            exists: true
        });
        _handleToWallet[hHash] = msg.sender;

        emit IdentityRegistered(msg.sender, handle, hHash, block.timestamp);
    }

    /// @notice Returns identity details for a wallet address.
    function getIdentity(address wallet)
        external
        view
        returns (
            string memory handle,
            bytes32 handleHash,
            uint256 registeredAt,
            bool registered
        )
    {
        Identity storage id = _identities[wallet];
        return (id.handle, id.handleHash, id.registeredAt, id.exists);
    }

    /// @notice Returns the wallet address bound to a registered handle.
    function getWalletByHandle(string calldata handle) external view returns (address) {
        return _handleToWallet[keccak256(bytes(handle))];
    }

    /// @notice Returns the wallet address bound to a handle hash.
    function getWalletByHandleHash(bytes32 handleHash) external view returns (address) {
        return _handleToWallet[handleHash];
    }

    /// @notice Checks whether a wallet has registered a PAYEID handle.
    function isRegistered(address wallet) external view returns (bool) {
        return _identities[wallet].exists;
    }
}
