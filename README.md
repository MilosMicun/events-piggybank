# DAY 42 — Events (PiggyBank)

This project demonstrates **protocol observability** using Solidity events.

Smart contracts do not communicate state transitions directly.  
They expose execution externally through **event logs**, which are consumed by frontends, indexers, and other protocols.

Errors protect state internally.  
Events expose state transitions externally.

This is the foundation of real-world Ethereum protocol architecture.

---

## Overview

Ethereum is a persistent state machine:

oldState → function execution → newState

Two critical guarantees must exist:

1. **State integrity** — invalid transitions must revert  
2. **State observability** — valid transitions must emit events  

This contract implements a minimal PiggyBank demonstrating both.

---

## Contract: PiggyBank.sol

### Storage Layout

slot 0 → uint256 balance


This value is stored in Ethereum global state under the contract address.

Storage represents the **current truth**.

---

## State Transitions

### deposit(uint256 amount)

Guards:

- Reverts if amount == 0

Effects:

- Reads balance from storage (SLOAD)
- Updates balance (SSTORE)
- Emits Deposit event

Transition:

balance_before → balance_after

---

### withdraw(uint256 amount)

Guards:

- Reverts if amount == 0
- Reverts if amount > balance

Effects:

- Reads balance from storage
- Updates balance
- Emits Withdraw event

Transition:

balance_before → balance_after

---

## Event Observability Layer

event Deposit(address indexed from, uint256 amount, uint256 newBalance);
event Withdraw(address indexed to, uint256 amount, uint256 newBalance);

Events are written using EVM LOG opcodes.

Events are:

- persistent
- append-only
- not readable by contracts
- readable by off-chain systems

---

## Why indexed parameters exist

address indexed from
address indexed to

Indexed values become topics, enabling efficient filtering.

Example queries:

- All deposits by a user
- All withdrawals by a user

Without indexed parameters, indexers must scan all logs.

Topics enable efficient protocol observability.

---

## Why newBalance is included

Storage contains current truth:

balance()

Events provide execution history:

Deposit(from, amount, newBalance)

Including newBalance allows:

- Frontends to update state without additional RPC calls
- Indexers to reconstruct state transitions from logs alone
- Deterministic state transition observability

Events represent **post-state**, not pre-state.

---

## Failure Surface (Custom Errors)

error ZeroAmount();
error InsufficientBalance(uint256 requested, uint256 available);

Custom errors provide:

- deterministic failure encoding
- lower gas usage than revert strings
- structured error data

Failure prevents invalid state transitions.

---

## EVM Execution Model

Correct execution order:

validate → update storage → emit event

If execution reverts:

storage changes → discarded
logs → discarded

Events and storage commit atomically.

Invariant:

event exists ⇔ state change exists

Events cannot lie about state.

---

## Tests

Tests verify:

- Correct state transitions
- Correct event emission
- Correct error handling
- Deterministic observability

Run tests:

npx hardhat test

---

## Protocol Architecture Model

Storage:

persistent state

Events:

observable state transitions


Errors:

state transition protection

Together they form safe and observable protocol execution.

---

## Key Protocol Insight

Storage defines current truth.

Events define execution history.

Protocols use storage for correctness and events for observability.

Frontends, indexers, and analytics rely on events to observe protocol behavior.

---

## Repository Structure

contracts/
PiggyBank.sol

test/
PiggyBank.test.js

hardhat.config.js

README.md

---

## Git Commit Structure

feat: add PiggyBank state transitions and event observability
test: verify event emission and invariant enforcement
chore: add Hardhat project configuration
docs: add protocol observability architecture documentation

This reflects real protocol development workflow.

---

## Next Step

Events enable protocols to expose execution externally.

Next: ETH value transfers and receive/fallback mechanics.