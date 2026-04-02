#!/bin/bash

# Quick deploy script for Temporal Gradients
# Usage: ./deploy.sh "Your commit message"

cd "$(dirname "$0")"

if [ -z "$1" ]; then
    echo "❌ Please provide a commit message"
    echo "Usage: ./deploy.sh \"Your commit message\""
    exit 1
fi

echo "📦 Adding changes..."
git add .

echo "💾 Committing..."
git commit -m "$1"

echo "🚀 Pushing to GitHub..."
git push

echo "✅ Done! Netlify will deploy automatically in ~30 seconds"
echo "🌐 Check your Netlify dashboard for deploy status"
