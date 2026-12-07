// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

library AvatarRules {
    uint8 internal constant PRESET_COUNT = 12;

    function isValidPreset(uint8 avatar) internal pure returns (bool) {
        return avatar >= 1 && avatar <= PRESET_COUNT;
    }
}
