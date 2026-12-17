#!/bin/sh
# Bundles intro-src/intro.js (+ three.js) into one classic script so index.html also works from file://.
# Needs: three, esbuild (npm i in a scratch dir and set NM to its node_modules).
NM=${NM:-./node_modules}
NODE_PATH=$NM $NM/.bin/esbuild intro-src/intro.js --bundle --minify --format=iife --target=es2019 --outfile=intro.bundle.js
