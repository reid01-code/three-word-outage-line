# three-word-outage-line

A small deterministic program that validates and emits a three-word production outage headline followed by a parenthetical explanation. It checks the exact three-word form, the closed parenthetical, and the length cap, then writes the line to `entry.txt` and verifies the file round-trips byte for byte.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
