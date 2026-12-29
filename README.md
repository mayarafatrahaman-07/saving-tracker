# Saving Tracker 2027

Live site: https://mayarafatrahaman-07.github.io/saving-tracker/

- `index.html` is the whole app.
- `cloud.js` is Google sign-in and storage, built from `cloud.src.js`:
  `npm i firebase esbuild && npx esbuild cloud.src.js --bundle --minify --format=esm --outfile=cloud.js`
- `firestore.rules` are the database rules. Paste them into Firebase, under Firestore Database, Rules. Changing the file here does not change Firebase.
- The Firebase config in the code is meant to be public. Never add a service account key to this repo.
