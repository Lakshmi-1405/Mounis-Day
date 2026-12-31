# Mouniiii’s Little World

The site is ready to deploy. Keep the five files in public/ together. The birthday lock, all 19 photos, music, letter, captions and interactions are included. The scrapbook opens with the same four-digit birthday code as the original site.

## Deploy from your computer

1. Extract the entire ZIP. Open the extracted folder containing vercel.json in VS Code, then choose Terminal > New Terminal.
2. With Node.js and npm installed, run `npx vercel@latest --prod`. If prompted to install the Vercel CLI, accept. Follow the sign-in prompt in your browser.
3. Confirm deployment, choose your own Vercel account and create a new project. If prompted to link to an existing project, choose No. You can name this project mouniiii-scrapbook. Keep the code directory as ./ and accept the detected settings. The framework is Other, output is public, and no build command or environment variables are needed.
4. Open the Production URL in a private browser window. Unlock it with the birthday code, tap “Open your little world” and check the song and pictures before sharing that URL. The link to share is the website, not the Vercel dashboard.

## Deploy with GitHub instead

Upload vercel.json and the entire public/ folder with its five files to the root of a new private GitHub repository. In Vercel choose Add New > Project, import the repository, keep Other as the framework, leave the build command empty and use public as the output directory. Click Deploy. Do not upload the ZIP as a single file.

## Preview or edit locally

For a preview run `npx --yes serve public` and open the localhost URL it prints. Opening index.html directly from your file manager can prevent the encrypted data from loading.

Optional editing with Node.js 20 or later, from this project folder:

- Run `node scrapbook.mjs unpack` and enter the existing birthday code. The tool writes a local private-source/ folder with index.html (the letter and pages), app.js (captions and interactions), style.css and assets/. It refuses to overwrite an existing source folder.
- Keep that folder private. Never upload it or put it inside public/. Back up the ZIP before editing. Keep the asset filenames and reference format intact.
- After editing, run `node scrapbook.mjs pack` and enter your chosen four-digit code twice. This updates public/scrapbook.bin. Preview the site, then redeploy.
- The four-digit code is easy to guess. Send the website link only to people you trust. The optional source tool and this guide are outside the public directory.

Vercel CLI guide https://vercel.com/docs/cli/deploy
