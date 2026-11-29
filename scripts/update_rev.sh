#!/bin/bash

set -euo pipefail

# Check if the new revision was passed as an argument
if [ $# -ne 1 ]; then
    echo "Usage: $0 <new-revision>" >&2
    exit 1
fi

NEW_REV="$1"
CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."


# Function to update the revision in a given file
update_revision() {
    local file=$1
    local sed_i

    if [[ "$(uname)" == "Darwin" ]]; then
        sed_i=(-i "")
    else
        sed_i=(-i)
    fi

    if ! sed "${sed_i[@]}" -E "s#(git = \"https://github.com/Sovereign-Labs/sovereign-sdk.git\", rev = \")[^\"]*(\")#\1$NEW_REV\2#g" "$file"; then
        echo "Failed to update $file." >&2
        return 1
    fi

    echo "Updated $file successfully."
}

# Define the list of files to update
FILES=(
    "Cargo.toml"
    "crates/provers/risc0/guest-celestia/Cargo.toml"
    "crates/provers/risc0/guest-mock/Cargo.toml"
    "crates/provers/sp1/guest-celestia/Cargo.toml"
    "crates/provers/sp1/guest-mock/Cargo.toml"
)

# Check all manifests before changing any of them.
for file in "${FILES[@]}"; do
    if [[ ! -f "$file" ]]; then
        echo "Missing manifest: $file" >&2
        exit 1
    fi
done

# Loop over the list and update each file
for file in "${FILES[@]}"; do
    update_revision "$file"
done
