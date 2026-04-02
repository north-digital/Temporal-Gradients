# Netlify Auto-Deploy Setup

Your Git repository is ready! Follow these steps to set up automatic deployment.

## Step 1: Push to GitHub

### Option A: Using GitHub Desktop (Easiest)
1. Open [GitHub Desktop](https://desktop.github.com/)
2. Click **File → Add Local Repository**
3. Select this folder: `/Users/aaronmoody/Library/CloudStorage/Dropbox/Aaron Moody Design/Claude/Temporal Gradients`
4. Click **Publish repository** in the top bar
5. Choose a name: `temporal-gradients`
6. Uncheck "Keep this code private" (or keep it private, up to you)
7. Click **Publish repository**

### Option B: Using Command Line
```bash
# Create a new repository on GitHub first, then:
cd "/Users/aaronmoody/Library/CloudStorage/Dropbox/Aaron Moody Design/Claude/Temporal Gradients"

# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR-USERNAME/temporal-gradients.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 2: Connect to Netlify

1. Go to [app.netlify.com](https://app.netlify.com/)
2. Click **Add new site → Import an existing project**
3. Choose **GitHub** (you'll need to authorize Netlify)
4. Select your `temporal-gradients` repository
5. Configure build settings:
   - **Build command:** Leave empty (static site)
   - **Publish directory:** `.` (current directory)
6. Click **Deploy site**

## Step 3: You're Done! 🎉

From now on:
- Push changes to GitHub: `git push`
- Netlify automatically deploys in ~30 seconds
- Get email notifications when deploys finish
- Preview deploys for pull requests

## Making Updates

```bash
# After making changes to your files:
git add .
git commit -m "Description of changes"
git push
```

Netlify will automatically detect the push and deploy!

## Useful Netlify Features

- **Custom domain:** Settings → Domain management
- **Deploy previews:** Every PR gets a preview URL
- **Rollbacks:** Instantly revert to any previous deploy
- **Environment variables:** Settings → Environment variables
- **Deploy notifications:** Settings → Build & deploy → Deploy notifications

## Current Setup

Your project structure:
```
temporal-gradients/
├── index.html          # Main app
├── styles.css          # Styling
├── shaders.js          # WebGL shaders
├── gradient-engine.js  # Rendering engine
├── app.js              # UI logic
├── favicon.svg         # Icon
├── netlify.toml        # Netlify config
├── .gitignore          # Git ignore rules
└── DEPLOY.md           # Documentation
```

All files are tracked in Git except:
- `.claude/` (AI workspace)
- `temporal-gradients-deploy.zip` (manual deploy package)
- `.DS_Store` and other system files
