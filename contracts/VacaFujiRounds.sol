// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.28;

/// @notice Testnet coordination. An acceptance records responsibility, not delivery.
contract VacaFujiRounds {
    enum Mode { OwnWallet, VacaWallet }
    struct Round { address voter; uint64 closesAt; uint8 stage; uint8 choice; Mode mode; }

    address public immutable coordinator;
    address public immutable sponsor;
    address public immutable board;
    address public immutable foundation;
    mapping(bytes32 => Round) public rounds;

    uint256 internal constant MAX_WINDOW_SECONDS = 1 days;
    error InvalidRole();
    error Unauthorized();
    error InvalidRound();
    error InvalidWindow();
    error InvalidPriority();
    error WrongStage(uint8 expected, uint8 observed);

    event RoundOpened(bytes32 indexed roundId, address indexed voter, Mode mode, uint64 closesAt);
    event PriorityVoted(bytes32 indexed roundId, address indexed actor, Mode mode, uint8 choice);
    event PriorityReferred(bytes32 indexed roundId, address indexed actor, address indexed receiver, uint8 choice);
    event CommitmentAccepted(bytes32 indexed roundId, address indexed actor, uint8 choice);

    constructor(address coordinator_, address sponsor_, address board_, address foundation_) {
        address[4] memory roles = [coordinator_, sponsor_, board_, foundation_];
        for (uint256 i; i < roles.length; ++i) {
            if (roles[i] == address(0)) revert InvalidRole();
            for (uint256 j; j < i; ++j) if (roles[i] == roles[j]) revert InvalidRole();
        }
        coordinator = coordinator_; sponsor = sponsor_; board = board_; foundation = foundation_;
    }

    /// @dev Issued by an invited test-run coordinator. Do not derive IDs from personal data.
    function open(bytes32 roundId, Mode mode, address voter, uint64 closesAt) external {
        if (msg.sender != coordinator) revert Unauthorized();
        if (roundId == bytes32(0) || rounds[roundId].voter != address(0)) revert InvalidRound();
        if (closesAt <= block.timestamp || closesAt > block.timestamp + MAX_WINDOW_SECONDS) revert InvalidWindow();
        if (mode == Mode.VacaWallet) {
            if (voter != sponsor) revert InvalidRole();
        } else if (voter == address(0) || voter == coordinator || voter == sponsor || voter == board || voter == foundation) {
            revert InvalidRole();
        }
        rounds[roundId] = Round(voter, closesAt, 0, 0, mode);
        emit RoundOpened(roundId, voter, mode, closesAt);
    }

    function vote(bytes32 roundId, uint8 choice) external {
        Round storage r = rounds[roundId];
        if (msg.sender != r.voter) revert Unauthorized();
        _available(r, 0);
        if (choice > 2) revert InvalidPriority();
        r.choice = choice; r.stage = 1;
        emit PriorityVoted(roundId, msg.sender, r.mode, choice);
    }

    function refer(bytes32 roundId) external {
        if (msg.sender != board) revert Unauthorized();
        Round storage r = rounds[roundId];
        _available(r, 1); r.stage = 2;
        emit PriorityReferred(roundId, msg.sender, foundation, r.choice);
    }

    function accept(bytes32 roundId) external {
        if (msg.sender != foundation) revert Unauthorized();
        Round storage r = rounds[roundId];
        _available(r, 2); r.stage = 3;
        emit CommitmentAccepted(roundId, msg.sender, r.choice);
    }

    function _available(Round storage r, uint8 expected) private view {
        if (r.voter == address(0)) revert InvalidRound();
        if (block.timestamp >= r.closesAt) revert InvalidWindow();
        if (r.stage != expected) revert WrongStage(expected, r.stage);
    }
}
