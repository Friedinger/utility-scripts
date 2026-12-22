# dotsync

`dotsync` brings the home directory up to date with the
[chezmoi](https://www.chezmoi.io) repo in one command, without applying
anything unseen.

1. `chezmoi update --apply=false` pulls the repo.
2. If `chezmoi status` reports nothing, it is done.
3. Otherwise it shows `chezmoi diff` and asks before running `chezmoi apply`.
   Enter means yes.

It stops at the first failing step and applies nothing without an interactive
terminal. Needs `chezmoi` on the `PATH`.
