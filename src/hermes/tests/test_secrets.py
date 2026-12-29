"""Tests of the variables this package names as secrets, where one gateway serves several profiles."""

from __future__ import annotations

import os
import unittest
from unittest import mock

from support import environment
from test_environment import hermes


class PackageSecretsTest(unittest.TestCase):
    def test_a_profile_gets_its_own_tokens_and_none_of_another_profile(self) -> None:
        gateway = {
            "CLOUDFLARE_TOOLS_GRANT_KEY": "gateway",
            "CLOUDFLARE_API_TOKEN": "gateway",
            "CLOUDFLARE_ACCOUNT_ID": "gateway",
            "CLOUDFLARE_API_TOKEN_WORK": "gateway",
            "CLOUDFLARE_ACCOUNT_ID_WORK": "gateway",
            "CLOUDFLARE_TOOLS_READ_ONLY": "true",
        }
        caller = {"CLOUDFLARE_API_TOKEN_WORK": "caller", "CLOUDFLARE_ACCOUNT_ID_WORK": "caller"}
        with mock.patch.dict(os.environ, gateway, clear=True), hermes(caller, several=True):
            self.assertEqual(environment.child_environment(), {**caller, "CLOUDFLARE_TOOLS_READ_ONLY": "true"})


if __name__ == "__main__":
    unittest.main()
