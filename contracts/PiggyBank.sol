// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PiggyBank{

    uint256 public balance;

    event Deposit(address indexed from, uint256 amount, uint256 newBalance );
    event Withdraw(address indexed to, uint256 amount, uint256 newBalance);

    error ZeroAmount();
    error InsufficientBalance(uint256 requsted, uint256 available);

    function deposit(uint256 amount) external {
        if(amount == 0) revert ZeroAmount();
        balance += amount;
        emit Deposit(msg.sender, amount, balance);
    }

    function withdraw(uint256 amount) external {
        if(amount == 0) revert ZeroAmount();
        if( amount > balance) revert InsufficientBalance(amount, balance);

        balance -= amount;
        emit Withdraw(msg.sender, amount, balance);
    }
}

