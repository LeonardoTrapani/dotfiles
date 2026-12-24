git init -q && git add -A && git commit -qm 'Initial commit'
git init -q --bare ~/.local/share/github/acme/blog.git && git remote add origin git@github.com:acme/blog.git && git push -q -u origin main
