#!/usr/bin/env bash

set -euo pipefail

for source in openapi/*/src/openapi.yaml; do
    [ -f "$source" ] || continue

    directory=$(dirname "$(dirname "$source")")
    service=$(basename "$directory")

    version=$(python -c \
        'import yaml, sys; print(yaml.safe_load(open(sys.argv[1]))["info"]["version"])' \
        "$source")

    echo "::group::${service} - ${version}"

    if [[ ! "$version" =~ ^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]]; then
        echo "::error::Invalid version: ${version}"
        exit 1
    fi

    target="${directory}/${version}/openapi.yaml"
    latest="${directory}/latest/openapi.yaml"

    bundle=$(mktemp --suffix=.yaml)

    redocly bundle "$source" --output "$bundle"

    if [ -f "$target" ]; then
        if cmp -s "$bundle" "$target"; then
            echo "Version ${version} already published and unchanged."
            rm "$bundle"
            echo "::endgroup::"
            continue
        fi

        echo "::error::Version ${version} already exists with different content."
        exit 1
    fi

    redocly lint "$source"

    mkdir -p "$(dirname "$target")"
    mkdir -p "$(dirname "$latest")"

    cp "$bundle" "$target"
    cp "$bundle" "$latest"

    rm "$bundle"

    echo "Version ${version} bundled successfully."
    echo "::endgroup::"
done
