// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * StashFi savings vault: per-account ETH deposits, withdrawable at any time.
 * Deployed on Sepolia.
 */
contract StashFi {
    mapping(address => uint256) public balances;

    event Deposited(address indexed account, uint256 amount, uint256 newBalance);
    event Withdrawn(address indexed account, uint256 amount, uint256 newBalance);

    function deposit() external payable {
        require(msg.value > 0, "amount=0");
        balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value, balances[msg.sender]);
    }

    function withdraw(uint256 amount) external {
        require(amount > 0, "amount=0");
        require(balances[msg.sender] >= amount, "insufficient");
        balances[msg.sender] -= amount;
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "transfer failed");
        emit Withdrawn(msg.sender, amount, balances[msg.sender]);
    }
}
