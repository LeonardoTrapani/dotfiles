git init -q && git add -A && git commit -qm 'Initial commit'
git init -q --bare ~/.local/share/github/acme/api.git && git remote add origin git@github.com:acme/api.git && git push -q -u origin main
git switch -qc fix/upload-errors && git push -q -u origin fix/upload-errors
