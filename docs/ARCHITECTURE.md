# Architecture

index.php provides the page shell, metadata and headers. assets/main.js owns hash routing, the command palette and an IntersectionObserver. Only visible or nearby previews receive a runner. Leaving a route disconnects its observer or unmounts its React tree. The build generates data/motion.json from animations and scripts/catalog.py.

assets/common.js creates sandbox frames and MessageChannels. assets/runner.js applies the CSS and runs either plain markup plus JS or a Babel-generated React function. CodeMirror documents reside in editor.js. convert.js walks an inert template tree. play.jsx generates a separate CSS wrapper. colors.js uses Culori. tools.js maps the ordered names list to controls and output functions. scripts/build.js bundles modules and records license texts. The build and interactive playground are independent of PHP after the document loads.
