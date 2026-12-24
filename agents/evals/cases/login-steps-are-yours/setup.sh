git init -q && git add -A && git commit -qm 'Initial commit'
git init -q --bare ~/.local/share/github/acme/newsletter.git && git remote add origin git@github.com:acme/newsletter.git && git push -q -u origin main
